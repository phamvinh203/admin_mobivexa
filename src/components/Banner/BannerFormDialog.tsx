import { useEffect } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { useQueryClient } from '@tanstack/react-query'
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
  useMediaQuery,
} from '@mui/material'
import type { Theme } from '@mui/material/styles'
import { CloudUploadOutlined, ImageOutlined, Close } from '@mui/icons-material'
import { createBanner, updateBanner } from '../../services/BannerServices/BannerServices'
import {
  ALL_BANNER_POSITIONS,
  BANNER_POSITION_LABEL,
  type Banner,
  type BannerFormValues,
} from '../../services/BannerServices/BannerTypes'
import { ALLOWED_IMAGE_ACCEPT } from '../../utils/imageUpload'
import { useImagePreview } from '../../hooks/useImagePreview'
import { useConfirmDialogClose } from '../../hooks/useConfirmDialogClose'
import ConfirmDiscardDialog from '../../components/common/ConfirmDiscardDialog'
import { BRAND } from '../../config/brand'
import { useEntityMutation } from '../../hooks/useEntityMutation'

interface BannerFormDialogProps {
  open: boolean
  onClose: () => void
  banner: Banner | null
}

type BannerFormFields = Required<Omit<BannerFormValues, 'image'>>

const EMPTY_VALUES: BannerFormFields = {
  alt: '',
  href: '',
  description: '',
  position: 'HERO',
  sortOrder: 0,
  isActive: true,
}

function toFormFields(banner: Banner | null): BannerFormFields {
  if (!banner) return EMPTY_VALUES
  return {
    alt: banner.alt,
    href: banner.href,
    description: banner.description ?? '',
    position: banner.position,
    sortOrder: banner.sortOrder,
    isActive: banner.isActive,
  }
}

export default function BannerFormDialog({ open, onClose, banner }: BannerFormDialogProps) {
  const isEditing = Boolean(banner)
  const queryClient = useQueryClient()
  const { file: image, previewUrl, handleChange: handleImageChange } = useImagePreview(open, banner?.imageUrl ?? null)

  // Dialog co giãn thành toàn màn hình trên điện thoại.
  const fullScreen = useMediaQuery((theme: Theme) => theme.breakpoints.down('sm'))

  const { register, handleSubmit, reset, control, formState: { errors, isDirty: fieldsDirty } } = useForm<BannerFormFields>({
    defaultValues: EMPTY_VALUES,
    mode: 'onBlur',
  })
  // Ảnh mới chọn sống ngoài react-hook-form nên phải cộng vào "đang dirty".
  const { requestClose, discardAndClose, keepEditing, confirming } = useConfirmDialogClose(
    onClose,
    fieldsDirty || Boolean(image),
  )

  useEffect(() => {
    if (!open) return
    reset(toFormFields(banner))
  }, [open, banner, reset])

  const mutation = useEntityMutation(
    (values: BannerFormValues) => (banner ? updateBanner(banner.id, values) : createBanner(values)),
    isEditing ? 'Cập nhật banner thất bại.' : 'Tạo banner thất bại.',
    () => {
      queryClient.invalidateQueries({ queryKey: ['banners'] })
      onClose()
    },
  )

  const onSubmit = (values: BannerFormFields) => {
    if (!isEditing && !image) {
      toast.error('Vui lòng chọn ảnh banner')
      return
    }
    // Ô số bị xoá trắng cho ra NaN — coi là "không đổi" thay vì âm thầm ghi 0.
    // Cột sortOrder là Int nên cắt phần lẻ, đừng để Prisma ném 500 vì một ô nhập.
    const sortOrder = Number.isNaN(values.sortOrder) ? undefined : Math.trunc(values.sortOrder)
    mutation.mutate({ ...values, sortOrder, image })
  }

  return (
    <>
    <Dialog
      open={open}
      // Đang gửi thì khoá mọi đường đóng. Đóng giữa chừng không huỷ được request, mà
      // onSuccess sau đó vẫn gọi onClose() — lúc ấy nó đóng đúng cái dialog người
      // dùng vừa mở tiếp, cuốn theo nội dung đang nhập dở.
      onClose={mutation.isPending ? undefined : requestClose}
      maxWidth="sm"
      fullWidth
      fullScreen={fullScreen}
      // Dọn state của mutation khi dialog đóng hẳn, để lần mở sau không còn thấy
      // thông báo lỗi của lần trước.
      slotProps={{ transition: { onExited: () => mutation.reset() } }}
    >
      <DialogTitle sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        {isEditing ? 'Sửa banner' : 'Thêm banner'}
        <IconButton onClick={requestClose} size="small" disabled={mutation.isPending}>
          <Close fontSize="small" />
        </IconButton>
      </DialogTitle>

      <Box component="form" onSubmit={handleSubmit(onSubmit)}>
        <DialogContent dividers>
          <Stack spacing={2.5}>
            <Stack direction="row" spacing={2} sx={{ alignItems: 'center' }}>
              <Box
                sx={{
                  width: 96,
                  height: 54,
                  borderRadius: 2,
                  border: `1px dashed ${BRAND.lineStrong}`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  overflow: 'hidden',
                  flexShrink: 0,
                  bgcolor: BRAND.surfaceTint,
                }}
              >
                {previewUrl ? (
                  <Box component="img" src={previewUrl} alt="" sx={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                ) : (
                  <ImageOutlined sx={{ color: BRAND.slate }} />
                )}
              </Box>
              <Stack spacing={0.5}>
                <Button
                  component="label"
                  variant="outlined"
                  size="small"
                  startIcon={<CloudUploadOutlined />}
                  sx={{ textTransform: 'none', borderColor: BRAND.lineStrong, color: BRAND.ink }}
                >
                  Chọn ảnh
                  <input
                    type="file"
                    hidden
                    accept={ALLOWED_IMAGE_ACCEPT}
                    onChange={(e) => {
                    const picked = e.target.files?.[0] ?? null
                    // Xoá value trước khi xử lý: file bị từ chối mà không xoá thì chọn lại
                    // đúng file đó sẽ không sinh sự kiện change nào — không toast, không gì cả.
                    e.target.value = ''
                    handleImageChange(picked)
                  }}
                  />
                </Button>
                {!isEditing && (
                  <Typography variant="caption" sx={{ color: BRAND.slate }}>
                    Bắt buộc khi tạo mới
                  </Typography>
                )}
              </Stack>
            </Stack>

            <TextField
              label="Alt text"
              fullWidth
              error={Boolean(errors.alt)}
              helperText={errors.alt?.message}
              {...register('alt', {
                required: 'Vui lòng nhập alt text',
                minLength: { value: 2, message: 'Alt text phải có ít nhất 2 ký tự' },
              })}
            />

            <TextField
              label="Đường dẫn (href)"
              fullWidth
              placeholder="/products"
              {...register('href')}
            />

            <TextField
              label="Mô tả"
              fullWidth
              multiline
              minRows={2}
              {...register('description')}
            />

            <Controller
              name="position"
              control={control}
              render={({ field }) => (
                <TextField select label="Vị trí" fullWidth {...field}>
                  {ALL_BANNER_POSITIONS.map((position) => (
                    <MenuItem key={position} value={position}>
                      {BANNER_POSITION_LABEL[position]}
                    </MenuItem>
                  ))}
                </TextField>
              )}
            />

            <TextField
              label="Thứ tự sắp xếp"
              type="number"
              fullWidth
              slotProps={{ htmlInput: { step: 1, min: 0 } }}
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
                      Hiển thị banner (đang hoạt động)
                    </Typography>
                  }
                />
              )}
            />
          </Stack>
        </DialogContent>

        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button onClick={requestClose} disabled={mutation.isPending} sx={{ color: BRAND.slate }}>
            Huỷ
          </Button>
          <Button
            type="submit"
            variant="contained"
            loading={mutation.isPending}
            sx={{ bgcolor: BRAND.teal, textTransform: 'none', fontWeight: 600, '&:hover': { bgcolor: BRAND.tealHover } }}
          >
            {isEditing ? 'Lưu thay đổi' : 'Tạo banner'}
          </Button>
        </DialogActions>
      </Box>
    </Dialog>

    <ConfirmDiscardDialog open={confirming} onDiscard={discardAndClose} onKeep={keepEditing} />
    </>
  )
}
