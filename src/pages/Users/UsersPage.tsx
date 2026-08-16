import { PeopleAltOutlined } from '@mui/icons-material'
import PagePlaceholder from '../../components/common/PagePlaceholder'

export default function UsersPage() {
  return (
    <PagePlaceholder
      title="Người dùng"
      description="Quản lý danh sách người dùng và phân quyền truy cập hệ thống."
      icon={PeopleAltOutlined}
    />
  )
}
