import { useState } from 'react'
import { submitSingleProfile } from '../api/client'
import { FileField, TextAreaField, TextField } from './FormField'
import { Modal } from './Modal'

export function SingleUploadModal({
  onClose,
  onSubmitted,
}: {
  onClose: () => void
  onSubmitted: () => void
}) {
  const [nickname, setNickname] = useState('')
  const [age, setAge] = useState('')
  const [gender, setGender] = useState('')
  const [relation, setRelation] = useState('')
  const [instagram, setInstagram] = useState('')
  const [lineId, setLineId] = useState('')
  const [bio, setBio] = useState('')
  const [file, setFile] = useState<File | null>(null)
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit() {
    if (!nickname.trim()) {
      alert('กรุณากรอกชื่อเล่นครับ')
      return
    }
    setSubmitting(true)
    try {
      await submitSingleProfile(
        {
          nickname: nickname.trim(),
          age: age.trim(),
          gender: gender.trim(),
          relation: relation.trim(),
          instagram: instagram.trim(),
          lineId: lineId.trim(),
          bio: bio.trim(),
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
          <h3 className="text-lg font-semibold text-brand-green">🥂 สมัครรวมตัวคนโสด</h3>
          <button onClick={onClose} className="text-brand-muted font-bold px-2">
            ✕
          </button>
        </div>
        <div className="space-y-3">
          <TextField label="ชื่อเล่น *" value={nickname} onChange={(e) => setNickname(e.target.value)} placeholder="ชื่อเล่น" />
          <div className="grid grid-cols-2 gap-2">
            <TextField label="อายุ" value={age} onChange={(e) => setAge(e.target.value)} placeholder="เช่น 28" />
            <TextField label="เพศ" value={gender} onChange={(e) => setGender(e.target.value)} placeholder="เช่น ชาย / หญิง" />
          </div>
          <TextField
            label="ความสัมพันธ์กับบ่าวสาว"
            value={relation}
            onChange={(e) => setRelation(e.target.value)}
            placeholder="เช่น เพื่อนเจ้าบ่าว, เพื่อนเจ้าสาว"
          />
          <div className="grid grid-cols-2 gap-2">
            <TextField label="Instagram" value={instagram} onChange={(e) => setInstagram(e.target.value)} placeholder="ไม่ต้องใส่ @" />
            <TextField label="LINE ID" value={lineId} onChange={(e) => setLineId(e.target.value)} placeholder="LINE ID" />
          </div>
          <TextAreaField
            label="แนะนำตัวสั้นๆ / สิ่งที่มองหา"
            rows={3}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            placeholder="แนะนำตัวสั้นๆ..."
          />
          <FileField label="อัปโหลดรูปภาพ *" onFileChange={setFile} />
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
