import { useEffect } from 'react'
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
  Stack,
  TextField,
  Typography,
} from '@mui/material'
import { CloudUploadOutlined, ImageOutlined, Close } from '@mui/icons-material'
import { createBrand, updateBrand } from '../../services/BrandServices/BrandServices'
import type { Brand, BrandFormValues } from '../../services/BrandServices/BrandTypes'
import { getApiErrorMessage } from '../../utils/apiError'
import { ALLOWED_IMAGE_ACCEPT } from '../../utils/imageUpload'
import { useImagePreview } from '../../hooks/useImagePreview'
import { BRAND } from '../../config/brand'

interface BrandFormDialogProps {
  open: boolean
  onClose: () => void
  brand: Brand | null
}

interface BrandFormFields {
  name: string
  slug: string
  description: string
  isActive: boolean
}

const EMPTY_VALUES: BrandFormFields = {
  name: '',
  slug: '',
  description: '',
  isActive: true,
}

function toFormFields(brand: Brand | null): BrandFormFields {
  if (!brand) return EMPTY_VALUES
  return {
    name: brand.name,
    slug: brand.slug,
    description: brand.description ?? '',
    isActive: brand.isActive,
  }
}

export default function BrandFormDialog({ open, onClose, brand }: BrandFormDialogProps) {
  const isEditing = Boolean(brand)
  const queryClient = useQueryClient()
  const { file: logo, previewUrl, handleChange: handleLogoChange } = useImagePreview(open, brand?.logoUrl ?? null)

  const { register, handleSubmit, reset, control, formState: { errors } } = useForm<BrandFormFields>({
    defaultValues: EMPTY_VALUES,
  })

  useEffect(() => {
    if (!open) return
    reset(toFormFields(brand))
  }, [open, brand, reset])

  const mutation = useMutation({
    mutationFn: (values: BrandFormValues) => (brand ? updateBrand(brand.id, values) : createBrand(values)),
    onSuccess: (res) => {
      toast.success(res.message)
      queryClient.invalidateQueries({ queryKey: ['brands'] })
      onClose()
    },
    onError: (err) => {
      toast.error(getApiErrorMessage(err, isEditing ? 'Cập nhật thương hiệu thất bại.' : 'Tạo thương hiệu thất bại.'))
    },
  })

  const onSubmit = (values: BrandFormFields) => {
    mutation.mutate({
      name: values.name,
      // Xem chú thích ở buildFormData: chuỗi rỗng = xoá / sinh lại, không phải "bỏ qua".
      slug: values.slug,
      description: values.description,
      isActive: values.isActive,
      logo,
    })
  }

  return (
    <Dialog
      open={open}
      // Đang gửi thì khoá mọi đường đóng. Đóng giữa chừng không huỷ được request, mà
      // onSuccess sau đó vẫn gọi onClose() — lúc ấy nó đóng đúng cái dialog người
      // dùng vừa mở tiếp, cuốn theo nội dung đang nhập dở.
      onClose={mutation.isPending ? undefined : onClose}
      maxWidth="sm"
      fullWidth
      // Dọn state của mutation khi dialog đóng hẳn, để lần mở sau không còn thấy
      // thông báo lỗi của lần trước.
      slotProps={{ transition: { onExited: () => mutation.reset() } }}
    >
      <DialogTitle sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        {isEditing ? 'Sửa thương hiệu' : 'Thêm thương hiệu'}
        <IconButton onClick={onClose} size="small" disabled={mutation.isPending}>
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
                Chọn logo
                <input
                  type="file"
                  hidden
                  accept={ALLOWED_IMAGE_ACCEPT}
                  onChange={(e) => {
                    const picked = e.target.files?.[0] ?? null
                    // Xoá value trước khi xử lý: file bị từ chối mà không xoá thì chọn lại
                    // đúng file đó sẽ không sinh sự kiện change nào — không toast, không gì cả.
                    e.target.value = ''
                    handleLogoChange(picked)
                  }}
                />
              </Button>
            </Stack>

            <TextField
              label="Tên thương hiệu"
              fullWidth
              error={Boolean(errors.name)}
              helperText={errors.name?.message}
              {...register('name', {
                required: 'Vui lòng nhập tên thương hiệu',
                minLength: { value: 2, message: 'Tên thương hiệu phải có ít nhất 2 ký tự' },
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
              name="isActive"
              control={control}
              render={({ field }) => (
                <FormControlLabel
                  control={<Checkbox checked={field.value} onChange={(e) => field.onChange(e.target.checked)} />}
                  label={
                    <Typography variant="body2" sx={{ color: BRAND.slate }}>
                      Hiển thị thương hiệu (đang hoạt động)
                    </Typography>
                  }
                />
              )}
            />
          </Stack>
        </DialogContent>

        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button onClick={onClose} disabled={mutation.isPending} sx={{ color: BRAND.slate }}>
            Huỷ
          </Button>
          <Button
            type="submit"
            variant="contained"
            disabled={mutation.isPending}
            sx={{ bgcolor: BRAND.teal, textTransform: 'none', fontWeight: 600, '&:hover': { bgcolor: BRAND.tealHover } }}
          >
            {isEditing ? 'Lưu thay đổi' : 'Tạo thương hiệu'}
          </Button>
        </DialogActions>
      </Box>
    </Dialog>
  )
}
