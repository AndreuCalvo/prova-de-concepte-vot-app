import { initializeApp, getApps, FirebaseApp } from 'firebase/app'
import {
  getAuth,
  Auth,
  connectAuthEmulator,
} from 'firebase/auth'
import {
  getFirestore,
  Firestore,
  connectFirestoreEmulator,
} from 'firebase/firestore'
import {
  getStorage,
  FirebaseStorage,
  connectStorageEmulator,
} from 'firebase/storage'
import {
  getDatabase,
  Database,
  connectDatabaseEmulator,
} from 'firebase/database'

// Firebase configuration from environment variables
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
  databaseURL: import.meta.env.VITE_FIREBASE_DATABASE_URL,
}

// Validate Firebase configuration
if (!firebaseConfig.apiKey || firebaseConfig.apiKey === 'your-api-key-here') {
  console.error('❌ Firebase API Key is missing or not configured!')
  console.error('Please create a .env file in the project root with your Firebase configuration.')
  console.error('See FIREBASE_SETUP.md for instructions.')
  throw new Error('Firebase API Key is missing. Please check your .env file.')
}

if (!firebaseConfig.projectId || firebaseConfig.projectId === 'your-project-id') {
  console.error('❌ Firebase Project ID is missing or not configured!')
  throw new Error('Firebase Project ID is missing. Please check your .env file.')
}

// Log configuration status (without sensitive data)
if (import.meta.env.DEV) {
  console.log('✅ Firebase configuration loaded')
  console.log('Project ID:', firebaseConfig.projectId)
  console.log('Auth Domain:', firebaseConfig.authDomain)
  console.log('Using Emulators:', import.meta.env.VITE_USE_FIREBASE_EMULATORS === 'true')
}

// Check if we should use emulators
const useEmulators = import.meta.env.VITE_USE_FIREBASE_EMULATORS === 'true'

// Initialize Firebase App
let app: FirebaseApp
if (getApps().length === 0) {
  app = initializeApp(firebaseConfig)
} else {
  app = getApps()[0]
}

// Initialize Auth
const auth: Auth = getAuth(app)

// Initialize Firestore
const firestore: Firestore = getFirestore(app)

// Initialize Storage
const storage: FirebaseStorage = getStorage(app)

// Initialize Realtime Database
const database: Database = getDatabase(app)

// Connect to emulators if enabled
if (useEmulators) {
  const emulatorHost = import.meta.env.VITE_FIREBASE_EMULATOR_HOST || 'localhost'
  
  // Auth Emulator
  try {
    const authPort = import.meta.env.VITE_FIREBASE_AUTH_EMULATOR_PORT || '9099'
    connectAuthEmulator(auth, `http://${emulatorHost}:${authPort}`, {
      disableWarnings: true,
    })
  } catch (error) {
    // Emulator already connected
    console.warn('Auth emulator connection issue:', error)
  }

  // Firestore Emulator
  try {
    const firestorePort = import.meta.env.VITE_FIREBASE_FIRESTORE_EMULATOR_PORT || '8080'
    connectFirestoreEmulator(firestore, emulatorHost, parseInt(firestorePort))
  } catch (error) {
    // Emulator already connected
    console.warn('Firestore emulator connection issue:', error)
  }

  // Storage Emulator
  try {
    const storagePort = import.meta.env.VITE_FIREBASE_STORAGE_EMULATOR_PORT || '9199'
    connectStorageEmulator(storage, emulatorHost, parseInt(storagePort))
  } catch (error) {
    // Emulator already connected
    console.warn('Storage emulator connection issue:', error)
  }

  // Realtime Database Emulator
  try {
    const databasePort = import.meta.env.VITE_FIREBASE_DATABASE_EMULATOR_PORT || '9000'
    connectDatabaseEmulator(database, emulatorHost, parseInt(databasePort))
  } catch (error) {
    // Emulator already connected
    console.warn('Database emulator connection issue:', error)
  }

  console.log('🔥 Firebase Emulators connected')
  console.log(`  Auth: http://${emulatorHost}:${import.meta.env.VITE_FIREBASE_AUTH_EMULATOR_PORT || '9099'}`)
  console.log(`  Firestore: http://${emulatorHost}:${import.meta.env.VITE_FIREBASE_FIRESTORE_EMULATOR_PORT || '8080'}`)
  console.log(`  Storage: http://${emulatorHost}:${import.meta.env.VITE_FIREBASE_STORAGE_EMULATOR_PORT || '9199'}`)
  console.log(`  Database: http://${emulatorHost}:${import.meta.env.VITE_FIREBASE_DATABASE_EMULATOR_PORT || '9000'}`)
}

// Export services
export { app, auth, firestore, storage, database }
export default app

