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
import { getBrands } from '../../services/BrandServices/BrandServices'
import type { Brand } from '../../services/BrandServices/BrandTypes'
import { BRAND } from '../../config/brand'
import { formatDate } from '../../utils/date'
import { thumbUrl } from '../../utils/cloudinaryUrl'
import StatusChip from '../../components/common/StatusChip'
import BrandFormDialog from '../../components/Brand/BrandFormDialog'
import BrandActionsMenu from '../../components/Brand/BrandActionsMenu'

const THUMB_SIZE = 36

export default function BrandsPage() {
  const [search, setSearch] = useState('')
  const [formOpen, setFormOpen] = useState(false)
  const [editingBrand, setEditingBrand] = useState<Brand | null>(null)

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['brands'],
    queryFn: getBrands,
  })

  const brands = data?.brands ?? []

  const rows = useMemo(() => {
    const keyword = search.trim().toLowerCase()
    if (!keyword) return brands
    return brands.filter((brand) => brand.name.toLowerCase().includes(keyword) || brand.slug.includes(keyword))
  }, [brands, search])

  const handleAdd = () => {
    setEditingBrand(null)
    setFormOpen(true)
  }

  const handleEdit = (brand: Brand) => {
    setEditingBrand(brand)
    setFormOpen(true)
  }

  return (
    <Container maxWidth="lg" sx={{ py: { xs: 3, md: 4 } }}>
      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ alignItems: { sm: 'center' }, justifyContent: 'space-between', mb: 3 }}>
        <Box>
          <Typography variant="h5" sx={{ fontWeight: 700, color: BRAND.ink }}>
            Thương hiệu
          </Typography>
          <Typography variant="body2" sx={{ color: BRAND.slate, mt: 0.5 }}>
            Quản lý thương hiệu gắn với sản phẩm.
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
          Thêm thương hiệu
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
          Không tải được danh sách thương hiệu.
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
                    <TableCell>Thương hiệu</TableCell>
                    <TableCell>Trạng thái</TableCell>
                    <TableCell>Ngày tạo</TableCell>
                    <TableCell align="right">Thao tác</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {rows.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={4} sx={{ textAlign: 'center', color: BRAND.slate, py: 6 }}>
                        Không tìm thấy thương hiệu phù hợp.
                      </TableCell>
                    </TableRow>
                  )}

                  {rows.map((brand) => (
                    <TableRow key={brand.id} hover>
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
                            {brand.logoUrl ? (
                              <Box
                                component="img"
                                src={thumbUrl(brand.logoUrl, THUMB_SIZE)}
                                alt=""
                                loading="lazy"
                                sx={{ width: '100%', height: '100%', objectFit: 'cover' }}
                              />
                            ) : (
                              <ImageOutlined fontSize="small" sx={{ color: BRAND.slate }} />
                            )}
                          </Box>
                          <Box>
                            <Typography variant="body2" sx={{ fontWeight: 600, color: BRAND.ink }}>
                              {brand.name}
                            </Typography>
                            <Typography variant="caption" sx={{ color: BRAND.slate }}>
                              /{brand.slug}
                            </Typography>
                          </Box>
                        </Box>
                      </TableCell>
                      <TableCell>
                        <StatusChip active={brand.isActive} inactiveLabel="Ngừng hiển thị" />
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" sx={{ color: BRAND.slate }}>
                          {formatDate(brand.createdAt)}
                        </Typography>
                      </TableCell>
                      <TableCell align="right">
                        <BrandActionsMenu brand={brand} onEdit={handleEdit} />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </Paper>
      )}

      <BrandFormDialog open={formOpen} onClose={() => setFormOpen(false)} brand={editingBrand} />
    </Container>
  )
}
