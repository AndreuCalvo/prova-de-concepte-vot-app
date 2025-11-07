import { ref, set, onDisconnect, serverTimestamp, onValue, off } from 'firebase/database'
import { database } from './firebase'

/**
 * Initialize user presence tracking
 * Sets user as online on connect, idle after 5 min inactivity, offline on disconnect
 */
export function initPresence(userId: string) {
  if (!userId) return () => {}

  const statusRef = ref(database, `status/${userId}`)
  let presenceInterval: NodeJS.Timeout | null = null
  let lastActivityTime = Date.now()

  // Set user as online
  set(statusRef, {
    state: 'online',
    last_changed: serverTimestamp(),
  })

  // Set user as offline when they disconnect
  onDisconnect(statusRef).set({
    state: 'offline',
    last_changed: serverTimestamp(),
  })

  // Track user activity
  const updateActivity = () => {
    lastActivityTime = Date.now()
  }

  // Listen for user activity events
  const events = ['mousedown', 'mousemove', 'keypress', 'scroll', 'touchstart', 'click']
  events.forEach((event) => {
    document.addEventListener(event, updateActivity, true)
  })

  // Check activity every minute and update status
  presenceInterval = setInterval(() => {
    const now = Date.now()
    const timeSinceActivity = now - lastActivityTime
    const fiveMinutes = 5 * 60 * 1000

    if (timeSinceActivity >= fiveMinutes) {
      // User is idle (5 minutes of inactivity)
      set(statusRef, {
        state: 'idle',
        last_changed: serverTimestamp(),
      })
    } else {
      // User is active, ensure they're marked as online
      set(statusRef, {
        state: 'online',
        last_changed: serverTimestamp(),
      })
    }
  }, 60000) // Check every minute

  // Cleanup function
  return () => {
    if (presenceInterval) {
      clearInterval(presenceInterval)
      presenceInterval = null
    }
    events.forEach((event) => {
      document.removeEventListener(event, updateActivity, true)
    })
    // Set offline on cleanup
    set(statusRef, {
      state: 'offline',
      last_changed: serverTimestamp(),
    })
  }
}

/**
 * Get user presence status
 */
export function getUserPresence(
  userId: string,
  callback: (status: { state: 'online' | 'idle' | 'offline'; last_changed: number | null } | null) => void
) {
  if (!userId) {
    callback(null)
    return
  }

  const statusRef = ref(database, `status/${userId}`)

  const unsubscribe = onValue(
    statusRef,
    (snapshot) => {
      if (snapshot.exists()) {
        const data = snapshot.val()
        callback({
          state: data.state || 'offline',
          last_changed: data.last_changed || null,
        })
      } else {
        callback(null)
      }
    },
    (error) => {
      console.error('Error fetching user presence:', error)
      callback(null)
    }
  )

  return () => {
    off(statusRef)
    unsubscribe()
  }
}

