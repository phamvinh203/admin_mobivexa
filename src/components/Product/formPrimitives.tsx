import { cloneElement, isValidElement, useId, type ReactElement, type ReactNode } from 'react'
import type { UseFormRegisterReturn } from 'react-hook-form'
import MuiSwitch from '@mui/material/Switch'
import Box from '@mui/material/Box'
import type { SxProps, Theme } from '@mui/material/styles'
import { HINT_SX } from './formStyles'

const ERROR_TEXT_SX = { fontSize: '12px', color: 'var(--brand-danger)' }

/** Vạch góc kiểu bản vẽ kỹ thuật, đè lên viền thẻ nên lệch ra ngoài 1px. */
const CORNERS = [
  { top: '-1px', left: '-1px', borderTop: '2px solid var(--brand-teal)', borderLeft: '2px solid var(--brand-teal)' },
  { top: '-1px', right: '-1px', borderTop: '2px solid var(--brand-teal)', borderRight: '2px solid var(--brand-teal)' },
  { bottom: '-1px', left: '-1px', borderBottom: '2px solid var(--brand-teal)', borderLeft: '2px solid var(--brand-teal)' },
  { bottom: '-1px', right: '-1px', borderBottom: '2px solid var(--brand-teal)', borderRight: '2px solid var(--brand-teal)' },
]

/** Một thẻ nội dung của form: khung, vạch góc, tiêu đề và đường kẻ chạy hết phần
 *  còn lại của hàng.
 *
 *  Dùng token `--brand-*` (nạp toàn cục từ index.css) chứ không phải bí danh
 *  `--pf-*` của productForm.css — primitives này còn được các dialog trên trang
 *  danh sách dùng, nơi productForm.css không được nạp. */
export function SectionCard({
  title,
  delay = 0,
  compact = false,
  children,
}: {
  title: ReactNode
  /** Độ trễ hiệu ứng hiện dần, để các thẻ không ập vào cùng lúc. */
  delay?: number
  /** Bản gọn cho dialog thêm/sửa: bớt đệm, tiêu đề nhỏ, bỏ vạch góc. */
  compact?: boolean
  children: ReactNode
}) {
  return (
    <Box
      component="section"
      className="pf-animate"
      style={{ animationDelay: `${delay}ms` }}
      sx={{
        position: 'relative',
        background: '#ffffff',
        border: '1px solid var(--brand-line)',
        padding: compact ? '22px 24px 26px' : '30px 32px 34px',
      }}
    >
      {!compact &&
        CORNERS.map((corner, i) => (
          <Box
            key={i}
            component="span"
            sx={{ position: 'absolute', width: '13px', height: '13px', pointerEvents: 'none', ...corner }}
          />
        ))}

      <Box sx={{ display: 'flex', alignItems: 'baseline', gap: '14px', marginBottom: compact ? '16px' : '24px' }}>
        <Box
          component="h2"
          sx={{
            fontSize: compact ? '15px' : '22px',
            fontWeight: compact ? 600 : 500,
            margin: 0,
            color: 'var(--brand-ink)',
            flexShrink: 0,
          }}
        >
          {title}
        </Box>
        <Box component="span" sx={{ flex: 1, height: '1px', background: 'var(--brand-line-soft)' }} />
      </Box>

      {children}
    </Box>
  )
}

interface FieldProps {
  label: string
  required?: boolean
  error?: string
  hint?: string
  /** Tự cung cấp id khi ô nhập không phải là phần tử DOM gắn được id (ví dụ
   *  trình soạn thảo rich text) — label sẽ trỏ `htmlFor` về id này thay vì tự sinh. */
  htmlFor?: string
  /** Chiếm trọn chiều ngang thay vì một cột, cho nội dung không phải là ô nhập
   *  đơn lẻ — ví dụ lưới ảnh chọn phiên bản. */
  wide?: boolean
  children: ReactNode
}

const LABEL_SX = {
  fontSize: '12px',
  letterSpacing: '0.09em',
  textTransform: 'uppercase',
  color: 'var(--brand-slate)',
} satisfies SxProps<Theme>

/** Ô nhập là phần tử DOM (trực tiếp hoặc bọc qua `Box component="..."`) thì
 *  label tự liên kết được; component lạ (rich text editor) thì không đụng tới. */
const CONTROL_TAGS = ['input', 'select', 'textarea']

function isFormControl(child: ReactNode): child is ReactElement {
  if (!isValidElement(child)) return false
  if (typeof child.type === 'string') return CONTROL_TAGS.includes(child.type)
  if (child.type === Box) {
    const component = (child.props as { component?: unknown }).component
    return typeof component === 'string' && CONTROL_TAGS.includes(component)
  }
  return false
}

export function Field({ label, required, error, hint, htmlFor, wide, children }: FieldProps) {
  const autoId = useId()
  const controlId = htmlFor ?? autoId
  // Lỗi và gợi ý dùng chung một id mô tả — tại một thời điểm chỉ một trong hai
  // được render nên không xung đột aria-describedby.
  const describedById = error || hint ? `${controlId}-desc` : undefined

  let control = children
  if (isFormControl(children)) {
    control = cloneElement(children as ReactElement<{ id?: string; 'aria-invalid'?: boolean; 'aria-describedby'?: string }>, {
      id: controlId,
      ...(error ? { 'aria-invalid': true } : {}),
      ...(describedById ? { 'aria-describedby': describedById } : {}),
    })
  }

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        gap: '7px',
        // Chỉ có tác dụng khi ô nằm trong lưới nhiều cột (FIELDS_SX ở
        // variantStyles.ts); trong cột dọc của FIELDS_SX thì vô hại.
        ...(wide ? { gridColumn: '1 / -1' } : {}),
      }}
    >
      <Box component="label" htmlFor={controlId} sx={LABEL_SX}>
        {label}
        {required && (
          <Box component="span" sx={{ color: 'var(--brand-danger)', marginLeft: '3px' }}>
            *
          </Box>
        )}
      </Box>
      {control}
      {error ? (
        // role="alert" để screen reader đọc ngay lỗi khi xuất hiện, không cần
        // đợi người dùng tab qua ô kế tiếp.
        <Box component="span" id={describedById} role="alert" sx={ERROR_TEXT_SX}>
          {error}
        </Box>
      ) : hint ? (
        <Box component="span" id={describedById} sx={HINT_SX}>
          {hint}
        </Box>
      ) : null}
    </Box>
  )
}

/** Nhận `field` khi giá trị do react-hook-form quản lý, hoặc `checked`/`onChange`
 *  khi nằm ngoài form (ví dụ từng dòng phiên bản). */
type SwitchProps = { field: UseFormRegisterReturn } | { checked: boolean; onChange: (checked: boolean) => void }

/** Giữ nguyên kích thước của bản CSS cũ (track 36×20, thumb 16) để không xô lệch
 *  các dòng đang dùng. Khác một điểm có chủ đích: bản cũ giấu ô checkbox bằng
 *  `opacity: 0; width: 0; height: 0` mà không có style `:focus` nào, nên tab bàn
 *  phím tới công tắc là mất hẳn dấu focus. MUI vẽ vòng focus qua `.Mui-focusVisible`. */
const switchSx = {
  width: 36,
  height: 20,
  padding: 0,
  '& .MuiSwitch-switchBase': {
    padding: '2px',
    color: '#fff',
    '&:hover': { backgroundColor: 'transparent' },
    '&.Mui-checked': {
      transform: 'translateX(16px)',
      color: '#fff',
      '& + .MuiSwitch-track': { backgroundColor: 'var(--brand-teal)', opacity: 1 },
    },
  },
  // Khai hai lần cho chắc: class `Mui-focusVisible` do MUI tự phát hiện, còn
  // `:focus-visible` là do trình duyệt quyết định. Chỉ cần một trong hai khớp là
  // người dùng bàn phím thấy được mình đang đứng ở đâu.
  '& .MuiSwitch-switchBase.Mui-focusVisible + .MuiSwitch-track, &:has(.MuiSwitch-input:focus-visible) .MuiSwitch-track':
    {
      boxShadow: '0 0 0 2px #ffffff, 0 0 0 4px var(--brand-teal)',
    },
  '& .MuiSwitch-thumb': {
    width: 16,
    height: 16,
    boxShadow: '0 1px 2px rgba(0, 0, 0, 0.25)',
  },
  '& .MuiSwitch-track': {
    borderRadius: 100,
    backgroundColor: 'var(--brand-line)',
    opacity: 1,
  },
}

export function Switch(props: SwitchProps) {
  if ('field' in props) {
    // `register()` trả về `ref` phải gắn vào chính ô input; spread thẳng thì React
    // hiểu là ref của component và nó rơi vào phần tử gốc (một <span>), khiến
    // react-hook-form mất liên lạc với ô nhập.
    const { ref, ...field } = props.field
    return <MuiSwitch {...field} slotProps={{ input: { ref } }} disableRipple sx={switchSx} />
  }
  return (
    <MuiSwitch
      checked={props.checked}
      onChange={(e) => props.onChange(e.target.checked)}
      disableRipple
      sx={switchSx}
    />
  )
}
