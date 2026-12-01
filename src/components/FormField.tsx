import type { InputHTMLAttributes, TextareaHTMLAttributes } from 'react'

function Label({ children }: { children: string }) {
  return <label className="block text-xs font-medium text-brand-text-soft mb-1">{children}</label>
}

export function TextField({
  label,
  ...props
}: { label: string } & InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div>
      <Label>{label}</Label>
      <input
        {...props}
        type={props.type ?? 'text'}
        className="w-full border border-brand-input-border rounded-xl p-2.5 bg-white text-sm"
      />
    </div>
  )
}

export function TextAreaField({
  label,
  ...props
}: { label: string } & TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <div>
      <Label>{label}</Label>
      <textarea
        {...props}
        className="w-full border border-brand-input-border rounded-xl p-2.5 bg-white text-sm"
      />
    </div>
  )
}

export function FileField({
  label,
  onFileChange,
}: {
  label: string
  onFileChange: (file: File | null) => void
}) {
  return (
    <div>
      <Label>{label}</Label>
      <input
        type="file"
        accept="image/*"
        className="w-full text-xs text-brand-text-soft"
        onChange={(event) => onFileChange(event.target.files?.[0] ?? null)}
      />
    </div>
  )
}
