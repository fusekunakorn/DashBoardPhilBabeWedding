export function Loader({ text = 'กำลังโหลดข้อมูล...' }: { text?: string }) {
  return (
    <div className="text-center py-20 text-brand-muted px-4">
      <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-brand-green mx-auto mb-3" />
      <p>{text}</p>
    </div>
  )
}

export function ErrorNotice({ message }: { message: string }) {
  return (
    <div className="text-center py-20 px-4">
      <p className="text-red-700 text-sm">เกิดข้อผิดพลาด: {message}</p>
    </div>
  )
}
