import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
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
  MessageResponse,
  ProductVariant,
  SpecInput,
  UpdateProductPayload,
  VariantInput,
} from '../../services/ProductServices/ProductTypes'
import { getCategories } from '../../services/CategoryServices/CategoryServices'
import { categoryOptionLabel, flattenTree } from '../../services/CategoryServices/categoryTree'
import { getBrands } from '../../services/BrandServices/BrandServices'
import { getTags } from '../../services/TagServices/TagServices'
import { getApiErrorMessage } from '../../utils/apiError'
import { formatDate } from '../../utils/date'
import { slugify } from '../../utils/productCode'
import Loading from '../../components/common/Loading'
import ProductVariantsEditor, { type VariantRow } from '../../components/Product/ProductVariantsEditor'
import ProductSpecsEditor from '../../components/Product/ProductSpecsEditor'
import ProductImagesManager from '../../components/Product/ProductImagesManager'
import { CornerMarks, Field, Switch } from '../../components/Product/formPrimitives'
import RichTextEditor from './RichTextEditor'
import './productForm.css'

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

/** Mọi endpoint của sản phẩm đều trả `message` và báo lỗi theo cùng một kiểu,
 *  nên chỉ phần việc sau khi thành công là khác nhau giữa các mutation. */
function useProductMutation<TArgs, TData extends MessageResponse>(
  mutationFn: (args: TArgs) => Promise<TData>,
  errorMessage: string,
  onDone?: (data: TData, args: TArgs) => void,
) {
  return useMutation({
    mutationFn,
    onSuccess: (data, args) => {
      toast.success(data.message)
      onDone?.(data, args)
    },
    onError: (err) => toast.error(getApiErrorMessage(err, errorMessage)),
  })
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
  const [showDateDetail, setShowDateDetail] = useState(false)

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors },
  } = useForm<BasicFormFields>({ defaultValues: EMPTY_VALUES })

  // Slug tự tạo theo tên cho tới khi người dùng tự tay sửa slug — sau đó tôn
  // trọng giá trị họ đã nhập, không ghi đè nữa. Khi sửa sản phẩm có sẵn, coi
  // slug hiện tại là "đã chỉnh tay" luôn để không đổi permalink khi sửa tên.
  const slugTouchedRef = useRef(false)
  const watchedName = watch('name')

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
  }, [product, reset])

  const invalidateProduct = () => {
    queryClient.invalidateQueries({ queryKey: ['product', id] })
    queryClient.invalidateQueries({ queryKey: ['products'] })
    // Danh sách danh mục/thương hiệu mang theo `_count` để khoá nút xoá — số sản
    // phẩm vừa đổi thì hai danh sách đó cũng cũ theo.
    queryClient.invalidateQueries({ queryKey: ['categories'] })
    queryClient.invalidateQueries({ queryKey: ['brands'] })
  }

  const createMutation = useProductMutation(createProduct, 'Tạo sản phẩm thất bại.', () => {
    queryClient.invalidateQueries({ queryKey: ['products'] })
    navigate('/products')
  })

  const updateBaseMutation = useProductMutation(
    (values: UpdateProductPayload) => updateProduct(id as string, values),
    'Cập nhật sản phẩm thất bại.',
    invalidateProduct,
  )

  const addVariantMutation = useProductMutation(
    (v: VariantInput) => addVariant(id as string, v),
    'Thêm phiên bản thất bại.',
    (res) => {
      setVariants((prev) => [...prev, toVariantRow(res.variant)])
      invalidateProduct()
    },
  )

  const updateVariantMutation = useProductMutation(
    ({ variantId, values }: { variantId: string; values: VariantInput }) => updateVariant(id as string, variantId, values),
    'Cập nhật phiên bản thất bại.',
    (res) => {
      setVariants((prev) => prev.map((v) => (v.id === res.variant.id ? toVariantRow(res.variant) : v)))
      invalidateProduct()
    },
  )

  const deleteVariantMutation = useProductMutation(
    (variantId: string) => deleteVariant(id as string, variantId),
    'Xoá phiên bản thất bại.',
    (_res, variantId) => {
      setVariants((prev) => prev.filter((v) => v.id !== variantId))
      invalidateProduct()
    },
  )

  const replaceSpecsMutation = useProductMutation(
    (payload: SpecInput[]) => replaceProductSpecs(id as string, payload),
    'Cập nhật thông số thất bại.',
    (res) => {
      setSpecs(res.specs.map((s) => ({ label: s.label, value: s.value })))
      invalidateProduct()
    },
  )

  const addImagesMutation = useProductMutation(
    (files: File[]) => addProductImages(id as string, files),
    'Thêm ảnh thất bại.',
    invalidateProduct,
  )

  const deleteImageMutation = useProductMutation(
    (imageId: string) => deleteProductImage(id as string, imageId),
    'Xoá ảnh thất bại.',
    invalidateProduct,
  )

  const setCoverMutation = useProductMutation(
    (imageId: string) => setProductImageCover(id as string, imageId),
    'Đặt ảnh bìa thất bại.',
    invalidateProduct,
  )

  const handleVariantAdd = (variant: VariantInput) => {
    if (isEditing) return addVariantMutation.mutateAsync(variant)
    setVariants((prev) => [...prev, variant])
  }

  const handleVariantEdit = (index: number, variant: VariantInput) => {
    const variantId = variants[index]?.id
    if (!isEditing) {
      setVariants((prev) => prev.map((row, i) => (i === index ? variant : row)))
      return
    }
    if (variantId) updateVariantMutation.mutate({ variantId, values: variant })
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
      updateBaseMutation.mutate(base)
      return
    }

    if (variants.length === 0) {
      toast.error('Sản phẩm phải có ít nhất một phiên bản')
      return
    }

    createMutation.mutate({ ...base, variants, specs, images: pendingImages })
  }

  if (isEditing && isLoadingProduct) {
    return <Loading fullScreen={false} />
  }

  const watchedIsActive = watch('isActive')
  const isSaving = createMutation.isPending || updateBaseMutation.isPending

  return (
    <div className="pf-root">
      <div className="pf-page">
        <div className="pf-page-head">
          <button type="button" className="pf-back" onClick={() => navigate('/products')}>
            ← Sản phẩm
          </button>
          <p className="pf-eyebrow">{isEditing ? `Sản phẩm / #${product?.slug ?? ''}` : 'Sản phẩm / mới'}</p>
          <h1 className="pf-title">{isEditing ? 'Sửa sản phẩm' : 'Thêm sản phẩm'}</h1>
        </div>

        <form onSubmit={handleSubmit(onSubmitBasic)}>
          <div className="pf-layout">
            <div className="pf-main">
              <section className="pf-section pf-animate" style={{ animationDelay: '0ms' }}>
                <CornerMarks />
                <div className="pf-section-head">
                  <h2 className="pf-section-title">Thông tin cơ bản</h2>
                  <span className="pf-section-rule" />
                </div>

                <div className="pf-fields">
                  <Field label="Tên sản phẩm" required error={errors.name?.message}>
                    <input className="pf-input" {...register('name', { required: 'Vui lòng nhập tên sản phẩm' })} />
                  </Field>

                  <Field label="Slug" hint="Tự tạo theo tên — có thể sửa tay">
                    <input
                      className="pf-input"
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
                </div>
              </section>

              <section className="pf-section pf-animate" style={{ animationDelay: '70ms' }}>
                <CornerMarks />
                <div className="pf-section-head">
                  <h2 className="pf-section-title">Hình ảnh</h2>
                  <span className="pf-section-rule" />
                </div>
                {isEditing && product ? (
                  <ProductImagesManager
                    mode="edit"
                    images={product.images}
                    onAddFiles={(files) => addImagesMutation.mutate(files)}
                    onDelete={(imageId) => deleteImageMutation.mutate(imageId)}
                    onSetCover={(imageId) => setCoverMutation.mutate(imageId)}
                  />
                ) : (
                  <ProductImagesManager mode="create" files={pendingImages} onFilesChange={setPendingImages} />
                )}
              </section>

              <section className="pf-section pf-animate" style={{ animationDelay: '140ms' }}>
                <CornerMarks />
                <div className="pf-section-head">
                  <h2 className="pf-section-title">Phiên bản &amp; tồn kho</h2>
                  <span className="pf-section-rule" />
                </div>
                <ProductVariantsEditor
                  mode={isEditing ? 'edit' : 'create'}
                  variants={variants}
                  productName={watchedName}
                  onAdd={handleVariantAdd}
                  onEdit={handleVariantEdit}
                  onRemove={handleVariantRemove}
                />
              </section>
            </div>

            <div className="pf-side">
              <section className="pf-section pf-animate" style={{ animationDelay: '40ms' }}>
                <CornerMarks />
                <div className="pf-section-head">
                  <h2 className="pf-section-title">Xuất bản</h2>
                  <span className="pf-section-rule" />
                </div>

                <div className="pf-publish-row">
                  <div>
                    <span className="pf-publish-label">Trạng thái</span>
                    <span className="pf-publish-sub">{watchedIsActive ? 'Đang bán' : 'Ngừng bán'}</span>
                  </div>
                  <Switch field={register('isActive')} />
                </div>

                <div className="pf-publish-row">
                  <div>
                    <span className="pf-publish-label">Nổi bật</span>
                    <span className="pf-publish-sub">Hiển thị ở trang chủ</span>
                  </div>
                  <Switch field={register('isFeatured')} />
                </div>

                <div className="pf-date-row">
                  <div>
                    <span className="pf-publish-label">Ngày tạo sản phẩm</span>
                    <span className="pf-date-value">
                      {isEditing && product ? formatDate(product.createdAt) : 'Sẽ được lưu ngay bây giờ'}
                    </span>
                  </div>
                  {isEditing && product && (
                    <button
                      type="button"
                      className="pf-icon-btn"
                      onClick={() => setShowDateDetail((v) => !v)}
                      title="Xem chi tiết"
                    >
                      {showDateDetail ? '▲' : '▼'}
                    </button>
                  )}
                </div>
                {showDateDetail && product && (
                  <p className="pf-date-detail">Cập nhật lần cuối: {formatDate(product.updatedAt)}</p>
                )}

                <div className="pf-publish-submit">
                  <button type="submit" className="pf-btn" disabled={isSaving}>
                    {isEditing ? 'Lưu thay đổi' : 'Tạo sản phẩm'}
                  </button>
                </div>
              </section>

              <section className="pf-section pf-animate" style={{ animationDelay: '90ms' }}>
                <CornerMarks />
                <div className="pf-section-head">
                  <h2 className="pf-section-title">Phân loại</h2>
                  <span className="pf-section-rule" />
                </div>

                <div className="pf-fields">
                  <Field label="Danh mục" required error={errors.categoryId?.message}>
                    <select
                      className={`pf-select ${errors.categoryId ? 'has-error' : ''}`}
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
                    </select>
                  </Field>

                  <Field label="Thương hiệu" required error={errors.brandId?.message}>
                    <select
                      className={`pf-select ${errors.brandId ? 'has-error' : ''}`}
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
                    </select>
                  </Field>

                  <Field label="Tags">
                    <div className="pf-pill-group">
                      {tags.length === 0 && <span className="pf-pill-empty">Chưa có tag nào</span>}
                      {tags.map((tag) => {
                        const active = tagIds.includes(tag.id)
                        return (
                          <button
                            key={tag.id}
                            type="button"
                            className={`pf-pill ${active ? 'is-active' : ''}`}
                            onClick={() =>
                              setTagIds((prev) => (active ? prev.filter((tid) => tid !== tag.id) : [...prev, tag.id]))
                            }
                          >
                            {tag.name}
                          </button>
                        )
                      })}
                    </div>
                  </Field>
                </div>
              </section>

              <section className="pf-section pf-animate" style={{ animationDelay: '140ms' }}>
                <CornerMarks />
                <div className="pf-section-head">
                  <h2 className="pf-section-title">Thông số kỹ thuật</h2>
                  <span className="pf-section-rule" />
                </div>
                <ProductSpecsEditor specs={specs} onChange={setSpecs} />
                {isEditing && (
                  <div style={{ marginTop: 16 }}>
                    <button
                      type="button"
                      className="pf-btn pf-btn-ghost pf-btn-sm"
                      disabled={replaceSpecsMutation.isPending}
                      onClick={() => replaceSpecsMutation.mutate(specs)}
                    >
                      Lưu thông số
                    </button>
                  </div>
                )}
              </section>
            </div>
          </div>
        </form>
      </div>
    </div>
  )
}
