import { useMemo, useState, type ReactNode } from 'react'
import { useQuery } from '@tanstack/react-query'
import {
  Alert,
  Box,
  Button,
  Chip,
  Container,
  Grid,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material'
import { RefreshRounded } from '@mui/icons-material'
import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { getDashboard } from '../../services/DashboardServices/DashboardServices'
import type { RevenuePoint } from '../../services/DashboardServices/DashboardTypes'
import { ORDER_STATUS_META } from '../../components/Order/orderStatus'
import SummaryCard from '../../components/common/SummaryCard'
import Loading from '../../components/common/Loading'
import { BRAND } from '../../config/brand'
import { formatCurrency, formatNumber } from '../../utils/currency'
import { getStoredUser } from '../../utils/auth'

interface StatusSlice {
  status: string
  label: string
  color: string
  count: number
}

// Cắt trực tiếp chuỗi yyyy-mm-dd thay vì new Date(): chuỗi ngày parse thành nửa
// đêm UTC, máy ở múi giờ âm sẽ hiển thị nhầm "2026-10-01" thành 30/09.
function shortDate(isoDate: string): string {
  return `${isoDate.slice(8, 10)}/${isoDate.slice(5, 7)}`
}

// Trục Y hẹp chỉ cần nhịp tương đối — "1,2tr" đọc nhanh hơn "1200000".
function compactMoney(value: number): string {
  if (value >= 1_000_000) {
    return `${(value / 1_000_000).toLocaleString('vi-VN', { maximumFractionDigits: 1 })}tr`
  }
  if (value >= 1_000) return `${Math.round(value / 1_000)}k`
  return formatNumber(value)
}

function SectionPaper({ children }: { children: ReactNode }) {
  return (
    <Paper
      sx={{
        borderRadius: 3,
        border: '1px solid rgba(16, 19, 22, 0.08)',
        boxShadow: 'none',
        height: '100%',
      }}
    >
      {children}
    </Paper>
  )
}

interface RevenueTooltipProps {
  active?: boolean
  payload?: { payload: RevenuePoint }[]
}

function RevenueTooltip({ active, payload }: RevenueTooltipProps) {
  if (!active || !payload?.length) return null
  const point = payload[0].payload
  return (
    <Paper sx={{ p: 1.25, borderRadius: 2, border: '1px solid rgba(16, 19, 22, 0.08)', boxShadow: 'none' }}>
      <Typography variant="caption" sx={{ color: BRAND.slate }}>
        {shortDate(point.date)}
      </Typography>
      <Typography variant="body2" sx={{ fontWeight: 700, color: BRAND.ink }}>
        {formatCurrency(point.revenue)}
      </Typography>
      <Typography variant="caption" sx={{ color: BRAND.slate }}>
        {formatNumber(point.orders)} đơn
      </Typography>
    </Paper>
  )
}

interface StatusTooltipProps {
  active?: boolean
  payload?: { payload: StatusSlice }[]
}

function StatusTooltip({ active, payload }: StatusTooltipProps) {
  if (!active || !payload?.length) return null
  const slice = payload[0].payload
  return (
    <Paper sx={{ p: 1.25, borderRadius: 2, border: '1px solid rgba(16, 19, 22, 0.08)', boxShadow: 'none' }}>
      <Typography variant="caption" sx={{ color: BRAND.slate }}>
        {slice.label}
      </Typography>
      <Typography variant="body2" sx={{ fontWeight: 700, color: BRAND.ink }}>
        {formatNumber(slice.count)} đơn
      </Typography>
    </Paper>
  )
}

export default function HomePage() {
  const [user] = useState(() => getStoredUser())

  const { data, isLoading, isFetching, isError, refetch } = useQuery({
    queryKey: ['dashboard'],
    queryFn: getDashboard,
  })

  const statusSlices = useMemo<StatusSlice[]>(
    () =>
      (data?.ordersByStatus ?? []).map((item) => ({
        status: item.status,
        // Backend có thể trả status mới trước khi FE kịp cập nhật meta — rơi về
        // nhãn/màu gốc thay vì crash hoặc làm mất miếng khỏi biểu đồ.
        label: ORDER_STATUS_META[item.status]?.label ?? item.status,
        color: ORDER_STATUS_META[item.status]?.color ?? BRAND.slate,
        count: item.count,
      })),
    [data],
  )
  const totalOrders = statusSlices.reduce((sum, slice) => sum + slice.count, 0)
  // Contract không trả sẵn tổng 30 ngày — tự cộng từ đúng 30 điểm của biểu đồ
  // để thẻ KPI và đường vẽ không bao giờ lệch nhau.
  const revenue30d = data?.revenue30d.reduce((sum, point) => sum + point.revenue, 0) ?? 0

  return (
    <Container maxWidth="lg" sx={{ py: { xs: 3, md: 4 } }}>
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        spacing={2}
        sx={{ mb: 3, justifyContent: 'space-between', alignItems: { sm: 'flex-start' } }}
      >
        <Box>
          <Typography variant="h5" sx={{ fontWeight: 700, color: BRAND.ink }}>
            Tổng quan
          </Typography>
          <Typography variant="body2" sx={{ color: BRAND.slate, mt: 0.5 }}>
            Chào {user?.fullName || 'bạn'} — hiệu quả kinh doanh Mobivexa hôm nay và trong 30 ngày qua.
          </Typography>
        </Box>

        {/* Dashboard đắt join nhiều bảng nên nằm trong staleTime 5 phút của app —
            số trên màn có thể cũ, nút này để admin chủ động kéo số mới nhất. */}
        <Button
          variant="text"
          startIcon={<RefreshRounded fontSize="small" />}
          onClick={() => refetch()}
          disabled={isFetching}
          sx={{ textTransform: 'none', fontWeight: 600, color: BRAND.slate, flexShrink: 0 }}
        >
          Làm mới
        </Button>
      </Stack>

      {isLoading ? (
        <Loading fullScreen={false} />
      ) : isError || !data ? (
        <Alert
          severity="error"
          action={
            <Button color="inherit" size="small" onClick={() => refetch()}>
              Thử lại
            </Button>
          }
        >
          Không tải được dữ liệu tổng quan.
        </Alert>
      ) : (
        <Stack spacing={2}>
          <Stack direction="row" spacing={1.5} sx={{ flexWrap: 'wrap', rowGap: 1.5 }}>
            <SummaryCard
              label="Doanh thu hôm nay"
              value={formatCurrency(data.today.revenue)}
              color={BRAND.teal}
              hint="đã thanh toán, chưa bị hủy"
            />
            <SummaryCard label="Đơn hàng hôm nay" value={formatNumber(data.today.orders)} hint="mọi trạng thái" />
            <SummaryCard label="Người dùng mới" value={formatNumber(data.today.newUsers)} hint="đăng ký hôm nay" />
            <SummaryCard
              label="Doanh thu 30 ngày"
              value={formatCurrency(revenue30d)}
              color={BRAND.blue}
              hint="tổng của biểu đồ dưới"
            />
          </Stack>

          <Grid container spacing={2}>
            <Grid size={12}>
              <SectionPaper>
                <Box sx={{ p: { xs: 2, md: 2.5 } }}>
                  <Typography variant="subtitle1" sx={{ fontWeight: 700, color: BRAND.ink }}>
                    Doanh thu 30 ngày qua
                  </Typography>
                  <Typography variant="caption" sx={{ color: BRAND.slate }}>
                    Ngày không có đơn vẫn hiển thị 0 để đường vẽ không bóp méo trục thời gian.
                  </Typography>
                  <Box sx={{ height: 320, mt: 2 }}>
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={data.revenue30d} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
                        <defs>
                          <linearGradient id="dashboardRevenueFill" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor={BRAND.teal} stopOpacity={0.28} />
                            <stop offset="100%" stopColor={BRAND.teal} stopOpacity={0.02} />
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(16, 19, 22, 0.08)" />
                        <XAxis
                          dataKey="date"
                          tickFormatter={shortDate}
                          tick={{ fontSize: 11, fill: BRAND.slate }}
                          axisLine={false}
                          tickLine={false}
                          minTickGap={24}
                        />
                        <YAxis
                          tickFormatter={compactMoney}
                          tick={{ fontSize: 11, fill: BRAND.slate }}
                          axisLine={false}
                          tickLine={false}
                          width={48}
                        />
                        <Tooltip content={<RevenueTooltip />} cursor={{ stroke: BRAND.teal, strokeDasharray: '4 4' }} />
                        <Area
                          type="monotone"
                          dataKey="revenue"
                          stroke={BRAND.teal}
                          strokeWidth={2}
                          fill="url(#dashboardRevenueFill)"
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </Box>
                </Box>
              </SectionPaper>
            </Grid>

            <Grid size={{ xs: 12, md: 5 }}>
              <SectionPaper>
                <Box sx={{ p: { xs: 2, md: 2.5 }, display: 'flex', flexDirection: 'column', height: '100%' }}>
                  <Typography variant="subtitle1" sx={{ fontWeight: 700, color: BRAND.ink }}>
                    Đơn theo trạng thái
                  </Typography>
                  {totalOrders === 0 ? (
                    <Typography variant="body2" sx={{ color: BRAND.slate, py: 6, textAlign: 'center' }}>
                      Chưa có đơn hàng nào.
                    </Typography>
                  ) : (
                    <>
                      <Box sx={{ position: 'relative', height: 220, mt: 1 }}>
                        <ResponsiveContainer width="100%" height="100%">
                          <PieChart>
                            <Tooltip content={<StatusTooltip />} />
                            <Pie
                              data={statusSlices}
                              dataKey="count"
                              nameKey="label"
                              innerRadius={62}
                              outerRadius={88}
                              paddingAngle={3}
                              strokeWidth={0}
                            >
                              {statusSlices.map((slice) => (
                                <Cell key={slice.status} fill={slice.color} />
                              ))}
                            </Pie>
                          </PieChart>
                        </ResponsiveContainer>
                        {/* recharts không nhét được nhãn vào giữa lỗ donut — overlay
                            riêng thay vì label trôi ngoài vành. */}
                        <Box
                          sx={{
                            position: 'absolute',
                            inset: 0,
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            justifyContent: 'center',
                            pointerEvents: 'none',
                          }}
                        >
                          <Typography variant="h5" sx={{ fontWeight: 700, color: BRAND.ink }}>
                            {formatNumber(totalOrders)}
                          </Typography>
                          <Typography variant="caption" sx={{ color: BRAND.slate }}>
                            đơn
                          </Typography>
                        </Box>
                      </Box>
                      <Stack spacing={1} sx={{ mt: 2 }}>
                        {statusSlices.map((slice) => (
                          <Stack
                            key={slice.status}
                            direction="row"
                            sx={{ alignItems: 'center', justifyContent: 'space-between' }}
                          >
                            <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
                              <Box sx={{ width: 10, height: 10, borderRadius: '50%', bgcolor: slice.color }} />
                              <Typography variant="body2" sx={{ color: BRAND.ink }}>
                                {slice.label}
                              </Typography>
                            </Stack>
                            <Typography variant="body2" sx={{ fontWeight: 700, color: BRAND.slate }}>
                              {formatNumber(slice.count)}
                            </Typography>
                          </Stack>
                        ))}
                      </Stack>
                    </>
                  )}
                </Box>
              </SectionPaper>
            </Grid>

            <Grid size={{ xs: 12, md: 7 }}>
              <SectionPaper>
                <Box sx={{ p: { xs: 2, md: 2.5 }, height: '100%' }}>
                  <Typography variant="subtitle1" sx={{ fontWeight: 700, color: BRAND.ink }}>
                    Top 5 sản phẩm bán chạy
                  </Typography>
                  <TableContainer sx={{ mt: 1.5 }}>
                    <Table size="small">
                      <TableHead>
                        <TableRow>
                          <TableCell sx={{ width: 48 }}>#</TableCell>
                          <TableCell>Sản phẩm</TableCell>
                          <TableCell align="right">Đã bán</TableCell>
                          <TableCell align="right">Doanh thu</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {data.topProducts.length === 0 ? (
                          <TableRow>
                            <TableCell colSpan={4} sx={{ textAlign: 'center', color: BRAND.slate, py: 5 }}>
                              Chưa có đơn hàng nào được thống kê.
                            </TableCell>
                          </TableRow>
                        ) : (
                          data.topProducts.map((product, index) => (
                            <TableRow key={product.productId}>
                              <TableCell sx={{ color: BRAND.slate }}>{index + 1}</TableCell>
                              <TableCell sx={{ fontWeight: 600, color: BRAND.ink }}>{product.name}</TableCell>
                              <TableCell align="right">{formatNumber(product.sold)}</TableCell>
                              <TableCell align="right" sx={{ fontWeight: 700, color: BRAND.ink }}>
                                {formatCurrency(product.revenue)}
                              </TableCell>
                            </TableRow>
                          ))
                        )}
                      </TableBody>
                    </Table>
                  </TableContainer>
                </Box>
              </SectionPaper>
            </Grid>

            <Grid size={12}>
              <SectionPaper>
                <Box sx={{ p: { xs: 2, md: 2.5 } }}>
                  <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center', mb: 0.5 }}>
                    <Typography variant="subtitle1" sx={{ fontWeight: 700, color: BRAND.ink }}>
                      Tồn kho thấp
                    </Typography>
                    {data.lowStock.length > 0 && (
                      <Chip
                        size="small"
                        label={`${data.lowStock.length} biến thể`}
                        sx={{ bgcolor: 'rgba(214, 69, 69, 0.12)', color: BRAND.danger, fontWeight: 700 }}
                      />
                    )}
                  </Stack>
                  {data.lowStock.length === 0 ? (
                    <Typography variant="body2" sx={{ color: BRAND.slate, py: 4, textAlign: 'center' }}>
                      Không có biến thể nào sắp hết hàng.
                    </Typography>
                  ) : (
                    <TableContainer>
                      <Table size="small">
                        <TableHead>
                          <TableRow>
                            <TableCell>Sản phẩm</TableCell>
                            <TableCell>SKU</TableCell>
                            <TableCell align="right">Tồn kho</TableCell>
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          {data.lowStock.map((variant) => (
                            <TableRow key={variant.variantId}>
                              <TableCell sx={{ fontWeight: 600, color: BRAND.ink }}>{variant.productName}</TableCell>
                              <TableCell sx={{ color: BRAND.slate }}>{variant.sku}</TableCell>
                              <TableCell align="right">
                                {/* Ngưỡng đổi màu chỉ là tăng cấp thị giác cho bậc
                                    khẩn cấp; ranh giới "sắp hết hàng" (≤ 10) do backend
                                    quyết — FE không tự lọc để hai bên không lệch nhau. */}
                                <Typography
                                  component="span"
                                  sx={{ fontWeight: 700, color: variant.stock <= 5 ? BRAND.danger : BRAND.gold }}
                                >
                                  {formatNumber(variant.stock)}
                                </Typography>
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </TableContainer>
                  )}
                </Box>
              </SectionPaper>
            </Grid>
          </Grid>
        </Stack>
      )}
    </Container>
  )
}
