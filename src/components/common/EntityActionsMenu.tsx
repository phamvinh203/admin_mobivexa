import type { ReactNode } from 'react'
import { Divider, IconButton, ListItemIcon, ListItemText, Menu, MenuItem } from '@mui/material'
import {
  MoreVertOutlined,
  EditOutlined,
  VisibilityOutlined,
  VisibilityOffOutlined,
  DeleteOutlineRounded,
} from '@mui/icons-material'
import type { useToggleDeleteMutations } from '../../hooks/useToggleDeleteMutations'
import { useMenuAnchor } from '../../hooks/useMenuAnchor'
import { BRAND } from '../../config/brand'
import ConfirmDeleteDialog from './ConfirmDeleteDialog'

interface EntityActionsMenuProps {
  isActive: boolean
  onEdit: () => void
  deleteLabel: string
  /** Nhãn mục bật/tắt. Mặc định hợp với thực thể hiện trên storefront (danh mục,
   *  thương hiệu, banner, sản phẩm); mã giảm giá thì "tắt/bật" mới đúng nghĩa. */
  toggleLabels?: { turnOff: string; turnOn: string }
  confirmTitle: string
  confirmDescription: ReactNode
  mutations: ReturnType<typeof useToggleDeleteMutations>
  /** Lý do thực thể chưa xoá được (còn ràng buộc dữ liệu). Có giá trị thì mục xoá bị khoá
   *  kèm tooltip giải thích, thay vì để người dùng bấm rồi mới nhận lỗi 409 từ API. */
  deleteBlockedReason?: string
  /** Mục menu riêng của từng thực thể, chèn sau mục bật/tắt trạng thái.
   *
   *  ĐÂY là mốc để tách component, không phải số lượng props: prop này là đường duy
   *  nhất cho phép chèn cấu trúc tuỳ ý, và hiện chỉ có một người dùng (nút "nổi bật"
   *  của sản phẩm). Xuất hiện người thứ hai nghĩa là phần dùng chung chỉ còn là bộ ba
   *  sửa/bật-tắt/xoá — lúc đó tách thành hai component riêng dựng trên useMenuAnchor,
   *  đúng cách ReviewActionsMenu và OrderActionsMenu đang làm.
   *  Nhận `runAfterClose` để hành động chỉ chạy sau khi menu đã đóng hẳn. */
  renderExtraItems?: (runAfterClose: (action: () => void) => void) => ReactNode
}

export default function EntityActionsMenu({
  isActive,
  onEdit,
  deleteLabel,
  toggleLabels = { turnOff: 'Ngừng hiển thị', turnOn: 'Hiển thị lại' },
  confirmTitle,
  confirmDescription,
  mutations,
  deleteBlockedReason,
  renderExtraItems,
}: EntityActionsMenuProps) {
  const { statusMutation, deleteMutation, confirmDelete, setConfirmDelete } = mutations
  const { anchorEl, isOpen, openMenu, closeMenu, runAfterClose, menuSlotProps } = useMenuAnchor()

  return (
    <>
      <IconButton size="small" onClick={(e) => openMenu(e.currentTarget)}>
        <MoreVertOutlined fontSize="small" />
      </IconButton>

      <Menu anchorEl={anchorEl} open={isOpen} onClose={closeMenu} slotProps={menuSlotProps}>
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
          <ListItemText>{isActive ? toggleLabels.turnOff : toggleLabels.turnOn}</ListItemText>
        </MenuItem>

        {renderExtraItems?.(runAfterClose)}

        <Divider />

        {/* Lý do khoá nằm ngay trong MenuItem chứ không phải Tooltip bọc <span>: <span>
            chen giữa role="menu" và role="menuitem" là phá quan hệ ARIA, còn Tooltip thì
            gắn aria-label lên chính cái <span> (role=generic) nên bị bỏ qua hoàn toàn. */}
        <MenuItem
          disabled={Boolean(deleteBlockedReason)}
          onClick={() => runAfterClose(() => setConfirmDelete(true))}
          sx={{ color: BRAND.danger, maxWidth: 320, whiteSpace: 'normal' }}
        >
          <ListItemIcon>
            <DeleteOutlineRounded fontSize="small" sx={{ color: BRAND.danger }} />
          </ListItemIcon>
          <ListItemText primary={deleteLabel} secondary={deleteBlockedReason} />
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
