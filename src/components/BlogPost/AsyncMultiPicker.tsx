import { useEffect, useState } from 'react'
import { Autocomplete, CircularProgress, TextField } from '@mui/material'
import { useDebouncedValue } from '../../hooks/useDebouncedValue'

export interface PickerOption {
  id: string
  label: string
  sublabel?: string
}

interface AsyncMultiPickerProps {
  label: string
  values: PickerOption[]
  onChange: (values: PickerOption[]) => void
  /** Chuỗi tìm kiếm rỗng vẫn được gọi — cho phép hiện gợi ý mặc định khi vừa mở. */
  fetchOptions: (query: string) => Promise<PickerOption[]>
  maxItems: number
  placeholder?: string
  helperText?: string
  disabled?: boolean
}

/** Autocomplete nhiều lựa chọn, tìm kiếm qua API theo từng lần gõ (debounce).
 *  Dùng chung cho "Bài viết liên quan" (FR-blog-018) và "Sản phẩm liên quan"
 *  (FR-blog-019) — chỉ khác nhau ở `fetchOptions` và `maxItems`. */
export default function AsyncMultiPicker({
  label,
  values,
  onChange,
  fetchOptions,
  maxItems,
  placeholder,
  helperText,
  disabled,
}: AsyncMultiPickerProps) {
  const [open, setOpen] = useState(false)
  const [inputValue, setInputValue] = useState('')
  const debouncedInput = useDebouncedValue(inputValue, 350)
  const [options, setOptions] = useState<PickerOption[]>([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!open) return
    let cancelled = false
    // setState bọc trong hàm async lồng bên trong, không gọi trực tiếp ở thân
    // effect — tránh cảnh báo react-hooks/set-state-in-effect (React Compiler).
    const run = async () => {
      setLoading(true)
      try {
        const result = await fetchOptions(debouncedInput.trim())
        if (!cancelled) setOptions(result)
      } catch {
        if (!cancelled) setOptions([])
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    void run()
    return () => {
      cancelled = true
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- fetchOptions đổi identity mỗi render ở nơi gọi, chỉ cần chạy lại theo input/open
  }, [debouncedInput, open])

  const atLimit = values.length >= maxItems

  return (
    <Autocomplete
      multiple
      open={open}
      onOpen={() => setOpen(true)}
      onClose={() => setOpen(false)}
      value={values}
      onChange={(_, next) => onChange(next.slice(0, maxItems))}
      inputValue={inputValue}
      onInputChange={(_, next) => setInputValue(next)}
      options={options}
      loading={loading}
      // RVW-017: `disabled` trên cả Autocomplete khoá luôn nút xoá của chip ĐÃ
      // chọn (pointer-events: none) — ở giới hạn tối đa thì không ai gỡ được
      // nữa. Chỉ chặn CHỌN THÊM bằng `getOptionDisabled`, widget/chip vẫn hoạt
      // động bình thường để bỏ chọn.
      disabled={disabled}
      getOptionDisabled={() => atLimit}
      isOptionEqualToValue={(a, b) => a.id === b.id}
      getOptionLabel={(option) => (option.sublabel ? `${option.label} (${option.sublabel})` : option.label)}
      filterSelectedOptions
      filterOptions={(x) => x}
      noOptionsText={loading ? 'Đang tìm...' : 'Không tìm thấy kết quả'}
      renderInput={(params) => (
        <TextField
          {...params}
          label={`${label} (${values.length}/${maxItems})`}
          placeholder={atLimit ? `Đã đạt tối đa ${maxItems}` : placeholder}
          helperText={helperText}
          slotProps={{
            ...params.slotProps,
            input: {
              ...params.slotProps.input,
              endAdornment: (
                <>
                  {loading ? <CircularProgress size={16} /> : null}
                  {params.slotProps.input.endAdornment}
                </>
              ),
            },
          }}
        />
      )}
    />
  )
}
