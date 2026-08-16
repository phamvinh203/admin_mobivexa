import { useState } from 'react'
import { Divider, IconButton, ListItemIcon, ListItemText, Menu, MenuItem } from '@mui/material'
import {
  MoreVertOutlined,
  EditOutlined,
  VisibilityOutlined,
  VisibilityOffOutlined,
  DeleteOutlineRounded,
} from '@mui/icons-material'
import { deleteCategory, toggleCategoryStatus } from '../../services/CategoryServices/CategoryServices'
import type { Category } from '../../services/CategoryServices/CategoryTypes'
import { useToggleDeleteMutations } from '../../utils/useToggleDeleteMutations'
import { BRAND } from '../../config/brand'
import ConfirmDeleteDialog from '../common/ConfirmDeleteDialog'

interface CategoryActionsMenuProps {
  category: Category
  onEdit: (category: Category) => void
}

export default function CategoryActionsMenu({ category, onEdit }: CategoryActionsMenuProps) {
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null)
  const { statusMutation, deleteMutation, confirmDelete, setConfirmDelete } = useToggleDeleteMutations({
    queryKey: 'categories',
    toggleFn: () => toggleCategoryStatus(category.id),
    deleteFn: () => deleteCategory(category.id),
    toggleErrorMessage: 'Cập nhật trạng thái thất bại.',
    deleteErrorMessage: 'Xoá danh mục thất bại.',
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
            onEdit(category)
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
            {category.isActive ? <VisibilityOffOutlined fontSize="small" /> : <VisibilityOutlined fontSize="small" />}
          </ListItemIcon>
          <ListItemText>{category.isActive ? 'Ngừng hiển thị' : 'Hiển thị lại'}</ListItemText>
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
          <ListItemText>Xoá danh mục</ListItemText>
        </MenuItem>
      </Menu>

      <ConfirmDeleteDialog
        open={confirmDelete}
        title="Xoá danh mục?"
        description={
          <>
            Bạn có chắc muốn xoá <strong>{category.name}</strong>? Hành động này không thể hoàn tác.
          </>
        }
        pending={deleteMutation.isPending}
        onConfirm={() => deleteMutation.mutate()}
        onCancel={() => setConfirmDelete(false)}
      />
    </>
  )
}
