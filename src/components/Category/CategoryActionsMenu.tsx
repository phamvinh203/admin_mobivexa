import { deleteCategory, toggleCategoryStatus } from '../../services/CategoryServices/CategoryServices'
import type { Category } from '../../services/CategoryServices/CategoryTypes'
import { useToggleDeleteMutations } from '../../utils/useToggleDeleteMutations'
import EntityActionsMenu from '../common/EntityActionsMenu'

interface CategoryActionsMenuProps {
  category: Category
  onEdit: (category: Category) => void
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
    />
  )
}
