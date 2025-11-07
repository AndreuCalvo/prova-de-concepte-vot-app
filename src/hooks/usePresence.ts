import { useState, useEffect } from 'react'
import { getUserPresence } from '@/lib/presence'

export type PresenceState = 'online' | 'idle' | 'offline'

export interface PresenceStatus {
  state: PresenceState
  last_changed: number | null
}

/**
 * Hook to get user presence status
 * @param uid - User ID to track
 * @returns Presence status or null if user not found
 */
export function usePresence(uid: string | null | undefined) {
  const [presence, setPresence] = useState<PresenceStatus | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!uid) {
      setPresence(null)
      setLoading(false)
      return
    }

    setLoading(true)
    const unsubscribe = getUserPresence(uid, (status) => {
      setPresence(status)
      setLoading(false)
    })

    return () => {
      if (unsubscribe) {
        unsubscribe()
      }
    }
  }, [uid])

  return { presence, loading }
}


