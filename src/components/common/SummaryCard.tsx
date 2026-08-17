import { Paper, Typography } from '@mui/material'
import { BRAND } from '../../config/brand'

interface SummaryCardProps {
  label: string
  /** Đã format sẵn — mỗi trang tự quyết là số đếm hay số tiền. */
  value: string
  color?: string
  hint?: string
}

/** Thẻ số liệu đứng đầu trang danh sách (tồn kho, thanh toán). Tự co giãn theo
 *  hàng flex nên trang chỉ cần xếp chúng vào một <Stack direction="row">. */
export default function SummaryCard({ label, value, color = BRAND.ink, hint }: SummaryCardProps) {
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
        {value}
      </Typography>
      {hint && (
        <Typography variant="caption" sx={{ color: BRAND.slate }}>
          {hint}
        </Typography>
      )}
    </Paper>
  )
}
