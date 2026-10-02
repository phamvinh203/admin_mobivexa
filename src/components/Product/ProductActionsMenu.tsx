import { useQueryClient } from '@tanstack/react-query'
import { ListItemIcon, ListItemText, MenuItem } from '@mui/material'
import { StarRounded, StarOutlineRounded } from '@mui/icons-material'
import { deleteProduct, toggleProductFeatured, toggleProductStatus } from '../../services/ProductServices/ProductServices'
import type { ProductListItem } from '../../services/ProductServices/ProductTypes'
import { useToggleDeleteMutations } from '../../hooks/useToggleDeleteMutations'
import EntityActionsMenu from '../common/EntityActionsMenu'
import { useEntityMutation } from '../../hooks/useEntityMutation'

interface ProductActionsMenuProps {
  product: ProductListItem
  onEdit: (product: ProductListItem) => void
}

export default function ProductActionsMenu({ product, onEdit }: ProductActionsMenuProps) {
  const queryClient = useQueryClient()
  const mutations = useToggleDeleteMutations({
    queryKey: ['products', 'categories', 'brands'],
    toggleFn: () => toggleProductStatus(product.id),
    deleteFn: () => deleteProduct(product.id),
    toggleErrorMessage: 'Cập nhật trạng thái thất bại.',
    deleteErrorMessage: 'Xoá sản phẩm thất bại.',
  })

  // Product là thực thể duy nhất có toggle thứ hai (nổi bật) nên nó nằm ở đây
  // thay vì trong useToggleDeleteMutations dùng chung.
  const featuredMutation = useEntityMutation(
    () => toggleProductFeatured(product.id),
    'Cập nhật nổi bật thất bại.',
    () => queryClient.invalidateQueries({ queryKey: ['products'] }),
  )

  return (
    <EntityActionsMenu
      isActive={product.isActive}
      onEdit={() => onEdit(product)}
      deleteLabel="Xoá sản phẩm"
      confirmTitle="Xoá sản phẩm?"
      confirmDescription={
        <>
          Bạn có chắc muốn xoá <strong>{product.name}</strong>? Hành động này không thể hoàn tác.
        </>
      }
      mutations={mutations}
      renderExtraItems={(runAfterClose) => (
        <MenuItem
          disabled={featuredMutation.isPending}
          onClick={() => runAfterClose(() => featuredMutation.mutate())}
        >
          <ListItemIcon>
            {product.isFeatured ? <StarRounded fontSize="small" /> : <StarOutlineRounded fontSize="small" />}
          </ListItemIcon>
          <ListItemText>{product.isFeatured ? 'Bỏ nổi bật' : 'Đánh dấu nổi bật'}</ListItemText>
        </MenuItem>
      )}
    />
  )
}
