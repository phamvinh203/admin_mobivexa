import { useMemo, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'react-toastify'
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Container,
  InputAdornment,
  Paper,
  Stack,
  TextField,
  Typography,
} from '@mui/material'
import { AddRounded, SearchRounded } from '@mui/icons-material'
import { createTag, deleteTag, getTags } from '../../services/TagServices/TagServices'
import type { Tag } from '../../services/TagServices/TagTypes'
import { BRAND } from '../../config/brand'
import { getApiErrorMessage } from '../../utils/apiError'
import ConfirmDeleteDialog from '../../components/common/ConfirmDeleteDialog'

export default function TagsPage() {
  const [search, setSearch] = useState('')
  const [newTagName, setNewTagName] = useState('')
  const [deletingTag, setDeletingTag] = useState<Tag | null>(null)
  const queryClient = useQueryClient()

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['tags'],
    queryFn: getTags,
  })

  const tags = data?.tags ?? []

  const rows = useMemo(() => {
    const keyword = search.trim().toLowerCase()
    if (!keyword) return tags
    return tags.filter((tag) => tag.name.toLowerCase().includes(keyword))
  }, [tags, search])

  const invalidateTags = () => queryClient.invalidateQueries({ queryKey: ['tags'] })

  const createMutation = useMutation({
    mutationFn: createTag,
    onSuccess: (res) => {
      toast.success(res.message)
      setNewTagName('')
      invalidateTags()
    },
    onError: (err) => toast.error(getApiErrorMessage(err, 'Tạo tag thất bại.')),
  })

  const deleteMutation = useMutation({
    mutationFn: (id: string) => deleteTag(id),
    onSuccess: (res) => {
      toast.success(res.message)
      setDeletingTag(null)
      invalidateTags()
    },
    onError: (err) => {
      toast.error(getApiErrorMessage(err, 'Xoá tag thất bại.'))
      setDeletingTag(null)
    },
  })

  const handleCreate = () => {
    const name = newTagName.trim()
    if (!name || createMutation.isPending) return
    createMutation.mutate({ name })
  }

  return (
    <Container maxWidth="lg" sx={{ py: { xs: 3, md: 4 } }}>
      <Box sx={{ mb: 3 }}>
        <Typography variant="h5" sx={{ fontWeight: 700, color: BRAND.ink }}>
          Tag
        </Typography>
        <Typography variant="body2" sx={{ color: BRAND.slate, mt: 0.5 }}>
          Quản lý các thẻ gắn nhãn cho sản phẩm.
        </Typography>
      </Box>

      <Stack
        component="form"
        onSubmit={(e) => {
          e.preventDefault()
          handleCreate()
        }}
        direction={{ xs: 'column', sm: 'row' }}
        spacing={1.5}
        sx={{ mb: 1.5 }}
      >
        <TextField
          value={newTagName}
          onChange={(e) => setNewTagName(e.target.value)}
          placeholder="Tên tag mới..."
          size="small"
          fullWidth
        />
        <Button
          type="submit"
          variant="contained"
          startIcon={<AddRounded />}
          disabled={createMutation.isPending || !newTagName.trim()}
          sx={{
            bgcolor: BRAND.teal,
            textTransform: 'none',
            fontWeight: 600,
            whiteSpace: 'nowrap',
            '&:hover': { bgcolor: BRAND.tealHover },
          }}
        >
          Thêm tag
        </Button>
      </Stack>

      <TextField
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Tìm tag..."
        size="small"
        fullWidth
        sx={{ mb: 2.5 }}
        slotProps={{
          input: {
            startAdornment: (
              <InputAdornment position="start">
                <SearchRounded fontSize="small" sx={{ color: BRAND.slate }} />
              </InputAdornment>
            ),
          },
        }}
      />

      {isError ? (
        <Alert
          severity="error"
          action={
            <Button color="inherit" size="small" onClick={() => refetch()}>
              Thử lại
            </Button>
          }
        >
          Không tải được danh sách tag.
        </Alert>
      ) : (
        <Paper sx={{ borderRadius: 3, border: '1px solid rgba(16, 19, 22, 0.08)', boxShadow: 'none', p: 3 }}>
          {isLoading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
              <CircularProgress size={28} sx={{ color: BRAND.teal }} />
            </Box>
          ) : rows.length === 0 ? (
            <Typography variant="body2" sx={{ color: BRAND.slate, textAlign: 'center', py: 2 }}>
              {search ? 'Không tìm thấy tag phù hợp.' : 'Chưa có tag nào.'}
            </Typography>
          ) : (
            <Stack direction="row" spacing={1} sx={{ flexWrap: 'wrap', gap: 1 }}>
              {rows.map((tag) => (
                <Chip
                  key={tag.id}
                  label={`${tag.name} · ${tag._count.productTags}`}
                  onDelete={() => setDeletingTag(tag)}
                  sx={{ bgcolor: 'rgba(16, 19, 22, 0.05)', color: BRAND.ink, fontWeight: 500 }}
                />
              ))}
            </Stack>
          )}
        </Paper>
      )}

      <ConfirmDeleteDialog
        open={Boolean(deletingTag)}
        title="Xoá tag?"
        description={
          deletingTag && (
            <>
              Bạn có chắc muốn xoá <strong>{deletingTag.name}</strong>?
              {deletingTag._count.productTags > 0 && (
                <>
                  {' '}
                  Tag này đang gắn với <strong>{deletingTag._count.productTags}</strong> sản phẩm, sẽ bị gỡ khỏi tất cả.
                </>
              )}
            </>
          )
        }
        pending={deleteMutation.isPending}
        onConfirm={() => deletingTag && deleteMutation.mutate(deletingTag.id)}
        onCancel={() => setDeletingTag(null)}
      />
    </Container>
  )
}
