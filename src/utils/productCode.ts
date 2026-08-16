function stripDiacritics(input: string): string {
  return input
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/đ/gi, 'd')
}

function tokenize(input: string): string[] {
  return stripDiacritics(input)
    .toUpperCase()
    .split(/[^A-Z0-9]+/)
    .filter(Boolean)
}

export function slugify(input: string): string {
  return stripDiacritics(input)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

/** Mã rút gọn của tên sản phẩm: giữ nguyên token có chữ số (đời máy), lấy 3 chữ
 *  đầu của từ đầu tiên và 1 chữ của các từ sau.
 *  "iPhone 15 Pro Max" → "IPH15PM"; "Samsung Galaxy S24 Ultra" → "SAMGS24U" */
function productCode(name: string): string {
  return tokenize(name)
    .map((token, i) => {
      if (/\d/.test(token)) return token
      return i === 0 ? token.slice(0, 3) : token.slice(0, 1)
    })
    .join('')
}

/** Viết tắt thuộc tính chữ: một từ lấy 3 chữ đầu, nhiều từ lấy chữ cái đầu.
 *  "Đen" → "DEN"; "Xanh dương" → "XD"; "Titan tự nhiên" → "TTN" */
function attributeCode(value: string): string {
  const tokens = tokenize(value)
  if (tokens.length === 0) return ''
  if (tokens.length === 1) return tokens[0].slice(0, 3)
  return tokens.map((token) => token.slice(0, 1)).join('')
}

/** Dung lượng giữ nguyên cả số lẫn đơn vị: "256 GB" → "256GB"; "1TB" → "1TB" */
function capacityCode(value: string): string {
  return tokenize(value).join('')
}

/** "iPhone 15 Pro Max" + "Đen" + "256GB" → "IPH15PM-DEN-256GB" */
export function buildSku(productName: string, color?: string, storage?: string): string {
  return [productCode(productName), attributeCode(color ?? ''), capacityCode(storage ?? '')]
    .filter(Boolean)
    .join('-')
}
