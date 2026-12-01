import { useState } from 'react'
import { EmptyState } from '../components/EmptyState'
import { ErrorNotice, Loader } from '../components/Loader'
import { ProfileModal } from '../components/ProfileModal'
import { SectionHeader } from '../components/SectionHeader'
import { SingleCard } from '../components/SingleCard'
import { SingleUploadModal } from '../components/SingleUploadModal'
import { useDashboard } from '../context/DashboardContext'

export function SinglesPage() {
  const { data, loading, error, refresh } = useDashboard()
  const [showUpload, setShowUpload] = useState(false)
  const [openProfileIndex, setOpenProfileIndex] = useState<number | null>(null)

  if (loading) return <Loader text="กำลังดึงข้อมูลจาก Google Sheet..." />
  if (error) return <ErrorNotice message={error} />

  return (
    <div className="space-y-4">
      <SectionHeader
        title="รวมตัวคนโสดในงาน"
        description="อยากทำความรู้จักเพื่อนใหม่ในงาน กดเพิ่มโปรไฟล์และอัปโหลดรูปได้เลย"
        actionLabel="+ สมัครรวมตัวคนโสด"
        onAction={() => setShowUpload(true)}
      />
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5">
        {data.singles.length ? (
          data.singles.map((profile, idx) => (
            <SingleCard key={idx} profile={profile} onOpenProfile={() => setOpenProfileIndex(idx)} />
          ))
        ) : (
          <EmptyState text="ยังไม่มีข้อมูลผู้เข้าร่วมกิจกรรมคนโสด" />
        )}
      </div>

      {showUpload && (
        <SingleUploadModal
          onClose={() => setShowUpload(false)}
          onSubmitted={() => {
            setShowUpload(false)
            refresh()
          }}
        />
      )}
      {openProfileIndex !== null && data.singles[openProfileIndex] && (
        <ProfileModal profile={data.singles[openProfileIndex]} onClose={() => setOpenProfileIndex(null)} />
      )}
    </div>
  )
}
