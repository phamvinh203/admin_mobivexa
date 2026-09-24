import type { ReactNode } from 'react'
import type { UseFormRegisterReturn } from 'react-hook-form'
import MuiSwitch from '@mui/material/Switch'
import Box from '@mui/material/Box'
import type { SxProps, Theme } from '@mui/material/styles'
import { HINT_SX } from './formStyles'

const ERROR_TEXT_SX = { fontSize: '11.5px', color: 'var(--pf-danger)' }

/** Vạch góc kiểu bản vẽ kỹ thuật, đè lên viền thẻ nên lệch ra ngoài 1px. */
const CORNERS = [
  { top: '-1px', left: '-1px', borderTop: '2px solid var(--pf-teal)', borderLeft: '2px solid var(--pf-teal)' },
  { top: '-1px', right: '-1px', borderTop: '2px solid var(--pf-teal)', borderRight: '2px solid var(--pf-teal)' },
  { bottom: '-1px', left: '-1px', borderBottom: '2px solid var(--pf-teal)', borderLeft: '2px solid var(--pf-teal)' },
  { bottom: '-1px', right: '-1px', borderBottom: '2px solid var(--pf-teal)', borderRight: '2px solid var(--pf-teal)' },
]

/** Một thẻ nội dung của form sản phẩm: khung, vạch góc, tiêu đề và đường kẻ chạy
 *  hết phần còn lại của hàng.
 *
 *  Gộp lại thành một component vì năm mảnh đó luôn đi cùng nhau — trước đây mỗi
 *  mục phải chép lại đúng năm dòng JSX ấy, sáu mục là sáu lần chép. */
export function SectionCard({
  title,
  delay,
  children,
}: {
  title: ReactNode
  /** Độ trễ hiệu ứng hiện dần, để các thẻ không ập vào cùng lúc. */
  delay: number
  children: ReactNode
}) {
  return (
    <Box
      component="section"
      className="pf-animate"
      style={{ animationDelay: `${delay}ms` }}
      sx={{
        position: 'relative',
        background: 'var(--pf-card)',
        border: '1px solid var(--pf-line)',
        padding: '30px 32px 34px',
      }}
    >
      {CORNERS.map((corner, i) => (
        <Box
          key={i}
          component="span"
          sx={{ position: 'absolute', width: '13px', height: '13px', pointerEvents: 'none', ...corner }}
        />
      ))}

      <Box sx={{ display: 'flex', alignItems: 'baseline', gap: '14px', marginBottom: '24px' }}>
        <Box
          component="h2"
          sx={{ fontSize: '22px', fontWeight: 500, margin: 0, color: 'var(--pf-ink)', flexShrink: 0 }}
        >
          {title}
        </Box>
        <Box component="span" sx={{ flex: 1, height: '1px', background: 'var(--pf-line-soft)' }} />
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
  /** Chiếm trọn chiều ngang thay vì một cột, cho nội dung không phải là ô nhập
   *  đơn lẻ — ví dụ lưới ảnh chọn phiên bản. */
  wide?: boolean
  children: ReactNode
}

const LABEL_SX = {
  fontSize: '10.5px',
  letterSpacing: '0.09em',
  textTransform: 'uppercase',
  color: 'var(--pf-slate)',
} satisfies SxProps<Theme>

export function Field({ label, required, error, hint, wide, children }: FieldProps) {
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
      <Box component="label" sx={LABEL_SX}>
        {label}
        {required && (
          <Box component="span" sx={{ color: 'var(--pf-danger)', marginLeft: '3px' }}>
            *
          </Box>
        )}
      </Box>
      {children}
      {error ? (
        <Box component="span" sx={ERROR_TEXT_SX}>
          {error}
        </Box>
      ) : hint ? (
        <Box component="span" sx={HINT_SX}>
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
      '& + .MuiSwitch-track': { backgroundColor: 'var(--pf-teal)', opacity: 1 },
    },
  },
  // Khai hai lần cho chắc: class `Mui-focusVisible` do MUI tự phát hiện, còn
  // `:focus-visible` là do trình duyệt quyết định. Chỉ cần một trong hai khớp là
  // người dùng bàn phím thấy được mình đang đứng ở đâu.
  '& .MuiSwitch-switchBase.Mui-focusVisible + .MuiSwitch-track, &:has(.MuiSwitch-input:focus-visible) .MuiSwitch-track':
    {
      boxShadow: '0 0 0 2px var(--pf-card), 0 0 0 4px var(--pf-teal)',
    },
  '& .MuiSwitch-thumb': {
    width: 16,
    height: 16,
    boxShadow: '0 1px 2px rgba(0, 0, 0, 0.25)',
  },
  '& .MuiSwitch-track': {
    borderRadius: 100,
    backgroundColor: 'var(--pf-line)',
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
