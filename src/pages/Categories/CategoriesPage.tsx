import { useMemo, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import {
  Alert,
  Box,
  Button,
  CircularProgress,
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
import { AddRounded, ImageOutlined, SearchRounded } from '@mui/icons-material'
import { getCategories } from '../../services/CategoryServices/CategoryServices'
import type { Category } from '../../services/CategoryServices/CategoryTypes'
import { BRAND } from '../../config/brand'
import { formatDate } from '../../utils/date'
import StatusChip from '../../components/common/StatusChip'
import CategoryFormDialog from '../../components/Category/CategoryFormDialog'
import CategoryActionsMenu from '../../components/Category/CategoryActionsMenu'

interface CategoryNode extends Category {
  depth: number
}

function flattenTree(categories: Category[]): CategoryNode[] {
  const byParent = new Map<string | null, Category[]>()
  for (const category of categories) {
    const key = category.parentId ?? null
    const siblings = byParent.get(key) ?? []
    siblings.push(category)
    byParent.set(key, siblings)
  }

  const result: CategoryNode[] = []
  const walk = (parentId: string | null, depth: number) => {
    for (const category of byParent.get(parentId) ?? []) {
      result.push({ ...category, depth })
      walk(category.id, depth + 1)
    }
  }
  walk(null, 0)
  return result
}

export default function CategoriesPage() {
  const [search, setSearch] = useState('')
  const [formOpen, setFormOpen] = useState(false)
  const [editingCategory, setEditingCategory] = useState<Category | null>(null)

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['categories'],
    queryFn: getCategories,
  })

  const categories = data?.categories ?? []
  const tree = useMemo(() => flattenTree(categories), [categories])

  const rows = useMemo<CategoryNode[]>(() => {
    const keyword = search.trim().toLowerCase()
    if (!keyword) return tree
    // Kết quả tìm kiếm hiện dạng phẳng — thứ bậc cha/con không còn ý nghĩa khi đã lọc.
    return categories
      .filter((category) => category.name.toLowerCase().includes(keyword) || category.slug.includes(keyword))
      .map((category) => ({ ...category, depth: 0 }))
  }, [categories, search, tree])

  const parentOptions = useMemo(
    () =>
      tree
        .filter((category) => category.id !== editingCategory?.id)
        .map((category) => ({ id: category.id, label: `${'— '.repeat(category.depth)}${category.name}` })),
    [tree, editingCategory],
  )

  const handleAdd = () => {
    setEditingCategory(null)
    setFormOpen(true)
  }

  const handleEdit = (category: Category) => {
    setEditingCategory(category)
    setFormOpen(true)
  }

  return (
    <Container maxWidth="lg" sx={{ py: { xs: 3, md: 4 } }}>
      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ alignItems: { sm: 'center' }, justifyContent: 'space-between', mb: 3 }}>
        <Box>
          <Typography variant="h5" sx={{ fontWeight: 700, color: BRAND.ink }}>
            Danh mục
          </Typography>
          <Typography variant="body2" sx={{ color: BRAND.slate, mt: 0.5 }}>
            Quản lý cây danh mục sản phẩm.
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
            <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
              <CircularProgress size={32} sx={{ color: BRAND.teal }} />
            </Box>
          ) : (
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Danh mục</TableCell>
                    <TableCell>Trạng thái</TableCell>
                    <TableCell>Ngày tạo</TableCell>
                    <TableCell align="right">Thao tác</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {rows.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={4} sx={{ textAlign: 'center', color: BRAND.slate, py: 6 }}>
                        Không tìm thấy danh mục phù hợp.
                      </TableCell>
                    </TableRow>
                  )}

                  {rows.map((category) => (
                    <TableRow key={category.id} hover>
                      <TableCell>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, pl: category.depth * 3 }}>
                          <Box
                            sx={{
                              width: 36,
                              height: 36,
                              borderRadius: 1.5,
                              overflow: 'hidden',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              bgcolor: 'rgba(16, 19, 22, 0.04)',
                              flexShrink: 0,
                            }}
                          >
                            {category.imageUrl ? (
                              <Box component="img" src={category.imageUrl} alt="" sx={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                            ) : (
                              <ImageOutlined fontSize="small" sx={{ color: BRAND.slate }} />
                            )}
                          </Box>
                          <Box>
                            <Typography variant="body2" sx={{ fontWeight: 600, color: BRAND.ink }}>
                              {category.name}
                            </Typography>
                            <Typography variant="caption" sx={{ color: BRAND.slate }}>
                              /{category.slug}
                            </Typography>
                          </Box>
                        </Box>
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
                        <CategoryActionsMenu category={category} onEdit={handleEdit} />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </Paper>
      )}

      <CategoryFormDialog
        open={formOpen}
        onClose={() => setFormOpen(false)}
        category={editingCategory}
        parentOptions={parentOptions}
      />
    </Container>
  )
}
