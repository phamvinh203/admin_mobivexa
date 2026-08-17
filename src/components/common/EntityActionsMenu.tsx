import { useState, type ReactNode } from 'react'
import { Divider, IconButton, ListItemIcon, ListItemText, Menu, MenuItem } from '@mui/material'
import {
  MoreVertOutlined,
  EditOutlined,
  VisibilityOutlined,
  VisibilityOffOutlined,
  DeleteOutlineRounded,
} from '@mui/icons-material'
import type { useToggleDeleteMutations } from '../../utils/useToggleDeleteMutations'
import { BRAND } from '../../config/brand'
import ConfirmDeleteDialog from './ConfirmDeleteDialog'

interface EntityActionsMenuProps {
  isActive: boolean
  onEdit: () => void
  deleteLabel: string
  confirmTitle: string
  confirmDescription: ReactNode
  mutations: ReturnType<typeof useToggleDeleteMutations>
  /** Mục menu riêng của từng thực thể, chèn sau mục bật/tắt trạng thái.
   *  Dùng `renderExtraItems` thay vì ReactNode thuần để mục tự đóng được menu. */
  renderExtraItems?: (closeMenu: () => void) => ReactNode
}

export default function EntityActionsMenu({
  isActive,
  onEdit,
  deleteLabel,
  confirmTitle,
  confirmDescription,
  mutations,
  renderExtraItems,
}: EntityActionsMenuProps) {
  const { statusMutation, deleteMutation, confirmDelete, setConfirmDelete } = mutations
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null)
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
            onEdit()
          }}
        >
          <ListItemIcon>
            <EditOutlined fontSize="small" />
          </ListItemIcon>
          <ListItemText>Sửa</ListItemText>
        </MenuItem>

        <MenuItem
          disabled={statusMutation.isPending}
          onClick={() => {
            closeMenu()
            statusMutation.mutate()
          }}
        >
          <ListItemIcon>
            {isActive ? <VisibilityOffOutlined fontSize="small" /> : <VisibilityOutlined fontSize="small" />}
          </ListItemIcon>
          <ListItemText>{isActive ? 'Ngừng hiển thị' : 'Hiển thị lại'}</ListItemText>
        </MenuItem>

        {renderExtraItems?.(closeMenu)}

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
          <ListItemText>{deleteLabel}</ListItemText>
        </MenuItem>
      </Menu>

      <ConfirmDeleteDialog
        open={confirmDelete}
        title={confirmTitle}
        description={confirmDescription}
        pending={deleteMutation.isPending}
        onConfirm={() => deleteMutation.mutate()}
        onCancel={() => setConfirmDelete(false)}
      />
    </>
  )
}
