import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { useQueryClient } from '@tanstack/react-query'
import { Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, IconButton, Stack, TextField } from '@mui/material'
import { Close } from '@mui/icons-material'
import { createBlogTag, updateBlogTag } from '../../services/BlogTagServices/BlogTagServices'
import type { BlogTag, BlogTagFormValues } from '../../services/BlogTagServices/BlogTagTypes'
import { BRAND } from '../../config/brand'
import { useEntityMutation } from '../../hooks/useEntityMutation'

interface BlogTagFormDialogProps {
  open: boolean
  onClose: () => void
  tag: BlogTag | null
}

const EMPTY_VALUES: BlogTagFormValues = { name: '', slug: '' }

export default function BlogTagFormDialog({ open, onClose, tag }: BlogTagFormDialogProps) {
  const isEditing = Boolean(tag)
  const queryClient = useQueryClient()

  const { register, handleSubmit, reset, formState: { errors } } = useForm<BlogTagFormValues>({
    defaultValues: EMPTY_VALUES,
  })

  useEffect(() => {
    if (!open) return
    reset(tag ? { name: tag.name, slug: tag.slug } : EMPTY_VALUES)
  }, [open, tag, reset])

  const mutation = useEntityMutation(
    (values: BlogTagFormValues) => (tag ? updateBlogTag(tag.id, values) : createBlogTag(values)),
    isEditing ? 'Cập nhật tag thất bại.' : 'Tạo tag thất bại.',
    () => {
      queryClient.invalidateQueries({ queryKey: ['blogTags'] })
      onClose()
    },
  )

  return (
    <Dialog
      open={open}
      onClose={mutation.isPending ? undefined : onClose}
      maxWidth="xs"
      fullWidth
      slotProps={{ transition: { onExited: () => mutation.reset() } }}
    >
      <DialogTitle sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        {isEditing ? 'Sửa tag' : 'Thêm tag'}
        <IconButton onClick={onClose} size="small" disabled={mutation.isPending}>
          <Close fontSize="small" />
        </IconButton>
      </DialogTitle>

      <Box component="form" onSubmit={handleSubmit((values) => mutation.mutate(values))}>
        <DialogContent dividers>
          <Stack spacing={2.5}>
            <TextField
              label="Tên tag"
              fullWidth
              autoFocus
              error={Boolean(errors.name)}
              helperText={errors.name?.message}
              {...register('name', { required: 'Vui lòng nhập tên tag' })}
            />
            <TextField label="Slug" fullWidth placeholder="Để trống sẽ tự tạo từ tên" {...register('slug')} />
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
            {isEditing ? 'Lưu thay đổi' : 'Tạo tag'}
          </Button>
        </DialogActions>
      </Box>
    </Dialog>
  )
}
