import { CategoryOutlined } from '@mui/icons-material'
import PagePlaceholder from '../../components/common/PagePlaceholder'

export default function CategoriesPage() {
  return (
    <PagePlaceholder
      title="Danh mục"
      description="Quản lý cây danh mục sản phẩm."
      icon={CategoryOutlined}
    />
  )
}
