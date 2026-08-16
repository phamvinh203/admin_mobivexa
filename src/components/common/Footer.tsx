import { Box, Container, Stack, Typography } from '@mui/material'

const BRAND = {
  ink: '#101316',
  paper: '#F7F9FB',
  teal: '#00BFA6',
  slate: '#556066',
}

export default function Footer() {
  const year = new Date().getFullYear()

  return (
    <Box component="footer" sx={{ bgcolor: BRAND.ink, color: BRAND.paper, mt: 'auto' }}>
      <Box
        sx={{
          height: 3,
          background: `linear-gradient(90deg, ${BRAND.teal} 0%, transparent 60%)`,
        }}
      />
      <Container maxWidth="lg" sx={{ py: 3 }}>
        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          spacing={1.5}
          sx={{ alignItems: 'center', justifyContent: 'space-between' }}
        >
          <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
            <Box
              component="img"
              src="/icon_logo_mobivexa.svg"
              alt=""
              sx={{ width: 22, height: 22, borderRadius: '6px' }}
            />
            <Typography variant="body2" sx={{ fontWeight: 600 }}>
              Mobivexa
            </Typography>
            <Typography
              variant="caption"
              sx={{
                color: BRAND.slate,
                letterSpacing: '.06em',
                display: { xs: 'none', sm: 'inline' },
              }}
            >
              TECHNOLOGY WITHIN REACH.
            </Typography>
          </Stack>

          <Typography variant="caption" sx={{ color: 'rgba(247, 249, 251, 0.6)' }}>
            © {year} Mobivexa. All rights reserved.
          </Typography>
        </Stack>
      </Container>
    </Box>
  )
}
