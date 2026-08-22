import { Box } from '@mui/material'
import { ImageOutlined } from '@mui/icons-material'
import { BRAND } from '../../config/brand'
import { thumbUrl } from '../../utils/cloudinaryUrl'

interface ThumbProps {
  url: string | null | undefined
  width: number
  /** Mặc định vuông; chỉ truyền khi ô không vuông (banner 64×36). */
  height?: number
}

/** Ô ảnh đại diện của một dòng trong bảng: giữ chỗ cố định để dòng không nhảy khi
 *  ảnh tải xong, tự rơi về icon khi bản ghi chưa có ảnh, và luôn đi qua `thumbUrl`
 *  để CDN trả đúng cỡ thay vì kéo ảnh gốc vài MB. */
export default function Thumb({ url, width, height = width }: ThumbProps) {
  return (
    <Box
      sx={{
        width,
        height,
        borderRadius: 1.5,
        overflow: 'hidden',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        bgcolor: 'rgba(16, 19, 22, 0.04)',
        flexShrink: 0,
      }}
    >
      {url ? (
        <Box
          component="img"
          src={thumbUrl(url, width, height)}
          alt=""
          loading="lazy"
          sx={{ width: '100%', height: '100%', objectFit: 'cover' }}
        />
      ) : (
        <ImageOutlined fontSize="small" sx={{ color: BRAND.slate }} />
      )}
    </Box>
  )
}
