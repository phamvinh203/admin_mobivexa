import { deleteBlogCategory, toggleBlogCategoryStatus } from '../../services/BlogCategoryServices/BlogCategoryServices'
import type { BlogCategory } from '../../services/BlogCategoryServices/BlogCategoryTypes'
import { useToggleDeleteMutations } from '../../hooks/useToggleDeleteMutations'
import EntityActionsMenu from '../common/EntityActionsMenu'

interface BlogCategoryActionsMenuProps {
  category: BlogCategory
  onEdit: (category: BlogCategory) => void
}

// Khớp đúng thứ tự backend kiểm tra (con trước, bài viết sau — api-contract.md Mục 4)
// để lý do hiển thị trùng với lỗi 409 mà API sẽ trả về.
function deleteBlockedReason(category: BlogCategory): string | undefined {
  const { children = 0, posts = 0 } = category._count ?? {}
  if (children > 0) return `Không xoá được: còn ${children} danh mục con. Hãy chuyển hoặc xoá chúng trước.`
  if (posts > 0) return `Không xoá được: còn ${posts} bài viết. Hãy chuyển bài sang danh mục khác trước.`
  return undefined
}

export default function BlogCategoryActionsMenu({ category, onEdit }: BlogCategoryActionsMenuProps) {
  const mutations = useToggleDeleteMutations({
    queryKey: 'blogCategories',
    toggleFn: () => toggleBlogCategoryStatus(category.id),
    deleteFn: () => deleteBlogCategory(category.id),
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
