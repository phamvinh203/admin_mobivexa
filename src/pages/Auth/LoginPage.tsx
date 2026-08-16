import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { useNavigate } from 'react-router-dom'
import { useMutation } from '@tanstack/react-query'
import { toast } from 'react-toastify'
import axios from 'axios'
import { login } from '../../services/AuthServices/AuthServices'
import { setAuthSession } from '../../utils/auth'
import { BRAND } from '../../config/brand'
import {
  Box,
  Button,
  Checkbox,
  CircularProgress,
  FormControlLabel,
  IconButton,
  InputAdornment,
  Link,
  TextField,
  Typography,
} from '@mui/material'
import {
  LockOutlined,
  MailOutlineRounded,
  VisibilityOffRounded,
  VisibilityRounded,
} from '@mui/icons-material'

interface LoginFormValues {
  email: string
  password: string
}

export default function LoginPage() {
  const [showPassword, setShowPassword] = useState(false)
  const navigate = useNavigate()
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({ defaultValues: { email: '', password: '' } })

  const loginMutation = useMutation({
    mutationFn: login,
    onSuccess: (res) => {
      setAuthSession(res.accessToken, res.refreshToken, res.user)
      toast.success(res.message || 'Đăng nhập thành công')
      navigate('/', { replace: true })
    },
    onError: (err) => {
      const message =
        (axios.isAxiosError(err) && (err.response?.data as { message?: string } | undefined)?.message) ||
        'Đăng nhập thất bại. Vui lòng thử lại.'
      toast.error(message)
    },
  })

  const onSubmit = (data: LoginFormValues) => loginMutation.mutate(data)

  return (
    <Box sx={{ minHeight: '100vh', display: 'flex' }}>
      <Box
        sx={{
          flex: 1,
          display: { xs: 'none', md: 'flex' },
          flexDirection: 'column',
          justifyContent: 'space-between',
          p: 6,
          background: `radial-gradient(circle at 20% 20%, rgba(0, 191, 166, 0.25), transparent 45%), ${BRAND.ink}`,
          color: BRAND.paper,
        }}
      >
        <Box
          component="img"
          src="/icon_logo_mobivexa.svg"
          alt="Mobivexa"
          sx={{ width: 48, height: 48, borderRadius: '12px' }}
        />

        <Box>
          <Typography variant="h3" sx={{ fontWeight: 700, mb: 2, maxWidth: 420 }}>
            Quản trị Mobivexa gọn nhẹ, chính xác từng thao tác.
          </Typography>
          <Typography variant="body1" sx={{ color: 'rgba(247, 249, 251, 0.7)', maxWidth: 420 }}>
            Đăng nhập để theo dõi đơn hàng, sản phẩm và toàn bộ hoạt động hệ thống.
          </Typography>
        </Box>

        <Typography
          variant="caption"
          sx={{ color: BRAND.teal, letterSpacing: '.12em', fontWeight: 600 }}
        >
          TECHNOLOGY WITHIN REACH.
        </Typography>
      </Box>

      <Box
        sx={{
          flex: 1,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          bgcolor: BRAND.paper,
          px: 3,
          py: 6,
        }}
      >
        <Box sx={{ width: '100%', maxWidth: 400 }}>
          <Box
            component="img"
            src="/logo_mobivexa.svg"
            alt="Mobivexa"
            sx={{ display: { xs: 'block', md: 'none' }, height: 34, mb: 4, mx: 'auto' }}
          />

          <Typography variant="h4" sx={{ fontWeight: 700, color: BRAND.ink, mb: 0.5 }}>
            Đăng nhập
          </Typography>
          <Typography variant="body2" sx={{ color: BRAND.slate, mb: 4 }}>
            Nhập thông tin tài khoản quản trị của bạn.
          </Typography>

          <Box component="form" onSubmit={handleSubmit(onSubmit)} noValidate sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
            <TextField
              label="Email"
              type="email"
              fullWidth
              autoComplete="email"
              error={Boolean(errors.email)}
              helperText={errors.email?.message}
              slotProps={{
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <MailOutlineRounded sx={{ color: BRAND.slate }} fontSize="small" />
                    </InputAdornment>
                  ),
                },
              }}
              {...register('email', {
                required: 'Vui lòng nhập email',
                pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: 'Email không hợp lệ' },
              })}
            />

            <TextField
              label="Mật khẩu"
              type={showPassword ? 'text' : 'password'}
              fullWidth
              autoComplete="current-password"
              error={Boolean(errors.password)}
              helperText={errors.password?.message}
              slotProps={{
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <LockOutlined sx={{ color: BRAND.slate }} fontSize="small" />
                    </InputAdornment>
                  ),
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton
                        onClick={() => setShowPassword((prev) => !prev)}
                        edge="end"
                        size="small"
                        aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                      >
                        {showPassword ? (
                          <VisibilityOffRounded fontSize="small" />
                        ) : (
                          <VisibilityRounded fontSize="small" />
                        )}
                      </IconButton>
                    </InputAdornment>
                  ),
                },
              }}
              {...register('password', {
                required: 'Vui lòng nhập mật khẩu',
                minLength: { value: 6, message: 'Mật khẩu tối thiểu 6 ký tự' },
              })}
            />

            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <FormControlLabel
                control={
                  <Checkbox
                    size="small"
                    sx={{ color: BRAND.slate, '&.Mui-checked': { color: BRAND.teal } }}
                  />
                }
                label={
                  <Typography variant="body2" sx={{ color: BRAND.slate }}>
                    Ghi nhớ đăng nhập
                  </Typography>
                }
              />

              <Link
                href="#"
                underline="hover"
                variant="body2"
                sx={{ color: BRAND.teal, fontWeight: 600 }}
              >
                Quên mật khẩu?
              </Link>
            </Box>

            <Button
              type="submit"
              variant="contained"
              size="large"
              disabled={loginMutation.isPending}
              sx={{
                mt: 1,
                py: 1.3,
                borderRadius: 2,
                textTransform: 'none',
                fontWeight: 600,
                bgcolor: BRAND.teal,
                '&:hover': { bgcolor: BRAND.tealHover },
              }}
            >
              {loginMutation.isPending ? <CircularProgress size={22} sx={{ color: BRAND.paper }} /> : 'Đăng nhập'}
            </Button>

            <Typography variant="caption" sx={{ color: BRAND.slate, textAlign: 'center', mt: 1 }}>
              Chưa có tài khoản? Liên hệ quản trị viên để được cấp quyền truy cập.
            </Typography>
          </Box>
        </Box>
      </Box>
    </Box>
  )
}
