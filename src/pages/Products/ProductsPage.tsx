import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { keepPreviousData, useQuery } from '@tanstack/react-query'
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Container,
  InputAdornment,
  LinearProgress,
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
import { AddRounded, ImageOutlined, SearchRounded, StarRounded } from '@mui/icons-material'
import { getProducts } from '../../services/ProductServices/ProductServices'
import { SORT_OPTIONS, type ProductListItem, type ProductVariant } from '../../services/ProductServices/ProductTypes'
import { getCategories } from '../../services/CategoryServices/CategoryServices'
import { categoryOptionLabel, flattenTree } from '../../services/CategoryServices/categoryTree'
import { getBrands } from '../../services/BrandServices/BrandServices'
import { BRAND } from '../../config/brand'
import { formatDate } from '../../utils/date'
import { formatCurrency } from '../../utils/currency'
import { thumbUrl } from '../../utils/cloudinaryUrl'
import { useDebouncedValue } from '../../utils/useDebouncedValue'
import StatusChip from '../../components/common/StatusChip'
import ProductActionsMenu from '../../components/Product/ProductActionsMenu'

type StatusFilter = 'ALL' | 'ACTIVE' | 'INACTIVE'
type FeaturedFilter = 'ALL' | 'FEATURED' | 'NOT_FEATURED'

const THUMB_SIZE = 48

function formatPriceRange(variants: ProductVariant[]): string {
  if (variants.length === 0) return '—'
  const prices = variants.map((v) => Number(v.salePrice))
  const min = Math.min(...prices)
  const max = Math.max(...prices)
  return min === max ? formatCurrency(min) : `${formatCurrency(min)} - ${formatCurrency(max)}`
}

function totalStock(variants: ProductVariant[]): number {
  return variants.reduce((sum, v) => sum + v.stock, 0)
}

export default function ProductsPage() {
  const navigate = useNavigate()
  const [page, setPage] = useState(0)
  const [rowsPerPage, setRowsPerPage] = useState(20)

  const [search, setSearch] = useState('')
  const debouncedSearch = useDebouncedValue(search, 400)
  const [categoryFilter, setCategoryFilter] = useState('ALL')
  const [brandFilter, setBrandFilter] = useState('ALL')
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('ALL')
  const [featuredFilter, setFeaturedFilter] = useState<FeaturedFilter>('ALL')
  const [sort, setSort] = useState<(typeof SORT_OPTIONS)[number]['value']>('newest')

  const { data: categoriesData } = useQuery({ queryKey: ['categories'], queryFn: getCategories })
  const { data: brandsData } = useQuery({ queryKey: ['brands'], queryFn: getBrands })
  const brands = brandsData?.brands ?? []
  // Xếp theo cây để nhìn ra quan hệ cha/con trong dropdown lọc.
  const categoryTree = useMemo(() => flattenTree(categoriesData?.categories ?? []), [categoriesData])

  const { data, isLoading, isFetching, isError, refetch } = useQuery({
    queryKey: ['products', page, rowsPerPage, debouncedSearch, categoryFilter, brandFilter, statusFilter, featuredFilter, sort],
    queryFn: () =>
      getProducts({
        page: page + 1,
        limit: rowsPerPage,
        search: debouncedSearch || undefined,
        category: categoryFilter === 'ALL' ? undefined : categoryFilter,
        brand: brandFilter === 'ALL' ? undefined : brandFilter,
        isActive: statusFilter === 'ALL' ? undefined : statusFilter === 'ACTIVE' ? 'true' : 'false',
        isFeatured: featuredFilter === 'ALL' ? undefined : featuredFilter === 'FEATURED' ? 'true' : 'false',
        sort,
      }),
    placeholderData: keepPreviousData,
  })

  const products = data?.products ?? []

  const resetToFirstPage = () => setPage(0)

  return (
    <Container maxWidth="lg" sx={{ py: { xs: 3, md: 4 } }}>
      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ alignItems: { sm: 'center' }, justifyContent: 'space-between', mb: 3 }}>
        <Box>
          <Typography variant="h5" sx={{ fontWeight: 700, color: BRAND.ink }}>
            Sản phẩm
          </Typography>
          <Typography variant="body2" sx={{ color: BRAND.slate, mt: 0.5 }}>
            Quản lý danh sách sản phẩm đang kinh doanh.
          </Typography>
        </Box>

        <Button
          variant="contained"
          startIcon={<AddRounded />}
          onClick={() => navigate('/products/new')}
          sx={{
            bgcolor: BRAND.teal,
            textTransform: 'none',
            fontWeight: 600,
            borderRadius: 2,
            alignSelf: { xs: 'flex-start', sm: 'center' },
            '&:hover': { bgcolor: BRAND.tealHover },
          }}
        >
          Thêm sản phẩm
        </Button>
      </Stack>

      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} sx={{ mb: 2.5, flexWrap: 'wrap', rowGap: 1.5 }}>
        <TextField
          value={search}
          onChange={(e) => {
            setSearch(e.target.value)
            resetToFirstPage()
          }}
          placeholder="Tìm theo tên sản phẩm..."
          size="small"
          sx={{ flex: 1, minWidth: { xs: '100%', sm: 220 } }}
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

        <TextField
          select
          size="small"
          label="Danh mục"
          value={categoryFilter}
          onChange={(e) => {
            setCategoryFilter(e.target.value)
            resetToFirstPage()
          }}
          sx={{ minWidth: { xs: '100%', sm: 160 } }}
        >
          <MenuItem value="ALL">Tất cả danh mục</MenuItem>
          {categoryTree.map((c) => (
            <MenuItem key={c.id} value={c.slug}>
              {categoryOptionLabel(c)}
            </MenuItem>
          ))}
        </TextField>

        <TextField
          select
          size="small"
          label="Thương hiệu"
          value={brandFilter}
          onChange={(e) => {
            setBrandFilter(e.target.value)
            resetToFirstPage()
          }}
          sx={{ minWidth: { xs: '100%', sm: 160 } }}
        >
          <MenuItem value="ALL">Tất cả thương hiệu</MenuItem>
          {brands.map((b) => (
            <MenuItem key={b.id} value={b.slug}>
              {b.name}
            </MenuItem>
          ))}
        </TextField>

        <TextField
          select
          size="small"
          label="Trạng thái"
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value as StatusFilter)
            resetToFirstPage()
          }}
          sx={{ minWidth: { xs: '100%', sm: 150 } }}
        >
          <MenuItem value="ALL">Tất cả trạng thái</MenuItem>
          <MenuItem value="ACTIVE">Đang hiển thị</MenuItem>
          <MenuItem value="INACTIVE">Đã ẩn</MenuItem>
        </TextField>

        <TextField
          select
          size="small"
          label="Nổi bật"
          value={featuredFilter}
          onChange={(e) => {
            setFeaturedFilter(e.target.value as FeaturedFilter)
            resetToFirstPage()
          }}
          sx={{ minWidth: { xs: '100%', sm: 150 } }}
        >
          <MenuItem value="ALL">Tất cả</MenuItem>
          <MenuItem value="FEATURED">Nổi bật</MenuItem>
          <MenuItem value="NOT_FEATURED">Không nổi bật</MenuItem>
        </TextField>

        <TextField
          select
          size="small"
          label="Sắp xếp"
          value={sort}
          onChange={(e) => setSort(e.target.value as typeof sort)}
          sx={{ minWidth: { xs: '100%', sm: 150 } }}
        >
          {SORT_OPTIONS.map((opt) => (
            <MenuItem key={opt.value} value={opt.value}>
              {opt.label}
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
          Không tải được danh sách sản phẩm.
        </Alert>
      ) : (
        <Paper sx={{ borderRadius: 3, border: '1px solid rgba(16, 19, 22, 0.08)', boxShadow: 'none' }}>
          {isFetching && <LinearProgress sx={{ '& .MuiLinearProgress-bar': { bgcolor: BRAND.teal } }} />}

          {isLoading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
              <CircularProgress size={32} sx={{ color: BRAND.teal }} />
            </Box>
          ) : (
            <>
              <TableContainer>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>Sản phẩm</TableCell>
                      <TableCell>Giá bán</TableCell>
                      <TableCell>Tồn kho</TableCell>
                      <TableCell>Trạng thái</TableCell>
                      <TableCell>Ngày tạo</TableCell>
                      <TableCell align="right">Thao tác</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {products.length === 0 && (
                      <TableRow>
                        <TableCell colSpan={6} sx={{ textAlign: 'center', color: BRAND.slate, py: 6 }}>
                          Không tìm thấy sản phẩm phù hợp.
                        </TableCell>
                      </TableRow>
                    )}

                    {products.map((product: ProductListItem) => {
                      const cover = product.images[0]?.url
                      return (
                        <TableRow key={product.id} hover>
                          <TableCell>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                              <Box
                                sx={{
                                  width: THUMB_SIZE,
                                  height: THUMB_SIZE,
                                  borderRadius: 1.5,
                                  overflow: 'hidden',
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  bgcolor: 'rgba(16, 19, 22, 0.04)',
                                  flexShrink: 0,
                                }}
                              >
                                {cover ? (
                                  <Box
                                    component="img"
                                    src={thumbUrl(cover, THUMB_SIZE)}
                                    alt=""
                                    loading="lazy"
                                    sx={{ width: '100%', height: '100%', objectFit: 'cover' }}
                                  />
                                ) : (
                                  <ImageOutlined fontSize="small" sx={{ color: BRAND.slate }} />
                                )}
                              </Box>
                              <Box>
                                <Stack direction="row" spacing={0.5} sx={{ alignItems: 'center' }}>
                                  <Typography variant="body2" sx={{ fontWeight: 600, color: BRAND.ink }}>
                                    {product.name}
                                  </Typography>
                                  {product.isFeatured && <StarRounded fontSize="small" sx={{ color: BRAND.teal }} />}
                                </Stack>
                                <Typography variant="caption" sx={{ color: BRAND.slate }}>
                                  {product.category.name} · {product.brand.name}
                                </Typography>
                              </Box>
                            </Box>
                          </TableCell>
                          <TableCell>
                            <Typography variant="body2" sx={{ color: BRAND.slate }}>
                              {formatPriceRange(product.variants)}
                            </Typography>
                          </TableCell>
                          <TableCell>
                            <Typography variant="body2" sx={{ color: BRAND.slate }}>
                              {totalStock(product.variants)}
                            </Typography>
                          </TableCell>
                          <TableCell>
                            <StatusChip active={product.isActive} inactiveLabel="Đã ẩn" />
                          </TableCell>
                          <TableCell>
                            <Typography variant="body2" sx={{ color: BRAND.slate }}>
                              {formatDate(product.createdAt)}
                            </Typography>
                          </TableCell>
                          <TableCell align="right">
                            <ProductActionsMenu product={product} onEdit={(p) => navigate(`/products/${p.id}/edit`)} />
                          </TableCell>
                        </TableRow>
                      )
                    })}
                  </TableBody>
                </Table>
              </TableContainer>

              <TablePagination
                component="div"
                count={data?.pagination.total ?? 0}
                page={page}
                onPageChange={(_, newPage) => setPage(newPage)}
                rowsPerPage={rowsPerPage}
                onRowsPerPageChange={(e) => {
                  setRowsPerPage(parseInt(e.target.value, 10))
                  resetToFirstPage()
                }}
                rowsPerPageOptions={[12, 20, 50]}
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
