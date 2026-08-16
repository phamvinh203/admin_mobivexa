import type { ComponentType } from 'react'
import { Box, Button, Container, Stack, Typography } from '@mui/material'
import type { SvgIconProps } from '@mui/material'
import { AddRounded } from '@mui/icons-material'
import { toast } from 'react-toastify'
import { BRAND } from '../../config/brand'

interface PagePlaceholderProps {
  title: string
  description: string
  icon: ComponentType<SvgIconProps>
  actionLabel?: string
}

export default function PagePlaceholder({ title, description, icon: Icon, actionLabel = 'Thêm mới' }: PagePlaceholderProps) {
  return (
    <Container maxWidth="lg" sx={{ py: { xs: 3, md: 4 } }}>
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        spacing={2}
        sx={{ alignItems: { sm: 'center' }, justifyContent: 'space-between', mb: 3 }}
      >
        <Box>
          <Typography variant="h5" sx={{ fontWeight: 700, color: BRAND.ink }}>
            {title}
          </Typography>
          <Typography variant="body2" sx={{ color: BRAND.slate, mt: 0.5 }}>
            {description}
          </Typography>
        </Box>

        <Button
          variant="contained"
          startIcon={<AddRounded />}
          onClick={() => toast.info('Tính năng đang được phát triển')}
          sx={{
            bgcolor: BRAND.teal,
            textTransform: 'none',
            fontWeight: 600,
            borderRadius: 2,
            alignSelf: { xs: 'flex-start', sm: 'center' },
            '&:hover': { bgcolor: BRAND.tealHover },
          }}
        >
          {actionLabel}
        </Button>
      </Stack>

      <Box
        sx={{
          border: '1px dashed rgba(16, 19, 22, 0.15)',
          borderRadius: 3,
          py: 8,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 1.5,
          bgcolor: '#FFFFFF',
        }}
      >
        <Icon sx={{ fontSize: 48, color: BRAND.slate, opacity: 0.5 }} />
        <Typography variant="body2" sx={{ color: BRAND.slate }}>
          Chức năng {title.toLowerCase()} đang được phát triển
        </Typography>
      </Box>
    </Container>
  )
}
