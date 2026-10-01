import { useState } from 'react'
import Box from '@mui/material/Box'
import type { UseFormRegisterReturn } from 'react-hook-form'
import { Switch } from './formPrimitives'
import { formatDate } from '../../utils/date'
import type { Product } from '../../services/ProductServices/ProductTypes'

/** Một dòng cài đặt: nhãn và mô tả phụ bên trái, công tắc bên phải. Viền chấm
 *  ngăn giữa các dòng. */
const ROW_SX = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: '12px',
  padding: '13px 0',
  borderBottom: '1px dotted var(--pf-line)',
}

/** Dòng ngày tạo không có viền dưới vì đã là dòng cuối của nhóm. */
const DATE_ROW_SX = { ...ROW_SX, padding: '13px 0 4px', borderBottom: 'none' }

const LABEL_SX = { display: 'block', fontSize: '13.5px', fontWeight: 600, color: 'var(--pf-ink)' }
const SUB_SX = { display: 'block', fontSize: '11.5px', color: 'var(--pf-slate)', marginTop: '2px' }
const DATE_VALUE_SX = { display: 'block', fontSize: '12.5px', color: 'var(--pf-ink)', marginTop: '2px' }

interface PublishCardProps {
  /** Nhận sẵn trường đã đăng ký thay vì cả `register`, để component không phải
   *  biết kiểu dữ liệu của form. */
  activeField: UseFormRegisterReturn
  featuredField: UseFormRegisterReturn
  /** Giá trị đang theo dõi của `isActive`, chỉ dùng để đổi chữ mô tả. */
  isActive: boolean
  product?: Product
  isEditing: boolean
  isSaving: boolean
}

export default function PublishCard({
  activeField,
  featuredField,
  isActive,
  product,
  isEditing,
  isSaving,
}: PublishCardProps) {
  // Đóng/mở dòng "cập nhật lần cuối" là chuyện riêng của thẻ này, không ai ngoài
  // nó quan tâm — giữ luôn ở đây thay vì để trang cha mang hộ.
  const [showDateDetail, setShowDateDetail] = useState(false)

  return (
    <>
      <Box sx={ROW_SX}>
        <div>
          <Box component="span" sx={LABEL_SX}>
            Trạng thái
          </Box>
          <Box component="span" sx={SUB_SX}>
            {isActive ? 'Đang bán' : 'Ngừng bán'}
          </Box>
        </div>
        <Switch field={activeField} />
      </Box>

      <Box sx={ROW_SX}>
        <div>
          <Box component="span" sx={LABEL_SX}>
            Nổi bật
          </Box>
          <Box component="span" sx={SUB_SX}>
            Hiển thị ở trang chủ
          </Box>
        </div>
        <Switch field={featuredField} />
      </Box>

      <Box sx={DATE_ROW_SX}>
        <div>
          <Box component="span" sx={LABEL_SX}>
            Ngày tạo sản phẩm
          </Box>
          <Box component="span" sx={DATE_VALUE_SX}>
            {isEditing && product ? formatDate(product.createdAt) : 'Sẽ được lưu ngay bây giờ'}
          </Box>
        </div>
        {isEditing && product && (
          <button
            type="button"
            className="pf-icon-btn"
            onClick={() => setShowDateDetail((v) => !v)}
            title="Xem chi tiết"
          >
            {showDateDetail ? '▲' : '▼'}
          </button>
        )}
      </Box>
      {showDateDetail && product && (
        <Box component="p" sx={{ fontSize: '11px', color: 'var(--pf-slate)', margin: '4px 0 12px' }}>
          Cập nhật lần cuối: {formatDate(product.updatedAt)}
        </Box>
      )}

      <Box sx={{ marginTop: '18px' }}>
        <button
          type="submit"
          className={isSaving ? 'pf-btn is-loading' : 'pf-btn'}
          style={{ width: '100%', textAlign: 'center' }}
          disabled={isSaving}
        >
          {isEditing ? 'Lưu thay đổi' : 'Tạo sản phẩm'}
        </button>
      </Box>
    </>
  )
}
