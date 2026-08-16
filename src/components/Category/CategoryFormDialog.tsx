import { useEffect, useRef, useState } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'react-toastify'
import {
  Box,
  Button,
  Checkbox,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControlLabel,
  IconButton,
  MenuItem,
  Stack,
  TextField,
  Typography,
} from '@mui/material'
import { CloudUploadOutlined, ImageOutlined, Close } from '@mui/icons-material'
import { createCategory, updateCategory } from '../../services/CategoryServices/CategoryServices'
import type { Category, CategoryFormValues } from '../../services/CategoryServices/CategoryTypes'
import { getApiErrorMessage } from '../../utils/apiError'
import { ALLOWED_IMAGE_ACCEPT, validateImageFile } from '../../utils/imageUpload'
import { BRAND } from '../../config/brand'

interface CategoryOption {
  id: string
  label: string
}

interface CategoryFormDialogProps {
  open: boolean
  onClose: () => void
  category: Category | null
  parentOptions: CategoryOption[]
}

interface CategoryFormFields {
  name: string
  slug: string
  description: string
  parentId: string
  sortOrder: number
  isActive: boolean
}

const EMPTY_VALUES: CategoryFormFields = {
  name: '',
  slug: '',
  description: '',
  parentId: '',
  sortOrder: 0,
  isActive: true,
}

function toFormFields(category: Category | null): CategoryFormFields {
  if (!category) return EMPTY_VALUES
  return {
    name: category.name,
    slug: category.slug,
    description: category.description ?? '',
    parentId: category.parentId ?? '',
    sortOrder: category.sortOrder,
    isActive: category.isActive,
  }
}

export default function CategoryFormDialog({ open, onClose, category, parentOptions }: CategoryFormDialogProps) {
  const isEditing = Boolean(category)
  const queryClient = useQueryClient()
  const [image, setImage] = useState<File | null>(null)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const objectUrlRef = useRef<string | null>(null)

  const { register, handleSubmit, reset, control, formState: { errors } } = useForm<CategoryFormFields>({
    defaultValues: EMPTY_VALUES,
  })

  useEffect(() => {
    if (!open) return
    reset(toFormFields(category))
    setImage(null)
    if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current)
    objectUrlRef.current = null
    setPreviewUrl(category?.imageUrl ?? null)
  }, [open, category, reset])

  useEffect(() => {
    return () => {
      if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current)
    }
  }, [])

  const handleImageChange = (file: File | null) => {
    if (!file) {
      if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current)
      objectUrlRef.current = null
      setImage(null)
      setPreviewUrl(category?.imageUrl ?? null)
      return
    }

    const validationError = validateImageFile(file)
    if (validationError) {
      toast.error(validationError)
      return
    }

    if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current)
    const url = URL.createObjectURL(file)
    objectUrlRef.current = url
    setImage(file)
    setPreviewUrl(url)
  }

  const mutation = useMutation({
    mutationFn: (values: CategoryFormValues) =>
      category ? updateCategory(category.id, values) : createCategory(values),
    onSuccess: (res) => {
      toast.success(res.message)
      queryClient.invalidateQueries({ queryKey: ['categories'] })
      onClose()
    },
    onError: (err) => {
      toast.error(getApiErrorMessage(err, isEditing ? 'Cập nhật danh mục thất bại.' : 'Tạo danh mục thất bại.'))
    },
  })

  const onSubmit = (values: CategoryFormFields) => {
    mutation.mutate({
      name: values.name,
      slug: values.slug || undefined,
      description: values.description || undefined,
      parentId: values.parentId || null,
      sortOrder: values.sortOrder || 0,
      isActive: values.isActive,
      image,
    })
  }

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        {isEditing ? 'Sửa danh mục' : 'Thêm danh mục'}
        <IconButton onClick={onClose} size="small">
          <Close fontSize="small" />
        </IconButton>
      </DialogTitle>

      <Box component="form" onSubmit={handleSubmit(onSubmit)}>
        <DialogContent dividers>
          <Stack spacing={2.5}>
            <Stack direction="row" spacing={2} sx={{ alignItems: 'center' }}>
              <Box
                sx={{
                  width: 72,
                  height: 72,
                  borderRadius: 2,
                  border: '1px dashed rgba(16, 19, 22, 0.2)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  overflow: 'hidden',
                  flexShrink: 0,
                  bgcolor: 'rgba(16, 19, 22, 0.03)',
                }}
              >
                {previewUrl ? (
                  <Box component="img" src={previewUrl} alt="" sx={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                ) : (
                  <ImageOutlined sx={{ color: BRAND.slate }} />
                )}
              </Box>
              <Button
                component="label"
                variant="outlined"
                size="small"
                startIcon={<CloudUploadOutlined />}
                sx={{ textTransform: 'none', borderColor: 'rgba(16, 19, 22, 0.2)', color: BRAND.ink }}
              >
                Chọn ảnh
                <input
                  type="file"
                  hidden
                  accept={ALLOWED_IMAGE_ACCEPT}
                  onChange={(e) => handleImageChange(e.target.files?.[0] ?? null)}
                />
              </Button>
            </Stack>

            <TextField
              label="Tên danh mục"
              fullWidth
              error={Boolean(errors.name)}
              helperText={errors.name?.message}
              {...register('name', {
                required: 'Vui lòng nhập tên danh mục',
                minLength: { value: 2, message: 'Tên danh mục phải có ít nhất 2 ký tự' },
              })}
            />

            <TextField
              label="Slug"
              fullWidth
              placeholder="Để trống sẽ tự tạo từ tên"
              {...register('slug')}
            />

            <TextField
              label="Mô tả"
              fullWidth
              multiline
              minRows={2}
              {...register('description')}
            />

            <Controller
              name="parentId"
              control={control}
              render={({ field }) => (
                <TextField select label="Danh mục cha" fullWidth {...field}>
                  <MenuItem value="">— Không có (danh mục gốc) —</MenuItem>
                  {parentOptions.map((option) => (
                    <MenuItem key={option.id} value={option.id}>
                      {option.label}
                    </MenuItem>
                  ))}
                </TextField>
              )}
            />

            <TextField
              label="Thứ tự sắp xếp"
              type="number"
              fullWidth
              {...register('sortOrder', { valueAsNumber: true })}
            />

            <Controller
              name="isActive"
              control={control}
              render={({ field }) => (
                <FormControlLabel
                  control={<Checkbox checked={field.value} onChange={(e) => field.onChange(e.target.checked)} />}
                  label={
                    <Typography variant="body2" sx={{ color: BRAND.slate }}>
                      Hiển thị danh mục (đang hoạt động)
                    </Typography>
                  }
                />
              )}
            />
          </Stack>
        </DialogContent>

        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button onClick={onClose} sx={{ color: BRAND.slate }}>
            Huỷ
          </Button>
          <Button
            type="submit"
            variant="contained"
            disabled={mutation.isPending}
            sx={{ bgcolor: BRAND.teal, textTransform: 'none', fontWeight: 600, '&:hover': { bgcolor: BRAND.tealHover } }}
          >
            {isEditing ? 'Lưu thay đổi' : 'Tạo danh mục'}
          </Button>
        </DialogActions>
      </Box>
    </Dialog>
  )
}
