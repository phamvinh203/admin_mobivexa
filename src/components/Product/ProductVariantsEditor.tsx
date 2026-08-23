import { useEffect, useRef, useState } from 'react'
import { Dialog, DialogContent, DialogTitle, IconButton } from '@mui/material'
import { Close } from '@mui/icons-material'
import type { VariantInput } from '../../services/ProductServices/ProductTypes'
import { COLOR_DATALIST_ID, COLOR_NAMES, colorSwatch } from '../../utils/colorSwatch'
import { formatCurrency } from '../../utils/currency'
import { buildSku } from '../../utils/productCode'
import { Field, Switch } from './formPrimitives'

export type VariantRow = VariantInput & {
  id?: string
  /** Ảnh đã chọn nhưng chưa có URL vì file chưa được tải lên — chỉ xảy ra khi tạo
   *  sản phẩm mới. Trỏ thẳng vào File thay vì vị trí trong hàng đợi: xoá bớt ảnh
   *  ở mục Hình ảnh làm các vị trí dồn lên, và phiên bản sẽ lặng lẽ trỏ sang ảnh
   *  của người khác. Trang cha lược bỏ trường này trước khi gửi lên server rồi
   *  gán `imageUrl` thật sau khi tạo xong. */
  pendingImage?: File
}

/** Một ảnh của sản phẩm mà phiên bản có thể chọn. Ảnh đã nằm trên server thì có
 *  `url`; ảnh đang chờ tải lên thì chỉ có ảnh xem trước và chính File đó. */
export interface VariantImageChoice {
  key: string
  previewUrl: string
  url?: string
  file?: File
  isCover?: boolean
}

type EditorMode = 'create' | 'edit'

interface ProductVariantsEditorProps {
  /** 'create': state cha là nguồn dữ liệu, mọi thay đổi đẩy lên ngay.
   *  'edit': mỗi dòng là một bản ghi trên server nên chỉ gửi khi rời ô nhập,
   *  và dòng mới phải bấm Lưu. */
  mode: EditorMode
  variants: VariantRow[]
  /** Dùng để tự sinh SKU cho dòng chưa được gõ tay. */
  productName: string
  /** Ảnh của sản phẩm, lấy từ mục Hình ảnh — nguồn để chọn ảnh cho từng phiên bản. */
  gallery: VariantImageChoice[]
  onAdd: (variant: VariantRow) => void | Promise<unknown>
  onEdit: (index: number, variant: VariantRow) => void
  /** Chỉ dùng ở chế độ sửa: ảnh vừa chọn cho một phiên bản đã lưu. Không gửi lên
   *  ngay như các ô khác — trang cha giữ lại và đẩy đi khi bấm "Lưu thay đổi". */
  onImageDraft: (variantId: string, imageUrl: string) => void
  onRemove: (index: number) => void
}

const EMPTY_VARIANT: VariantInput = {
  sku: '',
  color: '',
  storage: '',
  ram: '',
  imageUrl: '',
  originalPrice: 0,
  salePrice: 0,
  stock: 0,
  isActive: true,
}

const EDITABLE_KEYS = Object.keys(EMPTY_VARIANT) as (keyof VariantInput)[]

function isSameVariant(a: VariantInput, b: VariantInput): boolean {
  return EDITABLE_KEYS.every((key) => (a[key] ?? '') === (b[key] ?? ''))
}

type PatchFn = (patch: Partial<VariantRow>) => void

/** Cùng ràng buộc với validator ở backend. Trả message để vừa hiện lỗi tại ô nhập,
 *  vừa chặn commit — trước đây ô có hiện đỏ nhưng vẫn gửi lên và lưu được. */
function variantPriceError(row: VariantInput): string | null {
  if (!(row.originalPrice > 0)) return 'Giá gốc phải lớn hơn 0'
  if (row.salePrice > row.originalPrice) return 'Giá bán không được lớn hơn giá gốc'
  return null
}

/** State của một dòng, kèm cơ chế tự điền SKU từ tên sản phẩm + màu + dung lượng.
 *  Giống slug: chỉ tự điền cho tới khi người dùng gõ tay vào ô SKU. Dòng đã có
 *  SKU sẵn (sản phẩm đang sửa) được coi là đã gõ tay, để đổi tên sản phẩm không
 *  làm thay đổi mã của các phiên bản đã bán. */
function useVariantRow(initial: VariantRow, productName: string, onLocalChange?: (next: VariantRow) => void) {
  const [row, setRow] = useState<VariantRow>(initial)
  const skuTouchedRef = useRef(Boolean(initial.sku))

  // Giữ giá trị mới nhất trong ref để effect dưới chỉ phụ thuộc vào productName.
  // Ghi ref phải nằm trong effect: đọc/ghi ref lúc render là không hợp lệ.
  // Effect này khai báo trước nên luôn chạy trước effect sinh SKU bên dưới.
  const rowRef = useRef(row)
  const changeRef = useRef(onLocalChange)
  useEffect(() => {
    rowRef.current = row
    changeRef.current = onLocalChange
  })

  const applyRow = (next: VariantRow) => {
    setRow(next)
    onLocalChange?.(next)
  }

  const patch = (values: Partial<VariantRow>): VariantRow => {
    const next = { ...row, ...values }
    if ('sku' in values) skuTouchedRef.current = true
    else if (!skuTouchedRef.current) next.sku = buildSku(productName, next.color, next.storage)
    applyRow(next)
    return next
  }

  useEffect(() => {
    if (skuTouchedRef.current) return
    const current = rowRef.current
    const sku = buildSku(productName, current.color, current.storage)
    if (sku === current.sku) return
    setRow({ ...current, sku })
    changeRef.current?.({ ...current, sku })
  }, [productName])

  return { row, setRow, patch }
}

/** Ảnh đang gán của một dòng — dùng cho cả ô xem trước trên dòng lẫn thumbnail ở
 *  dòng tóm tắt. Ảnh chờ tải lên chưa có URL nên phải tra ngược qua hàng đợi. */
function pickedPreview(row: VariantRow, gallery: VariantImageChoice[]): string | undefined {
  if (row.imageUrl) return row.imageUrl
  if (!row.pendingImage) return undefined
  return gallery.find((choice) => choice.file === row.pendingImage)?.previewUrl
}

const CLEARED_IMAGE: Partial<VariantRow> = { imageUrl: '', pendingImage: undefined }

/** Giá trị cần ghi vào dòng khi chọn một ảnh. Ảnh đã nằm trên server thì lưu URL;
 *  ảnh chờ tải lên thì giữ chính File, `imageUrl` sẽ được gán sau khi tạo xong. */
function pickPatch(choice: VariantImageChoice): Partial<VariantRow> {
  if (choice.url) return { imageUrl: choice.url, pendingImage: undefined }
  return { imageUrl: '', pendingImage: choice.file }
}

function isPicked(row: VariantRow, choice: VariantImageChoice): boolean {
  return choice.url ? row.imageUrl === choice.url : row.pendingImage === choice.file
}

/** Lưới ảnh của sản phẩm, bấm một ảnh là gán luôn rồi đóng — không có bước xác
 *  nhận thừa cho một thao tác đảo lại được ngay. */
function VariantImageDialog({
  open,
  row,
  gallery,
  onPick,
  onClose,
}: {
  open: boolean
  row: VariantRow
  gallery: VariantImageChoice[]
  onPick: PatchFn
  onClose: () => void
}) {
  const hasPick = Boolean(row.imageUrl) || Boolean(row.pendingImage)

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        Chọn ảnh phiên bản
        <IconButton onClick={onClose} size="small">
          <Close fontSize="small" />
        </IconButton>
      </DialogTitle>

      <DialogContent dividers>
        {/* Dialog nằm ngoài .pf-root qua portal nên các biến màu --pf-* không với
            tới được; khai lại ở đây để lưới ảnh vẫn đúng bộ màu của trang. */}
        <div className="pf-root">
          <p className="pf-hint" style={{ margin: '0 0 12px' }}>
            Ảnh lấy từ mục Hình ảnh của sản phẩm — bấm một ảnh để gán cho phiên bản này.
          </p>

          <div className="pf-picker-grid">
            <button
              type="button"
              className={`pf-picker-tile is-none ${hasPick ? '' : 'is-picked'}`}
              onClick={() => onPick(CLEARED_IMAGE)}
            >
              Không dùng ảnh
            </button>

            {gallery.map((choice) => {
              const picked = isPicked(row, choice)
              return (
                <button
                  key={choice.key}
                  type="button"
                  className={`pf-picker-tile ${picked ? 'is-picked' : ''}`}
                  onClick={() => onPick(pickPatch(choice))}
                >
                  <img src={choice.previewUrl} alt="" />
                  {choice.isCover && <span className="pf-picker-tag">BÌA</span>}
                  {picked && <span className="pf-picker-check">✓</span>}
                </button>
              )
            })}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}

/** Ô ảnh trên dòng phiên bản: chỉ hiện ảnh đang chọn, việc chọn để dialog lo.
 *  Trải cả thư viện ra ngay trong dòng thì mỗi phiên bản lại lặp lại đúng ngần ấy
 *  ảnh — sản phẩm năm phiên bản là form dài gấp mấy lần mà chẳng thêm thông tin. */
function VariantImagePicker({
  row,
  gallery,
  onPick,
}: {
  row: VariantRow
  gallery: VariantImageChoice[]
  onPick: PatchFn
}) {
  const [open, setOpen] = useState(false)
  const preview = pickedPreview(row, gallery)
  // Ảnh đã gán nhưng không còn trong thư viện: ảnh bị xoá, hoặc URL do bản cũ nhập
  // tay. Đánh dấu để không nhìn nhầm thành một ảnh của sản phẩm.
  const isOutsider = Boolean(row.imageUrl) && !gallery.some((choice) => choice.url === row.imageUrl)

  return (
    <div className="pf-variant-image-field">
      <span className={`pf-variant-image ${preview ? 'is-picked' : 'is-none'}`}>
        {preview ? (
          <>
            <img src={preview} alt="" />
            {isOutsider && <span className="pf-variant-image-tag">NGOÀI</span>}
          </>
        ) : (
          '—'
        )}
      </span>

      <div className="pf-variant-image-meta">
        <button
          type="button"
          className="pf-btn pf-btn-ghost pf-btn-sm"
          disabled={gallery.length === 0}
          onClick={() => setOpen(true)}
        >
          {preview ? 'Đổi ảnh' : 'Chọn ảnh'}
        </button>
        {/* Gỡ ảnh được ngay cả khi thư viện rỗng — nếu không thì ảnh của sản phẩm
            bị xoá hết sẽ khoá luôn URL cũ trên dòng. */}
        {preview && (
          <button type="button" className="pf-btn pf-btn-ghost pf-btn-sm" onClick={() => onPick(CLEARED_IMAGE)}>
            Bỏ ảnh
          </button>
        )}
        {gallery.length === 0 && <span className="pf-hint">Thêm ảnh ở mục Hình ảnh trước</span>}
      </div>

      <VariantImageDialog
        open={open}
        row={row}
        gallery={gallery}
        onClose={() => setOpen(false)}
        onPick={(values) => {
          onPick(values)
          setOpen(false)
        }}
      />
    </div>
  )
}

function VariantSummary({ row, index, thumbUrl }: { row: VariantRow; index: number; thumbUrl?: string }) {
  const hasDiscount = row.salePrice > 0 && row.salePrice < row.originalPrice
  const discountPct = hasDiscount ? Math.round((1 - row.salePrice / row.originalPrice) * 100) : 0
  const stock = row.stock ?? 0
  const stockClass = stock === 0 ? 'is-empty' : stock <= 5 ? 'is-low' : ''
  const swatch = colorSwatch(row.color)

  return (
    <div className="pf-variant-summary">
      {thumbUrl && <img className="pf-variant-thumb" src={thumbUrl} alt="" />}
      <span className="pf-variant-index">#{String(index + 1).padStart(2, '0')}</span>
      {swatch && <span className="pf-variant-dot" style={{ background: swatch }} title={row.color} />}
      <span className="pf-variant-sale">{formatCurrency(row.salePrice)}</span>
      {hasDiscount && <span className="pf-variant-original">{formatCurrency(row.originalPrice)}</span>}
      {hasDiscount && <span className="pf-variant-discount">-{discountPct}%</span>}
      <span className={`pf-variant-stock-tag ${stockClass}`}>{stock === 0 ? 'Hết hàng' : `${stock} còn lại`}</span>
    </div>
  )
}

function VariantFields({
  row,
  gallery,
  onPatch,
  onCommit,
  onPickImage,
  imageHint,
}: {
  row: VariantRow
  gallery: VariantImageChoice[]
  onPatch: PatchFn
  onCommit: () => void
  onPickImage: PatchFn
  /** Nhắc ảnh được lưu ở đâu — chế độ sửa gửi ảnh cùng nút "Lưu thay đổi". */
  imageHint?: string
}) {
  const originalInvalid = !(row.originalPrice > 0)
  const priceInvalid = row.salePrice > row.originalPrice

  return (
    <div className="pf-variant-fields">
      <Field label="SKU" required>
        <input
          className="pf-input"
          value={row.sku}
          placeholder="IP15PM-256-BLK"
          onChange={(e) => onPatch({ sku: e.target.value })}
          onBlur={onCommit}
        />
      </Field>

      <Field label="Màu sắc">
        {/* list: gợi ý tên màu chuẩn để trang tồn kho tra ra chấm màu; vẫn gõ tự do được. */}
        <input
          className="pf-input"
          list={COLOR_DATALIST_ID}
          value={row.color ?? ''}
          onChange={(e) => onPatch({ color: e.target.value })}
          onBlur={onCommit}
        />
      </Field>

      <Field label="Bộ nhớ">
        <input className="pf-input" value={row.storage ?? ''} onChange={(e) => onPatch({ storage: e.target.value })} onBlur={onCommit} />
      </Field>

      <Field label="RAM">
        <input className="pf-input" value={row.ram ?? ''} onChange={(e) => onPatch({ ram: e.target.value })} onBlur={onCommit} />
      </Field>

      <Field label="Giá gốc" required error={originalInvalid ? 'Phải lớn hơn 0' : undefined}>
        <input
          className={`pf-input ${originalInvalid ? 'has-error' : ''}`}
          type="number"
          min={0}
          value={row.originalPrice}
          onChange={(e) => onPatch({ originalPrice: e.target.valueAsNumber || 0 })}
          onBlur={onCommit}
        />
      </Field>

      <Field label="Giá bán" required error={priceInvalid ? 'Không được lớn hơn giá gốc' : undefined}>
        <input
          className={`pf-input ${priceInvalid ? 'has-error' : ''}`}
          type="number"
          min={0}
          value={row.salePrice}
          onChange={(e) => onPatch({ salePrice: e.target.valueAsNumber || 0 })}
          onBlur={onCommit}
        />
      </Field>

      <Field label="Tồn kho">
        <input
          className="pf-input"
          type="number"
          min={0}
          value={row.stock ?? 0}
          onChange={(e) => onPatch({ stock: e.target.valueAsNumber || 0 })}
          onBlur={onCommit}
        />
      </Field>

      <Field label="Ảnh phiên bản" wide hint={imageHint}>
        <VariantImagePicker row={row} gallery={gallery} onPick={onPickImage} />
      </Field>
    </div>
  )
}

interface SavedRowProps {
  variant: VariantRow
  index: number
  mode: EditorMode
  productName: string
  gallery: VariantImageChoice[]
  canRemove: boolean
  onEdit: (index: number, variant: VariantRow) => void
  onImageDraft: (variantId: string, imageUrl: string) => void
  onRemove: (index: number) => void
}

/** Một dòng đã tồn tại. State cục bộ ở đây thay cho một map draft dùng chung —
 *  React đã định danh từng dòng qua `key`, và effect đồng bộ lại đảm bảo dòng
 *  luôn phản ánh dữ liệu mới nhất từ server sau mỗi lần lưu. */
function SavedVariantRow({ variant, index, mode, productName, gallery, canRemove, onEdit, onImageDraft, onRemove }: SavedRowProps) {
  // Khi tạo mới, state cha là nguồn dữ liệu nên mọi thay đổi đẩy lên ngay.
  const { row, setRow, patch } = useVariantRow(variant, productName, mode === 'create' ? (next) => onEdit(index, next) : undefined)

  useEffect(() => setRow(variant), [variant, setRow])

  const patchAndCommit = (values: Partial<VariantRow>, commitNow = false) => {
    const next = patch(values)
    if (commitNow && mode === 'edit' && !variantPriceError(next)) onEdit(index, next)
  }

  // Chọn ảnh không gửi lên ngay như các ô khác: người dùng vừa bấm một ô ảnh mà
  // đã thấy "cập nhật thành công" thì không hiểu mình vừa lưu cái gì. Ở chế độ
  // tạo mới thì `patch` đã đẩy lên state cha rồi nên không cần làm gì thêm.
  const pickImage = (values: Partial<VariantRow>) => {
    const next = patch(values)
    if (mode === 'edit' && variant.id) onImageDraft(variant.id, next.imageUrl ?? '')
  }

  const commit = () => {
    // Giá sai thì giữ nguyên ở local: ô nhập đã hiện lỗi, để người dùng sửa rồi
    // rời ô lần nữa. Gửi lên sẽ bị backend trả 400 và toast đỏ ngay giữa lúc đang gõ.
    if (variantPriceError(row)) return
    if (mode === 'edit' && !isSameVariant(row, variant)) onEdit(index, row)
  }

  return (
    <div className="pf-variant-row">
      <div className="pf-variant-row-head">
        <VariantSummary row={row} index={index} thumbUrl={pickedPreview(row, gallery)} />
        <div className="pf-variant-row-actions">
          <Switch checked={row.isActive ?? true} onChange={(checked) => patchAndCommit({ isActive: checked }, true)} />
          <button
            type="button"
            className="pf-icon-btn is-danger"
            disabled={!canRemove}
            onClick={() => onRemove(index)}
            title={canRemove ? 'Xoá phiên bản' : 'Sản phẩm phải có ít nhất một phiên bản'}
          >
            ✕
          </button>
        </div>
      </div>

      <VariantFields
        row={row}
        gallery={gallery}
        onPatch={patch}
        onCommit={commit}
        onPickImage={pickImage}
        imageHint={mode === 'edit' ? 'Bấm "Lưu thay đổi" ở khung Xuất bản để lưu ảnh đã chọn' : undefined}
      />
    </div>
  )
}

interface PendingRowProps {
  index: number
  productName: string
  gallery: VariantImageChoice[]
  onSave: (variant: VariantRow) => Promise<void>
  onDiscard: () => void
}

/** Dòng mới ở chế độ sửa: chỉ nằm trong trình soạn cho tới khi server nhận.
 *  Lưu lỗi thì giữ nguyên dữ liệu vừa gõ để người dùng sửa lại. */
function PendingVariantRow({ index, productName, gallery, onSave, onDiscard }: PendingRowProps) {
  const { row, patch } = useVariantRow({ ...EMPTY_VARIANT }, productName)
  const [saving, setSaving] = useState(false)

  const handleSave = async () => {
    setSaving(true)
    try {
      await onSave(row)
    } catch {
      // Lỗi đã được báo bằng toast ở mutation — giữ nguyên dòng để sửa và lưu lại.
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="pf-variant-row is-pending">
      <div className="pf-variant-row-head">
        <VariantSummary row={row} index={index} thumbUrl={pickedPreview(row, gallery)} />
        <div className="pf-variant-row-actions">
          <Switch checked={row.isActive ?? true} onChange={(checked) => patch({ isActive: checked })} />
          <button type="button" className="pf-icon-btn is-danger" onClick={onDiscard} title="Bỏ dòng này">
            ✕
          </button>
        </div>
      </div>

      <VariantFields row={row} gallery={gallery} onPatch={patch} onCommit={() => {}} onPickImage={patch} />

      <div className="pf-variant-pending-foot">
        <span className="pf-variant-pending-note">Chưa lưu</span>
        <button type="button" className="pf-btn pf-btn-sm" disabled={saving || !row.sku.trim()} onClick={handleSave}>
          {saving ? 'Đang lưu...' : 'Lưu phiên bản'}
        </button>
      </div>
    </div>
  )
}

export default function ProductVariantsEditor({
  mode,
  variants,
  productName,
  gallery,
  onAdd,
  onEdit,
  onImageDraft,
  onRemove,
}: ProductVariantsEditorProps) {
  // Chỉ dùng ở chế độ sửa; khi tạo mới, dòng được thêm thẳng vào state cha.
  const [pendingKeys, setPendingKeys] = useState<number[]>([])

  const handleAddRow = () => {
    if (mode === 'edit') setPendingKeys((prev) => [...prev, Date.now()])
    else onAdd({ ...EMPTY_VARIANT })
  }

  const handlePendingSave = async (key: number, row: VariantRow) => {
    await onAdd(row)
    setPendingKeys((prev) => prev.filter((k) => k !== key))
  }

  return (
    <div>
      {/* Khai một lần cho cả trình soạn: id phải là duy nhất trong DOM. */}
      <datalist id={COLOR_DATALIST_ID}>
        {COLOR_NAMES.map((name) => (
          <option key={name} value={name} />
        ))}
      </datalist>

      <div className="pf-variant-list">
        {variants.map((variant, index) => (
          <SavedVariantRow
            key={variant.id ?? index}
            variant={variant}
            index={index}
            mode={mode}
            productName={productName}
            gallery={gallery}
            canRemove={variants.length > 1}
            onEdit={onEdit}
            onImageDraft={onImageDraft}
            onRemove={onRemove}
          />
        ))}

        {pendingKeys.map((key, i) => (
          <PendingVariantRow
            key={key}
            index={variants.length + i}
            productName={productName}
            gallery={gallery}
            onSave={(row) => handlePendingSave(key, row)}
            onDiscard={() => setPendingKeys((prev) => prev.filter((k) => k !== key))}
          />
        ))}
      </div>

      <button type="button" className="pf-add-row" onClick={handleAddRow} style={{ marginTop: 14 }}>
        + Thêm dòng
      </button>
    </div>
  )
}
