import { useMemo, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import {
  Alert,
  Box,
  Button,
  CircularProgress,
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
  TableRow,
  TextField,
  Typography,
} from '@mui/material'
import { AddRounded, ImageOutlined, SearchRounded } from '@mui/icons-material'
import { getBanners } from '../../services/BannerServices/BannerServices'
import {
  ALL_BANNER_POSITIONS,
  BANNER_POSITION_LABEL,
  type Banner,
  type BannerPosition,
} from '../../services/BannerServices/BannerTypes'
import { BRAND } from '../../config/brand'
import { formatDate } from '../../utils/date'
import { thumbUrl } from '../../utils/cloudinaryUrl'
import StatusChip from '../../components/common/StatusChip'
import BannerFormDialog from '../../components/Banner/BannerFormDialog'
import BannerActionsMenu from '../../components/Banner/BannerActionsMenu'

type PositionFilter = BannerPosition | 'ALL'

// Ô ảnh banner không vuông — truyền cả hai chiều cho thumbUrl để CDN cắt đúng
// tỉ lệ đang hiển thị.
const THUMB_W = 64
const THUMB_H = 36

export default function BannersPage() {
  const [search, setSearch] = useState('')
  const [positionFilter, setPositionFilter] = useState<PositionFilter>('ALL')
  const [formOpen, setFormOpen] = useState(false)
  const [editingBanner, setEditingBanner] = useState<Banner | null>(null)

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['banners', positionFilter],
    queryFn: () => getBanners({ position: positionFilter === 'ALL' ? undefined : positionFilter }),
  })

  const banners = data?.banners ?? []

  const rows = useMemo(() => {
    const keyword = search.trim().toLowerCase()
    return banners.filter((banner) => banner.alt.toLowerCase().includes(keyword) || banner.href.toLowerCase().includes(keyword))
  }, [banners, search])

  const handleAdd = () => {
    setEditingBanner(null)
    setFormOpen(true)
  }

  const handleEdit = (banner: Banner) => {
    setEditingBanner(banner)
    setFormOpen(true)
  }

  return (
    <Container maxWidth="lg" sx={{ py: { xs: 3, md: 4 } }}>
      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ alignItems: { sm: 'center' }, justifyContent: 'space-between', mb: 3 }}>
        <Box>
          <Typography variant="h5" sx={{ fontWeight: 700, color: BRAND.ink }}>
            Banner
          </Typography>
          <Typography variant="body2" sx={{ color: BRAND.slate, mt: 0.5 }}>
            Quản lý banner hiển thị trên giao diện người dùng.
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
          Thêm banner
        </Button>
      </Stack>

      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} sx={{ mb: 2.5 }}>
        <TextField
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Tìm theo alt text hoặc đường dẫn..."
          size="small"
          fullWidth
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
          label="Vị trí"
          value={positionFilter}
          onChange={(e) => setPositionFilter(e.target.value as PositionFilter)}
          sx={{ minWidth: { xs: '100%', sm: 220 } }}
        >
          <MenuItem value="ALL">Tất cả vị trí</MenuItem>
          {ALL_BANNER_POSITIONS.map((position) => (
            <MenuItem key={position} value={position}>
              {BANNER_POSITION_LABEL[position]}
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
          Không tải được danh sách banner.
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
                    <TableCell>Banner</TableCell>
                    <TableCell>Vị trí</TableCell>
                    <TableCell>Trạng thái</TableCell>
                    <TableCell>Ngày tạo</TableCell>
                    <TableCell align="right">Thao tác</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {rows.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={5} sx={{ textAlign: 'center', color: BRAND.slate, py: 6 }}>
                        Không tìm thấy banner phù hợp.
                      </TableCell>
                    </TableRow>
                  )}

                  {rows.map((banner) => (
                    <TableRow key={banner.id} hover>
                      <TableCell>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                          <Box
                            sx={{
                              width: THUMB_W,
                              height: THUMB_H,
                              borderRadius: 1.5,
                              overflow: 'hidden',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              bgcolor: 'rgba(16, 19, 22, 0.04)',
                              flexShrink: 0,
                            }}
                          >
                            {banner.imageUrl ? (
                              <Box
                                component="img"
                                src={thumbUrl(banner.imageUrl, THUMB_W, THUMB_H)}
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
                              {banner.alt}
                            </Typography>
                            <Typography variant="caption" sx={{ color: BRAND.slate }}>
                              {banner.href}
                            </Typography>
                          </Box>
                        </Box>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" sx={{ color: BRAND.slate }}>
                          {BANNER_POSITION_LABEL[banner.position]}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <StatusChip active={banner.isActive} inactiveLabel="Ngừng hiển thị" />
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" sx={{ color: BRAND.slate }}>
                          {formatDate(banner.createdAt)}
                        </Typography>
                      </TableCell>
                      <TableCell align="right">
                        <BannerActionsMenu banner={banner} onEdit={handleEdit} />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </Paper>
      )}

      <BannerFormDialog open={formOpen} onClose={() => setFormOpen(false)} banner={editingBanner} />
    </Container>
  )
}
