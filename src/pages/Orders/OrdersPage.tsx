import { ReceiptLongOutlined } from '@mui/icons-material'
import PagePlaceholder from '../../components/common/PagePlaceholder'

export default function OrdersPage() {
  return (
    <PagePlaceholder
      title="Đơn hàng"
      description="Theo dõi và xử lý đơn hàng của khách."
      icon={ReceiptLongOutlined}
      actionLabel="Tạo đơn"
    />
  )
}
