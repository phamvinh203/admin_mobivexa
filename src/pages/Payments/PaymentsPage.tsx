import { PaymentsOutlined } from '@mui/icons-material'
import PagePlaceholder from '../../components/common/PagePlaceholder'

export default function PaymentsPage() {
  return (
    <PagePlaceholder
      title="Thanh Toán"
      description="Theo dõi giao dịch và trạng thái thanh toán đơn hàng."
      icon={PaymentsOutlined}
      actionLabel="Ghi nhận thanh toán"
    />
  )
}
