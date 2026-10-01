import { useMemo, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import {
  Alert,
  Box,
  Button,
  Container,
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
import { AddRounded, SearchRounded } from '@mui/icons-material'
import { getBlogCategories } from '../../services/BlogCategoryServices/BlogCategoryServices'
import type { BlogCategory } from '../../services/BlogCategoryServices/BlogCategoryTypes'
import {
  blogCategoryOptionLabel,
  blogCategorySubtreeIds,
  flattenBlogCategoryTree,
  type BlogCategoryNode,
} from '../../services/BlogCategoryServices/blogCategoryTree'
import { BRAND } from '../../config/brand'
import { formatDate } from '../../utils/date'
import StatusChip from '../../components/common/StatusChip'
import BlogCategoryFormDialog from '../../components/BlogCategory/BlogCategoryFormDialog'
import BlogCategoryActionsMenu from '../../components/BlogCategory/BlogCategoryActionsMenu'
import Loading from '../../components/common/Loading'

export default function BlogCategoriesPage() {
  const [search, setSearch] = useState('')
  const [formOpen, setFormOpen] = useState(false)
  const [editingCategory, setEditingCategory] = useState<BlogCategory | null>(null)

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['blogCategories'],
    queryFn: getBlogCategories,
  })

  const categories = useMemo(() => data?.categories ?? [], [data])
  const tree = useMemo(() => flattenBlogCategoryTree(categories), [categories])

  const rows = useMemo<BlogCategoryNode[]>(() => {
    const keyword = search.trim().toLowerCase()
    if (!keyword) return tree
    return categories
      .filter((category) => category.name.toLowerCase().includes(keyword) || category.slug.includes(keyword))
      .map((category) => ({ ...category, depth: 0 }))
  }, [categories, search, tree])

  const parentOptions = useMemo(() => {
    // Loại chính nó và toàn bộ nhánh con: gán cha là con cháu của mình tạo chu
    // trình. Danh mục tối đa 2 cấp (BR-blog-004) nên "danh mục cha" hợp lệ CHỈ
    // có thể là danh mục gốc (depth 0) — liệt kê cả cấp 2 thì chọn xong BE trả
    // 400 "tối đa 2 cấp" (RVW-027).
    const blocked = editingCategory ? blogCategorySubtreeIds(categories, editingCategory.id) : new Set<string>()
    return tree
      .filter((category) => category.depth === 0 && !blocked.has(category.id))
      .map((category) => ({ id: category.id, label: blogCategoryOptionLabel(category) }))
  }, [tree, categories, editingCategory])

  const handleAdd = () => {
    setEditingCategory(null)
    setFormOpen(true)
  }

  const handleEdit = (category: BlogCategory) => {
    setEditingCategory(category)
    setFormOpen(true)
  }

  return (
    <Container maxWidth="lg" sx={{ py: { xs: 3, md: 4 } }}>
      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ alignItems: { sm: 'center' }, justifyContent: 'space-between', mb: 3 }}>
        <Box>
          <Typography variant="h5" sx={{ fontWeight: 700, color: BRAND.ink }}>
            Danh mục bài viết
          </Typography>
          <Typography variant="body2" sx={{ color: BRAND.slate, mt: 0.5 }}>
            Quản lý cây danh mục dùng để phân loại và điều hướng bài viết.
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
          Thêm danh mục
        </Button>
      </Stack>

      <TextField
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Tìm theo tên hoặc slug..."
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
          Không tải được danh sách danh mục.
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
                    <TableCell>Danh mục</TableCell>
                    <TableCell>Số bài viết</TableCell>
                    <TableCell>Trạng thái</TableCell>
                    <TableCell>Ngày tạo</TableCell>
                    <TableCell align="right">Thao tác</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {rows.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={5} sx={{ textAlign: 'center', color: BRAND.slate, py: 6 }}>
                        Không tìm thấy danh mục phù hợp.
                      </TableCell>
                    </TableRow>
                  )}

                  {rows.map((category) => (
                    <TableRow key={category.id} hover>
                      <TableCell>
                        <Box sx={{ pl: category.depth * 3 }}>
                          <Typography variant="body2" sx={{ fontWeight: 600, color: BRAND.ink }}>
                            {category.name}
                          </Typography>
                          <Typography variant="caption" sx={{ color: BRAND.slate }}>
                            /{category.slug}
                          </Typography>
                        </Box>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" sx={{ color: BRAND.slate }}>
                          {category._count?.posts ?? 0}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <StatusChip active={category.isActive} inactiveLabel="Ngừng hiển thị" />
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" sx={{ color: BRAND.slate }}>
                          {formatDate(category.createdAt)}
                        </Typography>
                      </TableCell>
                      <TableCell align="right">
                        <BlogCategoryActionsMenu category={category} onEdit={handleEdit} />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </Paper>
      )}

      <BlogCategoryFormDialog
        open={formOpen}
        onClose={() => setFormOpen(false)}
        category={editingCategory}
        parentOptions={parentOptions}
      />
    </Container>
  )
}
