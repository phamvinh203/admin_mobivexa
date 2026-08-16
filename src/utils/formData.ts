type FormDataPrimitive = string | number | boolean | File | null | undefined

export function buildFormData<T extends object>(values: T): FormData {
  const formData = new FormData()
  const entries = Object.entries(values) as [string, FormDataPrimitive][]
  for (const [key, value] of entries) {
    if (value === undefined || value === null || value === '') continue
    formData.append(key, value instanceof File ? value : String(value))
  }
  return formData
}
