import { useState } from 'react'
import type { ComponentType } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'react-toastify'
import { Divider, IconButton, ListItemIcon, ListItemText, Menu, MenuItem } from '@mui/material'
import type { SvgIconProps } from '@mui/material'
import {
  MoreVertOutlined,
  VisibilityOutlined,
  CheckCircleOutlined,
  LocalShippingOutlined,
  TaskAltOutlined,
  CancelOutlined,
  PaidOutlined,
  MoneyOffOutlined,
  CurrencyExchangeOutlined,
} from '@mui/icons-material'
import { updateOrderPayment, updateOrderStatus } from '../../services/OrderServices/OrderServices'
import type {
  OrderListItem,
  PaymentStatus,
  UpdateOrderResponse,
  UpdateOrderStatusPayload,
} from '../../services/OrderServices/OrderTypes'
import { getApiErrorMessage } from '../../utils/apiError'
import { BRAND } from '../../config/brand'
import {
  ORDER_STATUS_META,
  ORDER_TRANSITIONS,
  PAYMENT_STATUSES,
  PAYMENT_STATUS_META,
  type TransitionTarget,
} from './orderStatus'
import CancelOrderDialog from './CancelOrderDialog'
import { useMenuAnchor } from '../../utils/useMenuAnchor'

const TRANSITION_ICON: Record<TransitionTarget, ComponentType<SvgIconProps>> = {
  CONFIRMED: CheckCircleOutlined,
  SHIPPING: LocalShippingOutlined,
  DELIVERED: TaskAltOutlined,
}

const PAYMENT_ICON: Record<PaymentStatus, ComponentType<SvgIconProps>> = {
  UNPAID: MoneyOffOutlined,
  PAID: PaidOutlined,
  REFUNDED: CurrencyExchangeOutlined,
}

interface OrderActionsMenuProps {
  order: OrderListItem
  onViewDetail: (id: string) => void
}

export default function OrderActionsMenu({ order, onViewDetail }: OrderActionsMenuProps) {
  const [confirmCancel, setConfirmCancel] = useState(false)
  const queryClient = useQueryClient()

  // Danh sách phải refetch vì OrderListItem còn có `_count`/`user` mà response
  // của mutation không trả. Chi tiết thì ghi thẳng đơn vừa nhận vào cache —
  // đúng shape của OrderDetailResponse nên khỏi GET lại khi mở dialog.
  const applyUpdatedOrder = (res: UpdateOrderResponse) => {
    toast.success(res.message)
    queryClient.invalidateQueries({ queryKey: ['orders'] })
    queryClient.setQueryData(['order', order.id], { order: res.order })
    // Trang Thanh toán cộng doanh thu và tiền chờ theo paymentStatus của đơn, nên
    // huỷ đơn hay đổi tình trạng thanh toán đều làm số liệu bên đó cũ.
    queryClient.invalidateQueries({ queryKey: ['payment-stats'] })
  }

  const statusMutation = useMutation({
    mutationFn: (payload: UpdateOrderStatusPayload) => updateOrderStatus(order.id, payload),
    onSuccess: (res, variables) => {
      applyUpdatedOrder(res)
      setConfirmCancel(false)
      // Chỉ nhánh huỷ mới đụng tồn kho (backend cộng trả hàng về từng phiên bản),
      // các bước chuyển khác giữ nguyên stock nên không cần bỏ cache hai màn kia.
      if (variables.status === 'CANCELLED') {
        queryClient.invalidateQueries({ queryKey: ['inventory'] })
        queryClient.invalidateQueries({ queryKey: ['products'] })
        // Form sửa sản phẩm giữ stock của từng phiên bản và gửi lại nguyên cụm khi
        // sửa bất kỳ ô nào — để cache cũ ở đây là ghi đè mất số hàng vừa hoàn.
        queryClient.invalidateQueries({ queryKey: ['product'] })
      }
    },
    onError: (err) => toast.error(getApiErrorMessage(err, 'Cập nhật trạng thái đơn thất bại.')),
  })

  const paymentMutation = useMutation({
    mutationFn: (paymentStatus: PaymentStatus) => updateOrderPayment(order.id, { paymentStatus }),
    onSuccess: applyUpdatedOrder,
    onError: (err) => toast.error(getApiErrorMessage(err, 'Cập nhật thanh toán thất bại.')),
  })

  const { anchorEl, isOpen, openMenu, closeMenu, runAfterClose, menuSlotProps } = useMenuAnchor()

  // CANCELLED tách khỏi danh sách vì cần lý do — đi qua dialog riêng.
  const nextStatuses = ORDER_TRANSITIONS[order.status].filter(
    (status): status is TransitionTarget => status !== 'CANCELLED',
  )
  const canCancel = ORDER_TRANSITIONS[order.status].includes('CANCELLED')
  const nextPaymentStatuses = PAYMENT_STATUSES.filter((status) => status !== order.paymentStatus)

  return (
    <>
      <IconButton size="small" onClick={(e) => openMenu(e.currentTarget)}>
        <MoreVertOutlined fontSize="small" />
      </IconButton>

      <Menu anchorEl={anchorEl} open={isOpen} onClose={closeMenu} slotProps={menuSlotProps}>
        <MenuItem
          onClick={() => runAfterClose(() => onViewDetail(order.id))}
        >
          <ListItemIcon>
            <VisibilityOutlined fontSize="small" />
          </ListItemIcon>
          <ListItemText>Xem chi tiết</ListItemText>
        </MenuItem>

        {nextStatuses.length > 0 && <Divider />}

        {nextStatuses.map((status) => {
          const StatusIcon = TRANSITION_ICON[status]
          return (
            <MenuItem
              key={status}
              disabled={statusMutation.isPending}
              onClick={() => runAfterClose(() => statusMutation.mutate({ status }))}
            >
              <ListItemIcon>
                <StatusIcon fontSize="small" />
              </ListItemIcon>
              <ListItemText>Chuyển sang {ORDER_STATUS_META[status].label}</ListItemText>
            </MenuItem>
          )
        })}

        <Divider />

        {nextPaymentStatuses.map((status) => {
          const PaymentIcon = PAYMENT_ICON[status]
          return (
            <MenuItem
              key={status}
              disabled={paymentMutation.isPending}
              onClick={() => runAfterClose(() => paymentMutation.mutate(status))}
            >
              <ListItemIcon>
                <PaymentIcon fontSize="small" />
              </ListItemIcon>
              <ListItemText>Đánh dấu {PAYMENT_STATUS_META[status].label}</ListItemText>
            </MenuItem>
          )
        })}

        {canCancel && <Divider />}

        {canCancel && (
          <MenuItem
            onClick={() => runAfterClose(() => setConfirmCancel(true))}
            sx={{ color: BRAND.danger }}
          >
            <ListItemIcon>
              <CancelOutlined fontSize="small" sx={{ color: BRAND.danger }} />
            </ListItemIcon>
            <ListItemText>Huỷ đơn</ListItemText>
          </MenuItem>
        )}
      </Menu>

      <CancelOrderDialog
        open={confirmCancel}
        orderCode={order.orderCode}
        pending={statusMutation.isPending}
        onConfirm={(cancelReason) => statusMutation.mutate({ status: 'CANCELLED', cancelReason })}
        onCancel={() => setConfirmCancel(false)}
      />
    </>
  )
}
