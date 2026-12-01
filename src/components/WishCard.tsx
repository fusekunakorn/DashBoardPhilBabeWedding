import type { WishItem } from '../types'

export function WishCard({ wish }: { wish: WishItem }) {
  return (
    <div className="bg-white rounded-2xl p-5 shadow-sm border border-brand-border flex flex-col justify-between">
      <div>
        <div className="flex items-center justify-between gap-2 mb-2">
          <span className="font-semibold text-brand-green text-base">{wish.author}</span>
          {wish.relation && (
            <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-brand-chip text-brand-muted font-medium shrink-0">
              {wish.relation}
            </span>
          )}
        </div>
        <p className="text-sm text-brand-ink leading-relaxed whitespace-pre-line">“{wish.message}”</p>
      </div>
      {wish.image && (
        <img
          src={wish.image}
          alt={`รูปอวยพรจาก ${wish.author}`}
          loading="lazy"
          className="mt-4 w-full max-h-64 object-cover rounded-xl bg-brand-empty"
        />
      )}
    </div>
  )
}
