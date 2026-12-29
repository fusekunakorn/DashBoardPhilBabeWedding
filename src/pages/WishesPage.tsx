import { useState } from 'react'
import { EmptyState } from '../components/EmptyState'
import { GiftQrCard } from '../components/GiftQrCard'
import { PhotoLinksCard } from '../components/PhotoLinksCard'
import { ErrorNotice, Loader } from '../components/Loader'
import { SectionHeader } from '../components/SectionHeader'
import { WishCard } from '../components/WishCard'
import { WishUploadModal } from '../components/WishUploadModal'
import { useDashboard } from '../context/DashboardContext'

export function WishesPage() {
  const { data, loading, error, refresh } = useDashboard()
  const [showUpload, setShowUpload] = useState(false)

  if (loading) return <Loader text="กำลังดึงข้อมูลจาก Google Sheet..." />
  if (error) return <ErrorNotice message={error} />

  return (
    <div className="space-y-4">
      <SectionHeader
        title="ส่งคำอวยพรให้บ่าวสาว"
        description="พิมพ์คำอวยพร ใส่ชื่อ และแนบรูปภาพ (ถ้ามี) แล้วกดอัปโหลดขึ้นบอร์ดได้เลย"
        actionLabel="✍️ อวยพร"
        onAction={() => setShowUpload(true)}
      />
      <PhotoLinksCard />
      <GiftQrCard />
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {data.wishes.length ? (
          data.wishes.map((wish, idx) => <WishCard key={idx} wish={wish} />)
        ) : (
          <EmptyState text="ยังไม่มีคำอวยพร กดปุ่ม “✍️ อวยพร” ด้านบนเพื่อส่งคำอวยพรคนแรกได้เลย" />
        )}
      </div>

      {showUpload && (
        <WishUploadModal
          onClose={() => setShowUpload(false)}
          onSubmitted={() => {
            setShowUpload(false)
            refresh()
          }}
        />
      )}
    </div>
  )
}
