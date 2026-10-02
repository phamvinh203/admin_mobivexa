import { type ChangeEvent } from 'react'
import Box from '@mui/material/Box'
import type { SxProps, Theme } from '@mui/material/styles'
import { toast } from 'react-toastify'
import { ALLOWED_IMAGE_ACCEPT, validateImageFile } from '../../utils/imageUpload'
import type { ProductImage } from '../../services/ProductServices/ProductTypes'

interface CreateModeProps {
  mode: 'create'
  files: File[]
  /** Object URL của từng file trong `files`, cùng thứ tự. Trang cha giữ luôn
   *  vòng đời URL vì trình sửa phiên bản cũng cần đúng bộ URL đó — tạo lại ở
   *  đây là ảnh chờ tải lên bị tạo blob hai lần và giải mã hai lần. */
  previewUrls: string[]
  onFilesChange: (files: File[]) => void
}

interface EditModeProps {
  mode: 'edit'
  images: ProductImage[]
  onAddFiles: (files: File[]) => void
  onDelete: (imageId: string) => void
  onSetCover: (imageId: string) => void
}

type ProductImagesManagerProps = CreateModeProps | EditModeProps

// Khớp với uploadImage.array('images', 10) ở backend. Vượt là multer huỷ request và
// trước đây chỉ nhận lại 500 chung chung, không nói gì về giới hạn.
const MAX_IMAGES_PER_UPLOAD = 10

/* Nhóm nút xoá/đặt bìa chỉ hiện khi rê chuột lên ô ảnh. Ô cha phải gọi được tới
   nó bằng selector, nên đánh dấu bằng một tên class dùng chung ở cả hai nơi. */
const ACTIONS_CLASS = 'pf-image-actions'

const GRID_SX = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fill, minmax(112px, 1fr))',
  gap: '12px',
} satisfies SxProps<Theme>

const TILE_SX = {
  position: 'relative',
  aspectRatio: '1',
  border: '1px solid var(--pf-line)',
  overflow: 'hidden',
  [`&:hover .${ACTIONS_CLASS}`]: { opacity: 1 },
} satisfies SxProps<Theme>

const IMG_SX = { display: 'block', width: '100%', height: '100%', objectFit: 'cover' } satisfies SxProps<Theme>

/* Vạch góc trắng mờ, gợi khung ngắm của máy ảnh. */
const HAIRLINE = '1.5px solid rgba(255, 255, 255, 0.85)'
const CORNER_SX = { position: 'absolute', width: '9px', height: '9px', zIndex: 1, pointerEvents: 'none' }
const CORNER_TL = { borderTop: HAIRLINE, borderLeft: HAIRLINE }
const CORNER_BR = { borderBottom: HAIRLINE, borderRight: HAIRLINE }

const RIBBON_SX = {
  position: 'absolute',
  top: '8px',
  left: '-6px',
  background: 'var(--pf-ink)',
  color: '#fff',
  fontSize: '8.5px',
  letterSpacing: '0.06em',
  padding: '2px 8px',
  transform: 'rotate(-8deg)',
  boxShadow: '0 1px 3px rgba(0, 0, 0, 0.3)',
} satisfies SxProps<Theme>

const ACTIONS_SX = {
  position: 'absolute',
  inset: 0,
  display: 'flex',
  alignItems: 'flex-end',
  justifyContent: 'space-between',
  padding: '6px',
  opacity: 0,
  background: 'linear-gradient(to top, rgba(16, 19, 22, 0.55), transparent 55%)',
  transition: 'opacity 0.15s ease',
  '& .pf-icon-btn': { background: 'rgba(255, 255, 255, 0.92)' },
} satisfies SxProps<Theme>

const ADD_SX = {
  aspectRatio: '1',
  border: '1.5px dashed var(--pf-line)',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  flexDirection: 'column',
  gap: '4px',
  color: 'var(--pf-slate)',
  cursor: 'pointer',
  fontSize: '9.5px',
  textAlign: 'center',
  transition: 'all 0.15s ease',
  '&:hover': { borderColor: 'var(--pf-teal)', color: 'var(--pf-teal-dark)' },
} satisfies SxProps<Theme>

export default function ProductImagesManager(props: ProductImagesManagerProps) {
  const handleFileInput = (e: ChangeEvent<HTMLInputElement>) => {
    const selected = Array.from(e.target.files ?? [])
    e.target.value = ''
    if (selected.length === 0) return

    const invalid = selected.map(validateImageFile).find(Boolean)
    if (invalid) {
      toast.error(invalid)
      return
    }

    const alreadyChosen = props.mode === 'create' ? props.files.length : 0
    if (alreadyChosen + selected.length > MAX_IMAGES_PER_UPLOAD) {
      toast.error(`Tối đa ${MAX_IMAGES_PER_UPLOAD} ảnh mỗi lần tải lên`)
      return
    }

    if (props.mode === 'create') props.onFilesChange([...props.files, ...selected])
    else props.onAddFiles(selected)
  }

  const items =
    props.mode === 'create'
      ? props.files.map((file, i) => ({
          key: `${file.name}-${i}`,
          url: props.previewUrls[i],
          isCover: i === 0,
          onDelete: () => props.onFilesChange(props.files.filter((_, idx) => idx !== i)),
          onSetCover: undefined,
        }))
      : props.images.map((img) => ({
          key: img.id,
          url: img.url,
          isCover: img.isCover,
          onDelete: () => props.onDelete(img.id),
          onSetCover: img.isCover ? undefined : () => props.onSetCover(img.id),
        }))

  return (
    <div>
      {items.length === 0 && (
        <Box component="p" sx={{ fontSize: '13px', color: 'var(--pf-slate)', marginBottom: '14px' }}>
          Chưa có ảnh nào — thêm ảnh đầu tiên bên dưới.
        </Box>
      )}

      <Box sx={GRID_SX}>
        {items.map((item) => (
          <Box sx={TILE_SX} key={item.key}>
            <Box component="img" src={item.url} alt="" sx={IMG_SX} />
            <Box component="span" sx={{ ...CORNER_SX, top: '4px', left: '4px', ...CORNER_TL }} />
            <Box component="span" sx={{ ...CORNER_SX, bottom: '4px', right: '4px', ...CORNER_BR }} />
            {item.isCover && (
              <Box component="span" sx={RIBBON_SX}>
                BÌA
              </Box>
            )}
            <Box className={ACTIONS_CLASS} sx={ACTIONS_SX}>
              <button type="button" className="pf-icon-btn is-danger" onClick={item.onDelete} title="Xoá ảnh">
                ✕
              </button>
              {item.onSetCover && (
                <button type="button" className="pf-icon-btn" onClick={item.onSetCover} title="Đặt làm ảnh bìa">
                  ★
                </button>
              )}
            </Box>
          </Box>
        ))}

        <Box component="label" sx={ADD_SX}>
          <span style={{ fontSize: 18, lineHeight: 1 }}>+</span>
          Thêm ảnh
          <input type="file" hidden multiple accept={ALLOWED_IMAGE_ACCEPT} onChange={handleFileInput} />
        </Box>
      </Box>
    </div>
  )
}
