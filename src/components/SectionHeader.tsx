export function SectionHeader({
  title,
  description,
  actionLabel,
  onAction,
}: {
  title: string
  description: string
  actionLabel: string
  onAction: () => void
}) {
  return (
    <div className="bg-white rounded-2xl p-4 sm:p-5 border border-brand-border shadow-sm flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div>
        <h2 className="font-semibold text-base text-brand-green">{title}</h2>
        <p className="text-xs text-brand-muted mt-0.5">{description}</p>
      </div>
      <button
        onClick={onAction}
        className="bg-brand-brown hover:bg-brand-brown-dark text-white text-sm font-semibold px-4 py-2.5 rounded-xl shadow-sm transition shrink-0"
      >
        {actionLabel}
      </button>
    </div>
  )
}
