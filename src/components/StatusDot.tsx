import { cn } from '@/lib/utils'
import { usePresence, PresenceState } from '@/hooks/usePresence'

interface StatusDotProps {
  uid: string | null | undefined
  size?: 'sm' | 'md' | 'lg'
  showLabel?: boolean
  className?: string
}

const sizeClasses = {
  sm: 'h-2 w-2',
  md: 'h-3 w-3',
  lg: 'h-4 w-4',
}

const stateColors: Record<PresenceState, string> = {
  online: 'bg-green-500',
  idle: 'bg-yellow-500',
  offline: 'bg-gray-400 dark:bg-gray-500',
}

const stateLabels: Record<PresenceState, string> = {
  online: 'Online',
  idle: 'Idle',
  offline: 'Offline',
}

export function StatusDot({ uid, size = 'md', showLabel = false, className }: StatusDotProps) {
  const { presence, loading } = usePresence(uid)

  if (loading || !presence) {
    return null
  }

  const state = presence.state

  return (
    <div className={cn('flex items-center gap-2', className)}>
      <div
        className={cn(
          'rounded-full border-2 border-background',
          sizeClasses[size],
          stateColors[state],
          state === 'online' && 'animate-pulse'
        )}
        title={stateLabels[state]}
        aria-label={stateLabels[state]}
      />
      {showLabel && (
        <span className="text-sm text-muted-foreground">{stateLabels[state]}</span>
      )}
    </div>
  )
}

