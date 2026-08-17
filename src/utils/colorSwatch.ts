/** `ProductVariant.color` trong DB là chuỗi tự do, không có mã màu. Bảng này tra
 *  tên màu ra hex để vẽ chấm màu, và cũng là nguồn gợi ý cho ô nhập ở form —
 *  người nhập chọn tên trong danh sách thì chấm màu luôn hiện đúng.
 *
 *  LƯU Ý VỀ ĐỘ CHÍNH XÁC: Apple và Samsung không công bố mã hex chính thức. Các
 *  giá trị dưới đây lấy xấp xỉ từ ảnh sản phẩm chính hãng — đủ để phân biệt nhanh
 *  trong bảng kho, không dùng để in ấn hay so màu.
 *
 *  Thêm màu mới: thêm một dòng vào nhóm tương ứng. Tên trùng nhau (sau khi bỏ dấu
 *  và viết thường) sẽ bị cảnh báo ở console khi chạy dev. */
interface ColorPreset {
  name: string
  hex: string
  /** Cách gõ khác cùng trỏ về một màu; không hiện trong danh sách gợi ý. */
  aliases?: string[]
}

/** Màu cơ bản — dùng cho phụ kiện, máy cũ, hoặc khi không rõ tên chính hãng. */
const BASIC_COLORS: ColorPreset[] = [
  { name: 'Đen', hex: '#1D1D1F', aliases: ['black'] },
  { name: 'Trắng', hex: '#F5F5F7', aliases: ['white'] },
  { name: 'Bạc', hex: '#C7C9CC', aliases: ['silver'] },
  { name: 'Xám', hex: '#6E6E73', aliases: ['gray', 'grey'] },
  { name: 'Vàng', hex: '#F2D06B', aliases: ['yellow'] },
  { name: 'Vàng đồng', hex: '#B08D57', aliases: ['gold'] },
  { name: 'Hồng', hex: '#F2B8C6', aliases: ['pink'] },
  { name: 'Đỏ', hex: '#C8102E', aliases: ['red'] },
  { name: 'Cam', hex: '#E8590C', aliases: ['orange'] },
  { name: 'Nâu', hex: '#6B4F3A', aliases: ['brown'] },
  { name: 'Tím', hex: '#7B5EA7', aliases: ['purple', 'violet'] },
  { name: 'Xanh dương', hex: '#1E3A8A', aliases: ['blue', 'xanh'] },
  { name: 'Xanh navy', hex: '#1B263B', aliases: ['navy'] },
  { name: 'Xanh lá', hex: '#2E7D32', aliases: ['green'] },
  { name: 'Xanh mint', hex: '#8FD9C0', aliases: ['mint'] },
  { name: 'Kem', hex: '#E8DCC8', aliases: ['be', 'beige'] },
]

/** iPhone — chỉ những tên màu RIÊNG của Apple. Các đời máy dùng chung từ "Đen",
 *  "Trắng", "Hồng"... với sắc độ khác nhau, mà DB không lưu model nên không thể
 *  phân biệt; những tên đó để nhóm cơ bản lo. */
const IPHONE_COLORS: ColorPreset[] = [
  // Dòng Pro khung titan (iPhone 15 Pro trở đi)
  { name: 'Titan Tự Nhiên', hex: '#9B958B', aliases: ['natural titanium'] },
  { name: 'Titan Xanh', hex: '#3C4A5A', aliases: ['blue titanium'] },
  { name: 'Titan Trắng', hex: '#E8E6E1', aliases: ['white titanium'] },
  { name: 'Titan Đen', hex: '#3B3B3D', aliases: ['black titanium'] },
  { name: 'Titan Sa Mạc', hex: '#BFA48F', aliases: ['desert titanium'] },
  // iPhone 16
  { name: 'Xanh Mòng Két', hex: '#9FBDB8', aliases: ['teal'] },
  { name: 'Xanh Lưu Ly', hex: '#8E9AD4', aliases: ['ultramarine'] },
  // iPhone 17 / Air
  { name: 'Cam Vũ Trụ', hex: '#D4622A', aliases: ['cosmic orange'] },
  { name: 'Xanh Thẳm', hex: '#2C3E5C', aliases: ['deep blue'] },
  { name: 'Xanh Sương', hex: '#C3D3DE', aliases: ['mist blue'] },
  { name: 'Xanh Xô Thơm', hex: '#C3CDBA', aliases: ['sage'] },
  // Không đặt alias 'lavender' ở đây: Samsung có hẳn tên màu `Lavender`, hai sắc
  // tím nhạt này gần như không phân biệt được ở chấm 12px.
  { name: 'Oải Hương', hex: '#D5CDE2' },
  { name: 'Đen Không Gian', hex: '#2B2B2D', aliases: ['space black'] },
  { name: 'Trắng Mây', hex: '#EFEFEA', aliases: ['cloud white'] },
  { name: 'Vàng Nhạt', hex: '#E6D5B0', aliases: ['light gold'] },
  { name: 'Xanh Trời', hex: '#A8C8E0', aliases: ['sky blue'] },
  // Các đời trước còn bán lại / hàng cũ
  { name: 'Ánh Sao', hex: '#F0EBE1', aliases: ['starlight'] },
  { name: 'Midnight', hex: '#232A31', aliases: ['nua dem'] },
  { name: 'Tím Deep Purple', hex: '#5C5470', aliases: ['deep purple'] },
  { name: 'Xanh Sierra', hex: '#9BB5CE', aliases: ['sierra blue'] },
  { name: 'Xanh Alpine', hex: '#4C5F55', aliases: ['alpine green'] },
  { name: 'Xanh Pacific', hex: '#2D4E63', aliases: ['pacific blue'] },
  { name: 'Product RED', hex: '#BA0C2F', aliases: ['do product red'] },
]

/** Samsung Galaxy — tên tiếng Anh là tên Samsung dùng trên hộp và website; alias
 *  là cách gọi tiếng Việt hay gặp ở cửa hàng. */
const SAMSUNG_COLORS: ColorPreset[] = [
  // Galaxy S25 Ultra (khung titan)
  { name: 'Titanium Silverblue', hex: '#9AAFC0', aliases: ['xanh bac titan'] },
  { name: 'Titanium Whitesilver', hex: '#E2E2E0', aliases: ['trang bac titan'] },
  { name: 'Titanium Jetblack', hex: '#1B1B1D', aliases: ['den bong titan'] },
  { name: 'Titanium Jadegreen', hex: '#7E9382', aliases: ['xanh ngoc titan'] },
  { name: 'Titanium Pinkgold', hex: '#D8B9A8', aliases: ['hong vang titan'] },
  // Galaxy S24 Ultra
  { name: 'Titanium Gray', hex: '#7E7E82', aliases: ['xam titan'] },
  { name: 'Titanium Black', hex: '#2C2C2E', aliases: ['den titan'] },
  { name: 'Titanium Violet', hex: '#8E7FA8', aliases: ['tim titan'] },
  { name: 'Titanium Yellow', hex: '#D6C27A', aliases: ['vang titan'] },
  { name: 'Titanium Blue', hex: '#4A6180', aliases: ['xanh titan'] },
  { name: 'Titanium Green', hex: '#6C8175', aliases: ['xanh la titan'] },
  { name: 'Titanium Orange', hex: '#C08258', aliases: ['cam titan'] },
  // Galaxy S25
  { name: 'Icy Blue', hex: '#C7DCE8', aliases: ['xanh bang'] },
  { name: 'Silver Shadow', hex: '#B9BABC', aliases: ['bac anh'] },
  { name: 'Coral Red', hex: '#E2574C', aliases: ['do san ho'] },
  { name: 'Pink Gold', hex: '#D9B8A5', aliases: ['hong vang'] },
  // Galaxy S24
  { name: 'Onyx Black', hex: '#17171A', aliases: ['den onyx'] },
  { name: 'Marble Gray', hex: '#8E8E93', aliases: ['xam van da'] },
  { name: 'Cobalt Violet', hex: '#7B6EA8', aliases: ['tim coban'] },
  { name: 'Amber Yellow', hex: '#E0C06A', aliases: ['vang ho phach'] },
  { name: 'Jade Green', hex: '#6E8F7A', aliases: ['xanh ngoc bich'] },
  { name: 'Sapphire Blue', hex: '#2E4A73', aliases: ['xanh sapphire'] },
  { name: 'Sandstone Orange', hex: '#C9773F', aliases: ['cam da'] },
  // Galaxy S23 và dòng gập
  { name: 'Phantom Black', hex: '#131313', aliases: ['den huyen bi'] },
  { name: 'Phantom Silver', hex: '#D6D6D6', aliases: ['bac huyen bi'] },
  { name: 'Cream', hex: '#EFE6D8', aliases: ['kem sua'] },
  { name: 'Lavender', hex: '#C9BEDC', aliases: ['tim oai huong'] },
  { name: 'Crafted Black', hex: '#1F1F21' },
]

const COLOR_PRESETS = [...BASIC_COLORS, ...IPHONE_COLORS, ...SAMSUNG_COLORS]

/** Bỏ dấu, bỏ hoa/thường và khoảng trắng thừa để "Xanh Dương" khớp "xanh duong".
 *  `đ` không tách được bằng NFD nên thay tay. */
function normalize(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/đ/g, 'd')
    .replace(/\s+/g, ' ')
}

const HEX_BY_NAME = new Map<string, string>()
for (const preset of COLOR_PRESETS) {
  for (const key of [preset.name, ...(preset.aliases ?? [])]) {
    const normalized = normalize(key)
    // Bảng đã hơn 60 dòng — trùng khoá là màu sai âm thầm, phải kêu lên.
    if (import.meta.env.DEV && HEX_BY_NAME.has(normalized)) {
      console.warn(`[colorSwatch] Trùng tên màu "${key}" — dòng sau ghi đè dòng trước.`)
    }
    HEX_BY_NAME.set(normalized, preset.hex)
  }
}

/** Tên chuẩn để đổ vào <datalist> ở form. */
export const COLOR_NAMES = [...new Set(COLOR_PRESETS.map((preset) => preset.name))]

/** Một datalist dùng chung cho mọi dòng biến thể — id phải là duy nhất trong DOM. */
export const COLOR_DATALIST_ID = 'pf-color-presets'

/** Trả về hex nếu tra được, null nếu tên lạ (khi đó không vẽ chấm màu, thà
 *  không hiện còn hơn hiện sai màu). */
export function colorSwatch(color?: string | null): string | null {
  if (!color) return null
  return HEX_BY_NAME.get(normalize(color)) ?? null
}
