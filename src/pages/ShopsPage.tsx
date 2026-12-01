import { useState } from 'react'
import { EmptyState } from '../components/EmptyState'
import { ErrorNotice, Loader } from '../components/Loader'
import { SectionHeader } from '../components/SectionHeader'
import { ShopCard } from '../components/ShopCard'
import { ShopUploadModal } from '../components/ShopUploadModal'
import { useDashboard } from '../context/DashboardContext'

export function ShopsPage() {
  const { data, loading, error, refresh } = useDashboard()
  const [showUpload, setShowUpload] = useState(false)

  if (loading) return <Loader text="กำลังดึงข้อมูลจาก Google Sheet..." />
  if (error) return <ErrorNotice message={error} />

  return (
    <div className="space-y-4">
      <SectionHeader
        title="ฝากร้าน / แนะนำธุรกิจ"
        description="แขกผู้มาร่วมงานสามารถฝากร้านค้า บริการ หรือช่องทางติดต่อพร้อมรูปภาพได้"
        actionLabel="+ ฝากร้าน / ธุรกิจ"
        onAction={() => setShowUpload(true)}
      />
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        {data.shops.length ? (
          data.shops.map((shop, idx) => <ShopCard key={idx} shop={shop} />)
        ) : (
          <EmptyState text="ยังไม่มีร้านค้าที่ฝากไว้" />
        )}
      </div>

      {showUpload && (
        <ShopUploadModal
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
