import { useState } from 'react'
import { submitShopItem } from '../api/client'
import { FileField, TextAreaField, TextField } from './FormField'
import { Modal } from './Modal'

export function ShopUploadModal({
  onClose,
  onSubmitted,
}: {
  onClose: () => void
  onSubmitted: () => void
}) {
  const [name, setName] = useState('')
  const [category, setCategory] = useState('')
  const [desc, setDesc] = useState('')
  const [lineId, setLineId] = useState('')
  const [instagram, setInstagram] = useState('')
  const [orderLink, setOrderLink] = useState('')
  const [file, setFile] = useState<File | null>(null)
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit() {
    if (!name.trim()) {
      alert('กรุณากรอกชื่อร้านหรือธุรกิจครับ')
      return
    }
    setSubmitting(true)
    try {
      await submitShopItem(
        {
          name: name.trim(),
          category: category.trim(),
          desc: desc.trim(),
          lineId: lineId.trim(),
          instagram: instagram.trim(),
          orderLink: orderLink.trim(),
        },
        file,
      )
      onSubmitted()
    } catch (err) {
      alert('อัปโหลดไม่สำเร็จ: ' + (err instanceof Error ? err.message : String(err)))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Modal onClose={onClose}>
      <div className="p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-brand-green">🛍️ ฝากร้าน / ธุรกิจ</h3>
          <button onClick={onClose} className="text-brand-muted font-bold px-2">
            ✕
          </button>
        </div>
        <div className="space-y-3">
          <TextField label="ชื่อร้าน / ชื่อธุรกิจ *" value={name} onChange={(e) => setName(e.target.value)} placeholder="ชื่อร้านหรือแบรนด์" />
          <TextField
            label="ประเภทสินค้า / บริการ"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            placeholder="เช่น คาเฟ่, เสื้อผ้า, คลินิก"
          />
          <TextAreaField
            label="คำอธิบายสั้นๆ ของร้าน"
            rows={3}
            value={desc}
            onChange={(e) => setDesc(e.target.value)}
            placeholder="รายละเอียดสินค้าหรือโปรโมชัน..."
          />
          <div className="grid grid-cols-2 gap-2">
            <TextField label="LINE OA / ID" value={lineId} onChange={(e) => setLineId(e.target.value)} placeholder="@lineid" />
            <TextField label="Instagram" value={instagram} onChange={(e) => setInstagram(e.target.value)} placeholder="ไม่ต้องใส่ @" />
          </div>
          <TextField
            label="Link ติดต่อ / สั่งซื้อ"
            value={orderLink}
            onChange={(e) => setOrderLink(e.target.value)}
            placeholder="https://..."
          />
          <FileField label="อัปโหลดรูปภาพร้าน / สินค้า" onFileChange={setFile} />
        </div>
        <button
          onClick={handleSubmit}
          disabled={submitting}
          className="mt-5 w-full bg-brand-green hover:bg-brand-green-dark disabled:opacity-60 text-white py-2.5 rounded-xl font-semibold transition"
        >
          {submitting ? 'กำลังอัปโหลด...' : 'อัปโหลดขึ้นบอร์ด'}
        </button>
      </div>
    </Modal>
  )
}
