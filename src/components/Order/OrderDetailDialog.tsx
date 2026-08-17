import { useQuery } from '@tanstack/react-query'
import {
  Alert,
  Box,
  Chip,
  CircularProgress,
  Dialog,
  DialogContent,
  DialogTitle,
  Divider,
  IconButton,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material'
import { CloseRounded } from '@mui/icons-material'
import { getOrderById } from '../../services/OrderServices/OrderServices'
import type { OrderDetail } from '../../services/OrderServices/OrderTypes'
import { variantLabel } from '../../services/ProductServices/variantLabel'
import { formatCurrency } from '../../utils/currency'
import { formatDateTime } from '../../utils/date'
import { getApiErrorMessage } from '../../utils/apiError'
import { BRAND } from '../../config/brand'
import { PAYMENT_METHOD_LABEL } from './orderStatus'
import OrderStatusChip from './OrderStatusChip'
import PaymentStatusChip from './PaymentStatusChip'

function SectionTitle({ children }: { children: string }) {
  return (
    <Typography
      variant="caption"
      sx={{ color: BRAND.slate, fontWeight: 700, letterSpacing: '.06em', textTransform: 'uppercase' }}
    >
      {children}
    </Typography>
  )
}

function TotalRow({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <Stack direction="row" sx={{ justifyContent: 'space-between' }}>
      <Typography variant="body2" sx={{ color: strong ? BRAND.ink : BRAND.slate, fontWeight: strong ? 700 : 400 }}>
        {label}
      </Typography>
      <Typography
        variant={strong ? 'subtitle1' : 'body2'}
        sx={{ fontWeight: strong ? 700 : 600, color: strong ? BRAND.teal : BRAND.ink }}
      >
        {value}
      </Typography>
    </Stack>
  )
}

function ShippingSection({ order }: { order: OrderDetail }) {
  const address = [order.shippingDetail, order.shippingWard, order.shippingDistrict, order.shippingProvince]
    .filter(Boolean)
    .join(', ')

  return (
    <Stack spacing={0.5}>
      <SectionTitle>Người nhận</SectionTitle>
      <Typography variant="body2" sx={{ fontWeight: 600, color: BRAND.ink }}>
        {order.shippingName} · {order.shippingPhone}
      </Typography>
      <Typography variant="body2" sx={{ color: BRAND.slate }}>
        {address}
      </Typography>
    </Stack>
  )
}

function ItemsTable({ order }: { order: OrderDetail }) {
  return (
    <TableContainer sx={{ border: '1px solid rgba(16, 19, 22, 0.08)', borderRadius: 2 }}>
      <Table size="small">
        <TableHead>
          <TableRow>
            <TableCell>Sản phẩm</TableCell>
            <TableCell align="right">Đơn giá</TableCell>
            <TableCell align="right">SL</TableCell>
            <TableCell align="right">Thành tiền</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {order.items.map((item) => (
            <TableRow key={item.id}>
              <TableCell>
                <Typography variant="body2" sx={{ fontWeight: 600, color: BRAND.ink }}>
                  {item.productName}
                </Typography>
                <Typography variant="caption" sx={{ color: BRAND.slate }}>
                  {item.sku} · {variantLabel(item)}
                </Typography>
              </TableCell>
              <TableCell align="right">
                <Typography variant="body2" sx={{ color: BRAND.slate }}>
                  {formatCurrency(item.unitPrice)}
                </Typography>
              </TableCell>
              <TableCell align="right">
                <Typography variant="body2" sx={{ color: BRAND.slate }}>
                  {item.quantity}
                </Typography>
              </TableCell>
              <TableCell align="right">
                <Typography variant="body2" sx={{ fontWeight: 600, color: BRAND.ink }}>
                  {formatCurrency(item.subtotal)}
                </Typography>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  )
}

interface OrderDetailDialogProps {
  /** null là đóng — trang chỉ giữ một state `selectedOrderId`. */
  orderId: string | null
  onClose: () => void
}

export default function OrderDetailDialog({ orderId, onClose }: OrderDetailDialogProps) {
  const { data, isLoading, isError, error } = useQuery({
    queryKey: ['order', orderId],
    queryFn: () => getOrderById(orderId as string),
    enabled: Boolean(orderId),
  })

  const order = data?.order

  return (
    <Dialog open={Boolean(orderId)} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        Chi tiết đơn hàng
        <IconButton onClick={onClose} size="small">
          <CloseRounded fontSize="small" />
        </IconButton>
      </DialogTitle>

      <DialogContent dividers>
        {isLoading && (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
            <CircularProgress size={28} sx={{ color: BRAND.teal }} />
          </Box>
        )}

        {isError && (
          <Typography variant="body2" sx={{ color: 'error.main' }}>
            {getApiErrorMessage(error, 'Không tải được chi tiết đơn hàng.')}
          </Typography>
        )}

        {order && (
          <Stack spacing={2.5}>
            <Stack
              direction={{ xs: 'column', sm: 'row' }}
              spacing={1.5}
              sx={{ justifyContent: 'space-between', alignItems: { sm: 'center' } }}
            >
              <Box>
                <Typography variant="subtitle1" sx={{ fontWeight: 700, color: BRAND.ink, fontFamily: 'monospace' }}>
                  {order.orderCode}
                </Typography>
                <Typography variant="caption" sx={{ color: BRAND.slate }}>
                  Đặt lúc {formatDateTime(order.createdAt)}
                </Typography>
              </Box>

              <Stack direction="row" spacing={1} sx={{ flexWrap: 'wrap', rowGap: 1 }}>
                <OrderStatusChip status={order.status} />
                <PaymentStatusChip status={order.paymentStatus} />
                <Chip size="small" variant="outlined" label={PAYMENT_METHOD_LABEL[order.paymentMethod]} />
              </Stack>
            </Stack>

            {order.status === 'CANCELLED' && (
              <Alert severity="error">Lý do huỷ: {order.cancelReason ?? '—'}</Alert>
            )}

            <Divider />

            <ShippingSection order={order} />

            {order.note && (
              <Stack spacing={0.5}>
                <SectionTitle>Ghi chú của khách</SectionTitle>
                <Typography variant="body2" sx={{ color: BRAND.slate }}>
                  {order.note}
                </Typography>
              </Stack>
            )}

            <Divider />

            <Stack spacing={1}>
              <SectionTitle>Sản phẩm</SectionTitle>
              <ItemsTable order={order} />
            </Stack>

            <Box sx={{ alignSelf: 'flex-end', width: { xs: '100%', sm: 320 } }}>
              <Stack spacing={0.75}>
                <TotalRow label="Tạm tính" value={formatCurrency(order.subtotal)} />
                <TotalRow label="Phí vận chuyển" value={formatCurrency(order.shippingFee)} />
                <TotalRow label="Giảm giá" value={`-${formatCurrency(order.discount)}`} />
                <Divider />
                <TotalRow label="Tổng cộng" value={formatCurrency(order.total)} strong />
                {order.paidAt && (
                  <Typography variant="caption" sx={{ color: BRAND.slate, textAlign: 'right' }}>
                    Thanh toán lúc {formatDateTime(order.paidAt)}
                  </Typography>
                )}
              </Stack>
            </Box>
          </Stack>
        )}
      </DialogContent>
    </Dialog>
  )
}
