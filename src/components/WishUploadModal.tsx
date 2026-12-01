import { useState } from 'react'
import { submitWishItem } from '../api/client'
import { FileField, TextAreaField, TextField } from './FormField'
import { Modal } from './Modal'

export function WishUploadModal({
  onClose,
  onSubmitted,
}: {
  onClose: () => void
  onSubmitted: () => void
}) {
  const [author, setAuthor] = useState('')
  const [relation, setRelation] = useState('')
  const [message, setMessage] = useState('')
  const [file, setFile] = useState<File | null>(null)
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit() {
    if (!author.trim() || !message.trim()) {
      alert('กรุณากรอกชื่อคนอวยพรและข้อความอวยพรครับ')
      return
    }
    setSubmitting(true)
    try {
      await submitWishItem(
        {
          author: author.trim(),
          relation: relation.trim(),
          message: message.trim(),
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
          <h3 className="text-lg font-semibold text-brand-green">💌 อวยพรบ่าวสาว</h3>
          <button onClick={onClose} className="text-brand-muted font-bold px-2">
            ✕
          </button>
        </div>
        <div className="space-y-3">
          <TextField label="ชื่อคนอวยพร *" value={author} onChange={(e) => setAuthor(e.target.value)} placeholder="ชื่อของคุณ" />
          <TextField
            label="ความสัมพันธ์ (ถ้ามี)"
            value={relation}
            onChange={(e) => setRelation(e.target.value)}
            placeholder="เช่น เพื่อนเจ้าบ่าว, เพื่อนเจ้าสาว"
          />
          <TextAreaField
            label="ข้อความอวยพร *"
            rows={4}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="พิมพ์คำอวยพรถึงบ่าวสาว..."
          />
          <FileField label="อัปโหลดรูปภาพประกอบ (ถ้ามี)" onFileChange={setFile} />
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
