import { createContext, useContext, useEffect, useState, ReactNode } from 'react'
import {
  User,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInWithPopup,
  GoogleAuthProvider,
  signOut,
  onAuthStateChanged,
  updateProfile as updateAuthProfile,
} from 'firebase/auth'
import { doc, setDoc, getDoc, updateDoc, serverTimestamp } from 'firebase/firestore'
import { auth, firestore } from '@/lib/firebase'
import { initPresence } from '@/lib/presence'

interface AuthContextType {
  currentUser: User | null
  userData: UserData | null
  loading: boolean
  signUp: (email: string, password: string, displayName: string) => Promise<void>
  signIn: (email: string, password: string) => Promise<void>
  signInWithGoogle: () => Promise<void>
  logout: () => Promise<void>
  updateProfile: (data: { displayName?: string | null; bio?: string | null; photoURL?: string | null }) => Promise<void>
}

interface UserData {
  displayName: string | null
  photoURL: string | null
  bio: string | null
  createdAt: any
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}

interface AuthProviderProps {
  children: ReactNode
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [currentUser, setCurrentUser] = useState<User | null>(null)
  const [userData, setUserData] = useState<UserData | null>(null)
  const [loading, setLoading] = useState(true)

  // Create user document in Firestore
  const createUserDocument = async (user: User, displayName?: string) => {
    const userRef = doc(firestore, 'users', user.uid)
    const userSnap = await getDoc(userRef)

    if (!userSnap.exists()) {
      // Create user document on first registration
      await setDoc(userRef, {
        displayName: displayName || user.displayName || null,
        photoURL: user.photoURL || null,
        bio: null,
        createdAt: serverTimestamp(),
      })
    }
  }

  // Fetch user data from Firestore
  const fetchUserData = async (user: User) => {
    try {
      const userRef = doc(firestore, 'users', user.uid)
      const userSnap = await getDoc(userRef)
      
      if (userSnap.exists()) {
        setUserData(userSnap.data() as UserData)
      } else {
        // If document doesn't exist, create it
        await createUserDocument(user)
        setUserData({
          displayName: user.displayName || null,
          photoURL: user.photoURL || null,
          bio: null,
          createdAt: null,
        })
      }
    } catch (error) {
      console.error('Error fetching user data:', error)
      setUserData({
        displayName: user.displayName || null,
        photoURL: user.photoURL || null,
        bio: null,
        createdAt: null,
      })
    }
  }

  // Update user profile
  const updateProfile = async (data: { displayName?: string | null; bio?: string | null; photoURL?: string | null }) => {
    if (!currentUser) {
      throw new Error('User must be logged in to update profile')
    }

    const userRef = doc(firestore, 'users', currentUser.uid)
    const updateData: any = {}

    // Update Firestore user document
    if (data.displayName !== undefined) {
      updateData.displayName = data.displayName || null
      // Also update Firebase Auth profile
      await updateAuthProfile(currentUser, { displayName: data.displayName || undefined })
    }

    if (data.bio !== undefined) {
      updateData.bio = data.bio || null
    }

    if (data.photoURL !== undefined) {
      updateData.photoURL = data.photoURL || null
      // Also update Firebase Auth profile
      await updateAuthProfile(currentUser, { photoURL: data.photoURL || undefined })
    }

    await updateDoc(userRef, updateData)
    
    // Refresh user data
    await fetchUserData(currentUser)
  }

  // Sign up with email and password
  const signUp = async (email: string, password: string, displayName: string) => {
    const userCredential = await createUserWithEmailAndPassword(auth, email, password)
    const user = userCredential.user

    // Update profile with display name
    if (displayName) {
      await updateAuthProfile(user, { displayName })
    }

    // Create user document in Firestore
    await createUserDocument(user, displayName)
    
    // Fetch user data
    await fetchUserData(user)
  }

  // Sign in with email and password
  const signIn = async (email: string, password: string) => {
    await signInWithEmailAndPassword(auth, email, password)
  }

  // Sign in with Google
  const signInWithGoogle = async () => {
    const provider = new GoogleAuthProvider()
    const userCredential = await signInWithPopup(auth, provider)
    const user = userCredential.user

    // Create user document if it doesn't exist
    await createUserDocument(user)
    
    // Fetch user data
    await fetchUserData(user)
  }

  // Sign out
  const logout = async () => {
    await signOut(auth)
    setUserData(null)
  }

  // Listen for auth state changes
  useEffect(() => {
    let presenceCleanup: (() => void) | null = null

    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setCurrentUser(user)
      if (user) {
        await fetchUserData(user)
        // Initialize presence tracking
        presenceCleanup = initPresence(user.uid)
      } else {
        setUserData(null)
        // Cleanup presence when user logs out
        if (presenceCleanup) {
          presenceCleanup()
          presenceCleanup = null
        }
      }
      setLoading(false)
    })

    return () => {
      unsubscribe()
      if (presenceCleanup) {
        presenceCleanup()
      }
    }
  }, [])

  const value: AuthContextType = {
    currentUser,
    userData,
    loading,
    signUp,
    signIn,
    signInWithGoogle,
    logout,
    updateProfile,
  }

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  )
}

