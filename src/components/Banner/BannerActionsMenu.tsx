import { deleteBanner, toggleBannerStatus } from '../../services/BannerServices/BannerServices'
import type { Banner } from '../../services/BannerServices/BannerTypes'
import { useToggleDeleteMutations } from '../../hooks/useToggleDeleteMutations'
import EntityActionsMenu from '../common/EntityActionsMenu'

interface BannerActionsMenuProps {
  banner: Banner
  onEdit: (banner: Banner) => void
}

export default function BannerActionsMenu({ banner, onEdit }: BannerActionsMenuProps) {
  const mutations = useToggleDeleteMutations({
    queryKey: 'banners',
    toggleFn: () => toggleBannerStatus(banner.id),
    deleteFn: () => deleteBanner(banner.id),
    toggleErrorMessage: 'Cập nhật trạng thái thất bại.',
    deleteErrorMessage: 'Xoá banner thất bại.',
  })

  return (
    <EntityActionsMenu
      isActive={banner.isActive}
      onEdit={() => onEdit(banner)}
      deleteLabel="Xoá banner"
      confirmTitle="Xoá banner?"
      confirmDescription={
        <>
          Bạn có chắc muốn xoá banner <strong>{banner.alt}</strong>? Hành động này không thể hoàn tác.
        </>
      }
      mutations={mutations}
    />
  )
}
