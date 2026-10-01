import type { ComponentType } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Box, List, ListItemButton, ListItemIcon, ListItemText, Typography } from '@mui/material'
import type { SvgIconProps } from '@mui/material'
import {
  SpaceDashboardOutlined,
  PeopleAltOutlined,
  CategoryOutlined,
  LoyaltyOutlined,
  LabelOutlined,
  Inventory2Outlined,
  ShoppingBagOutlined,
  ViewCarouselOutlined,
  ReceiptLongOutlined,
  PaymentsOutlined,
  ReviewsOutlined,
  LocalOfferOutlined,
  SupportAgentOutlined,
  ArticleOutlined,
  FolderOutlined,
  SellOutlined,
} from '@mui/icons-material'
import { BRAND } from '../../config/brand'
import { HEADER_HEIGHT } from '../../config/layout'

interface NavItem {
  label: string
  path: string
  icon: ComponentType<SvgIconProps>
}

interface NavGroup {
  label?: string
  items: NavItem[]
}

const NAV_GROUPS: NavGroup[] = [
  {
    items: [{ label: 'Dashboard', path: '/', icon: SpaceDashboardOutlined }],
  },
  {
    label: 'Danh mục',
    items: [
      { label: 'Người dùng', path: '/users', icon: PeopleAltOutlined },
      { label: 'Danh mục', path: '/categories', icon: CategoryOutlined },
      { label: 'Thương hiệu', path: '/brands', icon: LoyaltyOutlined },
      { label: 'Tag', path: '/tags', icon: LabelOutlined },
    ],
  },
  {
    label: 'Sản phẩm',
    items: [
      { label: 'Tồn kho', path: '/inventory', icon: Inventory2Outlined },
      { label: 'Sản phẩm', path: '/products', icon: ShoppingBagOutlined },
    ],
  },
  {
    label: 'Giao diện',
    items: [{ label: 'Banner', path: '/banners', icon: ViewCarouselOutlined }],
  },
  {
    label: 'Tin tức',
    items: [
      { label: 'Bài viết', path: '/blog/posts', icon: ArticleOutlined },
      { label: 'Danh mục bài viết', path: '/blog/categories', icon: FolderOutlined },
      { label: 'Tag bài viết', path: '/blog/tags', icon: SellOutlined },
    ],
  },
  {
    label: 'Bán hàng',
    items: [
      { label: 'Đơn hàng', path: '/orders', icon: ReceiptLongOutlined },
      { label: 'Thanh Toán', path: '/payments', icon: PaymentsOutlined },
      { label: 'Đánh giá', path: '/reviews', icon: ReviewsOutlined },
      { label: 'Mã giảm giá', path: '/coupons', icon: LocalOfferOutlined },
      { label: 'Chat hỗ trợ', path: '/support', icon: SupportAgentOutlined },
    ],
  },
]

export const SIDEBAR_WIDTH = 248

export default function Sidebar() {
  const location = useLocation()

  return (
    <Box
      component="nav"
      sx={{
        width: SIDEBAR_WIDTH,
        flexShrink: 0,
        position: 'sticky',
        top: HEADER_HEIGHT,
        height: `calc(100vh - ${HEADER_HEIGHT}px)`,
        overflowY: 'auto',
        bgcolor: '#FFFFFF',
        borderRight: '1px solid rgba(16, 19, 22, 0.08)',
        py: 2,
        display: { xs: 'none', md: 'block' },
      }}
    >
      {NAV_GROUPS.map((group, groupIndex) => (
        <Box key={groupIndex} sx={{ px: 1.5, mb: 1 }}>
          {group.label && (
            <Typography
              variant="caption"
              sx={{
                display: 'block',
                px: 1.5,
                pt: groupIndex === 0 ? 0 : 2,
                pb: 0.5,
                color: BRAND.slate,
                fontWeight: 700,
                letterSpacing: '.06em',
                textTransform: 'uppercase',
                fontSize: 11,
              }}
            >
              {group.label}
            </Typography>
          )}
          <List disablePadding>
            {group.items.map((item) => {
              const isActive = location.pathname === item.path
              return (
                <ListItemButton
                  key={item.path}
                  component={Link}
                  to={item.path}
                  selected={isActive}
                  sx={{
                    borderRadius: 2,
                    mb: 0.5,
                    color: BRAND.slate,
                    '&.Mui-selected': {
                      bgcolor: 'rgba(0, 191, 166, 0.1)',
                      color: BRAND.ink,
                      '&:hover': { bgcolor: 'rgba(0, 191, 166, 0.14)' },
                    },
                    '&:hover': { bgcolor: 'rgba(16, 19, 22, 0.04)' },
                  }}
                >
                  <ListItemIcon sx={{ minWidth: 36, color: isActive ? BRAND.teal : 'inherit' }}>
                    <item.icon fontSize="small" />
                  </ListItemIcon>
                  <ListItemText
                    primary={item.label}
                    slotProps={{ primary: { sx: { fontSize: 14, fontWeight: isActive ? 700 : 500 } } }}
                  />
                </ListItemButton>
              )
            })}
          </List>
        </Box>
      ))}
    </Box>
  )
}
