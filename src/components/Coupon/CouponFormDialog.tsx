import { useEffect, useState } from 'react'
import { Controller, useForm, useWatch } from 'react-hook-form'
import { useQueryClient } from '@tanstack/react-query'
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
import { Close } from '@mui/icons-material'
import { createCoupon, updateCoupon } from '../../services/CouponServices/CouponServices'
import type { Coupon, CouponFormValues, CouponType } from '../../services/CouponServices/CouponTypes'
import { useConfirmDialogClose } from '../../hooks/useConfirmDialogClose'
import ConfirmDiscardDialog from '../../components/common/ConfirmDiscardDialog'
import { SectionCard } from '../Product/formPrimitives'
import { useEntityMutation } from '../../hooks/useEntityMutation'
import { BRAND } from '../../config/brand'

interface CouponFormDialogProps {
  open: boolean
  onClose: () => void
  coupon: Coupon | null
}

/** Số giữ dạng chuỗi thay vì dùng `valueAsNumber`: ô để trống phải phân biệt được
 *  với số 0. `valueAsNumber` cho ra NaN cho cả hai, mà ở đây "trống" có nghĩa riêng
 *  và rất khác 0 — không giới hạn lượt dùng, không có trần giảm. */
interface CouponFormFields {
  code: string
  description: string
  type: CouponType
  value: string
  maxDiscount: string
  minOrderValue: string
  usageLimit: string
  startsAt: string
  endsAt: string
  isActive: boolean
}

const CODE_RE = /^[A-Z0-9_-]{3,32}$/
const ONE_WEEK_MS = 7 * 24 * 60 * 60 * 1000

/** Ô datetime-local nhận và trả chuỗi 'YYYY-MM-DDTHH:mm' theo giờ máy, còn API dùng
 *  ISO UTC. Bù lệch múi giờ trước khi cắt chuỗi — thiếu bước này thì mã hẹn 08:00
 *  giờ Việt Nam mở form ra thành 01:00. */
function toLocalInput(value: string | number): string {
  const date = new Date(value)
  return new Date(date.getTime() - date.getTimezoneOffset() * 60_000).toISOString().slice(0, 16)
}

function emptyValues(): CouponFormFields {
  const now = Date.now()
  return {
    code: '',
    description: '',
    type: 'PERCENT',
    value: '',
    maxDiscount: '',
    minOrderValue: '',
    usageLimit: '',
    // Mặc định một tuần kể từ bây giờ: form mở ra đã hợp lệ sẵn (endsAt > startsAt),
    // không bắt người dùng gõ hai mốc thời gian chỉ để bấm được nút Lưu.
    startsAt: toLocalInput(now),
    endsAt: toLocalInput(now + ONE_WEEK_MS),
    isActive: true,
  }
}

function toFormFields(coupon: Coupon | null): CouponFormFields {
  if (!coupon) return emptyValues()
  return {
    code: coupon.code,
    description: coupon.description ?? '',
    type: coupon.type,
    value: coupon.value,
    maxDiscount: coupon.maxDiscount ?? '',
    minOrderValue: coupon.minOrderValue,
    usageLimit: coupon.usageLimit === null ? '' : String(coupon.usageLimit),
    startsAt: toLocalInput(coupon.startsAt),
    endsAt: toLocalInput(coupon.endsAt),
    isActive: coupon.isActive,
  }
}

/** Trống = `null`, tức "xoá giá trị này". Cột nullable của backend đọc null đúng
 *  nghĩa đó, và đó là cách duy nhất gỡ trần giảm hay bỏ giới hạn lượt dùng —
 *  xem couponData trong coupon.service.ts. */
function optionalNumber(raw: string): number | null {
  return raw.trim() === '' ? null : Number(raw)
}

/** Luật cho ô số không bắt buộc: để trống là hợp lệ, có nhập thì phải thoả `ok`.
 *  Dựng từ optionalNumber để "thế nào là để trống" chỉ có đúng một định nghĩa. */
function optionalRule(ok: (value: number) => boolean, message: string) {
  return (raw: string) => {
    const parsed = optionalNumber(raw)
    return parsed === null || ok(parsed) || message
  }
}

export default function CouponFormDialog({ open, onClose, coupon }: CouponFormDialogProps) {
  const isEditing = Boolean(coupon)
  const queryClient = useQueryClient()
  const [initialValues] = useState(emptyValues)

  // Dialog co giãn thành toàn màn hình trên điện thoại.
  const fullScreen = useMediaQuery((theme: Theme) => theme.breakpoints.down('sm'))

  const {
    register,
    handleSubmit,
    reset,
    control,
    formState: { errors, isDirty },
    // useForm chỉ đọc defaultValues ở lần render đầu; useState với hàm khởi tạo lười
    // đảm bảo emptyValues() chạy đúng một lần thay vì mỗi render rồi vứt kết quả đi.
  } = useForm<CouponFormFields>({ defaultValues: initialValues, mode: 'onBlur' })

  const { requestClose, discardAndClose, keepEditing, confirming } = useConfirmDialogClose(onClose, isDirty)

  useEffect(() => {
    if (!open) return
    reset(toFormFields(coupon))
  }, [open, coupon, reset])

  // useWatch thay vì watch(): chỉ render lại khi đúng field này đổi, và watch() là
  // hàm không memo hoá được nên eslint-plugin-react-hooks cảnh báo ở mọi chỗ dùng.
  const type = useWatch({ control, name: 'type' })
  const isPercent = type === 'PERCENT'

  const mutation = useEntityMutation(
    (values: CouponFormValues) => (coupon ? updateCoupon(coupon.id, values) : createCoupon(values)),
    isEditing ? 'Cập nhật mã giảm giá thất bại.' : 'Tạo mã giảm giá thất bại.',
    () => {
      queryClient.invalidateQueries({ queryKey: ['coupons'] })
      onClose()
    },
  )

  const onSubmit = (values: CouponFormFields) => {
    mutation.mutate({
      code: values.code.trim().toUpperCase(),
      description: values.description.trim() || undefined,
      type: values.type,
      value: Number(values.value),
      // FIXED không có trần giảm. Gửi null là hợp lệ — validator chỉ chặn khi đặt
      // trần THẬT kèm FIXED — và còn dọn luôn trần cũ khi đổi PERCENT sang FIXED.
      maxDiscount: isPercent ? optionalNumber(values.maxDiscount) : null,
      minOrderValue: optionalNumber(values.minOrderValue) ?? 0,
      usageLimit: optionalNumber(values.usageLimit),
      startsAt: new Date(values.startsAt).toISOString(),
      endsAt: new Date(values.endsAt).toISOString(),
      isActive: values.isActive,
    })
  }

  return (
    <>
    <Dialog
      open={open}
      onClose={mutation.isPending ? undefined : requestClose}
      maxWidth="sm"
      fullWidth
      fullScreen={fullScreen}
      slotProps={{ transition: { onExited: () => mutation.reset() } }}
    >
      <DialogTitle sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        {isEditing ? 'Sửa mã giảm giá' : 'Thêm mã giảm giá'}
        <IconButton onClick={requestClose} size="small" disabled={mutation.isPending}>
          <Close fontSize="small" />
        </IconButton>
      </DialogTitle>

      <Box component="form" onSubmit={handleSubmit(onSubmit)}>
        <DialogContent dividers>
          <Stack spacing={2}>
            {/* 10 trường dồn một cột khó đọc — chia theo 3 cụm nghiệp vụ để mắt
                có chỗ neo (field-grouping). */}
            <SectionCard compact title="Mã & mô tả">
              <Stack spacing={2.5}>
                <TextField
                  label="Mã giảm giá"
                  fullWidth
                  required
                  placeholder="SUMMER2026"
                  error={Boolean(errors.code)}
                  helperText={errors.code?.message ?? 'Chữ, số, gạch ngang và gạch dưới — 3 đến 32 ký tự.'}
                  slotProps={{ htmlInput: { style: { textTransform: 'uppercase' } } }}
                  {...register('code', {
                    required: 'Vui lòng nhập mã giảm giá',
                    // Cùng biểu thức với CODE_RE ở coupon.validator.ts, kiểm tra trên bản
                    // đã viết hoa vì backend chuẩn hoá trước khi so.
                    validate: (v) =>
                      CODE_RE.test(v.trim().toUpperCase()) ||
                      'Mã chỉ gồm chữ, số, gạch ngang và gạch dưới, dài 3-32 ký tự',
                  })}
                />

                <TextField label="Mô tả" fullWidth multiline minRows={2} {...register('description')} />
              </Stack>
            </SectionCard>

            <SectionCard compact title="Quy tắc giảm giá">
              <Stack spacing={2.5}>
                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                  <Controller
                    name="type"
                    control={control}
                    render={({ field }) => (
                      <TextField {...field} select label="Loại giảm giá" fullWidth>
                        <MenuItem value="PERCENT">Giảm theo phần trăm</MenuItem>
                        <MenuItem value="FIXED">Giảm số tiền cố định</MenuItem>
                      </TextField>
                    )}
                  />

                  <TextField
                    label={isPercent ? 'Giá trị giảm (%)' : 'Giá trị giảm (đ)'}
                    type="number"
                    fullWidth
                    required
                    error={Boolean(errors.value)}
                    helperText={errors.value?.message}
                    {...register('value', {
                      required: 'Vui lòng nhập giá trị giảm',
                      validate: (v) => {
                        const parsed = Number(v)
                        if (!Number.isFinite(parsed) || parsed <= 0) return 'Giá trị giảm phải là số dương'
                        if (isPercent && parsed > 100) return 'Giảm theo phần trăm không được vượt quá 100'
                        return true
                      },
                    })}
                  />
                </Stack>

                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                  {/* Trần giảm chỉ có nghĩa với PERCENT — backend trả 400 nếu gửi kèm FIXED. */}
                  {isPercent && (
                    <TextField
                      label="Trần giảm tối đa (đ)"
                      type="number"
                      fullWidth
                      error={Boolean(errors.maxDiscount)}
                      helperText={errors.maxDiscount?.message ?? 'Để trống nếu không giới hạn.'}
                      {...register('maxDiscount', {
                        validate: optionalRule((n) => n > 0, 'Trần giảm phải là số dương'),
                      })}
                    />
                  )}

                  <TextField
                    label="Giá trị đơn tối thiểu (đ)"
                    type="number"
                    fullWidth
                    error={Boolean(errors.minOrderValue)}
                    helperText={errors.minOrderValue?.message ?? 'Để trống nghĩa là không yêu cầu.'}
                    {...register('minOrderValue', {
                      validate: optionalRule((n) => n >= 0, 'Giá trị đơn tối thiểu không được là số âm'),
                    })}
                  />
                </Stack>

                <TextField
                  label="Giới hạn lượt dùng"
                  type="number"
                  fullWidth
                  error={Boolean(errors.usageLimit)}
                  helperText={errors.usageLimit?.message ?? 'Để trống nghĩa là không giới hạn.'}
                  slotProps={{ htmlInput: { step: 1, min: 1 } }}
                  {...register('usageLimit', {
                    validate: optionalRule(
                      (n) => Number.isInteger(n) && n > 0,
                      'Giới hạn lượt dùng phải là số nguyên dương',
                    ),
                  })}
                />
              </Stack>
            </SectionCard>

            <SectionCard compact title="Thời gian hoạt động">
              <Stack spacing={2.5}>
                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                  <TextField
                    label="Bắt đầu"
                    type="datetime-local"
                    fullWidth
                    required
                    slotProps={{ inputLabel: { shrink: true } }}
                    error={Boolean(errors.startsAt)}
                    helperText={errors.startsAt?.message}
                    {...register('startsAt', { required: 'Vui lòng chọn thời gian bắt đầu' })}
                  />

                  <TextField
                    label="Kết thúc"
                    type="datetime-local"
                    fullWidth
                    required
                    slotProps={{ inputLabel: { shrink: true } }}
                    error={Boolean(errors.endsAt)}
                    helperText={errors.endsAt?.message}
                    {...register('endsAt', {
                      required: 'Vui lòng chọn thời gian kết thúc',
                      // validate nhận sẵn toàn bộ giá trị form, nên không cần subscribe
                      // startsAt — subscribe sẽ render lại cả dialog mỗi lần đổi ngày bắt đầu.
                      validate: (v, all) =>
                        new Date(v) > new Date(all.startsAt) || 'Thời gian kết thúc phải sau thời gian bắt đầu',
                    })}
                  />
                </Stack>

                <Controller
                  name="isActive"
                  control={control}
                  render={({ field }) => (
                    <FormControlLabel
                      control={
                        <Checkbox checked={field.value} onChange={(e) => field.onChange(e.target.checked)} />
                      }
                      label={
                        <Typography variant="body2" sx={{ color: BRAND.slate }}>
                          Bật mã — khách áp dụng được trong khoảng thời gian trên
                        </Typography>
                      }
                    />
                  )}
                />
              </Stack>
            </SectionCard>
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
            {isEditing ? 'Lưu thay đổi' : 'Tạo mã'}
          </Button>
        </DialogActions>
      </Box>
    </Dialog>

    <ConfirmDiscardDialog open={confirming} onDiscard={discardAndClose} onKeep={keepEditing} />
    </>
  )
}
