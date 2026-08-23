import type { ReactNode } from 'react'
import type { UseFormRegisterReturn } from 'react-hook-form'

export function CornerMarks() {
  return (
    <>
      <span className="pf-corner pf-corner--tl" />
      <span className="pf-corner pf-corner--tr" />
      <span className="pf-corner pf-corner--bl" />
      <span className="pf-corner pf-corner--br" />
    </>
  )
}

interface FieldProps {
  label: string
  required?: boolean
  error?: string
  hint?: string
  /** Chiếm trọn chiều ngang thay vì một cột, cho nội dung không phải là ô nhập
   *  đơn lẻ — ví dụ lưới ảnh chọn phiên bản. */
  wide?: boolean
  children: ReactNode
}

export function Field({ label, required, error, hint, wide, children }: FieldProps) {
  return (
    <div className={`pf-field${wide ? ' is-wide' : ''}`}>
      <label className="pf-label">
        {label}
        {required && <span className="pf-req">*</span>}
      </label>
      {children}
      {error ? <span className="pf-error-text">{error}</span> : hint ? <span className="pf-hint">{hint}</span> : null}
    </div>
  )
}

/** Nhận `field` khi giá trị do react-hook-form quản lý, hoặc `checked`/`onChange`
 *  khi nằm ngoài form (ví dụ từng dòng phiên bản). */
type SwitchProps = { field: UseFormRegisterReturn } | { checked: boolean; onChange: (checked: boolean) => void }

export function Switch(props: SwitchProps) {
  return (
    <label className="pf-switch">
      {'field' in props ? (
        <input type="checkbox" {...props.field} />
      ) : (
        <input type="checkbox" checked={props.checked} onChange={(e) => props.onChange(e.target.checked)} />
      )}
      <span className="pf-switch-track">
        <span className="pf-switch-thumb" />
      </span>
    </label>
  )
}
