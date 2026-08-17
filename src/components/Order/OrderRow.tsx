import { memo } from 'react'
import { Stack, TableCell, TableRow, Typography } from '@mui/material'
import type { OrderListItem } from '../../services/OrderServices/OrderTypes'
import { formatCurrency } from '../../utils/currency'
import { formatDateTime } from '../../utils/date'
import { BRAND } from '../../config/brand'
import { PAYMENT_METHOD_LABEL } from './orderStatus'
import OrderStatusChip from './OrderStatusChip'
import PaymentStatusChip from './PaymentStatusChip'
import OrderActionsMenu from './OrderActionsMenu'

interface OrderRowProps {
  order: OrderListItem
  onViewDetail: (id: string) => void
}

/** memo vì lý do y hệt InventoryRow: mỗi phím gõ vào ô tìm mã đơn làm trang
 *  render lại, nhưng `orders` giữ nguyên tham chiếu (structural sharing của
 *  react-query) cho tới khi debounce bắn request — mỗi dòng kéo theo một Menu và
 *  một Dialog đang đóng nên bỏ qua được render là đáng. */
function OrderRow({ order, onViewDetail }: OrderRowProps) {
  return (
    <TableRow hover>
      <TableCell>
        <Typography variant="body2" sx={{ fontWeight: 600, color: BRAND.ink, fontFamily: 'monospace' }}>
          {order.orderCode}
        </Typography>
        <Typography variant="caption" sx={{ color: BRAND.slate }}>
          {formatDateTime(order.createdAt)}
        </Typography>
      </TableCell>

      <TableCell>
        <Typography variant="body2" sx={{ fontWeight: 600, color: BRAND.ink }}>
          {order.user.fullName}
        </Typography>
        <Typography variant="caption" sx={{ color: BRAND.slate }}>
          {order.user.email}
        </Typography>
      </TableCell>

      <TableCell align="right">
        <Typography variant="body2" sx={{ color: BRAND.slate }}>
          {order._count.items}
        </Typography>
      </TableCell>

      <TableCell align="right">
        <Typography variant="body2" sx={{ fontWeight: 700, color: BRAND.ink }}>
          {formatCurrency(order.total)}
        </Typography>
      </TableCell>

      <TableCell>
        <Stack spacing={0.5} sx={{ alignItems: 'flex-start' }}>
          <PaymentStatusChip status={order.paymentStatus} />
          <Typography variant="caption" sx={{ color: BRAND.slate }}>
            {PAYMENT_METHOD_LABEL[order.paymentMethod]}
          </Typography>
        </Stack>
      </TableCell>

      <TableCell>
        <OrderStatusChip status={order.status} />
      </TableCell>

      <TableCell align="right">
        <OrderActionsMenu order={order} onViewDetail={onViewDetail} />
      </TableCell>
    </TableRow>
  )
}

export default memo(OrderRow)
