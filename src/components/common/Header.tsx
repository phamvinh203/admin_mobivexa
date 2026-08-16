import { useState } from 'react'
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

const BRAND = {
  ink: '#101316',
  teal: '#00BFA6',
  slate: '#556066',
}

export default function Header() {
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null)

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
      <Toolbar sx={{ minHeight: 68, px: { xs: 2, sm: 3 }, gap: { xs: 1, sm: 2 } }}>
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
              sx={{
                width: 36,
                height: 36,
                bgcolor: BRAND.ink,
                color: BRAND.teal,
                fontSize: 15,
                fontWeight: 700,
              }}
            >
              A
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
              Admin
            </Typography>
            <Typography variant="caption" sx={{ color: BRAND.slate }}>
              admin@mobivexa.com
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
          <MenuItem onClick={() => setAnchorEl(null)} sx={{ gap: 1.5, color: '#D64545' }}>
            <LogoutRounded fontSize="small" /> Đăng xuất
          </MenuItem>
        </Menu>
      </Toolbar>

      <Box sx={{ height: 3, background: `linear-gradient(90deg, ${BRAND.ink} 0%, ${BRAND.teal} 100%)` }} />
    </AppBar>
  )
}
