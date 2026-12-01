import type { ReactNode } from 'react'

export function Modal({
  onClose,
  children,
  maxWidth = 'max-w-md',
}: {
  onClose: () => void
  children: ReactNode
  maxWidth?: string
}) {
  return (
    <div
      className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className={`bg-brand-cream rounded-2xl ${maxWidth} w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-brand-border`}
        onClick={(event) => event.stopPropagation()}
      >
        {children}
      </div>
    </div>
  )
}
