import type { SxProps, Theme } from '@mui/material/styles'

/** Style dùng chung cho các ô nhập của form sản phẩm. Để riêng khỏi
 *  formPrimitives.tsx vì file đó chỉ nên export component — export lẫn hằng số
 *  làm hỏng Fast Refresh (react-refresh/only-export-components). */

/** Cột các ô nhập của một thẻ. */
export const FIELDS_SX = { display: 'flex', flexDirection: 'column', gap: '22px' } satisfies SxProps<Theme>

export const HINT_SX = { fontSize: '12px', color: 'var(--brand-slate)' }

/** Nền của ô nhập và ô chọn: chỉ một gạch chân, đổi màu khi được chọn. */
const CONTROL_SX = {
  fontSize: '14.5px',
  color: 'var(--pf-ink)',
  background: 'transparent',
  border: 'none',
  borderBottom: '1.5px solid var(--pf-line)',
  padding: '6px 2px 9px',
  outline: 'none',
  transition: 'border-color 0.2s ease',
  width: '100%',
  '&:focus': { borderBottomColor: 'var(--pf-teal)' },
} satisfies SxProps<Theme>

/** Ô đang báo lỗi phải giữ gạch chân đỏ cả khi đang được gõ, nên phải đè luôn
 *  `&:focus`. Bản CSS cũ không cần vì `.has-error` có độ ưu tiên cao hơn
 *  `:focus`; sang sx thì luật lồng nhau đảo lại. */
const INVALID_SX = {
  borderBottomColor: 'var(--pf-danger)',
  '&:focus': { borderBottomColor: 'var(--pf-danger)' },
} satisfies SxProps<Theme>

export const inputSx = (invalid?: boolean): SxProps<Theme> => {
  const base = { ...CONTROL_SX, '&::placeholder': { color: '#a3adb2' } }
  return invalid ? { ...base, ...INVALID_SX } : base
}

/** Mũi tên đổ xuống vẽ bằng hai nửa gradient — không dùng mũi tên mặc định của
 *  trình duyệt vì mỗi hệ điều hành vẽ một kiểu. */
export const selectSx = (invalid?: boolean): SxProps<Theme> => {
  const base = {
    ...CONTROL_SX,
    appearance: 'none',
    cursor: 'pointer',
    backgroundImage:
      'linear-gradient(45deg, transparent 50%, var(--pf-slate) 50%), linear-gradient(135deg, var(--pf-slate) 50%, transparent 50%)',
    backgroundPosition: 'calc(100% - 4px) 12px, calc(100% - 9px) 12px',
    backgroundSize: '5px 5px, 5px 5px',
    backgroundRepeat: 'no-repeat',
  }
  return invalid ? { ...base, ...INVALID_SX } : base
}
