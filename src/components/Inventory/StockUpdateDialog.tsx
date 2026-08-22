import { useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'react-toastify'
import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  Stack,
  TextField,
  Typography,
} from '@mui/material'
import { Close } from '@mui/icons-material'
import { updateVariantStock } from '../../services/ProductServices/ProductServices'
import { variantLabel } from '../../services/ProductServices/variantLabel'
import type { InventoryVariant } from '../../services/InventoryServices/InventoryTypes'
import { getApiErrorMessage } from '../../utils/apiError'
import { BRAND } from '../../config/brand'

interface StockUpdateDialogProps {
  /** null là đóng — trang chỉ giữ một state `editing` nên không cần thêm cờ `open`. */
  variant: InventoryVariant | null
  onClose: () => void
}

export default function StockUpdateDialog({ variant, onClose }: StockUpdateDialogProps) {
  const queryClient = useQueryClient()
  const [draft, setDraft] = useState<string | null>(null)

  // draft === null nghĩa là admin chưa gõ gì → hiện tồn kho đang lưu. Suy ra lúc
  // render thay vì đồng bộ bằng useEffect, và dọn khi dialog đóng hẳn để lần mở
  // sau không mang giá trị của dòng bấm trước đó.
  const value = draft ?? (variant ? String(variant.stock) : '')

  const mutation = useMutation({
    mutationFn: ({ target, stock }: { target: InventoryVariant; stock: number }) =>
      updateVariantStock(target.product.id, target.id, stock, target.stock),
    onSuccess: (res) => {
      toast.success(res.message)
      queryClient.invalidateQueries({ queryKey: ['inventory'] })
      // Danh sách sản phẩm hiển thị tồn kho cộng dồn, còn form sửa sản phẩm giữ
      // tồn của từng phiên bản — cả hai đều cũ sau khi lưu.
      queryClient.invalidateQueries({ queryKey: ['products'] })
      queryClient.invalidateQueries({ queryKey: ['product'] })
      onClose()
    },
    onError: (err) => toast.error(getApiErrorMessage(err, 'Cập nhật tồn kho thất bại.')),
  })

  // Cùng điều kiện với validator của backend: số nguyên không âm.
  const parsed = Number(value)
  const isValid = value.trim() !== '' && Number.isInteger(parsed) && parsed >= 0
  const showError = value.trim() !== '' && !isValid
  const delta = variant && isValid ? parsed - variant.stock : 0

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault()
    if (!variant || delta === 0) return
    mutation.mutate({ target: variant, stock: parsed })
  }

  return (
    <Dialog
      open={variant !== null}
      onClose={onClose}
      maxWidth="xs"
      fullWidth
      slotProps={{ transition: { onExited: () => setDraft(null) } }}
    >
      <DialogTitle sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        Cập nhật tồn kho
        <IconButton onClick={onClose} size="small">
          <Close fontSize="small" />
        </IconButton>
      </DialogTitle>

      <Box component="form" onSubmit={handleSubmit}>
        <DialogContent dividers>
          {variant && (
            <Stack spacing={2.5}>
              <Box>
                <Typography variant="body2" sx={{ fontWeight: 600, color: BRAND.ink }}>
                  {variant.product.name}
                </Typography>
                <Typography variant="caption" sx={{ color: BRAND.slate }}>
                  {variant.sku} · {variantLabel(variant)}
                </Typography>
              </Box>

              <Stack direction="row" spacing={2} sx={{ alignItems: 'baseline' }}>
                <Typography variant="body2" sx={{ color: BRAND.slate }}>
                  Tồn kho hiện tại
                </Typography>
                <Typography variant="h6" sx={{ fontWeight: 700, color: BRAND.ink }}>
                  {variant.stock}
                </Typography>
              </Stack>

              <TextField
                autoFocus
                fullWidth
                size="small"
                type="number"
                label="Tồn kho mới"
                value={value}
                onChange={(e) => setDraft(e.target.value)}
                error={showError}
                helperText={
                  showError
                    ? 'Tồn kho phải là số nguyên không âm'
                    : delta !== 0
                      ? `Thay đổi ${delta > 0 ? '+' : ''}${delta} so với hiện tại`
                      : 'Nhập số lượng tồn kho sau khi kiểm đếm'
                }
                slotProps={{ htmlInput: { min: 0, step: 1 } }}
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
            disabled={!isValid || delta === 0 || mutation.isPending}
            sx={{
              bgcolor: BRAND.teal,
              textTransform: 'none',
              fontWeight: 600,
              '&:hover': { bgcolor: BRAND.tealHover },
            }}
          >
            {mutation.isPending ? 'Đang lưu...' : 'Lưu'}
          </Button>
        </DialogActions>
      </Box>
    </Dialog>
  )
}
