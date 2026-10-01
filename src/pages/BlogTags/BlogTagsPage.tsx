import { useMemo, useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import {
  Alert,
  Box,
  Button,
  Container,
  IconButton,
  InputAdornment,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from '@mui/material'
import { AddRounded, DeleteOutlineRounded, EditOutlined, SearchRounded } from '@mui/icons-material'
import { deleteBlogTag, getBlogTags } from '../../services/BlogTagServices/BlogTagServices'
import type { BlogTag } from '../../services/BlogTagServices/BlogTagTypes'
import { BRAND } from '../../config/brand'
import ConfirmDeleteDialog from '../../components/common/ConfirmDeleteDialog'
import BlogTagFormDialog from '../../components/BlogTag/BlogTagFormDialog'
import { useEntityMutation } from '../../hooks/useEntityMutation'
import Loading from '../../components/common/Loading'

export default function BlogTagsPage() {
  const [search, setSearch] = useState('')
  const [formOpen, setFormOpen] = useState(false)
  const [editingTag, setEditingTag] = useState<BlogTag | null>(null)
  const [deletingTag, setDeletingTag] = useState<BlogTag | null>(null)
  const queryClient = useQueryClient()

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['blogTags'],
    queryFn: () => getBlogTags(),
  })

  const rows = useMemo(() => {
    const tags = data?.tags ?? []
    const keyword = search.trim().toLowerCase()
    if (!keyword) return tags
    return tags.filter((tag) => tag.name.toLowerCase().includes(keyword))
  }, [data, search])

  const deleteMutation = useEntityMutation(
    (id: string) => deleteBlogTag(id),
    'Xoá tag thất bại.',
    () => queryClient.invalidateQueries({ queryKey: ['blogTags'] }),
    () => setDeletingTag(null),
  )

  const handleAdd = () => {
    setEditingTag(null)
    setFormOpen(true)
  }

  const handleEdit = (tag: BlogTag) => {
    setEditingTag(tag)
    setFormOpen(true)
  }

  return (
    <Container maxWidth="lg" sx={{ py: { xs: 3, md: 4 } }}>
      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ alignItems: { sm: 'center' }, justifyContent: 'space-between', mb: 3 }}>
        <Box>
          <Typography variant="h5" sx={{ fontWeight: 700, color: BRAND.ink }}>
            Tag bài viết
          </Typography>
          <Typography variant="body2" sx={{ color: BRAND.slate, mt: 0.5 }}>
            Quản lý từ khoá chi tiết gắn cho bài viết (khác tag sản phẩm).
          </Typography>
        </Box>

        <Button
          variant="contained"
          startIcon={<AddRounded />}
          onClick={handleAdd}
          sx={{
            bgcolor: BRAND.teal,
            textTransform: 'none',
            fontWeight: 600,
            borderRadius: 2,
            alignSelf: { xs: 'flex-start', sm: 'center' },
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
        <Paper sx={{ borderRadius: 3, border: '1px solid rgba(16, 19, 22, 0.08)', boxShadow: 'none' }}>
          {isLoading ? (
            <Loading fullScreen={false} />
          ) : (
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Tên tag</TableCell>
                    <TableCell>Slug</TableCell>
                    <TableCell>Số bài viết</TableCell>
                    <TableCell align="right">Thao tác</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {rows.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={4} sx={{ textAlign: 'center', color: BRAND.slate, py: 6 }}>
                        {search ? 'Không tìm thấy tag phù hợp.' : 'Chưa có tag nào.'}
                      </TableCell>
                    </TableRow>
                  )}

                  {rows.map((tag) => (
                    <TableRow key={tag.id} hover>
                      <TableCell>
                        <Typography variant="body2" sx={{ fontWeight: 600, color: BRAND.ink }}>
                          {tag.name}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" sx={{ color: BRAND.slate }}>
                          /{tag.slug}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" sx={{ color: BRAND.slate }}>
                          {tag._count?.posts ?? 0}
                        </Typography>
                      </TableCell>
                      <TableCell align="right">
                        <IconButton size="small" onClick={() => handleEdit(tag)}>
                          <EditOutlined fontSize="small" />
                        </IconButton>
                        <IconButton size="small" onClick={() => setDeletingTag(tag)} sx={{ color: BRAND.danger }}>
                          <DeleteOutlineRounded fontSize="small" />
                        </IconButton>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </Paper>
      )}

      <BlogTagFormDialog open={formOpen} onClose={() => setFormOpen(false)} tag={editingTag} />

      <ConfirmDeleteDialog
        open={Boolean(deletingTag)}
        title="Xoá tag?"
        description={
          deletingTag && (
            <>
              Bạn có chắc muốn xoá <strong>{deletingTag.name}</strong>?
              {(deletingTag._count?.posts ?? 0) > 0 && (
                <>
                  {' '}
                  Tag này đang gắn với <strong>{deletingTag._count?.posts}</strong> bài viết, sẽ bị gỡ khỏi tất cả.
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
