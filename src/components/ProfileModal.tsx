import type { SingleProfile } from '../types'
import { Modal } from './Modal'

const INFO_ROWS: Array<{ label: string; key: keyof SingleProfile }> = [
  { label: 'ความสัมพันธ์กับบ่าวสาว', key: 'relation' },
  { label: 'Facebook', key: 'facebook' },
  { label: 'Instagram', key: 'instagram' },
  { label: 'LINE ID', key: 'lineId' },
  { label: 'สนใจทำความรู้จักกับ', key: 'lookingFor' },
  { label: 'โสดมาแล้ว', key: 'singleDuration' },
  { label: 'กำลังมองหาความสัมพันธ์แบบ', key: 'relGoal' },
  { label: 'สิ่งที่มองหาในความสัมพันธ์', key: 'lookingInRel' },
  { label: 'งานอดิเรก', key: 'hobbies' },
  { label: 'บุคลิก', key: 'personality' },
  { label: 'Green Flags ของตัวเอง', key: 'greenFlags' },
  { label: 'First Date ที่อยากไป', key: 'firstDate' },
  { label: 'Love Language', key: 'loveLanguage' },
  { label: 'ช่องทางที่อยากให้ติดต่อ', key: 'preferredContact' },
]

export function ProfileModal({ profile, onClose }: { profile: SingleProfile; onClose: () => void }) {
  const rows = INFO_ROWS.filter((row) => profile[row.key])
  const extraPhotos = (profile.photos ?? []).slice(1) // [0] is already the header image

  return (
    <Modal onClose={onClose} maxWidth="max-w-lg">
      <div className="relative">
        {profile.mainPhoto && (
          <img src={profile.mainPhoto} className="w-full max-h-80 object-cover bg-brand-empty" />
        )}
        <button
          onClick={onClose}
          className="absolute top-3 right-3 bg-black/60 text-white w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold"
        >
          ✕
        </button>
      </div>
      <div className="p-5 space-y-4">
        <div>
          <h2 className="text-xl font-semibold text-brand-green">
            {profile.nickname} {profile.age && <span className="text-base font-normal text-brand-muted-2">({profile.age} ปี)</span>}
          </h2>
          <p className="text-xs text-brand-muted mt-0.5">
            {[profile.gender, profile.job, profile.province].filter(Boolean).join(' • ')}
          </p>
        </div>
        {profile.bio && (
          <div className="bg-brand-chip p-3.5 rounded-xl text-sm text-brand-ink">“{profile.bio}”</div>
        )}
        <div className="space-y-2.5 text-xs">
          {rows.map((row) => (
            <div key={row.key} className="border-b border-brand-divider pb-2">
              <div className="text-brand-brown font-semibold">{row.label}</div>
              <div className="text-brand-ink mt-0.5 whitespace-pre-line">{profile[row.key]}</div>
            </div>
          ))}
        </div>
        {extraPhotos.length > 0 && (
          <div>
            <div className="text-xs text-brand-brown font-semibold mb-1.5">รูปภาพเพิ่มเติม</div>
            <div className="grid grid-cols-3 gap-2">
              {extraPhotos.map((src, i) => (
                <img key={i} src={src} loading="lazy" className="w-full aspect-square object-cover rounded-lg bg-brand-empty" />
              ))}
            </div>
          </div>
        )}
        {profile.hobbyPhoto && (
          <div>
            <div className="text-xs text-brand-brown font-semibold mb-1.5">รูปภาพขณะทำงานอดิเรก</div>
            <img src={profile.hobbyPhoto} className="w-full max-h-64 object-cover rounded-xl bg-brand-empty" />
          </div>
        )}
      </div>
    </Modal>
  )
}
