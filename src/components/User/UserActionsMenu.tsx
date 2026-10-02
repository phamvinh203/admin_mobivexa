import { useState } from 'react'
import type { ComponentType } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { Divider, IconButton, ListItemIcon, ListItemText, Menu, MenuItem } from '@mui/material'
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
import { BRAND } from '../../config/brand'
import ConfirmDeleteDialog from '../common/ConfirmDeleteDialog'
import { useMenuAnchor } from '../../hooks/useMenuAnchor'
import { useEntityMutation } from '../../hooks/useEntityMutation'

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
  const [confirmDelete, setConfirmDelete] = useState(false)
  const queryClient = useQueryClient()

  const invalidateUser = () => {
    queryClient.invalidateQueries({ queryKey: ['users'] })
    queryClient.invalidateQueries({ queryKey: ['user', user.id] })
  }

  const roleMutation = useEntityMutation(
    (role: ManagedUserRole) => updateUserRole(user.id, { role }),
    'Cập nhật vai trò thất bại.',
    invalidateUser,
  )

  const statusMutation = useEntityMutation(
    (isActive: boolean) => updateUserStatus(user.id, { isActive }),
    'Cập nhật trạng thái thất bại.',
    invalidateUser,
  )

  const deleteMutation = useEntityMutation(
    () => deleteUser(user.id),
    'Xoá người dùng thất bại.',
    invalidateUser,
    // Hộp xác nhận phải đóng cả khi xoá hỏng, không thì dễ bấm xoá thêm lần nữa.
    () => setConfirmDelete(false),
  )

  const { anchorEl, isOpen, openMenu, closeMenu, runAfterClose, menuSlotProps } = useMenuAnchor()

  return (
    <>
      <IconButton size="small" onClick={(e) => openMenu(e.currentTarget)}>
        <MoreVertOutlined fontSize="small" />
      </IconButton>

      <Menu anchorEl={anchorEl} open={isOpen} onClose={closeMenu} slotProps={menuSlotProps}>
        <MenuItem
          onClick={() => runAfterClose(() => onViewDetail(user.id))}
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
              onClick={() => runAfterClose(() => roleMutation.mutate(role))}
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
          onClick={() => runAfterClose(() => statusMutation.mutate(!user.isActive))}
        >
          <ListItemIcon>
            {user.isActive ? <LockOutlined fontSize="small" /> : <LockOpenOutlined fontSize="small" />}
          </ListItemIcon>
          <ListItemText>{user.isActive ? 'Khoá tài khoản' : 'Mở khoá tài khoản'}</ListItemText>
        </MenuItem>

        <Divider />

        <MenuItem
          onClick={() => runAfterClose(() => setConfirmDelete(true))}
          sx={{ color: BRAND.danger }}
        >
          <ListItemIcon>
            <DeleteOutlineRounded fontSize="small" sx={{ color: BRAND.danger }} />
          </ListItemIcon>
          <ListItemText>Xoá người dùng</ListItemText>
        </MenuItem>
      </Menu>

      <ConfirmDeleteDialog
        open={confirmDelete}
        title="Xoá người dùng?"
        description={
          <>
            Bạn có chắc muốn xoá <strong>{user.fullName}</strong> ({user.email})? Hành động này không thể hoàn tác.
          </>
        }
        pending={deleteMutation.isPending}
        onConfirm={() => deleteMutation.mutate()}
        onCancel={() => setConfirmDelete(false)}
      />
    </>
  )
}
