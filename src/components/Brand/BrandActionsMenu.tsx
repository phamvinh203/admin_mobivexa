import { useState } from 'react'
import { Divider, IconButton, ListItemIcon, ListItemText, Menu, MenuItem } from '@mui/material'
import {
  MoreVertOutlined,
  EditOutlined,
  VisibilityOutlined,
  VisibilityOffOutlined,
  DeleteOutlineRounded,
} from '@mui/icons-material'
import { deleteBrand, toggleBrandStatus } from '../../services/BrandServices/BrandServices'
import type { Brand } from '../../services/BrandServices/BrandTypes'
import { useToggleDeleteMutations } from '../../utils/useToggleDeleteMutations'
import { BRAND } from '../../config/brand'
import ConfirmDeleteDialog from '../common/ConfirmDeleteDialog'

interface BrandActionsMenuProps {
  brand: Brand
  onEdit: (brand: Brand) => void
}

export default function BrandActionsMenu({ brand, onEdit }: BrandActionsMenuProps) {
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null)
  const { statusMutation, deleteMutation, confirmDelete, setConfirmDelete } = useToggleDeleteMutations({
    queryKey: 'brands',
    toggleFn: () => toggleBrandStatus(brand.id),
    deleteFn: () => deleteBrand(brand.id),
    toggleErrorMessage: 'Cập nhật trạng thái thất bại.',
    deleteErrorMessage: 'Xoá thương hiệu thất bại.',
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
            onEdit(brand)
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
            {brand.isActive ? <VisibilityOffOutlined fontSize="small" /> : <VisibilityOutlined fontSize="small" />}
          </ListItemIcon>
          <ListItemText>{brand.isActive ? 'Ngừng hiển thị' : 'Hiển thị lại'}</ListItemText>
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
          <ListItemText>Xoá thương hiệu</ListItemText>
        </MenuItem>
      </Menu>

      <ConfirmDeleteDialog
        open={confirmDelete}
        title="Xoá thương hiệu?"
        description={
          <>
            Bạn có chắc muốn xoá <strong>{brand.name}</strong>? Hành động này không thể hoàn tác.
          </>
        }
        pending={deleteMutation.isPending}
        onConfirm={() => deleteMutation.mutate()}
        onCancel={() => setConfirmDelete(false)}
      />
    </>
  )
}
