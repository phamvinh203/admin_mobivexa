import type { ComponentType } from 'react'
import { useState } from 'react'
import { Box, Container, Grid, Typography } from '@mui/material'
import type { SvgIconProps } from '@mui/material'
import {
  ReceiptLongOutlined,
  PaymentsOutlined,
  PeopleAltOutlined,
  ShoppingBagOutlined,
} from '@mui/icons-material'
import { BRAND } from '../../config/brand'
import { getStoredUser } from '../../utils/auth'

interface StatCardProps {
  label: string
  value: string
  icon: ComponentType<SvgIconProps>
}

// TODO: dữ liệu tạm thời, nối API thống kê thật khi backend có endpoint dashboard.
const STATS: StatCardProps[] = [
  { label: 'Đơn hàng hôm nay', value: '0', icon: ReceiptLongOutlined },
  { label: 'Doanh thu hôm nay', value: '0 đ', icon: PaymentsOutlined },
  { label: 'Người dùng mới', value: '0', icon: PeopleAltOutlined },
  { label: 'Sản phẩm', value: '0', icon: ShoppingBagOutlined },
]

function StatCard({ label, value, icon: Icon }: StatCardProps) {
  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: 2,
        p: 2.5,
        bgcolor: '#FFFFFF',
        border: '1px solid rgba(16, 19, 22, 0.08)',
        borderRadius: 3,
      }}
    >
      <Box
        sx={{
          width: 44,
          height: 44,
          borderRadius: 2,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          bgcolor: 'rgba(0, 191, 166, 0.1)',
          color: BRAND.teal,
          flexShrink: 0,
        }}
      >
        <Icon fontSize="small" />
      </Box>
      <Box>
        <Typography variant="h6" sx={{ fontWeight: 700, color: BRAND.ink, lineHeight: 1.2 }}>
          {value}
        </Typography>
        <Typography variant="caption" sx={{ color: BRAND.slate }}>
          {label}
        </Typography>
      </Box>
    </Box>
  )
}

export default function HomePage() {
  const [user] = useState(() => getStoredUser())

  return (
    <Container maxWidth="lg" sx={{ py: { xs: 3, md: 4 } }}>
      <Typography variant="h5" sx={{ fontWeight: 700, color: BRAND.ink, mb: 0.5 }}>
        Chào mừng{user?.fullName ? `, ${user.fullName}` : ''} 👋
      </Typography>
      <Typography variant="body2" sx={{ color: BRAND.slate, mb: 3 }}>
        Tổng quan hoạt động hệ thống Mobivexa.
      </Typography>

      <Grid container spacing={2}>
        {STATS.map((stat) => (
          <Grid key={stat.label} size={{ xs: 12, sm: 6, md: 3 }}>
            <StatCard {...stat} />
          </Grid>
        ))}
      </Grid>
    </Container>
  )
}
