import type { SingleProfile } from '../types'

export function SingleCard({ profile, onOpenProfile }: { profile: SingleProfile; onOpenProfile: () => void }) {
  return (
    <div className="bg-white rounded-2xl overflow-hidden shadow-sm border border-brand-border flex flex-col">
      <div className="relative">
        {profile.mainPhoto ? (
          <img
            src={profile.mainPhoto}
            alt={profile.nickname}
            loading="lazy"
            className="w-full aspect-square object-cover bg-brand-empty"
          />
        ) : (
          <div className="w-full aspect-square flex items-center justify-center bg-brand-empty text-brand-muted-2 text-xs">
            ไม่มีรูปภาพ
          </div>
        )}
        {profile.relation && (
          <span className="absolute top-3 left-3 bg-brand-green/90 text-white text-[11px] px-2.5 py-1 rounded-full">
            {profile.relation}
          </span>
        )}
      </div>
      <div className="p-4 flex-1 flex flex-col justify-between">
        <div>
          <div className="flex items-baseline justify-between gap-2">
            <h3 className="font-semibold text-lg text-brand-green">
              {profile.nickname}{' '}
              {profile.age && <span className="text-sm font-normal text-brand-muted-2">({profile.age})</span>}
            </h3>
            <span className="text-xs text-brand-brown font-medium">{profile.gender}</span>
          </div>
          {(profile.job || profile.province) && (
            <p className="text-xs text-brand-muted mt-0.5">
              {[profile.job, profile.province].filter(Boolean).join(' • ')}
            </p>
          )}
          {profile.bio && (
            <p className="text-xs text-brand-ink mt-2.5 line-clamp-3 leading-relaxed">“{profile.bio}”</p>
          )}
        </div>
        <div className="mt-4 pt-3 border-t border-brand-divider flex gap-2">
          <button
            onClick={onOpenProfile}
            className="flex-1 bg-brand-chip hover:bg-brand-chip-dark text-brand-green text-xs py-2 px-3 rounded-lg font-semibold transition"
          >
            ดูโปรไฟล์เต็ม
          </button>
          {profile.instagram && (
            <a
              href={`https://instagram.com/${encodeURIComponent(profile.instagram)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-brand-brown hover:bg-brand-brown-dark text-white text-xs py-2 px-3 rounded-lg font-medium transition"
            >
              IG
            </a>
          )}
        </div>
      </div>
    </div>
  )
}
