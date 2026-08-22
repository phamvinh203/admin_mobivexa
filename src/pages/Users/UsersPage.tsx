import { useState } from 'react'
import { keepPreviousData, useQuery } from '@tanstack/react-query'
import {
  Alert,
  Avatar,
  Box,
  Button,
  CircularProgress,
  Container,
  InputAdornment,
  LinearProgress,
  MenuItem,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
  TextField,
  Typography,
} from '@mui/material'
import { SearchRounded } from '@mui/icons-material'
import { getUsers } from '../../services/UserServices/UserServices'
import { ALL_ROLES, ROLE_LABEL, type ManagedUserRole, type User } from '../../services/UserServices/UserTypes'
import { BRAND } from '../../config/brand'
import { formatDate } from '../../utils/date'
import { useDebouncedValue } from '../../hooks/useDebouncedValue'
import RoleChip from '../../components/User/RoleChip'
import StatusChip from '../../components/common/StatusChip'
import UserDetailDialog from '../../components/User/UserDetailDialog'
import UserActionsMenu from '../../components/User/UserActionsMenu'
import { useTablePagination } from '../../hooks/useTablePagination'

type RoleFilter = ManagedUserRole | 'ALL'
type StatusFilter = 'ALL' | 'ACTIVE' | 'INACTIVE'

function UserIdentityCell({ user }: { user: User }) {
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
      <Avatar
        src={user.avatarUrl ?? undefined}
        sx={{ width: 36, height: 36, bgcolor: BRAND.ink, color: BRAND.teal, fontSize: 14 }}
      >
        {user.fullName.charAt(0).toUpperCase()}
      </Avatar>
      <Box>
        <Typography variant="body2" sx={{ fontWeight: 600, color: BRAND.ink }}>
          {user.fullName}
        </Typography>
        <Typography variant="caption" sx={{ color: BRAND.slate }}>
          {user.email}
        </Typography>
      </Box>
    </Box>
  )
}

export default function UsersPage() {
  const { page, setPage, rowsPerPage, changeRowsPerPage, resetToFirstPage, clampTo } =
    useTablePagination(20)
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null)

  const [search, setSearch] = useState('')
  const debouncedSearch = useDebouncedValue(search, 400)
  const [roleFilter, setRoleFilter] = useState<RoleFilter>('ALL')
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('ALL')

  const { data, isLoading, isFetching, isError, refetch } = useQuery({
    queryKey: ['users', page, rowsPerPage, debouncedSearch, roleFilter, statusFilter],
    queryFn: () =>
      getUsers({
        page: page + 1,
        limit: rowsPerPage,
        search: debouncedSearch || undefined,
        role: roleFilter === 'ALL' ? undefined : roleFilter,
        isActive: statusFilter === 'ALL' ? undefined : statusFilter === 'ACTIVE',
      }),
    placeholderData: keepPreviousData,
  })

  const users = data?.users ?? []
  // Danh sách co lại (xoá/lọc/gán xong) có thể bỏ lại trang đang đứng ở ngoài
  // vùng dữ liệu — kéo về trang cuối hợp lệ thay vì hiện bảng rỗng.
  clampTo(data?.pagination.total)

  return (
    <Container maxWidth="lg" sx={{ py: { xs: 3, md: 4 } }}>
      <Box sx={{ mb: 3 }}>
        <Typography variant="h5" sx={{ fontWeight: 700, color: BRAND.ink }}>
          Người dùng
        </Typography>
        <Typography variant="body2" sx={{ color: BRAND.slate, mt: 0.5 }}>
          Quản lý danh sách người dùng và phân quyền truy cập hệ thống.
        </Typography>
      </Box>

      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} sx={{ mb: 2.5 }}>
        <TextField
          value={search}
          onChange={(e) => {
            setSearch(e.target.value)
            resetToFirstPage()
          }}
          placeholder="Tìm theo tên hoặc email..."
          size="small"
          fullWidth
          slotProps={{
            input: {
              startAdornment: (
                <InputAdornment position="start">
                  <SearchRounded fontSize="small" sx={{ color: BRAND.slate }} />
                </InputAdornment>
              ),
            },
          }}
        />

        <TextField
          select
          size="small"
          label="Vai trò"
          value={roleFilter}
          onChange={(e) => {
            setRoleFilter(e.target.value as RoleFilter)
            resetToFirstPage()
          }}
          sx={{ minWidth: { xs: '100%', sm: 180 } }}
        >
          <MenuItem value="ALL">Tất cả vai trò</MenuItem>
          {ALL_ROLES.map((role) => (
            <MenuItem key={role} value={role}>
              {ROLE_LABEL[role]}
            </MenuItem>
          ))}
        </TextField>

        <TextField
          select
          size="small"
          label="Trạng thái"
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value as StatusFilter)
            resetToFirstPage()
          }}
          sx={{ minWidth: { xs: '100%', sm: 180 } }}
        >
          <MenuItem value="ALL">Tất cả trạng thái</MenuItem>
          <MenuItem value="ACTIVE">Đang hoạt động</MenuItem>
          <MenuItem value="INACTIVE">Đã khoá</MenuItem>
        </TextField>
      </Stack>

      {isError ? (
        <Alert
          severity="error"
          action={
            <Button color="inherit" size="small" onClick={() => refetch()}>
              Thử lại
            </Button>
          }
        >
          Không tải được danh sách người dùng.
        </Alert>
      ) : (
        <Paper sx={{ borderRadius: 3, border: '1px solid rgba(16, 19, 22, 0.08)', boxShadow: 'none' }}>
          {isFetching && <LinearProgress sx={{ '& .MuiLinearProgress-bar': { bgcolor: BRAND.teal } }} />}

          {isLoading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
              <CircularProgress size={32} sx={{ color: BRAND.teal }} />
            </Box>
          ) : (
            <>
              <TableContainer>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>Người dùng</TableCell>
                      <TableCell>Số điện thoại</TableCell>
                      <TableCell>Vai trò</TableCell>
                      <TableCell>Trạng thái</TableCell>
                      <TableCell>Ngày tạo</TableCell>
                      <TableCell align="right">Thao tác</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {users.length === 0 && (
                      <TableRow>
                        <TableCell colSpan={6} sx={{ textAlign: 'center', color: BRAND.slate, py: 6 }}>
                          Không tìm thấy người dùng phù hợp.
                        </TableCell>
                      </TableRow>
                    )}

                    {users.map((user) => (
                      <TableRow key={user.id} hover>
                        <TableCell>
                          <UserIdentityCell user={user} />
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2" sx={{ color: BRAND.slate }}>
                            {user.phone ?? '—'}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <RoleChip role={user.role} />
                        </TableCell>
                        <TableCell>
                          <StatusChip active={user.isActive} inactiveLabel="Đã khoá" />
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2" sx={{ color: BRAND.slate }}>
                            {formatDate(user.createdAt)}
                          </Typography>
                        </TableCell>
                        <TableCell align="right">
                          <UserActionsMenu user={user} onViewDetail={setSelectedUserId} />
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>

              <TablePagination
                component="div"
                count={data?.pagination.total ?? 0}
                page={page}
                onPageChange={(_, newPage) => setPage(newPage)}
                rowsPerPage={rowsPerPage}
                onRowsPerPageChange={(e) => changeRowsPerPage(parseInt(e.target.value, 10))}
                rowsPerPageOptions={[10, 20, 50]}
                labelRowsPerPage="Số dòng/trang"
                labelDisplayedRows={({ from, to, count }) => `${from}–${to} trên ${count}`}
              />
            </>
          )}
        </Paper>
      )}

      <UserDetailDialog userId={selectedUserId} onClose={() => setSelectedUserId(null)} />
    </Container>
  )
}
