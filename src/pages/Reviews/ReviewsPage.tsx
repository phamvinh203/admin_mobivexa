import { ReviewsOutlined } from '@mui/icons-material'
import PagePlaceholder from '../../components/common/PagePlaceholder'

export default function ReviewsPage() {
  return (
    <PagePlaceholder
      title="Đánh giá"
      description="Kiểm duyệt và phản hồi đánh giá của khách hàng."
      icon={ReviewsOutlined}
      actionLabel="Phản hồi"
    />
  )
}
