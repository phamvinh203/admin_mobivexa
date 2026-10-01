import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'react-toastify'
import {
  addProductImages,
  addVariant,
  createProduct,
  deleteProductImage,
  deleteVariant,
  getProductById,
  replaceProductSpecs,
  setProductImageCover,
  updateProduct,
  updateVariant,
} from '../../services/ProductServices/ProductServices'
import type {
  CreateProductPayload,
  ProductMutationResponse,
  ProductVariant,
  SpecInput,
  UpdateProductPayload,
  VariantInput,
} from '../../services/ProductServices/ProductTypes'
import { getCategories } from '../../services/CategoryServices/CategoryServices'
import { categoryOptionLabel, flattenTree } from '../../services/CategoryServices/categoryTree'
import { getBrands } from '../../services/BrandServices/BrandServices'
import { getTags } from '../../services/TagServices/TagServices'
import { slugify } from '../../utils/productCode'
import Loading from '../../components/common/Loading'
import ProductVariantsEditor, {
  type VariantImageChoice,
  type VariantRow,
} from '../../components/Product/ProductVariantsEditor'
import ProductSpecsEditor from '../../components/Product/ProductSpecsEditor'
import Box from '@mui/material/Box'
import ProductImagesManager from '../../components/Product/ProductImagesManager'
import PublishCard from '../../components/Product/PublishCard'
import { Field, SectionCard } from '../../components/Product/formPrimitives'
import { FIELDS_SX, inputSx, selectSx } from '../../components/Product/formStyles'
import RichTextEditor from './RichTextEditor'
import './productForm.css'
import { useEntityMutation } from '../../hooks/useEntityMutation'
import { useObjectUrls } from '../../hooks/useObjectUrls'
import { useUnsavedGuard } from '../../hooks/useUnsavedGuard'
import ConfirmDiscardDialog from '../../components/common/ConfirmDiscardDialog'

interface BasicFormFields {
  name: string
  slug: string
  categoryId: string
  brandId: string
  isActive: boolean
  isFeatured: boolean
}

const EMPTY_VALUES: BasicFormFields = {
  name: '',
  slug: '',
  categoryId: '',
  brandId: '',
  isActive: true,
  isFeatured: false,
}

function toVariantRow(v: ProductVariant): VariantRow {
  return {
    id: v.id,
    sku: v.sku,
    color: v.color ?? undefined,
    storage: v.storage ?? undefined,
    ram: v.ram ?? undefined,
    imageUrl: v.imageUrl ?? undefined,
    originalPrice: Number(v.originalPrice),
    salePrice: Number(v.salePrice),
    stock: v.stock,
    isActive: v.isActive,
  }
}

/** Liệt kê tường minh các trường được gửi lên: `VariantRow` còn mang `id` và
 *  `pendingImage` chỉ sống ở phía trình duyệt, và mọi trường phụ thêm sau này cũng
 *  sẽ bị chặn lại ở đây thay vì âm thầm đi kèm request. */
function toVariantInput(row: VariantRow): VariantInput {
  return {
    sku: row.sku,
    color: row.color,
    storage: row.storage,
    ram: row.ram,
    imageUrl: row.imageUrl,
    originalPrice: row.originalPrice,
    salePrice: row.salePrice,
    stock: row.stock,
    isActive: row.isActive,
  }
}

/** Một phiên bản cần được gán ảnh sau khi sản phẩm đã lưu. */
interface VariantImageChange {
  variantId: string
  imageUrl: string
}

/** Ảnh phiên bản không đi kèm request cập nhật sản phẩm — mỗi phiên bản có endpoint
 *  riêng. Người dùng lại chọn ảnh ngay trong form nên gộp cả hai vào một lần bấm
 *  "Lưu thay đổi", để chỉ có đúng một thông báo và không ai phải nhớ lưu hai chỗ.
 *
 *  Ảnh đi trước để response của `updateProduct` đã là sản phẩm sau cùng. */
async function updateProductWithVariantImages(
  productId: string,
  values: UpdateProductPayload,
  imageChanges: VariantImageChange[],
): Promise<ProductMutationResponse> {
  await Promise.all(
    imageChanges.map((change) => updateVariant(productId, change.variantId, { imageUrl: change.imageUrl })),
  )
  return updateProduct(productId, values)
}

/** Ảnh của sản phẩm mới chỉ có URL sau khi backend tải lên xong, nên phiên bản
 *  không thể mang sẵn `imageUrl` ngay trong request tạo. Tạo xong thì đọc lại sản
 *  phẩm để lấy ảnh thật rồi gán bổ sung cho từng phiên bản.
 *
 *  Phiên bản ghép theo SKU (duy nhất trong một sản phẩm) chứ không theo vị trí
 *  trong mảng; ảnh ghép theo thứ tự tải lên — cùng giả định mà mục Hình ảnh đang
 *  dùng khi coi ảnh đầu tiên là ảnh bìa.
 *
 *  Gán hỏng thì không được kéo theo việc tạo sản phẩm: sản phẩm đã nằm trên server
 *  rồi, chỉ cảnh báo để người dùng vào sửa và chọn lại ảnh. */
async function createProductWithVariantImages({
  payload,
  rows,
}: {
  /** Không mang `variants`: phần đó dựng từ `rows` ngay dưới đây, truyền vào cả
   *  hai thì hai mảng phải khớp nhau theo giao ước ngầm mà không gì bắt buộc. */
  payload: Omit<CreateProductPayload, 'variants'>
  rows: VariantRow[]
}): Promise<ProductMutationResponse> {
  const variants = rows.map(toVariantInput)
  const res = await createProduct({ ...payload, variants })
  if (!rows.some((row) => row.pendingImage)) return res

  try {
    const { product } = await getProductById(res.product.id)
    const updates: Promise<unknown>[] = []
    for (const row of rows) {
      // Ảnh bị gỡ khỏi mục Hình ảnh sau khi chọn thì không còn trong payload nữa.
      const uploadedAt = row.pendingImage ? (payload.images ?? []).indexOf(row.pendingImage) : -1
      if (uploadedAt < 0) continue
      const variant = product.variants.find((v) => v.sku === row.sku)
      const image = product.images[uploadedAt]
      if (variant && image) updates.push(updateVariant(product.id, variant.id, { imageUrl: image.url }))
    }
    await Promise.all(updates)
  } catch {
    toast.warn('Đã tạo sản phẩm nhưng chưa gán được ảnh cho phiên bản — vào sửa sản phẩm để chọn lại.')
  }

  return res
}

/** Mốc "đã lưu" để tính isDirty — dựng từ dữ liệu vừa nạp lúc mở trang và cập
 *  nhật lại sau mỗi lần lưu thành công. Tự so theo giá trị thay vì dùng
 *  `formState.isDirty` của react-hook-form vì phần lớn nội dung của trang (mô
 *  tả, tag, phiên bản, thông số, ảnh) sống ngoài form đó. */
interface SavedSnapshot {
  name: string
  slug: string
  categoryId: string
  brandId: string
  isActive: boolean
  isFeatured: boolean
  description: string
  tagIds: string[]
  specs: SpecInput[]
}

function sameIdSet(a: string[], b: string[]): boolean {
  if (a.length !== b.length) return false
  const sortedA = [...a].sort()
  const sortedB = [...b].sort()
  return sortedA.every((id, i) => id === sortedB[i])
}

function sameSpecs(a: SpecInput[], b: SpecInput[]): boolean {
  return a.length === b.length && a.every((s, i) => s.label === b[i].label && s.value === b[i].value)
}

/** Tag: viên thuốc bấm được, chọn rồi thì đảo màu thành nền mực chữ trắng.
 *  Trạng thái chọn phải đè cả `&:hover` — bản CSS cũ không cần vì `.is-active`
 *  có độ ưu tiên cao hơn `:hover`, sang sx thì luật lồng nhau đảo lại. */
const pillSx = (active: boolean) => ({
  fontSize: '12px',
  padding: '6px 13px',
  borderRadius: '100px',
  border: '1px solid var(--pf-line)',
  background: 'transparent',
  color: 'var(--pf-slate)',
  cursor: 'pointer',
  transition: 'all 0.15s ease',
  '&:hover': { borderColor: 'var(--pf-ink)', color: 'var(--pf-ink)' },
  ...(active
    ? {
        background: 'var(--pf-ink)',
        borderColor: 'var(--pf-ink)',
        color: '#fff',
        '&:hover': { background: 'var(--pf-ink)', borderColor: 'var(--pf-ink)', color: '#fff' },
      }
    : {}),
})

/** Hai cột của bố cục đều là một chồng thẻ xếp dọc, cách nhau đúng bằng khoảng
 *  cách giữa hai cột. */
const COLUMN_SX = { display: 'flex', flexDirection: 'column', gap: '24px', minWidth: 0 }

export default function ProductFormPage() {
  const { id } = useParams<{ id: string }>()
  const isEditing = Boolean(id)
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  const { data: productData, isLoading: isLoadingProduct } = useQuery({
    queryKey: ['product', id],
    queryFn: () => getProductById(id as string),
    enabled: isEditing,
  })
  const product = productData?.product

  const { data: categoriesData } = useQuery({ queryKey: ['categories'], queryFn: getCategories })
  const { data: brandsData } = useQuery({ queryKey: ['brands'], queryFn: getBrands })
  const { data: tagsData } = useQuery({ queryKey: ['tags'], queryFn: getTags })
  const brands = brandsData?.brands ?? []
  const tags = tagsData?.tags ?? []
  // Xếp theo cây để nhìn ra quan hệ cha/con khi chọn danh mục.
  const categoryTree = useMemo(() => flattenTree(categoriesData?.categories ?? []), [categoriesData])

  const [description, setDescription] = useState('')
  const [tagIds, setTagIds] = useState<string[]>([])
  const [variants, setVariants] = useState<VariantRow[]>([])
  const [specs, setSpecs] = useState<SpecInput[]>([])
  const [pendingImages, setPendingImages] = useState<File[]>([])
  const pendingPreviews = useObjectUrls(pendingImages)
  // Ảnh phiên bản đã chọn nhưng chưa bấm Lưu, tra theo id phiên bản. Để riêng chứ
  // không ghi thẳng vào `variants`: sửa giá hay tồn kho là lưu ngay và nạp lại
  // `variants` từ server, ghi chung thì lựa chọn chưa lưu bị nuốt mất lúc đó.
  const [imageDrafts, setImageDrafts] = useState<Record<string, string>>({})

  // Ảnh để phiên bản chọn. Khi sửa, ảnh đã nằm trên server nên dùng URL thật; khi
  // tạo mới thì mới là file chờ tải lên, giữ lại chính File để gán URL sau.
  const variantGallery = useMemo<VariantImageChoice[]>(() => {
    if (isEditing) {
      return (product?.images ?? []).map((img) => ({
        key: img.id,
        previewUrl: img.url,
        url: img.url,
        isCover: img.isCover,
      }))
    }
    return pendingImages.map((file, i) => ({
      key: `${file.name}-${i}`,
      previewUrl: pendingPreviews[i],
      file,
      isCover: i === 0,
    }))
  }, [isEditing, product, pendingImages, pendingPreviews])

  // Phủ ảnh đang chọn dở lên dữ liệu từ server để trình soạn hiện đúng thứ người
  // dùng vừa bấm, kể cả sau một lần nạp lại giữa chừng.
  const editedVariants = useMemo(
    () =>
      variants.map((row) =>
        row.id && imageDrafts[row.id] !== undefined ? { ...row, imageUrl: imageDrafts[row.id] } : row,
      ),
    [variants, imageDrafts],
  )

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors },
  } = useForm<BasicFormFields>({ defaultValues: EMPTY_VALUES, mode: 'onBlur' })

  // Slug tự tạo theo tên cho tới khi người dùng tự tay sửa slug — sau đó tôn
  // trọng giá trị họ đã nhập, không ghi đè nữa. Khi sửa sản phẩm có sẵn, coi
  // slug hiện tại là "đã chỉnh tay" luôn để không đổi permalink khi sửa tên.
  const slugTouchedRef = useRef(false)
  // Đặt true đúng lúc lưu thành công trước khi navigate về danh sách — xem
  // useUnsavedGuard. watch() nguyên object: isDirty phải tính lại theo từng
  // keystroke. Đặt trước lệnh return Loading để thứ tự hook không phụ thuộc
  // nhánh render (bản cũ gọi watch('isActive') SAU return).
  const skipGuardRef = useRef(false)
  const savedSnapshotRef = useRef<SavedSnapshot | null>(null)
  const formValues = watch()
  const watchedName = formValues.name

  useEffect(() => {
    if (slugTouchedRef.current) return
    setValue('slug', slugify(watchedName || ''))
  }, [watchedName, setValue])

  useEffect(() => {
    if (!product) return
    reset({
      name: product.name,
      slug: product.slug,
      categoryId: product.categoryId,
      brandId: product.brandId,
      isActive: product.isActive,
      isFeatured: product.isFeatured,
    })
    slugTouchedRef.current = true
    setDescription(product.description ?? '')
    setTagIds(product.productTags.map((pt) => pt.tagId))
    setVariants(product.variants.map(toVariantRow))
    setSpecs(product.specs.map((s) => ({ label: s.label, value: s.value })))
    savedSnapshotRef.current = {
      name: product.name,
      slug: product.slug,
      categoryId: product.categoryId,
      brandId: product.brandId,
      isActive: product.isActive,
      isFeatured: product.isFeatured,
      description: product.description ?? '',
      tagIds: product.productTags.map((pt) => pt.tagId),
      specs: product.specs.map((s) => ({ label: s.label, value: s.value })),
    }
  }, [product, reset])

  // "Còn thay đổi chưa lưu" — nguồn của useUnsavedGuard. Ở chế độ tạo mới thì
  // mọi nội dung đều sống ở local; ở chế độ sửa thì phiên bản/ảnh sản phẩm đã
  // lưu ngay qua API riêng nên không tính, riêng ảnh PHIÊN BẢN chọn dở
  // (imageDrafts) và thông số chưa bấm "Lưu thông số" vẫn tính là chưa lưu.
  const isDirty = useMemo(() => {
    if (!isEditing) {
      return (
        formValues.name !== '' ||
        formValues.slug !== '' ||
        formValues.categoryId !== '' ||
        formValues.brandId !== '' ||
        !formValues.isActive ||
        formValues.isFeatured ||
        description !== '' ||
        tagIds.length > 0 ||
        variants.length > 0 ||
        specs.length > 0 ||
        pendingImages.length > 0
      )
    }
    const saved = savedSnapshotRef.current
    if (!saved) return false
    return (
      formValues.name !== saved.name ||
      formValues.slug !== saved.slug ||
      formValues.categoryId !== saved.categoryId ||
      formValues.brandId !== saved.brandId ||
      formValues.isActive !== saved.isActive ||
      formValues.isFeatured !== saved.isFeatured ||
      description !== saved.description ||
      !sameIdSet(tagIds, saved.tagIds) ||
      !sameSpecs(specs, saved.specs) ||
      Object.keys(imageDrafts).length > 0
    )
  }, [isEditing, formValues, description, tagIds, variants, specs, pendingImages, imageDrafts])

  const blocker = useUnsavedGuard(isDirty, { skipNextBlockRef: skipGuardRef })

  const invalidateProduct = () => {
    queryClient.invalidateQueries({ queryKey: ['product', id] })
    queryClient.invalidateQueries({ queryKey: ['products'] })
    // Danh sách danh mục/thương hiệu mang theo `_count` để khoá nút xoá — số sản
    // phẩm vừa đổi thì hai danh sách đó cũng cũ theo.
    queryClient.invalidateQueries({ queryKey: ['categories'] })
    queryClient.invalidateQueries({ queryKey: ['brands'] })
  }

  const createMutation = useEntityMutation(
    createProductWithVariantImages,
    'Tạo sản phẩm thất bại.',
    () => {
      queryClient.invalidateQueries({ queryKey: ['products'] })
      // Đã lưu xong, cờ này cho lần điều hướng kế tiếp đi qua tự do — nếu không
      // guard sẽ chặn chính đường về danh sách ngay sau khi lưu.
      skipGuardRef.current = true
      navigate('/products')
    },
  )

  const updateBaseMutation = useEntityMutation(
    ({ values, imageChanges }: { values: UpdateProductPayload; imageChanges: VariantImageChange[] }) =>
      updateProductWithVariantImages(id as string, values, imageChanges),
    'Cập nhật sản phẩm thất bại.',
    (_res, { values, imageChanges }) => {
      // Ghi thẳng vào `variants` rồi mới xoá bản nháp: bỏ nháp trước thì ảnh nhảy
      // về giá trị cũ cho tới khi refetch xong.
      const savedUrls = new Map(imageChanges.map((change) => [change.variantId, change.imageUrl]))
      setVariants((prev) =>
        prev.map((row) => (row.id && savedUrls.has(row.id) ? { ...row, imageUrl: savedUrls.get(row.id) } : row)),
      )
      setImageDrafts({})
      // Mốc "đã lưu" = chính payload vừa gửi thành công. Thông số không nằm
      // trong lần lưu này nên giữ nguyên mốc cũ. Các field của payload khai
      // optional trong type nhưng onSubmitBasic luôn gửi đủ.
      savedSnapshotRef.current = {
        name: values.name ?? '',
        slug: values.slug ?? '',
        categoryId: values.categoryId ?? '',
        brandId: values.brandId ?? '',
        isActive: values.isActive ?? true,
        isFeatured: values.isFeatured ?? false,
        description: values.description ?? '',
        tagIds: values.tagIds ?? [],
        specs: savedSnapshotRef.current?.specs ?? [],
      }
      invalidateProduct()
    },
  )

  const addVariantMutation = useEntityMutation(
    (v: VariantInput) => addVariant(id as string, v),
    'Thêm phiên bản thất bại.',
    (res) => {
      setVariants((prev) => [...prev, toVariantRow(res.variant)])
      invalidateProduct()
    },
  )

  const updateVariantMutation = useEntityMutation(
    ({ variantId, values }: { variantId: string; values: VariantInput }) => updateVariant(id as string, variantId, values),
    'Cập nhật phiên bản thất bại.',
    (res) => {
      setVariants((prev) => prev.map((v) => (v.id === res.variant.id ? toVariantRow(res.variant) : v)))
      invalidateProduct()
    },
  )

  const deleteVariantMutation = useEntityMutation(
    (variantId: string) => deleteVariant(id as string, variantId),
    'Xoá phiên bản thất bại.',
    (_res, variantId) => {
      setVariants((prev) => prev.filter((v) => v.id !== variantId))
      invalidateProduct()
    },
  )

  const replaceSpecsMutation = useEntityMutation(
    (payload: SpecInput[]) => replaceProductSpecs(id as string, payload),
    'Cập nhật thông số thất bại.',
    (res) => {
      const savedSpecs = res.specs.map((s) => ({ label: s.label, value: s.value }))
      setSpecs(savedSpecs)
      if (savedSnapshotRef.current) savedSnapshotRef.current = { ...savedSnapshotRef.current, specs: savedSpecs }
      invalidateProduct()
    },
  )

  const addImagesMutation = useEntityMutation(
    (files: File[]) => addProductImages(id as string, files),
    'Thêm ảnh thất bại.',
    invalidateProduct,
  )

  const deleteImageMutation = useEntityMutation(
    (imageId: string) => deleteProductImage(id as string, imageId),
    'Xoá ảnh thất bại.',
    invalidateProduct,
  )

  const setCoverMutation = useEntityMutation(
    (imageId: string) => setProductImageCover(id as string, imageId),
    'Đặt ảnh bìa thất bại.',
    invalidateProduct,
  )

  const handleVariantAdd = (variant: VariantRow) => {
    if (isEditing) return addVariantMutation.mutateAsync(toVariantInput(variant))
    setVariants((prev) => [...prev, variant])
  }

  const handleVariantEdit = (index: number, variant: VariantRow) => {
    const variantId = variants[index]?.id
    if (!isEditing) {
      setVariants((prev) => prev.map((row, i) => (i === index ? variant : row)))
      return
    }
    if (variantId) updateVariantMutation.mutate({ variantId, values: toVariantInput(variant) })
  }

  const handleVariantImageDraft = (variantId: string, imageUrl: string) => {
    setImageDrafts((prev) => ({ ...prev, [variantId]: imageUrl }))
  }

  const handleVariantRemove = (index: number) => {
    const variantId = variants[index]?.id
    if (!isEditing) {
      setVariants((prev) => prev.filter((_, i) => i !== index))
      return
    }
    if (variantId) deleteVariantMutation.mutate(variantId)
  }

  const onSubmitBasic = (values: BasicFormFields) => {
    const base = {
      name: values.name,
      // Xem chú thích ở buildFormData: chuỗi rỗng = xoá / sinh lại, không phải "bỏ qua".
      slug: values.slug,
      description,
      categoryId: values.categoryId,
      brandId: values.brandId,
      isActive: values.isActive,
      isFeatured: values.isFeatured,
      tagIds,
    }

    if (isEditing) {
      const imageChanges = variants.flatMap((row) => {
        const draft = row.id ? imageDrafts[row.id] : undefined
        if (!row.id || draft === undefined || draft === (row.imageUrl ?? '')) return []
        return [{ variantId: row.id, imageUrl: draft }]
      })
      updateBaseMutation.mutate({ values: base, imageChanges })
      return
    }

    if (variants.length === 0) {
      toast.error('Sản phẩm phải có ít nhất một phiên bản')
      return
    }

    createMutation.mutate({
      payload: { ...base, specs, images: pendingImages },
      rows: variants,
    })
  }

  if (isEditing && isLoadingProduct) {
    return <Loading fullScreen={false} />
  }

  const watchedIsActive = formValues.isActive
  const isSaving = createMutation.isPending || updateBaseMutation.isPending

  return (
    <div className="pf-root">
      <Box sx={{ maxWidth: '1180px', margin: '0 auto', padding: '40px 24px 80px' }}>
        <Box sx={{ marginBottom: '28px' }}>
          <Box
            component="button"
            type="button"
            onClick={() => navigate('/products')}
            sx={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              fontSize: '12px',
              letterSpacing: '0.06em',
              textTransform: 'uppercase',
              color: 'var(--pf-slate)',
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              padding: 0,
              marginBottom: '18px',
              transition: 'color 0.15s ease, gap 0.15s ease',
              '&:hover': { color: 'var(--pf-ink)', gap: '10px' },
            }}
          >
            ← Sản phẩm
          </Box>
          <Box
            component="p"
            sx={{
              fontSize: '11px',
              letterSpacing: '0.16em',
              textTransform: 'uppercase',
              color: 'var(--pf-teal-dark)',
              margin: '0 0 6px',
            }}
          >
            {isEditing ? `Sản phẩm / #${product?.slug ?? ''}` : 'Sản phẩm / mới'}
          </Box>
          <Box
            component="h1"
            sx={{ fontWeight: 500, fontSize: '32px', lineHeight: 1.08, margin: 0, color: 'var(--pf-ink)' }}
          >
            {isEditing ? 'Sửa sản phẩm' : 'Thêm sản phẩm'}
          </Box>
        </Box>

        <form onSubmit={handleSubmit(onSubmitBasic)}>
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: '1fr',
              gap: '24px',
              alignItems: 'start',
              // Điểm ngắt 960px là của riêng trang này, không trùng breakpoint nào
              // của MUI (md = 900px) — giữ nguyên số cũ để bố cục không đổi.
              '@media (min-width: 960px)': { gridTemplateColumns: 'minmax(0, 1fr) 340px' },
            }}
          >
            <Box sx={COLUMN_SX}>
              <SectionCard title="Thông tin cơ bản" delay={0}>

                <Box sx={FIELDS_SX}>
                  <Field label="Tên sản phẩm" required error={errors.name?.message}>
                    <Box component="input" sx={inputSx()} {...register('name', { required: 'Vui lòng nhập tên sản phẩm' })} />
                  </Field>

                  <Field label="Slug" hint="Tự tạo theo tên — có thể sửa tay">
                    <Box
                      component="input"
                      sx={inputSx()}
                      {...register('slug', {
                        onChange: () => {
                          slugTouchedRef.current = true
                        },
                      })}
                    />
                  </Field>

                  <Field label="Mô tả">
                    <RichTextEditor value={description} onChange={setDescription} />
                  </Field>
                </Box>
              </SectionCard>

              <SectionCard title="Hình ảnh" delay={70}>
                {isEditing && product ? (
                  <ProductImagesManager
                    mode="edit"
                    images={product.images}
                    onAddFiles={(files) => addImagesMutation.mutate(files)}
                    onDelete={(imageId) => deleteImageMutation.mutate(imageId)}
                    onSetCover={(imageId) => setCoverMutation.mutate(imageId)}
                  />
                ) : (
                  <ProductImagesManager
                    mode="create"
                    files={pendingImages}
                    previewUrls={pendingPreviews}
                    onFilesChange={setPendingImages}
                  />
                )}
              </SectionCard>

              <SectionCard title="Phiên bản & tồn kho" delay={140}>
                <ProductVariantsEditor
                  mode={isEditing ? 'edit' : 'create'}
                  variants={editedVariants}
                  productName={watchedName}
                  gallery={variantGallery}
                  onAdd={handleVariantAdd}
                  onEdit={handleVariantEdit}
                  onImageDraft={handleVariantImageDraft}
                  onRemove={handleVariantRemove}
                />
              </SectionCard>
            </Box>

            <Box sx={COLUMN_SX}>
              <SectionCard title="Xuất bản" delay={40}>

                <PublishCard
                  activeField={register('isActive')}
                  featuredField={register('isFeatured')}
                  isActive={watchedIsActive}
                  product={product}
                  isEditing={isEditing}
                  isSaving={isSaving}
                />
              </SectionCard>

              <SectionCard title="Phân loại" delay={90}>

                <Box sx={FIELDS_SX}>
                  <Field label="Danh mục" required error={errors.categoryId?.message}>
                    <Box
                      component="select"
                      sx={selectSx(Boolean(errors.categoryId))}
                      {...register('categoryId', { required: 'Vui lòng chọn danh mục' })}
                    >
                      <option value="" disabled>
                        Chọn danh mục
                      </option>
                      {categoryTree.map((c) => (
                        <option key={c.id} value={c.id}>
                          {categoryOptionLabel(c)}
                        </option>
                      ))}
                    </Box>
                  </Field>

                  <Field label="Thương hiệu" required error={errors.brandId?.message}>
                    <Box
                      component="select"
                      sx={selectSx(Boolean(errors.brandId))}
                      {...register('brandId', { required: 'Vui lòng chọn thương hiệu' })}
                    >
                      <option value="" disabled>
                        Chọn thương hiệu
                      </option>
                      {brands.map((b) => (
                        <option key={b.id} value={b.id}>
                          {b.name}
                        </option>
                      ))}
                    </Box>
                  </Field>

                  <Field label="Tags">
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                      {tags.length === 0 && (
                        <Box component="span" sx={{ fontSize: '12.5px', color: 'var(--pf-slate)' }}>
                          Chưa có tag nào
                        </Box>
                      )}
                      {tags.map((tag) => {
                        const active = tagIds.includes(tag.id)
                        return (
                          <Box
                            key={tag.id}
                            component="button"
                            type="button"
                            sx={pillSx(active)}
                            onClick={() =>
                              setTagIds((prev) => (active ? prev.filter((tid) => tid !== tag.id) : [...prev, tag.id]))
                            }
                          >
                            {tag.name}
                          </Box>
                        )
                      })}
                    </Box>
                  </Field>
                </Box>
              </SectionCard>

              <SectionCard title="Thông số kỹ thuật" delay={140}>
                <ProductSpecsEditor specs={specs} onChange={setSpecs} />
                {isEditing && (
                  <div style={{ marginTop: 16 }}>
                    <button
                      type="button"
                      className={
                        replaceSpecsMutation.isPending
                          ? 'pf-btn pf-btn-ghost pf-btn-sm is-loading'
                          : 'pf-btn pf-btn-ghost pf-btn-sm'
                      }
                      disabled={replaceSpecsMutation.isPending}
                      onClick={() => replaceSpecsMutation.mutate(specs)}
                    >
                      Lưu thông số
                    </button>
                  </div>
                )}
              </SectionCard>
            </Box>
          </Box>
        </form>
      </Box>

      <ConfirmDiscardDialog
        open={blocker.state === 'blocked'}
        onDiscard={() => {
          if (blocker.state === 'blocked') blocker.proceed()
        }}
        onKeep={() => {
          if (blocker.state === 'blocked') blocker.reset()
        }}
      />
    </div>
  )
}
