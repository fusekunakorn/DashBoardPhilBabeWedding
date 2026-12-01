export interface EncodedFile {
  base64: string
  name: string
  mime: string
}

/** Reads a File into a data-URL base64 string, ready to ship as JSON. */
export function readFileAsBase64(file: File | null | undefined): Promise<EncodedFile> {
  return new Promise((resolve, reject) => {
    if (!file) {
      resolve({ base64: '', name: '', mime: '' })
      return
    }
    const reader = new FileReader()
    reader.onload = () => resolve({ base64: String(reader.result), name: file.name, mime: file.type })
    reader.onerror = () => reject(reader.error ?? new Error('อ่านไฟล์ไม่สำเร็จ'))
    reader.readAsDataURL(file)
  })
}
