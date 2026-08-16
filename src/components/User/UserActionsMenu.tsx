import { useState } from 'react'
import type { ComponentType } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'react-toastify'
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Divider,
  IconButton,
  ListItemIcon,
  ListItemText,
  Menu,
  MenuItem,
} from '@mui/material'
import type { SvgIconProps } from '@mui/material'
import {
  MoreVertOutlined,
  VisibilityOutlined,
  AdminPanelSettingsOutlined,
  BadgeOutlined,
  PersonOutlined,
  LockOutlined,
  LockOpenOutlined,
  DeleteOutlineRounded,
} from '@mui/icons-material'
import { deleteUser, updateUserRole, updateUserStatus } from '../../services/UserServices/UserServices'
import { ALL_ROLES, ROLE_LABEL, type User, type ManagedUserRole } from '../../services/UserServices/UserTypes'
import { getApiErrorMessage } from '../../utils/apiError'
import { BRAND } from '../../config/brand'

const ROLE_ICON: Record<ManagedUserRole, ComponentType<SvgIconProps>> = {
  ADMIN: AdminPanelSettingsOutlined,
  STAFF: BadgeOutlined,
  CUSTOMER: PersonOutlined,
}

interface UserActionsMenuProps {
  user: User
  onViewDetail: (id: string) => void
}

export default function UserActionsMenu({ user, onViewDetail }: UserActionsMenuProps) {
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const queryClient = useQueryClient()

  const invalidateUser = () => {
    queryClient.invalidateQueries({ queryKey: ['users'] })
    queryClient.invalidateQueries({ queryKey: ['user', user.id] })
  }

  const roleMutation = useMutation({
    mutationFn: (role: ManagedUserRole) => updateUserRole(user.id, { role }),
    onSuccess: (res) => {
      toast.success(res.message)
      invalidateUser()
    },
    onError: (err) => toast.error(getApiErrorMessage(err, 'Cập nhật vai trò thất bại.')),
  })

  const statusMutation = useMutation({
    mutationFn: (isActive: boolean) => updateUserStatus(user.id, { isActive }),
    onSuccess: (res) => {
      toast.success(res.message)
      invalidateUser()
    },
    onError: (err) => toast.error(getApiErrorMessage(err, 'Cập nhật trạng thái thất bại.')),
  })

  const deleteMutation = useMutation({
    mutationFn: () => deleteUser(user.id),
    onSuccess: (res) => {
      toast.success(res.message)
      setConfirmDelete(false)
      invalidateUser()
    },
    onError: (err) => {
      toast.error(getApiErrorMessage(err, 'Xoá người dùng thất bại.'))
      setConfirmDelete(false)
    },
  })

  const closeMenu = () => setAnchorEl(null)

  return (
    <>
      <IconButton size="small" onClick={(e) => setAnchorEl(e.currentTarget)}>
        <MoreVertOutlined fontSize="small" />
      </IconButton>

      <Menu anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={closeMenu}>
        <MenuItem
          onClick={() => {
            closeMenu()
            onViewDetail(user.id)
          }}
        >
          <ListItemIcon>
            <VisibilityOutlined fontSize="small" />
          </ListItemIcon>
          <ListItemText>Xem chi tiết</ListItemText>
        </MenuItem>

        <Divider />

        {ALL_ROLES.filter((role) => role !== user.role).map((role) => {
          const RoleIcon = ROLE_ICON[role]
          return (
            <MenuItem
              key={role}
              disabled={roleMutation.isPending}
              onClick={() => {
                closeMenu()
                roleMutation.mutate(role)
              }}
            >
              <ListItemIcon>
                <RoleIcon fontSize="small" />
              </ListItemIcon>
              <ListItemText>Đặt làm {ROLE_LABEL[role]}</ListItemText>
            </MenuItem>
          )
        })}

        <Divider />

        <MenuItem
          disabled={statusMutation.isPending}
          onClick={() => {
            closeMenu()
            statusMutation.mutate(!user.isActive)
          }}
        >
          <ListItemIcon>
            {user.isActive ? <LockOutlined fontSize="small" /> : <LockOpenOutlined fontSize="small" />}
          </ListItemIcon>
          <ListItemText>{user.isActive ? 'Khoá tài khoản' : 'Mở khoá tài khoản'}</ListItemText>
        </MenuItem>

        <Divider />

        <MenuItem
          onClick={() => {
            closeMenu()
            setConfirmDelete(true)
          }}
          sx={{ color: BRAND.danger }}
        >
          <ListItemIcon>
            <DeleteOutlineRounded fontSize="small" sx={{ color: BRAND.danger }} />
          </ListItemIcon>
          <ListItemText>Xoá người dùng</ListItemText>
        </MenuItem>
      </Menu>

      <Dialog open={confirmDelete} onClose={() => setConfirmDelete(false)}>
        <DialogTitle>Xoá người dùng?</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Bạn có chắc muốn xoá <strong>{user.fullName}</strong> ({user.email})? Hành động này không thể hoàn tác.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setConfirmDelete(false)}>Huỷ</Button>
          <Button
            color="error"
            variant="contained"
            disabled={deleteMutation.isPending}
            onClick={() => deleteMutation.mutate()}
          >
            Xoá
          </Button>
        </DialogActions>
      </Dialog>
    </>
  )
}
