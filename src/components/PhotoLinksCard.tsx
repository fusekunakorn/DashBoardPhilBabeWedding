const PHOTO_GROUPS = [
  {
    title: 'ทีมช่างภาพหลัก',
    links: [
      { label: '📸 รูปทั้งหมด', credit: 'Sasori Studio', url: 'https://drive.google.com/drive/folders/1IzfS-l1Id4rrcZBgM4DyisHpuDo10_P0' },
      { label: '✨ รูปไฮไลท์', credit: 'Sasori Studio', url: 'https://photos.app.goo.gl/WhjdGPMa9us5fwmA8' },
      { label: '🎞️ รูปฟิล์ม', credit: 'Sasori Studio', url: 'https://drive.google.com/drive/folders/1iMsaoJRrjOD3VE6f2E7QtULCf2PGAEst?usp=drive_link' },
    ],
  },
  {
    title: 'ช่างภาพถ่ายผู้ใหญ่',
    links: [
      { label: '👨‍👩‍👧 รูปผู้ใหญ่', credit: 'พี่เซ้นท์ Saintsitive.st', url: 'https://drive.google.com/drive/folders/1eMsUaxL3qXXg0sfXsf70oUmu7tWvqa2i?usp=sharing' },
    ],
  },
  {
    title: 'จากเพื่อนที่มาร่วมงาน',
    links: [
      { label: '💐 รูปจากเพื่อน', credit: 'pockygallery', url: 'https://photos.app.goo.gl/oDX3g4TxwZyM8NsA8' },
      { label: '💐 รูปจากเพื่อน', credit: 'donthrdn', url: 'https://drive.google.com/drive/folders/1jf3t53G2yNQQSPU0OzZtcHYiINNm-bzH' },
    ],
  },
]

export function PhotoLinksCard() {
  return (
    <div className="bg-white rounded-2xl p-4 sm:p-5 border border-brand-border shadow-sm space-y-4">
      <div className="text-center">
        <h2 className="font-semibold text-base text-brand-green">📷 รับรูปงานแต่ง</h2>
        <p className="text-xs text-brand-muted mt-0.5">#PhilFoundHisBabe #071226</p>
      </div>
      {PHOTO_GROUPS.map((group) => (
        <div key={group.title} className="space-y-2">
          <h3 className="text-xs font-semibold text-brand-muted">{group.title}</h3>
          {group.links.map((link) => (
            <a
              key={link.url}
              href={link.url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-between gap-3 rounded-xl bg-brand-chip hover:bg-brand-chip-dark px-4 py-3 transition"
            >
              <span className="min-w-0">
                <span className="block text-sm font-semibold text-brand-green">{link.label}</span>
                <span className="block text-xs text-brand-muted">เครดิต: {link.credit}</span>
              </span>
              <span className="text-brand-brown text-sm font-semibold shrink-0">เปิด ↗</span>
            </a>
          ))}
        </div>
      ))}
    </div>
  )
}
