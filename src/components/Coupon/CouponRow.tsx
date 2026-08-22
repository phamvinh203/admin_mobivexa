import { memo } from 'react'
import { TableCell, TableRow, Typography } from '@mui/material'
import type { Coupon } from '../../services/CouponServices/CouponTypes'
import CouponStatusChip from './CouponStatusChip'
import CouponActionsMenu from './CouponActionsMenu'
import { BRAND } from '../../config/brand'
import { formatCurrency, formatNumber } from '../../utils/currency'
import { formatDateTime } from '../../utils/date'

interface CouponRowProps {
  coupon: Coupon
  onEdit: (coupon: Coupon) => void
}

/** Giá trị giảm đọc khác nhau theo loại: PERCENT là phần trăm, FIXED là số tiền. */
function formatValue(coupon: Coupon): string {
  return coupon.type === 'PERCENT' ? `${formatNumber(coupon.value)}%` : formatCurrency(coupon.value)
}

/** memo vì ô tìm kiếm chỉ debounce phần GỌI API, còn state `search` đổi theo từng
 *  phím: không có ranh giới này thì mỗi ký tự gõ vào sẽ render lại cả 20 dòng —
 *  kéo theo 20 cụm CouponActionsMenu, mỗi cụm hai useMutation — trong khi dữ liệu
 *  dòng không hề đổi (keepPreviousData giữ nguyên reference). Cùng lý do với
 *  ReviewRow / OrderRow / InventoryRow / TransactionRow. */
function CouponRow({ coupon, onEdit }: CouponRowProps) {
  return (
    <TableRow hover>
      <TableCell>
        <Typography variant="body2" sx={{ fontWeight: 700, color: BRAND.ink, fontFamily: 'monospace' }}>
          {coupon.code}
        </Typography>
        {coupon.description && (
          <Typography variant="caption" sx={{ color: BRAND.slate }}>
            {coupon.description}
          </Typography>
        )}
      </TableCell>

      <TableCell>
        <Typography variant="body2" sx={{ fontWeight: 600, color: BRAND.ink }}>
          {formatValue(coupon)}
        </Typography>
        {coupon.maxDiscount && (
          <Typography variant="caption" sx={{ color: BRAND.slate }}>
            Tối đa {formatCurrency(coupon.maxDiscount)}
          </Typography>
        )}
      </TableCell>

      <TableCell>
        <Typography variant="body2" sx={{ color: BRAND.slate }}>
          {Number(coupon.minOrderValue) > 0 ? formatCurrency(coupon.minOrderValue) : '—'}
        </Typography>
      </TableCell>

      <TableCell>
        <Typography variant="body2" sx={{ color: BRAND.slate }}>
          {/* usageLimit null = không giới hạn tổng lượt dùng. */}
          {formatNumber(coupon.usedCount)}
          {coupon.usageLimit === null ? ' / ∞' : ` / ${formatNumber(coupon.usageLimit)}`}
        </Typography>
      </TableCell>

      <TableCell>
        <Typography variant="body2" sx={{ color: BRAND.slate }}>
          {formatDateTime(coupon.startsAt)}
        </Typography>
        <Typography variant="caption" sx={{ color: BRAND.slate }}>
          đến {formatDateTime(coupon.endsAt)}
        </Typography>
      </TableCell>

      <TableCell>
        <CouponStatusChip coupon={coupon} />
      </TableCell>

      <TableCell align="right">
        <CouponActionsMenu coupon={coupon} onEdit={onEdit} />
      </TableCell>
    </TableRow>
  )
}

export default memo(CouponRow)
