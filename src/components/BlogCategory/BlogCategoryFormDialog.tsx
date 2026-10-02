import { useEffect } from 'react'
import { Controller, useForm } from 'react-hook-form'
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
import { createBlogCategory, updateBlogCategory } from '../../services/BlogCategoryServices/BlogCategoryServices'
import type { BlogCategory, BlogCategoryFormValues } from '../../services/BlogCategoryServices/BlogCategoryTypes'
import { useConfirmDialogClose } from '../../hooks/useConfirmDialogClose'
import ConfirmDiscardDialog from '../../components/common/ConfirmDiscardDialog'
import { BRAND } from '../../config/brand'
import { useEntityMutation } from '../../hooks/useEntityMutation'

interface CategoryOption {
  id: string
  label: string
}

interface BlogCategoryFormDialogProps {
  open: boolean
  onClose: () => void
  category: BlogCategory | null
  parentOptions: CategoryOption[]
}

interface BlogCategoryFormFields {
  name: string
  slug: string
  description: string
  parentId: string
  sortOrder: number
  isActive: boolean
}

const EMPTY_VALUES: BlogCategoryFormFields = {
  name: '',
  slug: '',
  description: '',
  parentId: '',
  sortOrder: 0,
  isActive: true,
}

function toFormFields(category: BlogCategory | null): BlogCategoryFormFields {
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

export default function BlogCategoryFormDialog({ open, onClose, category, parentOptions }: BlogCategoryFormDialogProps) {
  const isEditing = Boolean(category)
  const queryClient = useQueryClient()

  // Dialog co giãn thành toàn màn hình trên điện thoại.
  const fullScreen = useMediaQuery((theme: Theme) => theme.breakpoints.down('sm'))

  const { register, handleSubmit, reset, control, formState: { errors, isDirty } } = useForm<BlogCategoryFormFields>({
    defaultValues: EMPTY_VALUES,
    mode: 'onBlur',
  })
  const { requestClose, discardAndClose, keepEditing, confirming } = useConfirmDialogClose(onClose, isDirty)

  const hasChildren = Boolean(category?._count && category._count.children > 0)

  useEffect(() => {
    if (!open) return
    reset(toFormFields(category))
  }, [open, category, reset])

  const mutation = useEntityMutation(
    (values: BlogCategoryFormValues) => (category ? updateBlogCategory(category.id, values) : createBlogCategory(values)),
    isEditing ? 'Cập nhật danh mục thất bại.' : 'Tạo danh mục thất bại.',
    () => {
      queryClient.invalidateQueries({ queryKey: ['blogCategories'] })
      onClose()
    },
  )

  const onSubmit = (values: BlogCategoryFormFields) => {
    mutation.mutate({
      name: values.name,
      slug: values.slug,
      description: values.description,
      // RVW-015/BUG-blog-fe-01: select "— Không có (danh mục gốc) —" giữ giá trị
      // `''`, nhưng validator BE (`checkParentId`) chỉ coi `undefined`/`null` là
      // "không có cha" — chuỗi rỗng bị từ chối 400. `|| null` chuyển đúng ý định
      // "gỡ cha / tạo danh mục gốc" sang giá trị BE chấp nhận.
      parentId: values.parentId || null,
      sortOrder: Number.isNaN(values.sortOrder) ? undefined : Math.trunc(values.sortOrder),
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
        {isEditing ? 'Sửa danh mục bài viết' : 'Thêm danh mục bài viết'}
        <IconButton onClick={requestClose} size="small" disabled={mutation.isPending}>
          <Close fontSize="small" />
        </IconButton>
      </DialogTitle>

      <Box component="form" onSubmit={handleSubmit(onSubmit)}>
        <DialogContent dividers>
          <Stack spacing={2.5}>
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
                <TextField
                  select
                  label="Danh mục cha"
                  fullWidth
                  // RVW-027: danh mục ĐANG có con phải giữ ở cấp gốc — gán cho nó
                  // 1 cha sẽ đẩy các con hiện có xuống cấp 3, vượt quá tối đa 2
                  // cấp (BR-blog-004) ngay lập tức.
                  disabled={hasChildren}
                  helperText={hasChildren ? 'Danh mục đang có danh mục con nên phải giữ ở cấp gốc' : 'Tối đa 2 cấp'}
                  {...field}
                >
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
                      Hiển thị danh mục (đang hoạt động)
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
            {isEditing ? 'Lưu thay đổi' : 'Tạo danh mục'}
          </Button>
        </DialogActions>
      </Box>
    </Dialog>

    <ConfirmDiscardDialog open={confirming} onDiscard={discardAndClose} onKeep={keepEditing} />
    </>
  )
}
