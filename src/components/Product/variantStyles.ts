import type { SxProps, Theme } from '@mui/material/styles'

/** Style của trình sửa phiên bản. Tách khỏi component vì riêng phần này đã dài
 *  bằng cả một file, để lẫn vào JSX thì không đọc được nữa. */

export const LIST_SX = { display: 'flex', flexDirection: 'column', gap: '14px' } satisfies SxProps<Theme>

export const ROW_SX = {
  border: '1px solid var(--pf-line)',
  padding: '13px 16px 17px',
  transition: 'border-color 0.15s ease',
  '&:hover': { borderColor: 'rgba(16, 19, 22, 0.26)' },
} satisfies SxProps<Theme>

/** Dòng chưa lưu: viền đứt teal để phân biệt với dòng đã nằm trên server.
 *
 *  Phải khai lại cả `&:hover`, không thì viền teal bị màu hover của ROW_SX đè
 *  mất. Bản CSS cũ không gặp chuyện này vì `.is-pending` và `:hover` cùng độ ưu
 *  tiên nên cái đứng sau thắng — chuyển sang sx thì luật lồng nhau đảo lại. */
export const ROW_PENDING_SX = {
  ...ROW_SX,
  borderStyle: 'dashed',
  borderColor: 'var(--pf-teal)',
  '&:hover': { borderColor: 'var(--pf-teal)' },
} satisfies SxProps<Theme>

export const ROW_HEAD_SX = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: '12px',
  flexWrap: 'wrap',
  paddingBottom: '11px',
  marginBottom: '14px',
  borderBottom: '1px dotted var(--pf-line)',
} satisfies SxProps<Theme>

export const SUMMARY_SX = {
  display: 'flex',
  alignItems: 'baseline',
  gap: '9px',
  flexWrap: 'wrap',
  minWidth: 0,
} satisfies SxProps<Theme>

/** Ảnh và chấm màu ở đầu dòng tóm tắt: cuộn qua là biết dòng nào ứng với màu
 *  nào, kể cả khi dòng đang đóng. */
export const THUMB_SX = {
  alignSelf: 'center',
  flex: '0 0 auto',
  width: '26px',
  height: '26px',
  objectFit: 'cover',
  border: '1px solid var(--pf-line)',
} satisfies SxProps<Theme>

export const DOT_SX = {
  alignSelf: 'center',
  flex: '0 0 auto',
  width: '10px',
  height: '10px',
  borderRadius: '50%',
  border: '1px solid var(--pf-line)',
} satisfies SxProps<Theme>

export const INDEX_SX = { fontSize: '10.5px', letterSpacing: '0.08em', color: 'var(--pf-teal-dark)' }
export const SALE_SX = { fontSize: '14px', fontWeight: 600, color: 'var(--pf-ink)' }
export const ORIGINAL_SX = { fontSize: '11px', color: 'var(--pf-slate)', textDecoration: 'line-through' }
export const DISCOUNT_SX = {
  fontSize: '10px',
  color: 'var(--pf-gold)',
  border: '1px solid var(--pf-gold)',
  padding: '1px 5px',
  borderRadius: '100px',
} satisfies SxProps<Theme>

/** Màu cảnh báo tồn kho: hết hàng đỏ, sắp hết vàng, còn lại thì xám. */
export const stockSx = (stock: number) => ({
  fontSize: '10.5px',
  color: stock === 0 ? 'var(--pf-danger)' : stock <= 5 ? 'var(--pf-gold)' : 'var(--pf-slate)',
})

export const ROW_ACTIONS_SX = { display: 'flex', alignItems: 'center', gap: '12px', flexShrink: 0 }

/** auto-fit theo bề rộng thật của cột, không theo viewport — cột trái co lại khi
 *  sidebar chiếm chỗ nên media query theo viewport sẽ tính sai số cột. */
export const FIELDS_SX = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit, minmax(136px, 1fr))',
  gap: '16px 18px',
} satisfies SxProps<Theme>

export const IMAGE_FIELD_SX = { display: 'flex', alignItems: 'center', gap: '12px' }
export const IMAGE_META_SX = {
  display: 'flex',
  alignItems: 'center',
  gap: '8px',
  flexWrap: 'wrap',
  minWidth: 0,
} satisfies SxProps<Theme>

/** Ô xem trước trên dòng: khung vuông 54px, viền đứt khi chưa chọn ảnh. */
const IMAGE_BOX_SX = {
  position: 'relative',
  flex: '0 0 auto',
  width: '54px',
  height: '54px',
  overflow: 'hidden',
  border: '1px solid var(--pf-line)',
  background: '#fff',
  '& img': { display: 'block', width: '100%', height: '100%', objectFit: 'cover' },
} satisfies SxProps<Theme>

export const IMAGE_PICKED_SX = { ...IMAGE_BOX_SX, borderColor: 'var(--pf-teal)' }
export const IMAGE_NONE_SX = {
  ...IMAGE_BOX_SX,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  borderStyle: 'dashed',
  color: 'var(--pf-slate)',
  fontSize: '12px',
} satisfies SxProps<Theme>

/** Nhãn góc dưới-trái trên ô ảnh. */
const TAG_BASE_SX = {
  position: 'absolute',
  left: 0,
  bottom: 0,
  background: 'var(--pf-ink)',
  color: '#fff',
  letterSpacing: '0.06em',
} satisfies SxProps<Theme>

export const IMAGE_TAG_SX = { ...TAG_BASE_SX, padding: '1px 4px', fontSize: '7.5px' }
export const PICKER_TAG_SX = { ...TAG_BASE_SX, padding: '2px 6px', fontSize: '8px' }

/** Ô nhỏ hơn lưới ảnh sản phẩm một nhịp cho vừa bề ngang dialog. */
export const PICKER_GRID_SX = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fill, minmax(104px, 1fr))',
  gap: '10px',
} satisfies SxProps<Theme>

const PICKER_TILE_SX = {
  position: 'relative',
  aspectRatio: '1',
  border: '1px solid var(--pf-line)',
  overflow: 'hidden',
  padding: 0,
  background: '#fff',
  cursor: 'pointer',
  transition: 'border-color 0.15s ease, box-shadow 0.15s ease',
  '&:hover': { borderColor: 'var(--pf-ink)' },
  '& img': { display: 'block', width: '100%', height: '100%', objectFit: 'cover' },
} satisfies SxProps<Theme>

export const pickerTileSx = (picked: boolean) => ({
  ...PICKER_TILE_SX,
  ...(picked ? { borderColor: 'var(--pf-teal)', boxShadow: 'inset 0 0 0 2px var(--pf-teal)' } : {}),
})

/** Ô "không dùng ảnh": cùng khung nhưng viền đứt và chỉ có chữ. */
export const pickerNoneSx = (picked: boolean) => ({
  ...pickerTileSx(picked),
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  borderStyle: 'dashed',
  padding: '8px',
  fontSize: '10px',
  letterSpacing: '0.05em',
  textAlign: 'center',
  lineHeight: 1.5,
  color: picked ? 'var(--pf-teal-dark)' : 'var(--pf-slate)',
})

export const PICKER_CHECK_SX = {
  position: 'absolute',
  top: '4px',
  right: '4px',
  width: '18px',
  height: '18px',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  borderRadius: '50%',
  background: 'var(--pf-teal)',
  color: '#fff',
  fontSize: '11px',
  lineHeight: 1,
} satisfies SxProps<Theme>

export const PENDING_FOOT_SX = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: '12px',
  flexWrap: 'wrap',
  marginTop: '16px',
} satisfies SxProps<Theme>

export const PENDING_NOTE_SX = {
  fontSize: '10.5px',
  color: 'var(--pf-teal-dark)',
  letterSpacing: '0.04em',
}
