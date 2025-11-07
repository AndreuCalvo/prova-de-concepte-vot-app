import * as React from 'react'
import { cn } from '@/lib/utils'
import { X } from 'lucide-react'

interface SheetContextValue {
  open: boolean
  onOpenChange: (open: boolean) => void
  side: 'left' | 'right' | 'top' | 'bottom'
}

const SheetContext = React.createContext<SheetContextValue | undefined>(
  undefined
)

interface SheetProps {
  open?: boolean
  onOpenChange?: (open: boolean) => void
  children: React.ReactNode
  side?: 'left' | 'right' | 'top' | 'bottom'
}

const Sheet = ({
  open: controlledOpen,
  onOpenChange,
  children,
  side = 'left',
}: SheetProps) => {
  const [internalOpen, setInternalOpen] = React.useState(false)
  const open = controlledOpen ?? internalOpen
  const handleOpenChange = onOpenChange ?? setInternalOpen

  React.useEffect(() => {
    if (open) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }
    return () => {
      document.body.style.overflow = ''
    }
  }, [open])

  const contextValue = React.useMemo(
    () => ({ open, onOpenChange: handleOpenChange, side }),
    [open, handleOpenChange, side]
  )

  if (!open) return null

  return (
    <SheetContext.Provider value={contextValue}>
      <div
        className="fixed inset-0 z-50 bg-black/50"
        onClick={() => handleOpenChange(false)}
        aria-hidden="true"
      />
      <div
        className={cn(
          'fixed z-50 bg-background p-6 shadow-lg transition-transform',
          side === 'left' && 'left-0 top-0 h-full w-3/4 max-w-sm',
          side === 'right' && 'right-0 top-0 h-full w-3/4 max-w-sm',
          side === 'top' && 'top-0 left-0 right-0 max-h-[90vh]',
          side === 'bottom' && 'bottom-0 left-0 right-0 max-h-[90vh]'
        )}
      >
        {children}
      </div>
    </SheetContext.Provider>
  )
}

const SheetTrigger = React.forwardRef<
  HTMLButtonElement,
  React.ButtonHTMLAttributes<HTMLButtonElement> & { asChild?: boolean }
>(({ className, onClick, ...props }, ref) => {
  const context = React.useContext(SheetContext)
  if (!context) {
    throw new Error('SheetTrigger must be used within Sheet')
  }

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    context.onOpenChange(true)
    onClick?.(e)
  }

  return (
    <button
      ref={ref}
      className={cn('outline-none', className)}
      onClick={handleClick}
      {...props}
    />
  )
})
SheetTrigger.displayName = 'SheetTrigger'

const SheetClose = React.forwardRef<
  HTMLButtonElement,
  React.ButtonHTMLAttributes<HTMLButtonElement>
>(({ className, onClick, ...props }, ref) => {
  const context = React.useContext(SheetContext)
  if (!context) {
    throw new Error('SheetClose must be used within Sheet')
  }

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    context.onOpenChange(false)
    onClick?.(e)
  }

  return (
    <button
      ref={ref}
      className={cn(
        'absolute right-4 top-4 rounded-sm opacity-70 ring-offset-background transition-opacity hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:pointer-events-none',
        className
      )}
      onClick={handleClick}
      {...props}
    >
      <X className="h-4 w-4" />
      <span className="sr-only">Close</span>
    </button>
  )
})
SheetClose.displayName = 'SheetClose'

const SheetContent = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => {
  return (
    <div
      ref={ref}
      className={cn(
        'flex flex-col h-full',
        className
      )}
      {...props}
    />
  )
})
SheetContent.displayName = 'SheetContent'

const SheetHeader = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn('flex flex-col space-y-2 text-center sm:text-left', className)}
    {...props}
  />
))
SheetHeader.displayName = 'SheetHeader'

const SheetTitle = React.forwardRef<
  HTMLHeadingElement,
  React.HTMLAttributes<HTMLHeadingElement>
>(({ className, ...props }, ref) => (
  <h2
    ref={ref}
    className={cn('text-lg font-semibold text-foreground', className)}
    {...props}
  />
))
SheetTitle.displayName = 'SheetTitle'

export { Sheet, SheetTrigger, SheetClose, SheetContent, SheetHeader, SheetTitle }

