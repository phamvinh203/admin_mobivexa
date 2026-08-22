import { deleteBrand, toggleBrandStatus } from '../../services/BrandServices/BrandServices'
import type { Brand } from '../../services/BrandServices/BrandTypes'
import { useToggleDeleteMutations } from '../../utils/useToggleDeleteMutations'
import EntityActionsMenu from '../common/EntityActionsMenu'

interface BrandActionsMenuProps {
  brand: Brand
  onEdit: (brand: Brand) => void
}

// Khớp với ràng buộc backend kiểm tra trong deleteBrand để lý do hiển thị trùng lỗi 409 sẽ trả về.
function deleteBlockedReason(brand: Brand): string | undefined {
  const products = brand._count?.products ?? 0
  if (products > 0) return `Không xoá được: còn ${products} sản phẩm. Hãy chuyển hoặc xoá chúng trước.`
  return undefined
}

export default function BrandActionsMenu({ brand, onEdit }: BrandActionsMenuProps) {
  const mutations = useToggleDeleteMutations({
    queryKey: 'brands',
    toggleFn: () => toggleBrandStatus(brand.id),
    deleteFn: () => deleteBrand(brand.id),
    toggleErrorMessage: 'Cập nhật trạng thái thất bại.',
    deleteErrorMessage: 'Xoá thương hiệu thất bại.',
  })

  return (
    <EntityActionsMenu
      isActive={brand.isActive}
      onEdit={() => onEdit(brand)}
      deleteLabel="Xoá thương hiệu"
      confirmTitle="Xoá thương hiệu?"
      confirmDescription={
        <>
          Bạn có chắc muốn xoá <strong>{brand.name}</strong>? Hành động này không thể hoàn tác.
        </>
      }
      mutations={mutations}
      deleteBlockedReason={deleteBlockedReason(brand)}
    />
  )
}
