import { deleteCategory, toggleCategoryStatus } from '../../services/CategoryServices/CategoryServices'
import type { Category } from '../../services/CategoryServices/CategoryTypes'
import { useToggleDeleteMutations } from '../../hooks/useToggleDeleteMutations'
import EntityActionsMenu from '../common/EntityActionsMenu'

interface CategoryActionsMenuProps {
  category: Category
  onEdit: (category: Category) => void
}

// Khớp đúng thứ tự backend kiểm tra trong deleteCategory (con trước, sản phẩm sau)
// để lý do hiển thị trùng với lỗi 409 mà API sẽ trả về.
function deleteBlockedReason(category: Category): string | undefined {
  const { children = 0, products = 0 } = category._count ?? {}
  if (children > 0) return `Không xoá được: còn ${children} danh mục con. Hãy chuyển hoặc xoá chúng trước.`
  if (products > 0) return `Không xoá được: còn ${products} sản phẩm. Hãy chuyển hoặc xoá chúng trước.`
  return undefined
}

export default function CategoryActionsMenu({ category, onEdit }: CategoryActionsMenuProps) {
  const mutations = useToggleDeleteMutations({
    queryKey: 'categories',
    toggleFn: () => toggleCategoryStatus(category.id),
    deleteFn: () => deleteCategory(category.id),
    toggleErrorMessage: 'Cập nhật trạng thái thất bại.',
    deleteErrorMessage: 'Xoá danh mục thất bại.',
  })

  return (
    <EntityActionsMenu
      isActive={category.isActive}
      onEdit={() => onEdit(category)}
      deleteLabel="Xoá danh mục"
      confirmTitle="Xoá danh mục?"
      confirmDescription={
        <>
          Bạn có chắc muốn xoá <strong>{category.name}</strong>? Hành động này không thể hoàn tác.
        </>
      }
      mutations={mutations}
      deleteBlockedReason={deleteBlockedReason(category)}
    />
  )
}
