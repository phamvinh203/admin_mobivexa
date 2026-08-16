import { ShoppingBagOutlined } from '@mui/icons-material'
import PagePlaceholder from '../../components/common/PagePlaceholder'

export default function ProductsPage() {
  return (
    <PagePlaceholder
      title="Sản phẩm"
      description="Quản lý danh sách sản phẩm đang kinh doanh."
      icon={ShoppingBagOutlined}
    />
  )
}
