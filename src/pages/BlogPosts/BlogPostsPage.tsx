import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { keepPreviousData, useQuery } from '@tanstack/react-query'
import {
  Alert,
  Box,
  Button,
  Container,
  InputAdornment,
  MenuItem,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
  TextField,
  Typography,
} from '@mui/material'
import { AddRounded, SearchRounded } from '@mui/icons-material'
import { getBlogContentTypes, getBlogPosts } from '../../services/BlogPostServices/BlogPostServices'
import { getBlogCategories } from '../../services/BlogCategoryServices/BlogCategoryServices'
import { BLOG_STATUS_LABEL, type BlogPostStatus } from '../../services/BlogPostServices/BlogPostTypes'
import { BRAND } from '../../config/brand'
import { formatDateTime } from '../../utils/date'
import { useDebouncedValue } from '../../hooks/useDebouncedValue'
import { useTablePagination } from '../../hooks/useTablePagination'
import BlogStatusChip from '../../components/BlogPost/BlogStatusChip'
import BlogPostActionsMenu from '../../components/BlogPost/BlogPostActionsMenu'
import Thumb from '../../components/common/Thumb'
import Loading from '../../components/common/Loading'

const THUMB_SIZE = 48

export default function BlogPostsPage() {
  const navigate = useNavigate()
  const { page, setPage, rowsPerPage, changeRowsPerPage, resetToFirstPage, clampTo } = useTablePagination(20)

  const [search, setSearch] = useState('')
  const debouncedSearch = useDebouncedValue(search, 400)
  const [statusFilter, setStatusFilter] = useState<BlogPostStatus | 'ALL'>('ALL')
  const [categoryFilter, setCategoryFilter] = useState('ALL')
  const [contentTypeFilter, setContentTypeFilter] = useState('ALL')

  const { data: categoriesData } = useQuery({ queryKey: ['blogCategories'], queryFn: getBlogCategories })
  const { data: contentTypesData } = useQuery({ queryKey: ['blogContentTypes'], queryFn: getBlogContentTypes })
  const categories = categoriesData?.categories ?? []
  const contentTypes = contentTypesData?.contentTypes ?? []

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['blogPosts', page, rowsPerPage, debouncedSearch, statusFilter, categoryFilter, contentTypeFilter],
    queryFn: () =>
      getBlogPosts({
        page: page + 1,
        limit: rowsPerPage,
        search: debouncedSearch || undefined,
        status: statusFilter === 'ALL' ? undefined : statusFilter,
        categoryId: categoryFilter === 'ALL' ? undefined : categoryFilter,
        contentType: contentTypeFilter === 'ALL' ? undefined : contentTypeFilter,
        sort: 'updated',
      }),
    placeholderData: keepPreviousData,
  })

  const posts = data?.posts ?? []
  clampTo(data?.pagination.total)

  return (
    <Container maxWidth="lg" sx={{ py: { xs: 3, md: 4 } }}>
      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ alignItems: { sm: 'center' }, justifyContent: 'space-between', mb: 3 }}>
        <Box>
          <Typography variant="h5" sx={{ fontWeight: 700, color: BRAND.ink }}>
            Bài viết
          </Typography>
          <Typography variant="body2" sx={{ color: BRAND.slate, mt: 0.5 }}>
            Quản lý tin tức, đánh giá, hướng dẫn và các nội dung SEO khác.
          </Typography>
        </Box>

        <Button
          variant="contained"
          startIcon={<AddRounded />}
          onClick={() => navigate('/blog/posts/new')}
          sx={{
            bgcolor: BRAND.teal,
            textTransform: 'none',
            fontWeight: 600,
            borderRadius: 2,
            alignSelf: { xs: 'flex-start', sm: 'center' },
            '&:hover': { bgcolor: BRAND.tealHover },
          }}
        >
          Thêm bài viết
        </Button>
      </Stack>

      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} sx={{ mb: 2.5, flexWrap: 'wrap', rowGap: 1.5 }}>
        <TextField
          value={search}
          onChange={(e) => {
            setSearch(e.target.value)
            resetToFirstPage()
          }}
          placeholder="Tìm theo tiêu đề..."
          size="small"
          sx={{ flex: 1, minWidth: { xs: '100%', sm: 220 } }}
          slotProps={{
            // RVW-027: contract Mục 3.1 giới hạn `search` ≤ 100 ký tự — vượt quá
            // BE trả lỗi cho CẢ danh sách, chặn ngay trên input cho chắc.
            htmlInput: { maxLength: 100 },
            input: {
              startAdornment: (
                <InputAdornment position="start">
                  <SearchRounded fontSize="small" sx={{ color: BRAND.slate }} />
                </InputAdornment>
              ),
            },
          }}
        />

        <TextField
          select
          size="small"
          label="Trạng thái"
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value as BlogPostStatus | 'ALL')
            resetToFirstPage()
          }}
          sx={{ minWidth: { xs: '100%', sm: 160 } }}
        >
          <MenuItem value="ALL">Tất cả trạng thái</MenuItem>
          {(Object.keys(BLOG_STATUS_LABEL) as BlogPostStatus[]).map((status) => (
            <MenuItem key={status} value={status}>
              {BLOG_STATUS_LABEL[status]}
            </MenuItem>
          ))}
        </TextField>

        <TextField
          select
          size="small"
          label="Danh mục"
          value={categoryFilter}
          onChange={(e) => {
            setCategoryFilter(e.target.value)
            resetToFirstPage()
          }}
          sx={{ minWidth: { xs: '100%', sm: 180 } }}
        >
          <MenuItem value="ALL">Tất cả danh mục</MenuItem>
          {categories.map((c) => (
            <MenuItem key={c.id} value={c.id}>
              {c.name}
            </MenuItem>
          ))}
        </TextField>

        <TextField
          select
          size="small"
          label="Loại nội dung"
          value={contentTypeFilter}
          onChange={(e) => {
            setContentTypeFilter(e.target.value)
            resetToFirstPage()
          }}
          sx={{ minWidth: { xs: '100%', sm: 180 } }}
        >
          <MenuItem value="ALL">Tất cả loại nội dung</MenuItem>
          {contentTypes.map((ct) => (
            <MenuItem key={ct.value} value={ct.value}>
              {ct.label}
            </MenuItem>
          ))}
        </TextField>
      </Stack>

      {isError ? (
        <Alert
          severity="error"
          action={
            <Button color="inherit" size="small" onClick={() => refetch()}>
              Thử lại
            </Button>
          }
        >
          Không tải được danh sách bài viết.
        </Alert>
      ) : (
        <Paper sx={{ borderRadius: 3, border: '1px solid rgba(16, 19, 22, 0.08)', boxShadow: 'none' }}>
          {isLoading ? (
            <Loading fullScreen={false} />
          ) : (
            <>
              <TableContainer>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>Bài viết</TableCell>
                      <TableCell>Danh mục</TableCell>
                      <TableCell>Trạng thái</TableCell>
                      <TableCell>Tác giả</TableCell>
                      <TableCell>Cập nhật</TableCell>
                      <TableCell align="right">Thao tác</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {posts.length === 0 && (
                      <TableRow>
                        <TableCell colSpan={6} sx={{ textAlign: 'center', color: BRAND.slate, py: 6 }}>
                          Không tìm thấy bài viết phù hợp.
                        </TableCell>
                      </TableRow>
                    )}

                    {posts.map((post) => (
                      <TableRow key={post.id} hover>
                        <TableCell>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                            <Thumb url={post.coverImageUrl} width={THUMB_SIZE} />
                            <Box sx={{ minWidth: 0 }}>
                              <Typography variant="body2" sx={{ fontWeight: 600, color: BRAND.ink }} noWrap>
                                {post.title}
                              </Typography>
                              <Typography variant="caption" sx={{ color: BRAND.slate }}>
                                /{post.slug}
                              </Typography>
                            </Box>
                          </Box>
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2" sx={{ color: BRAND.slate }}>
                            {post.category?.name ?? '—'}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <BlogStatusChip status={post.status} />
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2" sx={{ color: BRAND.slate }}>
                            {post.authorDisplayName ?? post.author?.fullName ?? '—'}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2" sx={{ color: BRAND.slate }}>
                            {formatDateTime(post.updatedAt)}
                          </Typography>
                        </TableCell>
                        <TableCell align="right">
                          <BlogPostActionsMenu post={post} />
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>

              <TablePagination
                component="div"
                count={data?.pagination.total ?? 0}
                page={page}
                onPageChange={(_, newPage) => setPage(newPage)}
                rowsPerPage={rowsPerPage}
                onRowsPerPageChange={(e) => changeRowsPerPage(parseInt(e.target.value, 10))}
                rowsPerPageOptions={[20, 50]}
                labelRowsPerPage="Số dòng/trang"
                labelDisplayedRows={({ from, to, count }) => `${from}–${to} trên ${count}`}
              />
            </>
          )}
        </Paper>
      )}
    </Container>
  )
}
