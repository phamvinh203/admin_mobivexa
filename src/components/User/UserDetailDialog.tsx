import { useQuery } from '@tanstack/react-query'
import {
  Avatar,
  Box,
  Chip,
  CircularProgress,
  Dialog,
  DialogContent,
  DialogTitle,
  Divider,
  IconButton,
  Stack,
  Typography,
} from '@mui/material'
import { CloseRounded } from '@mui/icons-material'
import { getUserById } from '../../services/UserServices/UserServices'
import { BRAND } from '../../config/brand'
import { formatDate } from '../../utils/date'
import { getApiErrorMessage } from '../../utils/apiError'
import RoleChip from './RoleChip'
import StatusChip from '../common/StatusChip'

interface InfoRowProps {
  label: string
  value: string
}

function InfoRow({ label, value }: InfoRowProps) {
  return (
    <Stack direction="row" sx={{ justifyContent: 'space-between' }}>
      <Typography variant="body2" sx={{ color: BRAND.slate }}>
        {label}
      </Typography>
      <Typography variant="body2" sx={{ fontWeight: 600, color: BRAND.ink }}>
        {value}
      </Typography>
    </Stack>
  )
}

interface StatBoxProps {
  label: string
  value: number
}

function StatBox({ label, value }: StatBoxProps) {
  return (
    <Box
      sx={{
        flex: 1,
        textAlign: 'center',
        py: 1.5,
        borderRadius: 2,
        bgcolor: 'rgba(16, 19, 22, 0.03)',
      }}
    >
      <Typography variant="h6" sx={{ fontWeight: 700, color: BRAND.ink }}>
        {value}
      </Typography>
      <Typography variant="caption" sx={{ color: BRAND.slate }}>
        {label}
      </Typography>
    </Box>
  )
}

interface UserDetailDialogProps {
  userId: string | null
  onClose: () => void
}

export default function UserDetailDialog({ userId, onClose }: UserDetailDialogProps) {
  const { data, isLoading, isError, error } = useQuery({
    queryKey: ['user', userId],
    queryFn: () => getUserById(userId as string),
    enabled: Boolean(userId),
  })

  const user = data?.user

  return (
    <Dialog open={Boolean(userId)} onClose={onClose} maxWidth="xs" fullWidth>
      <DialogTitle sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        Thông tin người dùng
        <IconButton onClick={onClose} size="small">
          <CloseRounded fontSize="small" />
        </IconButton>
      </DialogTitle>

      <DialogContent dividers>
        {isLoading && (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
            <CircularProgress size={28} sx={{ color: BRAND.teal }} />
          </Box>
        )}

        {isError && (
          <Typography variant="body2" sx={{ color: 'error.main' }}>
            {getApiErrorMessage(error, 'Không tải được thông tin người dùng.')}
          </Typography>
        )}

        {user && (
          <Stack spacing={2}>
            <Stack direction="row" spacing={2} sx={{ alignItems: 'center' }}>
              <Avatar
                src={user.avatarUrl ?? undefined}
                sx={{ width: 56, height: 56, bgcolor: BRAND.ink, color: BRAND.teal, fontSize: 20 }}
              >
                {user.fullName.charAt(0).toUpperCase()}
              </Avatar>
              <Box>
                <Typography variant="subtitle1" sx={{ fontWeight: 700, color: BRAND.ink }}>
                  {user.fullName}
                </Typography>
                <Typography variant="body2" sx={{ color: BRAND.slate }}>
                  {user.email}
                </Typography>
              </Box>
            </Stack>

            <Stack direction="row" spacing={1} sx={{ flexWrap: 'wrap' }}>
              <RoleChip role={user.role} />
              <StatusChip active={user.isActive} inactiveLabel="Đã khoá" />
              <Chip
                size="small"
                variant="outlined"
                color={user.emailVerified ? 'success' : 'default'}
                label={user.emailVerified ? 'Email đã xác thực' : 'Email chưa xác thực'}
              />
            </Stack>

            <Divider />

            <Stack spacing={1}>
              <InfoRow label="Số điện thoại" value={user.phone ?? '—'} />
              <InfoRow label="Ngày tạo" value={formatDate(user.createdAt)} />
              <InfoRow label="Cập nhật lần cuối" value={formatDate(user.updatedAt)} />
            </Stack>

            <Divider />

            <Stack direction="row" spacing={1.5}>
              <StatBox label="Địa chỉ" value={user._count.addresses} />
              <StatBox label="Phiên đăng nhập" value={user._count.refreshTokens} />
            </Stack>
          </Stack>
        )}
      </DialogContent>
    </Dialog>
  )
}
