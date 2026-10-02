import { useEffect, useRef, useState } from 'react'
import { toast } from 'react-toastify'
import { validateImageFile } from '../utils/imageUpload'

/** Ảnh vừa chọn đi kèm object URL của chính nó. Giữ chung một state để preview
 *  không bao giờ lệch khỏi file, và chỉ còn một chỗ phải thu hồi URL. */
interface PickedImage {
  file: File
  url: string
}

export function useImagePreview(open: boolean, initialUrl: string | null) {
  const [picked, setPicked] = useState<PickedImage | null>(null)
  // Bản sao trong ref để nơi dọn dẹp đọc được URL hiện tại mà không cần phụ thuộc state.
  const pickedRef = useRef<PickedImage | null>(null)

  const replacePicked = (next: PickedImage | null) => {
    if (pickedRef.current) URL.revokeObjectURL(pickedRef.current.url)
    pickedRef.current = next
    setPicked(next)
  }

  // Mở lại dialog thì bỏ ảnh đang chọn dở của lần mở trước.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (open) replacePicked(null)
  }, [open, initialUrl])

  useEffect(() => {
    return () => {
      if (pickedRef.current) URL.revokeObjectURL(pickedRef.current.url)
    }
  }, [])

  const handleChange = (newFile: File | null) => {
    if (!newFile) {
      replacePicked(null)
      return
    }

    const validationError = validateImageFile(newFile)
    if (validationError) {
      toast.error(validationError)
      return
    }

    replacePicked({ file: newFile, url: URL.createObjectURL(newFile) })
  }

  return { file: picked?.file ?? null, previewUrl: picked?.url ?? initialUrl, handleChange }
}
