import { Inventory2Outlined } from '@mui/icons-material'
import PagePlaceholder from '../../components/common/PagePlaceholder'

export default function InventoryPage() {
  return (
    <PagePlaceholder
      title="Tồn kho"
      description="Theo dõi và cập nhật số lượng tồn kho sản phẩm."
      icon={Inventory2Outlined}
      actionLabel="Nhập kho"
    />
  )
}
