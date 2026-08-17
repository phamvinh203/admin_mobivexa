import { useState } from 'react'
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
import { SearchRounded } from '@mui/icons-material'
import { getInventory } from '../../services/InventoryServices/InventoryServices'
import {
  DEFAULT_LOW_THRESHOLD,
  type InventorySummary,
  type InventoryVariant,
  type StockStatus,
} from '../../services/InventoryServices/InventoryTypes'
import { getBrands } from '../../services/BrandServices/BrandServices'
import { BRAND } from '../../config/brand'
import { useDebouncedValue } from '../../utils/useDebouncedValue'
import InventoryRow from '../../components/Inventory/InventoryRow'
import StockUpdateDialog from '../../components/Inventory/StockUpdateDialog'
import { STOCK_STATUS_META, STOCK_STATUS_OPTIONS } from '../../components/Inventory/stockStatus'

interface SummaryCardProps {
  label: string
  value: number
  color?: string
  hint?: string
}

function SummaryCard({ label, value, color = BRAND.ink, hint }: SummaryCardProps) {
  return (
    <Paper
      sx={{
        flex: '1 1 160px',
        minWidth: 150,
        p: 2,
        borderRadius: 3,
        border: '1px solid rgba(16, 19, 22, 0.08)',
        boxShadow: 'none',
      }}
    >
      <Typography variant="caption" sx={{ color: BRAND.slate }}>
        {label}
      </Typography>
      <Typography variant="h5" sx={{ fontWeight: 700, color, mt: 0.5 }}>
        {value.toLocaleString('vi-VN')}
      </Typography>
      {hint && (
        <Typography variant="caption" sx={{ color: BRAND.slate }}>
          {hint}
        </Typography>
      )}
    </Paper>
  )
}

function SummaryCards({ summary, threshold }: { summary: InventorySummary; threshold: number }) {
  return (
    <Stack direction="row" spacing={1.5} sx={{ mb: 2.5, flexWrap: 'wrap', rowGap: 1.5 }}>
      <SummaryCard label="Tổng phiên bản" value={summary.totalVariants} />
      <SummaryCard label="Tổng tồn kho" value={summary.totalStock} hint="sản phẩm trong kho" />
      <SummaryCard
        label={STOCK_STATUS_META.in_stock.label}
        value={summary.inStock}
        color={STOCK_STATUS_META.in_stock.color}
        hint={`tồn > ${threshold}`}
      />
      <SummaryCard
        label={STOCK_STATUS_META.low_stock.label}
        value={summary.lowStock}
        color={STOCK_STATUS_META.low_stock.color}
        hint={`tồn 1–${threshold}`}
      />
      <SummaryCard
        label={STOCK_STATUS_META.out_of_stock.label}
        value={summary.outOfStock}
        color={STOCK_STATUS_META.out_of_stock.color}
        hint="tồn = 0"
      />
    </Stack>
  )
}

export default function InventoryPage() {
  const [page, setPage] = useState(0)
  const [rowsPerPage, setRowsPerPage] = useState(20)

  const [search, setSearch] = useState('')
  const debouncedSearch = useDebouncedValue(search, 400)
  const [stockStatus, setStockStatus] = useState<StockStatus>('all')
  const [brandFilter, setBrandFilter] = useState('ALL')
  // Giữ dạng chuỗi để ô nhập xoá trắng được; chỉ parse khi gửi lên API.
  const [threshold, setThreshold] = useState(String(DEFAULT_LOW_THRESHOLD))
  const debouncedThreshold = useDebouncedValue(threshold, 400)
  const effectiveThreshold = Math.max(1, Number(debouncedThreshold) || DEFAULT_LOW_THRESHOLD)

  const [editing, setEditing] = useState<InventoryVariant | null>(null)

  const { data: brandsData } = useQuery({ queryKey: ['brands'], queryFn: getBrands })
  const brands = brandsData?.brands ?? []

  const { data, isLoading, isFetching, isError, refetch } = useQuery({
    queryKey: ['inventory', page, rowsPerPage, debouncedSearch, stockStatus, brandFilter, effectiveThreshold],
    queryFn: () =>
      getInventory({
        page: page + 1,
        limit: rowsPerPage,
        search: debouncedSearch || undefined,
        stockStatus: stockStatus === 'all' ? undefined : stockStatus,
        brandSlug: brandFilter === 'ALL' ? undefined : brandFilter,
        lowThreshold: effectiveThreshold,
      }),
    placeholderData: keepPreviousData,
  })

  const variants = data?.variants ?? []
  const resetToFirstPage = () => setPage(0)

  return (
    <Container maxWidth="lg" sx={{ py: { xs: 3, md: 4 } }}>
      <Box sx={{ mb: 3 }}>
        <Typography variant="h5" sx={{ fontWeight: 700, color: BRAND.ink }}>
          Tồn kho
        </Typography>
        <Typography variant="body2" sx={{ color: BRAND.slate, mt: 0.5 }}>
          Theo dõi và cập nhật số lượng tồn kho theo từng phiên bản sản phẩm.
        </Typography>
      </Box>

      {data && <SummaryCards summary={data.summary} threshold={effectiveThreshold} />}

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
          label="Trạng thái tồn"
          value={stockStatus}
          onChange={(e) => {
            setStockStatus(e.target.value as StockStatus)
            resetToFirstPage()
          }}
          sx={{ minWidth: { xs: '100%', sm: 170 } }}
        >
          {STOCK_STATUS_OPTIONS.map((opt) => (
            <MenuItem key={opt.value} value={opt.value}>
              {opt.label}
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
          sx={{ minWidth: { xs: '100%', sm: 170 } }}
        >
          <MenuItem value="ALL">Tất cả thương hiệu</MenuItem>
          {brands.map((b) => (
            <MenuItem key={b.id} value={b.slug}>
              {b.name}
            </MenuItem>
          ))}
        </TextField>

        <TextField
          size="small"
          type="number"
          label="Ngưỡng sắp hết"
          value={threshold}
          onChange={(e) => {
            setThreshold(e.target.value)
            resetToFirstPage()
          }}
          helperText={`Tồn ≤ ${effectiveThreshold} bị coi là sắp hết`}
          sx={{ minWidth: { xs: '100%', sm: 150 } }}
          slotProps={{ htmlInput: { min: 1, step: 1 } }}
        />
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
          Không tải được dữ liệu tồn kho.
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
                      <TableCell>SKU</TableCell>
                      <TableCell>Phiên bản</TableCell>
                      <TableCell align="right">Giá bán</TableCell>
                      <TableCell align="right">Tồn kho</TableCell>
                      <TableCell>Trạng thái</TableCell>
                      <TableCell align="right">Thao tác</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {variants.length === 0 && (
                      <TableRow>
                        <TableCell colSpan={7} sx={{ textAlign: 'center', color: BRAND.slate, py: 6 }}>
                          Không tìm thấy phiên bản phù hợp.
                        </TableCell>
                      </TableRow>
                    )}

                    {variants.map((variant) => (
                      <InventoryRow
                        key={variant.id}
                        variant={variant}
                        threshold={effectiveThreshold}
                        onEdit={setEditing}
                      />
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
                onRowsPerPageChange={(e) => {
                  setRowsPerPage(parseInt(e.target.value, 10))
                  resetToFirstPage()
                }}
                rowsPerPageOptions={[20, 50, 100]}
                labelRowsPerPage="Số dòng/trang"
                labelDisplayedRows={({ from, to, count }) => `${from}–${to} trên ${count}`}
              />
            </>
          )}
        </Paper>
      )}

      <StockUpdateDialog variant={editing} onClose={() => setEditing(null)} />
    </Container>
  )
}
