import type { SpecInput } from '../../services/ProductServices/ProductTypes'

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
        <p className="pf-spec-empty">Chưa có thông số nào — thêm dòng đầu tiên bên dưới.</p>
      ) : (
        <div className="pf-spec-list">
          {specs.map((spec, i) => (
            <div className="pf-spec-row" key={i}>
              <input
                className="pf-spec-label"
                placeholder="Tên thông số"
                value={spec.label}
                onChange={(e) => handleFieldChange(i, 'label', e.target.value)}
              />
              <input
                className="pf-spec-value"
                placeholder="Giá trị"
                value={spec.value}
                onChange={(e) => handleFieldChange(i, 'value', e.target.value)}
              />
              <button type="button" className="pf-icon-btn is-danger" onClick={() => handleRemove(i)} title="Xoá dòng">
                ✕
              </button>
            </div>
          ))}
        </div>
      )}

      <button type="button" className="pf-add-row" onClick={handleAdd} style={{ marginTop: 14 }}>
        + Thêm dòng
      </button>
    </div>
  )
}
