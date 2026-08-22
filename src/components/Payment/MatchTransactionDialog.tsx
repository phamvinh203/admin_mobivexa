import { useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'react-toastify'
import {
  Alert,
  Box,
  Button,
  Checkbox,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  FormControlLabel,
  IconButton,
  Stack,
  TextField,
  Typography,
} from '@mui/material'
import { CloseRounded } from '@mui/icons-material'
import { matchTransaction } from '../../services/PaymentServices/PaymentServices'
import type { PaymentTransaction } from '../../services/PaymentServices/PaymentTypes'
import { getApiErrorMessage } from '../../utils/apiError'
import { formatCurrency } from '../../utils/currency'
import { formatDateTime } from '../../utils/date'
import { ORDER_CODE_FORMAT, ORDER_CODE_RE } from '../../utils/orderCode'
import { BRAND } from '../../config/brand'
import { invalidateAfterPayment } from './paymentCache'

interface MatchTransactionDialogProps {
  /** null là đóng — trang chỉ giữ một state `matching`. */
  transaction: PaymentTransaction | null
  onClose: () => void
}

export default function MatchTransactionDialog({ transaction, onClose }: MatchTransactionDialogProps) {
  const queryClient = useQueryClient()
  // Bản nháp gắn với đúng giao dịch đã gõ. Chỉ dựa vào onExited để dọn là chưa đủ:
  // mở giao dịch khác trong lúc dialog đang đóng (~195ms) thì onExited bị huỷ, và mã
  // của giao dịch trước nằm nguyên trên form của giao dịch sau — gán nhầm đơn mà
  // không có gì cảnh báo. So id thì bản nháp cũ không bao giờ lọt sang được.
  const [draft, setDraft] = useState<{ id: string; orderCode: string; force: boolean } | null>(null)
  const current = draft && draft.id === transaction?.id ? draft : null

  // Backend có ghi sẵn orderCode vào giao dịch chưa gán khi nó đọc được mã trong
  // nội dung nhưng không dùng được (đơn đã trả, lệch tiền) — lấy làm gợi ý.
  // draft === null nghĩa là admin chưa sửa gì; dọn khi dialog đóng hẳn.
  const orderCode = current?.orderCode ?? transaction?.orderCode ?? ''
  const force = current?.force ?? false

  const patchDraft = (patch: Partial<{ orderCode: string; force: boolean }>) => {
    if (!transaction) return
    setDraft({ id: transaction.id, orderCode, force, ...patch })
  }
  const trimmed = orderCode.trim().toUpperCase()
  const isValid = ORDER_CODE_RE.test(trimmed)
  const showError = trimmed !== '' && !isValid

  const mutation = useMutation({
    mutationFn: (target: PaymentTransaction) => matchTransaction(target.id, { orderCode: trimmed, force }),
    // Gán xong là dòng đổi trạng thái (có thể rơi khỏi bộ lọc đang xem) và đơn
    // được đánh dấu PAID, nên phải refetch chứ không ghi đè cache tại chỗ.
    onSuccess: (res) => {
      toast.success(res.message)
      invalidateAfterPayment(queryClient)
      onClose()
    },
    onError: (err) => toast.error(getApiErrorMessage(err, 'Gán giao dịch thất bại.')),
  })

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault()
    if (!transaction || !isValid) return
    mutation.mutate(transaction)
  }

  return (
    <Dialog
      open={transaction !== null}
      onClose={onClose}
      maxWidth="xs"
      fullWidth
      slotProps={{
        transition: {
          onExited: () => setDraft(null),
        },
      }}
    >
      <DialogTitle sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        Gán giao dịch vào đơn
        <IconButton onClick={onClose} size="small">
          <CloseRounded fontSize="small" />
        </IconButton>
      </DialogTitle>

      <Box component="form" onSubmit={handleSubmit}>
        <DialogContent dividers>
          {transaction && (
            <Stack spacing={2}>
              <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'baseline' }}>
                <Typography variant="body2" sx={{ color: BRAND.slate }}>
                  Số tiền nhận
                </Typography>
                <Typography variant="h6" sx={{ fontWeight: 700, color: BRAND.teal }}>
                  {formatCurrency(transaction.transferAmount)}
                </Typography>
              </Stack>

              <Box>
                <Typography variant="caption" sx={{ color: BRAND.slate }}>
                  Nội dung chuyển khoản
                </Typography>
                <Typography variant="body2" sx={{ color: BRAND.ink, wordBreak: 'break-word' }}>
                  {transaction.content || '—'}
                </Typography>
                <Typography variant="caption" sx={{ color: BRAND.slate }}>
                  {transaction.gateway} · {formatDateTime(transaction.transactionDate)}
                </Typography>
              </Box>

              {transaction.note && <Alert severity="warning">{transaction.note}</Alert>}

              <Divider />

              <TextField
                autoFocus
                fullWidth
                size="small"
                label="Mã đơn hàng"
                value={orderCode}
                onChange={(e) => patchDraft({ orderCode: e.target.value })}
                error={showError}
                helperText={
                  showError ? `Định dạng phải là ${ORDER_CODE_FORMAT}` : 'Đơn sẽ được đánh dấu đã thanh toán'
                }
              />

              <FormControlLabel
                control={<Checkbox size="small" checked={force} onChange={(e) => patchDraft({ force: e.target.checked })} />}
                label={
                  <Typography variant="body2" sx={{ color: BRAND.slate }}>
                    Gán cả khi số tiền lệch với giá trị đơn
                  </Typography>
                }
              />
            </Stack>
          )}
        </DialogContent>

        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button onClick={onClose} sx={{ textTransform: 'none', color: BRAND.slate }}>
            Huỷ
          </Button>
          <Button
            type="submit"
            variant="contained"
            disabled={!isValid || mutation.isPending}
            sx={{
              bgcolor: BRAND.teal,
              textTransform: 'none',
              fontWeight: 600,
              '&:hover': { bgcolor: BRAND.tealHover },
            }}
          >
            {mutation.isPending ? 'Đang gán...' : 'Gán vào đơn'}
          </Button>
        </DialogActions>
      </Box>
    </Dialog>
  )
}
