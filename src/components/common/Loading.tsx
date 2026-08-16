import { Box, CircularProgress, Typography } from '@mui/material'

const BRAND = {
  teal: '#00BFA6',
  slate: '#556066',
  paper: '#F7F9FB',
}

interface LoadingProps {
  label?: string
  fullScreen?: boolean
}

export default function Loading({ label = 'Đang tải...', fullScreen = true }: LoadingProps) {
  return (
    <Box
      sx={{
        minHeight: fullScreen ? '100vh' : '40vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 2.5,
        bgcolor: fullScreen ? BRAND.paper : 'transparent',
      }}
    >
      <Box
        sx={{
          position: 'relative',
          width: 64,
          height: 64,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <CircularProgress
          size={64}
          thickness={3}
          sx={{ color: BRAND.teal, position: 'absolute', animationDuration: '900ms' }}
        />
        <Box
          component="img"
          src="/icon_logo_mobivexa.svg"
          alt=""
          sx={{
            width: 32,
            height: 32,
            borderRadius: '8px',
            animation: 'mvx-pulse 1.4s ease-in-out infinite',
            '@keyframes mvx-pulse': {
              '0%, 100%': { opacity: 0.55, transform: 'scale(0.92)' },
              '50%': { opacity: 1, transform: 'scale(1)' },
            },
          }}
        />
      </Box>

      <Typography variant="body2" sx={{ color: BRAND.slate, fontWeight: 500, letterSpacing: '.02em' }}>
        {label}
      </Typography>
    </Box>
  )
}
