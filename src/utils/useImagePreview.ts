import { useEffect, useRef, useState } from 'react'
import { toast } from 'react-toastify'
import { validateImageFile } from './imageUpload'

export function useImagePreview(open: boolean, initialUrl: string | null) {
  const [file, setFile] = useState<File | null>(null)
  const [previewUrl, setPreviewUrl] = useState<string | null>(initialUrl)
  const objectUrlRef = useRef<string | null>(null)

  useEffect(() => {
    if (!open) return
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setFile(null)
    if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current)
    objectUrlRef.current = null
    setPreviewUrl(initialUrl)
  }, [open, initialUrl])

  useEffect(() => {
    return () => {
      if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current)
    }
  }, [])

  const handleChange = (newFile: File | null) => {
    if (!newFile) {
      if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current)
      objectUrlRef.current = null
      setFile(null)
      setPreviewUrl(initialUrl)
      return
    }

    const validationError = validateImageFile(newFile)
    if (validationError) {
      toast.error(validationError)
      return
    }

    if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current)
    const url = URL.createObjectURL(newFile)
    objectUrlRef.current = url
    setFile(newFile)
    setPreviewUrl(url)
  }

  return { file, previewUrl, handleChange }
}
