import { memo } from 'react'
import { Button, Stack, TableCell, TableRow, Typography } from '@mui/material'
import { LinkOutlined } from '@mui/icons-material'
import type { PaymentTransaction } from '../../services/PaymentServices/PaymentTypes'
import { formatCurrency } from '../../utils/currency'
import { formatDateTime } from '../../utils/date'
import { BRAND } from '../../config/brand'
import TxStatusChip from './TxStatusChip'
import { canMatch } from './txStatus'

interface TransactionRowProps {
  transaction: PaymentTransaction
  onMatch: (transaction: PaymentTransaction) => void
}

/** memo cùng lý do với OrderRow/ReviewRow: đổi bộ lọc hoặc mở dialog làm trang
 *  render lại trong khi `transactions` giữ nguyên tham chiếu. */
function TransactionRow({ transaction, onMatch }: TransactionRowProps) {
  const isIn = transaction.transferType === 'in'

  return (
    <TableRow hover>
      <TableCell>
        <Typography variant="body2" sx={{ color: BRAND.ink }}>
          {formatDateTime(transaction.transactionDate)}
        </Typography>
        <Typography variant="caption" sx={{ color: BRAND.slate }}>
          {transaction.gateway} · {transaction.source === 'WEBHOOK' ? 'webhook' : 'đồng bộ'}
        </Typography>
      </TableCell>

      <TableCell sx={{ maxWidth: 280 }}>
        <Typography variant="body2" sx={{ color: BRAND.ink, wordBreak: 'break-word' }}>
          {transaction.content || '—'}
        </Typography>
        {transaction.note && (
          <Typography variant="caption" sx={{ color: BRAND.gold }}>
            {transaction.note}
          </Typography>
        )}
      </TableCell>

      <TableCell align="right">
        {/* Tiền ra hiếm khi xuất hiện nhưng vẫn nằm chung sổ cái — cho dấu và màu
            khác nhau để không đọc nhầm thành tiền về. */}
        <Typography variant="body2" sx={{ fontWeight: 700, color: isIn ? BRAND.teal : BRAND.danger }}>
          {isIn ? '+' : '−'}
          {formatCurrency(transaction.transferAmount)}
        </Typography>
      </TableCell>

      <TableCell>
        <Typography
          variant="body2"
          sx={{ fontFamily: 'monospace', color: transaction.orderCode ? BRAND.ink : BRAND.slate }}
        >
          {transaction.orderCode || '—'}
        </Typography>
      </TableCell>

      <TableCell>
        <Stack spacing={0.5} sx={{ alignItems: 'flex-start' }}>
          <TxStatusChip status={transaction.status} />
          {transaction.matchedAt && (
            <Typography variant="caption" sx={{ color: BRAND.slate }}>
              admin gán tay {formatDateTime(transaction.matchedAt)}
            </Typography>
          )}
        </Stack>
      </TableCell>

      <TableCell align="right">
        {canMatch(transaction) && (
          <Button
            size="small"
            startIcon={<LinkOutlined fontSize="small" />}
            onClick={() => onMatch(transaction)}
            sx={{ textTransform: 'none', color: BRAND.teal, fontWeight: 600 }}
          >
            Gán đơn
          </Button>
        )}
      </TableCell>
    </TableRow>
  )
}

export default memo(TransactionRow)
