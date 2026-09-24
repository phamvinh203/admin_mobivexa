import { createTheme } from '@mui/material/styles'
import { BRAND } from './brand'

/** Theme MUI dựng từ chính bảng màu ở `brand.ts`.
 *
 *  Trước đây màu tồn tại ở ba nơi phải sửa tay cho khớp: `BRAND` cho `sx`,
 *  `--brand-*` trong index.css cho CSS thuần, và mặc định của MUI cho những
 *  component không ai truyền màu vào. Đưa `BRAND` vào palette thì nơi thứ ba
 *  không còn tự đi đường riêng nữa.
 *
 *  `fontFamily` để ở đây thay vì khai trong CSS: CssBaseline lấy từ theme rồi
 *  đặt lên body, nên thẻ HTML trần cũng dùng đúng font đó thay vì rơi về
 *  Times New Roman của trình duyệt. */
export const theme = createTheme({
  palette: {
    primary: { main: BRAND.teal, dark: BRAND.tealHover, contrastText: '#ffffff' },
    error: { main: BRAND.danger },
    warning: { main: BRAND.gold },
    info: { main: BRAND.blue },
    text: { primary: BRAND.ink, secondary: BRAND.slate },
    background: { default: BRAND.paper, paper: '#ffffff' },
  },
  typography: {
    fontFamily: 'Roboto, Helvetica, Arial, sans-serif',
  },
})
