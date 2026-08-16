import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'react-toastify'
import {
  AppBar,
  Toolbar,
  Box,
  IconButton,
  Badge,
  Avatar,
  Tooltip,
  Menu,
  MenuItem,
  Divider,
  Typography,
} from '@mui/material'
import {
  NotificationsNoneRounded,
  LogoutRounded,
  SettingsOutlined,
  PersonOutlineRounded,
} from '@mui/icons-material'
import { logout } from '../../services/AuthServices/AuthServices'
import { clearAuthSession, getRefreshToken, getStoredUser } from '../../utils/auth'
import { BRAND } from '../../config/brand'
import { HEADER_HEIGHT } from '../../config/layout'

export default function Header() {
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null)
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [user] = useState(() => getStoredUser())
  const initial = (user?.fullName || user?.email || 'A').charAt(0).toUpperCase()

  const logoutMutation = useMutation({
    mutationFn: logout,
    onSuccess: (res) => toast.success(res.message || 'Đăng xuất thành công'),
    onSettled: () => {
      // Luôn đăng xuất cục bộ dù API lỗi, tránh kẹt phiên đăng nhập trên trình duyệt.
      clearAuthSession()
      queryClient.clear()
      navigate('/login', { replace: true })
    },
  })

  const handleLogout = () => {
    setAnchorEl(null)
    const refreshToken = getRefreshToken()
    if (refreshToken) {
      logoutMutation.mutate({ refreshToken })
    } else {
      clearAuthSession()
      navigate('/login', { replace: true })
    }
  }

  return (
    <AppBar
      position="sticky"
      elevation={0}
      sx={{
        bgcolor: '#FFFFFF',
        color: BRAND.ink,
        borderBottom: '1px solid rgba(16, 19, 22, 0.08)',
      }}
    >
      <Toolbar sx={{ minHeight: HEADER_HEIGHT, px: { xs: 2, sm: 3 }, gap: { xs: 1, sm: 2 } }}>
        <Box
          component="img"
          src="/logo_mobivexa.svg"
          alt="Mobivexa"
          sx={{ height: { xs: 28, sm: 34 }, width: 'auto', display: 'block' }}
        />

        <Box sx={{ flexGrow: 1 }} />

        <Tooltip title="Thông báo">
          <IconButton
            sx={{
              color: BRAND.slate,
              transition: 'color 150ms ease-out, background-color 150ms ease-out',
              '&:hover': { color: BRAND.teal, bgcolor: 'rgba(0, 191, 166, 0.08)' },
            }}
          >
            <Badge variant="dot" sx={{ '& .MuiBadge-dot': { bgcolor: BRAND.teal } }}>
              <NotificationsNoneRounded />
            </Badge>
          </IconButton>
        </Tooltip>

        <Divider
          orientation="vertical"
          flexItem
          sx={{ my: 1.5, display: { xs: 'none', sm: 'block' } }}
        />

        <Tooltip title="Tài khoản">
          <IconButton
            onClick={(e) => setAnchorEl(e.currentTarget)}
            sx={{ p: 0.5 }}
          >
            <Avatar
              src={user?.avatarUrl ?? undefined}
              sx={{
                width: 36,
                height: 36,
                bgcolor: BRAND.ink,
                color: BRAND.teal,
                fontSize: 15,
                fontWeight: 700,
              }}
            >
              {initial}
            </Avatar>
          </IconButton>
        </Tooltip>

        <Menu
          anchorEl={anchorEl}
          open={Boolean(anchorEl)}
          onClose={() => setAnchorEl(null)}
          anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
          transformOrigin={{ horizontal: 'right', vertical: 'top' }}
          sx={{ '& .MuiPaper-root': { mt: 1, minWidth: 200, borderRadius: 2 } }}
        >
          <Box sx={{ px: 2, py: 1.5 }}>
            <Typography variant="subtitle2" sx={{ fontWeight: 700, color: BRAND.ink }}>
              {user?.fullName}
            </Typography>
            <Typography variant="caption" sx={{ color: BRAND.slate }}>
              {user?.email}
            </Typography>
          </Box>
          <Divider />
          <MenuItem onClick={() => setAnchorEl(null)} sx={{ gap: 1.5 }}>
            <PersonOutlineRounded fontSize="small" /> Hồ sơ
          </MenuItem>
          <MenuItem onClick={() => setAnchorEl(null)} sx={{ gap: 1.5 }}>
            <SettingsOutlined fontSize="small" /> Cài đặt
          </MenuItem>
          <Divider />
          <MenuItem onClick={handleLogout} sx={{ gap: 1.5, color: BRAND.danger }}>
            <LogoutRounded fontSize="small" /> Đăng xuất
          </MenuItem>
        </Menu>
      </Toolbar>

      <Box sx={{ height: 3, background: `linear-gradient(90deg, ${BRAND.ink} 0%, ${BRAND.teal} 100%)` }} />
    </AppBar>
  )
}
