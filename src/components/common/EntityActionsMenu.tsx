import { useState, type ReactNode } from 'react'
import { Divider, IconButton, ListItemIcon, ListItemText, Menu, MenuItem, Tooltip } from '@mui/material'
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
  /** Lý do thực thể chưa xoá được (còn ràng buộc dữ liệu). Có giá trị thì mục xoá bị khoá
   *  kèm tooltip giải thích, thay vì để người dùng bấm rồi mới nhận lỗi 409 từ API. */
  deleteBlockedReason?: string
  /** Mục menu riêng của từng thực thể, chèn sau mục bật/tắt trạng thái.
   *  Nhận `runAfterClose` để hành động chỉ chạy sau khi menu đã đóng hẳn. */
  renderExtraItems?: (runAfterClose: (action: () => void) => void) => ReactNode
}

export default function EntityActionsMenu({
  isActive,
  onEdit,
  deleteLabel,
  confirmTitle,
  confirmDescription,
  mutations,
  deleteBlockedReason,
  renderExtraItems,
}: EntityActionsMenuProps) {
  const { statusMutation, deleteMutation, confirmDelete, setConfirmDelete } = mutations
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null)
  const [pendingAction, setPendingAction] = useState<(() => void) | null>(null)

  const closeMenu = () => setAnchorEl(null)

  /** Đóng menu trước, chạy hành động sau. Khi menu đóng, MUI trả focus về nút "⋮"; nếu một Dialog
   *  mở ngay trong cùng nhịp render thì nút đang giữ focus lại nằm trong vùng Dialog đặt
   *  `aria-hidden` — trình duyệt chặn và cảnh báo a11y. Đợi transition đóng xong thì tránh được. */
  const runAfterClose = (action: () => void) => {
    setPendingAction(() => action)
    setAnchorEl(null)
  }

  const flushPendingAction = () => {
    pendingAction?.()
    setPendingAction(null)
  }

  const deleteItem = (
    <MenuItem
      disabled={Boolean(deleteBlockedReason)}
      onClick={() => runAfterClose(() => setConfirmDelete(true))}
      sx={{ color: BRAND.danger }}
    >
      <ListItemIcon>
        <DeleteOutlineRounded fontSize="small" sx={{ color: BRAND.danger }} />
      </ListItemIcon>
      <ListItemText>{deleteLabel}</ListItemText>
    </MenuItem>
  )

  return (
    <>
      <IconButton size="small" onClick={(e) => setAnchorEl(e.currentTarget)}>
        <MoreVertOutlined fontSize="small" />
      </IconButton>

      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={closeMenu}
        slotProps={{ transition: { onExited: flushPendingAction } }}
      >
        <MenuItem onClick={() => runAfterClose(onEdit)}>
          <ListItemIcon>
            <EditOutlined fontSize="small" />
          </ListItemIcon>
          <ListItemText>Sửa</ListItemText>
        </MenuItem>

        <MenuItem disabled={statusMutation.isPending} onClick={() => runAfterClose(() => statusMutation.mutate())}>
          <ListItemIcon>
            {isActive ? <VisibilityOffOutlined fontSize="small" /> : <VisibilityOutlined fontSize="small" />}
          </ListItemIcon>
          <ListItemText>{isActive ? 'Ngừng hiển thị' : 'Hiển thị lại'}</ListItemText>
        </MenuItem>

        {renderExtraItems?.(runAfterClose)}

        <Divider />

        {deleteBlockedReason ? (
          // MenuItem bị disabled không nhận sự kiện chuột nên Tooltip cần một phần tử bọc ngoài.
          <Tooltip title={deleteBlockedReason} placement="left">
            <span>{deleteItem}</span>
          </Tooltip>
        ) : (
          deleteItem
        )}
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
