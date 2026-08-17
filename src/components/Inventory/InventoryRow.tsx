import { memo } from 'react'
import { useNavigate } from 'react-router-dom'
import { Box, Button, Chip, Stack, TableCell, TableRow, Tooltip, Typography } from '@mui/material'
import { EditOutlined, ImageOutlined } from '@mui/icons-material'
import type { InventoryVariant } from '../../services/InventoryServices/InventoryTypes'
import { variantLabel } from '../../services/ProductServices/variantLabel'
import { colorSwatch } from '../../utils/colorSwatch'
import { formatCurrency } from '../../utils/currency'
import { thumbUrl } from '../../utils/cloudinaryUrl'
import { BRAND } from '../../config/brand'
import StatusChip from '../common/StatusChip'
import { chipTone } from '../common/chipTone'
import { STOCK_STATUS_META, classifyStock } from './stockStatus'

const THUMB_SIZE = 48

interface InventoryRowProps {
  variant: InventoryVariant
  threshold: number
  onEdit: (variant: InventoryVariant) => void
}

/** memo: gõ vào ô tìm kiếm / ngưỡng làm trang render lại sau mỗi phím, nhưng
 *  `variants` giữ nguyên tham chiếu (structural sharing của react-query) và
 *  `threshold` chỉ đổi sau debounce, nên các dòng bỏ qua được toàn bộ render. */
function InventoryRow({ variant, threshold, onEdit }: InventoryRowProps) {
  const navigate = useNavigate()

  // Ảnh riêng của phiên bản, không có thì rơi về ảnh cover của sản phẩm.
  // Dùng `||` chứ không phải `??`: biến thể tạo qua form lưu imageUrl là chuỗi
  // rỗng (backend chỉ chuẩn hoá về null ở đường updateVariant).
  const image = variant.imageUrl || variant.product.images[0]?.url
  const tone = STOCK_STATUS_META[classifyStock(variant.stock, threshold)]
  // null khi tên màu không tra được — thà không vẽ còn hơn vẽ sai màu.
  const swatch = colorSwatch(variant.color)

  return (
    <TableRow hover>
      <TableCell>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <Box
            sx={{
              width: THUMB_SIZE,
              height: THUMB_SIZE,
              borderRadius: 1.5,
              overflow: 'hidden',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              bgcolor: 'rgba(16, 19, 22, 0.04)',
              flexShrink: 0,
            }}
          >
            {image ? (
              <Box
                component="img"
                src={thumbUrl(image, THUMB_SIZE)}
                alt=""
                loading="lazy"
                sx={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
            ) : (
              <ImageOutlined fontSize="small" sx={{ color: BRAND.slate }} />
            )}
          </Box>
          <Box>
            <Typography variant="body2" sx={{ fontWeight: 600, color: BRAND.ink }}>
              {variant.product.name}
            </Typography>
            <Typography variant="caption" sx={{ color: BRAND.slate }}>
              {variant.product.category.name} · {variant.product.brand.name}
            </Typography>
          </Box>
        </Box>
      </TableCell>

      <TableCell>
        <Typography variant="body2" sx={{ color: BRAND.slate, fontFamily: 'monospace' }}>
          {variant.sku}
        </Typography>
      </TableCell>

      <TableCell>
        <Stack direction="row" spacing={0.75} sx={{ alignItems: 'center' }}>
          {swatch && (
            <Tooltip title={variant.color ?? ''}>
              <Box
                sx={{
                  width: 12,
                  height: 12,
                  borderRadius: '50%',
                  bgcolor: swatch,
                  // Viền để màu rất sáng (Trắng, Titan trắng) không tàng hình trên nền giấy.
                  border: '1px solid rgba(16, 19, 22, 0.2)',
                  flexShrink: 0,
                }}
              />
            </Tooltip>
          )}
          <Typography variant="body2" sx={{ color: BRAND.slate }}>
            {variantLabel(variant)}
          </Typography>
        </Stack>
      </TableCell>

      <TableCell align="right">
        <Typography variant="body2" sx={{ color: BRAND.slate }}>
          {formatCurrency(variant.salePrice)}
        </Typography>
      </TableCell>

      <TableCell align="right">
        <Typography variant="body2" sx={{ fontWeight: 700, color: tone.color }}>
          {variant.stock}
        </Typography>
      </TableCell>

      <TableCell>
        <Stack direction="row" spacing={0.75} sx={{ alignItems: 'center' }}>
          <Chip size="small" label={tone.label} sx={chipTone(tone)} />
          {!variant.isActive && (
            <Tooltip title="Phiên bản đang bị ẩn khỏi cửa hàng">
              {/* StatusChip không forward ref nên Tooltip cần một phần tử bọc. */}
              <span>
                <StatusChip active={false} inactiveLabel="Đã ẩn" />
              </span>
            </Tooltip>
          )}
        </Stack>
      </TableCell>

      <TableCell align="right">
        <Stack direction="row" spacing={0.5} sx={{ justifyContent: 'flex-end' }}>
          <Button
            size="small"
            startIcon={<EditOutlined fontSize="small" />}
            onClick={() => onEdit(variant)}
            sx={{ textTransform: 'none', color: BRAND.teal, fontWeight: 600 }}
          >
            Sửa tồn
          </Button>
          <Button
            size="small"
            onClick={() => navigate(`/products/${variant.product.id}/edit`)}
            sx={{ textTransform: 'none', color: BRAND.slate }}
          >
            Sản phẩm
          </Button>
        </Stack>
      </TableCell>
    </TableRow>
  )
}

export default memo(InventoryRow)
