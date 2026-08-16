import { Box, Button, Container, Stack, Typography } from '@mui/material'
import { ErrorOutlineRounded, HomeOutlined, RefreshOutlined } from '@mui/icons-material'

const BRAND = {
  ink: '#101316',
  paper: '#F7F9FB',
  teal: '#00BFA6',
  slate: '#556066',
}

interface ErrorPageProps {
  error?: Error
  onRetry?: () => void
}

export default function ErrorPage({ error, onRetry }: ErrorPageProps) {
  const handleGoHome = () => {
    window.location.href = '/'
  }

  const handleRetry = onRetry ?? (() => window.location.reload())

  return (
    <Box
      sx={{
        minHeight: '70vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        px: 2,
        py: 8,
        bgcolor: BRAND.paper,
      }}
    >
      <Container maxWidth="sm">
        <Stack spacing={3} sx={{ alignItems: 'center', textAlign: 'center' }}>
          <Box
            sx={{
              width: 88,
              height: 88,
              borderRadius: '24px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              bgcolor: BRAND.ink,
            }}
          >
            <ErrorOutlineRounded sx={{ fontSize: 44, color: BRAND.teal }} />
          </Box>

          <Box>
            <Typography variant="h4" gutterBottom sx={{ fontWeight: 700, color: BRAND.ink }}>
              Đã xảy ra lỗi
            </Typography>

            <Typography
              variant="body1"
              sx={{ color: BRAND.slate, maxWidth: 480, mx: 'auto', lineHeight: 1.7 }}
            >
              Rất tiếc, trang bạn đang truy cập gặp một sự cố. Vui lòng thử lại hoặc quay về trang chủ.
            </Typography>
          </Box>

          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            spacing={1.5}
            sx={{ width: { xs: '100%', sm: 'auto' } }}
          >
            <Button
              variant="contained"
              size="large"
              startIcon={<RefreshOutlined />}
              onClick={handleRetry}
              sx={{
                minWidth: 150,
                borderRadius: 2,
                textTransform: 'none',
                fontWeight: 600,
                bgcolor: BRAND.teal,
                '&:hover': { bgcolor: '#00A892' },
              }}
            >
              Thử lại
            </Button>

            <Button
              variant="outlined"
              size="large"
              startIcon={<HomeOutlined />}
              onClick={handleGoHome}
              sx={{
                minWidth: 150,
                borderRadius: 2,
                textTransform: 'none',
                fontWeight: 600,
                color: BRAND.ink,
                borderColor: 'rgba(16, 19, 22, 0.3)',
                '&:hover': { borderColor: BRAND.ink, bgcolor: 'rgba(16, 19, 22, 0.04)' },
              }}
            >
              Về trang chủ
            </Button>
          </Stack>

          {import.meta.env.DEV && error && (
            <Box sx={{ width: '100%', mt: 2, textAlign: 'left' }}>
              <Box
                sx={{
                  border: '1px solid rgba(214, 69, 69, 0.3)',
                  bgcolor: 'rgba(214, 69, 69, 0.06)',
                  borderRadius: 2,
                  p: 2,
                }}
              >
                <Typography
                  variant="body2"
                  component="pre"
                  sx={{
                    whiteSpace: 'pre-wrap',
                    wordBreak: 'break-word',
                    fontFamily: 'monospace',
                    color: '#B23A3A',
                    m: 0,
                  }}
                >
                  {error.stack || error.message}
                </Typography>
              </Box>
            </Box>
          )}
        </Stack>
      </Container>
    </Box>
  )
}
