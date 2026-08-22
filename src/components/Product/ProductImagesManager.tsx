import { useEffect, useState, type ChangeEvent } from 'react'
import { toast } from 'react-toastify'
import { ALLOWED_IMAGE_ACCEPT, validateImageFile } from '../../utils/imageUpload'
import type { ProductImage } from '../../services/ProductServices/ProductTypes'

interface CreateModeProps {
  mode: 'create'
  files: File[]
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

// Tránh truyền mảng rỗng nội tuyến ([]) vào useObjectUrls ở chế độ edit — mỗi
// render sẽ tạo ra một mảng mới về reference, khiến effect chạy lại vô hạn.
const NO_FILES: File[] = []

// Khớp với uploadImage.array('images', 10) ở backend. Vượt là multer huỷ request và
// trước đây chỉ nhận lại 500 chung chung, không nói gì về giới hạn.
const MAX_IMAGES_PER_UPLOAD = 10

function useObjectUrls(files: File[]): string[] {
  const [urls, setUrls] = useState<string[]>([])
  useEffect(() => {
    const next = files.map((file) => URL.createObjectURL(file))
    setUrls(next)
    return () => next.forEach((url) => URL.revokeObjectURL(url))
  }, [files])
  return urls
}

export default function ProductImagesManager(props: ProductImagesManagerProps) {
  const previewUrls = useObjectUrls(props.mode === 'create' ? props.files : NO_FILES)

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
          url: previewUrls[i],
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
      {items.length === 0 && <p className="pf-empty-note" style={{ marginBottom: 14 }}>Chưa có ảnh nào — thêm ảnh đầu tiên bên dưới.</p>}

      <div className="pf-image-grid">
        {items.map((item) => (
          <div className="pf-image-tile" key={item.key}>
            <img src={item.url} alt="" />
            <span className="pf-image-corner pf-image-corner--tl" />
            <span className="pf-image-corner pf-image-corner--br" />
            {item.isCover && <span className="pf-image-ribbon">BÌA</span>}
            <div className="pf-image-actions">
              <button type="button" className="pf-icon-btn is-danger" onClick={item.onDelete} title="Xoá ảnh">
                ✕
              </button>
              {item.onSetCover && (
                <button type="button" className="pf-icon-btn" onClick={item.onSetCover} title="Đặt làm ảnh bìa">
                  ★
                </button>
              )}
            </div>
          </div>
        ))}

        <label className="pf-image-add">
          <span style={{ fontSize: 18, lineHeight: 1 }}>+</span>
          Thêm ảnh
          <input type="file" hidden multiple accept={ALLOWED_IMAGE_ACCEPT} onChange={handleFileInput} />
        </label>
      </div>
    </div>
  )
}
