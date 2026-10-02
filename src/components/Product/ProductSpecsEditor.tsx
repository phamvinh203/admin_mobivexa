import Box from '@mui/material/Box'
import type { SxProps, Theme } from '@mui/material/styles'
import type { SpecInput } from '../../services/ProductServices/ProductTypes'

/** Hai ô nhập của một dòng thông số trông như chữ thường cho tới lúc được chọn:
 *  không viền, không nền, chỉ hiện gạch chân teal khi đang gõ. */
const SPEC_INPUT_SX = {
  minWidth: 0,
  background: 'transparent',
  border: 'none',
  borderBottom: '1px solid transparent',
  outline: 'none',
  paddingBottom: '2px',
  transition: 'border-color 0.15s ease',
  '&:focus': { borderBottomColor: 'var(--pf-teal)' },
  '&::placeholder': { color: '#a3adb2' },
} satisfies SxProps<Theme>

const LABEL_SX = {
  ...SPEC_INPUT_SX,
  flex: '0 0 40%',
  fontSize: '10.5px',
  letterSpacing: '0.04em',
  textTransform: 'uppercase',
  color: 'var(--pf-slate)',
} satisfies SxProps<Theme>

const VALUE_SX = {
  ...SPEC_INPUT_SX,
  flex: '1 1 auto',
  fontSize: '13px',
  color: 'var(--pf-ink)',
} satisfies SxProps<Theme>

const ROW_SX = {
  display: 'flex',
  alignItems: 'center',
  gap: '8px',
  padding: '10px 0',
  borderBottom: '1px dotted var(--pf-line)',
  // Dòng cuối bỏ viền để không thành một gạch lửng dưới đáy danh sách.
  '&:last-child': { borderBottom: 'none' },
} satisfies SxProps<Theme>

interface ProductSpecsEditorProps {
  specs: SpecInput[]
  onChange: (specs: SpecInput[]) => void
}

export default function ProductSpecsEditor({ specs, onChange }: ProductSpecsEditorProps) {
  const handleAdd = () => onChange([...specs, { label: '', value: '' }])
  const handleRemove = (index: number) => onChange(specs.filter((_, i) => i !== index))
  const handleFieldChange = (index: number, field: keyof SpecInput, value: string) => {
    onChange(specs.map((s, i) => (i === index ? { ...s, [field]: value } : s)))
  }

  return (
    <div>
      {specs.length === 0 ? (
        <Box component="p" sx={{ fontSize: '13px', color: 'var(--pf-slate)', padding: '6px 0 16px' }}>
          Chưa có thông số nào — thêm dòng đầu tiên bên dưới.
        </Box>
      ) : (
        <Box sx={{ display: 'flex', flexDirection: 'column' }}>
          {specs.map((spec, i) => (
            <Box sx={ROW_SX} key={i}>
              <Box
                component="input"
                sx={LABEL_SX}
                placeholder="Tên thông số"
                value={spec.label}
                onChange={(e) => handleFieldChange(i, 'label', e.target.value)}
              />
              <Box
                component="input"
                sx={VALUE_SX}
                placeholder="Giá trị"
                value={spec.value}
                onChange={(e) => handleFieldChange(i, 'value', e.target.value)}
              />
              <button
                type="button"
                className="pf-icon-btn is-danger"
                style={{ flexShrink: 0 }}
                onClick={() => handleRemove(i)}
                title="Xoá dòng"
              >
                ✕
              </button>
            </Box>
          ))}
        </Box>
      )}

      <button type="button" className="pf-add-row" onClick={handleAdd} style={{ marginTop: 14 }}>
        + Thêm dòng
      </button>
    </div>
  )
}
