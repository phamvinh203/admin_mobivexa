type FormDataPrimitive = string | number | boolean | File | null | undefined

/** `undefined`/`null` = không gửi field lên. Backend đọc `x !== undefined` để quyết
 *  định có ghi hay không, nên field không gửi sẽ giữ nguyên giá trị đang lưu.
 *
 *  Chuỗi rỗng thì CÓ gửi và mang nghĩa "xoá giá trị này". Trước đây nó cũng bị bỏ
 *  qua, nên xoá mô tả, đưa danh mục về gốc hay sinh lại slug đều không có tác dụng
 *  — request báo thành công còn dữ liệu không đổi. */
export function buildFormData<T extends object>(values: T): FormData {
  const formData = new FormData()
  const entries = Object.entries(values) as [string, FormDataPrimitive][]
  for (const [key, value] of entries) {
    if (value === undefined || value === null) continue
    formData.append(key, value instanceof File ? value : String(value))
  }
  return formData
}
