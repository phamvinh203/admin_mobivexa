import { useEffect, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Controller, useForm } from 'react-hook-form'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'react-toastify'
import {
  Alert,
  Autocomplete,
  Box,
  Button,
  Container,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Divider,
  IconButton,
  MenuItem,
  Stack,
  TextField,
  Typography,
} from '@mui/material'
import { ArrowBackRounded, CloudUploadOutlined, ImageOutlined } from '@mui/icons-material'
import {
  createBlogPost,
  deleteBlogPostCover,
  getBlogContentTypes,
  getBlogPostById,
  getBlogPosts,
  getBlogProductOptions,
  updateBlogPost,
  updateBlogPostCover,
  uploadBlogContentImage,
} from '../../services/BlogPostServices/BlogPostServices'
import {
  BLOG_STATUS_LABEL,
  type AdminPostDetail,
  type BlogFaqInput,
  type BlogPostFormPayload,
  type BlogTagRef,
} from '../../services/BlogPostServices/BlogPostTypes'
import { getBlogCategories } from '../../services/BlogCategoryServices/BlogCategoryServices'
import { flattenBlogCategoryTree, blogCategoryOptionLabel } from '../../services/BlogCategoryServices/blogCategoryTree'
import { getBlogTags } from '../../services/BlogTagServices/BlogTagServices'
import { slugify } from '../../utils/productCode'
import { ALLOWED_IMAGE_ACCEPT, validateImageFile } from '../../utils/imageUpload'
import { useEntityMutation } from '../../hooks/useEntityMutation'
import { useUnsavedGuard } from '../../hooks/useUnsavedGuard'
import ConfirmDiscardDialog from '../../components/common/ConfirmDiscardDialog'
import { SectionCard } from '../../components/Product/formPrimitives'
import { BRAND } from '../../config/brand'
import Loading from '../../components/common/Loading'
import RichTextEditor from '../Products/RichTextEditor'
import '../Products/productForm.css'
import AsyncMultiPicker, { type PickerOption } from '../../components/BlogPost/AsyncMultiPicker'
import FaqEditor from '../../components/BlogPost/FaqEditor'
import PublishPanel from '../../components/BlogPost/PublishPanel'
import { SaveCancelledError, SaveFailedError } from '../../components/BlogPost/blogPreview'

interface BasicFormFields {
  title: string
  slug: string
  excerpt: string
  categoryId: string
  contentType: string
  authorDisplayName: string
  /** Chuỗi thô của input — rỗng nghĩa là "để hệ thống tự tính" (BR-blog-016). */
  readingTimeMinutes: string
  seoTitle: string
  seoDescription: string
  seoKeywords: string
  canonicalUrl: string
}

const EMPTY_VALUES: BasicFormFields = {
  title: '',
  slug: '',
  excerpt: '',
  categoryId: '',
  contentType: '',
  authorDisplayName: '',
  readingTimeMinutes: '',
  seoTitle: '',
  seoDescription: '',
  seoKeywords: '',
  canonicalUrl: '',
}

/** Ánh xạ DUY NHẤT từ `AdminPostDetail` sang giá trị form — dùng lúc nạp bài
 *  lần đầu (effect `[post]`) VÀ lúc chụp mốc "đã lưu" (`savedRef`, RVW-029). */
function toFormFields(post: AdminPostDetail): BasicFormFields {
  return {
    title: post.title,
    slug: post.slug,
    excerpt: post.excerpt ?? '',
    categoryId: post.categoryId ?? '',
    contentType: post.contentType ?? '',
    authorDisplayName: post.authorDisplayName ?? '',
    readingTimeMinutes: post.isReadingTimeManual ? String(post.readingTimeMinutes) : '',
    seoTitle: post.seoTitle ?? '',
    seoDescription: post.seoDescription ?? '',
    seoKeywords: post.seoKeywords ?? '',
    canonicalUrl: post.canonicalUrl ?? '',
  }
}

/** So 2 object form theo từng field (mọi field đều là string, `===` là đủ). */
function sameFormValues(a: BasicFormFields, b: BasicFormFields): boolean {
  return (Object.keys(a) as (keyof BasicFormFields)[]).every((key) => a[key] === b[key])
}

function sortedIds(items: { id: string }[]): string[] {
  return items.map((item) => item.id).sort()
}

/** So danh sách liên kết (tag/bài liên quan/sản phẩm liên quan) theo TẬP id đã
 *  sắp xếp, KHÔNG theo thứ tự (RVW-029) — BE trả `tags` không có `orderBy`
 *  (`blog.service.ts`), nên so theo thứ tự nguyên bản dễ báo "chưa lưu" sai. */
function sameSortedIds(current: { id: string }[], savedSorted: string[]): boolean {
  const currentSorted = sortedIds(current)
  return currentSorted.length === savedSorted.length && currentSorted.every((id, i) => id === savedSorted[i])
}

function sameFaqs(a: BlogFaqInput[], b: BlogFaqInput[]): boolean {
  return a.length === b.length && a.every((item, i) => item.question === b[i].question && item.answer === b[i].answer)
}

/** Mốc "đã lưu" dùng để tính `isDirty` — LUÔN lấy từ dữ liệu phía CLIENT (giá
 *  trị vừa hydrate từ `post` lúc đầu, hoặc payload/values vừa GỬI sau khi lưu
 *  thành công), KHÔNG BAO GIỜ so trực tiếp với `post.contentHtml` (bản BE đã
 *  qua `sanitize-html`: tự đóng thẻ `<br />`/`<hr />`/`<img … />` khác
 *  `getHTML()` của TipTap, `rel` bị rút gọn) — đó chính là nguyên nhân
 *  `isDirty` kẹt `true` mãi của RVW-029. */
interface SavedSnapshot {
  form: BasicFormFields
  contentHtml: string
  tagIds: string[]
  relatedPostIds: string[]
  productIds: string[]
  faqs: BlogFaqInput[]
}

const COLUMN_SX = { display: 'flex', flexDirection: 'column', gap: '24px', minWidth: 0 } as const

export default function BlogPostFormPage() {
  const { id } = useParams<{ id: string }>()
  const isEditing = Boolean(id)
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  const { data: postData, isLoading: isLoadingPost, isError: isPostError } = useQuery({
    queryKey: ['blogPost', id],
    queryFn: () => getBlogPostById(id as string),
    enabled: isEditing,
  })
  const post = postData?.post

  const { data: categoriesData } = useQuery({ queryKey: ['blogCategories'], queryFn: getBlogCategories })
  const { data: contentTypesData } = useQuery({ queryKey: ['blogContentTypes'], queryFn: getBlogContentTypes })
  const { data: tagsData } = useQuery({ queryKey: ['blogTags'], queryFn: () => getBlogTags() })
  const categoryTree = flattenBlogCategoryTree(categoriesData?.categories ?? [])
  const contentTypes = contentTypesData?.contentTypes ?? []
  const allTags = tagsData?.tags ?? []

  const [contentHtml, setContentHtml] = useState('')
  const [tags, setTags] = useState<BlogTagRef[]>([])
  const [relatedPosts, setRelatedPosts] = useState<PickerOption[]>([])
  const [relatedProducts, setRelatedProducts] = useState<PickerOption[]>([])
  const [faqs, setFaqs] = useState<BlogFaqInput[]>([])
  const [uploadingImages, setUploadingImages] = useState(false)

  const {
    register,
    handleSubmit,
    reset,
    control,
    watch,
    setValue,
    getValues,
    formState: { errors, isDirty: basicFieldsDirty },
  } = useForm<BasicFormFields>({ defaultValues: EMPTY_VALUES, mode: 'onBlur' })

  // watch() nguyên object — cùng cách ProductFormPage dùng cho auto-slug (dòng
  // comment ở đó giải thích lý do). ESLint react-hooks báo "Compilation
  // Skipped: Use of incompatible library" cho MỌI component gọi watch() — cảnh
  // báo đã có sẵn trong baseline (ProductFormPage.tsx), không phải lỗi.
  // Dùng cho hiển thị (đếm ký tự, khung xem trước, tính `isDirty`) — đọc giá
  // trị TỨC THỜI lúc lưu thì dùng `getValues()` riêng (xem `saveOnly`).
  const formValues = watch()

  // Slug tự sinh theo tiêu đề cho tới khi admin tự tay sửa — cùng quy ước với
  // trang sản phẩm (ProductFormPage). Bài đang sửa coi slug hiện tại là "đã chỉnh
  // tay" để không âm thầm đổi slug khi chỉ sửa tiêu đề.
  const slugTouchedRef = useRef(false)
  // Đặt true đúng lúc tạo bài thành công trước khi navigate sang trang sửa —
  // xem useUnsavedGuard.
  const skipGuardRef = useRef(false)
  useEffect(() => {
    if (slugTouchedRef.current) return
    setValue('slug', slugify(formValues.title || ''))
  }, [formValues.title, setValue])

  // Mốc "đã lưu" cho isDirty (RVW-029) — xem SavedSnapshot phía trên.
  const savedRef = useRef<SavedSnapshot | null>(null)

  // RVW-016: nạp dữ liệu bài vào form/state ĐÚNG 1 LẦN cho mỗi id, không phải
  // mỗi khi query refetch. Trước đây effect này chạy lại sau MỌI invalidate
  // (đổi ảnh bìa, đổi trạng thái ở PublishPanel, thậm chí sau chính PUT vừa
  // lưu) và `reset()`/`setContentHtml()`/... ghi đè im lặng lên nội dung đang
  // gõ dở — "Xuất bản ngay" khi đó xuất bản bản ĐÃ LƯU trước đó, không phải
  // bản đang sửa trên màn hình. `hydratedIdRef` khoá theo `post.id`: chuyển
  // sang sửa bài KHÁC (id đổi, component không remount vì React Router giữ
  // nguyên instance) vẫn nạp lại đúng, nhưng post cùng id refetch bao nhiêu
  // lần cũng không đụng lại state cục bộ nữa.
  const hydratedIdRef = useRef<string | null>(null)
  useEffect(() => {
    if (!post || hydratedIdRef.current === post.id) return
    hydratedIdRef.current = post.id
    reset(toFormFields(post))
    slugTouchedRef.current = true
    setContentHtml(post.contentHtml ?? '')
    setTags(post.tags)
    setRelatedPosts(post.relatedPosts.map((rp) => ({ id: rp.id, label: rp.title, sublabel: BLOG_STATUS_LABEL[rp.status] })))
    setRelatedProducts(
      post.products.map((p) => ({ id: p.id, label: p.name, sublabel: p.isActive ? undefined : 'Ngừng bán' })),
    )
    setFaqs(post.faqs.map((f) => ({ question: f.question, answer: f.answer })))
    // Mốc "đã lưu" = đúng bản vừa hydrate — tại thời điểm này state cục bộ và
    // `post` là MỘT, nên so sánh không bao giờ lệch ngay sau khi mở trang.
    savedRef.current = {
      form: toFormFields(post),
      contentHtml: post.contentHtml ?? '',
      tagIds: sortedIds(post.tags),
      relatedPostIds: sortedIds(post.relatedPosts),
      productIds: sortedIds(post.products),
      faqs: post.faqs.map((f) => ({ question: f.question, answer: f.answer })),
    }
  }, [post, reset])

  const invalidatePost = () => {
    queryClient.invalidateQueries({ queryKey: ['blogPost', id] })
    queryClient.invalidateQueries({ queryKey: ['blogPosts'] })
    // RVW-027: đổi category/tag của bài (hoặc tạo/xoá bài) đổi luôn `_count`
    // hiển thị ở 2 trang danh mục/tag — không invalidate thì `deleteBlockedReason`
    // đọc số cũ trong `staleTime` 5 phút.
    queryClient.invalidateQueries({ queryKey: ['blogCategories'] })
    queryClient.invalidateQueries({ queryKey: ['blogTags'] })
  }

  const createMutation = useEntityMutation(createBlogPost, 'Tạo bài viết thất bại.', (res) => {
    invalidatePost()
    // Đã lưu, lần điều hướng kế tiếp (sang trang sửa) không được bị guard chặn.
    skipGuardRef.current = true
    navigate(`/blog/posts/${res.post.id}/edit`)
  })

  const updateMutation = useEntityMutation(
    ({ payload }: { values: BasicFormFields; payload: BlogPostFormPayload }) => updateBlogPost(id as string, payload),
    'Cập nhật bài viết thất bại.',
    (res, { values, payload }) => {
      invalidatePost()
      // RVW-029: mốc "đã lưu" lấy từ CHÍNH values/payload VỪA GỬI (phía
      // client), không lấy từ `res.post` (đã qua sanitize-html ở BE — xem
      // SavedSnapshot phía trên). Chỉ ngoại lệ là `slug`: BE có thể tự sinh
      // slug khi gửi rỗng, nên đồng bộ riêng field đó (và mốc slug theo) —
      // KHÔNG reset() cả form nên phần admin gõ thêm trong lúc PUT đang chạy
      // (nếu có) không bị ghi đè.
      savedRef.current = {
        form: { ...values, slug: res.post.slug },
        contentHtml: payload.contentHtml ?? '',
        tagIds: [...(payload.tagIds ?? [])].sort(),
        relatedPostIds: [...(payload.relatedPostIds ?? [])].sort(),
        productIds: [...(payload.productIds ?? [])].sort(),
        faqs: payload.faqs ?? [],
      }
      if (values.slug !== res.post.slug) setValue('slug', res.post.slug)
    },
  )

  const coverMutation = useEntityMutation(
    (file: File) => updateBlogPostCover(id as string, file),
    'Cập nhật ảnh đại diện thất bại.',
    invalidatePost,
  )

  const deleteCoverMutation = useEntityMutation(
    () => deleteBlogPostCover(id as string),
    'Xoá ảnh đại diện thất bại.',
    invalidatePost,
  )

  // RVW-029: "dirty" = state đang hiển thị khác mốc `savedRef` (phía client,
  // KHÔNG phải `post` đã qua sanitize của BE). Tags/bài/sản phẩm liên quan so
  // theo TẬP id đã sắp xếp (không theo thứ tự — BE không `orderBy` tags).
  // Bài MỚI chưa có mốc — có bất kỳ nội dung nào là đang dirty.
  const isDirty = savedRef.current
    ? Boolean(
        !sameFormValues(formValues, savedRef.current.form) ||
          contentHtml !== savedRef.current.contentHtml ||
          !sameSortedIds(tags, savedRef.current.tagIds) ||
          !sameSortedIds(relatedPosts, savedRef.current.relatedPostIds) ||
          !sameSortedIds(relatedProducts, savedRef.current.productIds) ||
          !sameFaqs(faqs, savedRef.current.faqs),
      )
    : Boolean(
        basicFieldsDirty ||
          contentHtml !== '' ||
          tags.length > 0 ||
          relatedPosts.length > 0 ||
          relatedProducts.length > 0 ||
          faqs.length > 0,
      )

  const blocker = useUnsavedGuard(isDirty, { skipNextBlockRef: skipGuardRef })

  // Hộp xác nhận khi phải lưu một bài ĐANG PUBLISHED (lưu lúc này đổi ngay nội
  // dung đang công khai — RVW-018) — promise-based để hàm lưu (async) `await`
  // được lựa chọn của admin.
  const [publishedSaveConfirmOpen, setPublishedSaveConfirmOpen] = useState(false)
  const publishedSaveResolverRef = useRef<{ resolve: () => void; reject: (err: Error) => void } | null>(null)

  const confirmSaveWhilePublished = (): Promise<void> =>
    new Promise((resolve, reject) => {
      publishedSaveResolverRef.current = { resolve, reject }
      setPublishedSaveConfirmOpen(true)
    })

  const resolvePublishedSaveConfirm = (proceed: boolean) => {
    setPublishedSaveConfirmOpen(false)
    const resolver = publishedSaveResolverRef.current
    publishedSaveResolverRef.current = null
    if (proceed) resolver?.resolve()
    else resolver?.reject(new SaveCancelledError())
  }

  // Hộp cảnh báo "đổi slug bài đã công khai" (FR-blog-027/DEC-blog-26) —
  // promise-based, giống hộp trên. RVW-028: đây là nơi kiểm DUY NHẤT, dùng bởi
  // CẢ nút "Lưu thay đổi" (`onSubmit`) LẪN mọi đường lưu ngầm khác
  // (`confirmSaveIfNeeded`, dùng cho nút chuyển trạng thái/xem trước ở
  // `PublishPanel`) — trước đây cảnh báo chỉ nằm ở `onSubmit` nên đổi slug rồi
  // bấm "Xuất bản lại"/"Xem trước" lưu thẳng, không cảnh báo gì.
  const [slugWarningOpen, setSlugWarningOpen] = useState(false)
  const slugWarningResolverRef = useRef<{ resolve: () => void; reject: (err: Error) => void } | null>(null)

  const confirmSlugChangeAsync = (): Promise<void> =>
    new Promise((resolve, reject) => {
      slugWarningResolverRef.current = { resolve, reject }
      setSlugWarningOpen(true)
    })

  const resolveSlugWarning = (proceed: boolean) => {
    setSlugWarningOpen(false)
    const resolver = slugWarningResolverRef.current
    slugWarningResolverRef.current = null
    if (proceed) resolver?.resolve()
    else resolver?.reject(new SaveCancelledError())
  }

  const confirmSlugChangeIfNeeded = async (values: BasicFormFields): Promise<void> => {
    if (post?.publishedAt && values.slug !== post.slug) {
      await confirmSlugChangeAsync()
    }
  }

  const buildPayload = (values: BasicFormFields): BlogPostFormPayload => ({
    title: values.title,
    slug: values.slug,
    excerpt: values.excerpt || null,
    contentHtml,
    categoryId: values.categoryId || null,
    contentType: values.contentType || null,
    authorDisplayName: values.authorDisplayName || null,
    readingTimeMinutes: values.readingTimeMinutes.trim() === '' ? null : Number(values.readingTimeMinutes),
    seoTitle: values.seoTitle || null,
    seoDescription: values.seoDescription || null,
    seoKeywords: values.seoKeywords || null,
    canonicalUrl: values.canonicalUrl || null,
    tagIds: tags.map((t) => t.id),
    productIds: relatedProducts.map((p) => p.id),
    relatedPostIds: relatedPosts.map((p) => p.id),
    faqs,
  })

  // RVW-030: TÁCH "hỏi xác nhận" (không đụng mạng, không mở tab) khỏi "lưu
  // thật". Nút Xem trước ở `PublishPanel` cần hỏi xong TRƯỚC khi mở tab (hỏi
  // sau khi tab đã mở khiến hộp thoại bị che sau tab trắng); nút chuyển trạng
  // thái không mở tab nên gộp lại qua `ensureSaved` vẫn đúng và gọn hơn.
  const confirmSaveIfNeeded = async (): Promise<boolean> => {
    if (!post || !isDirty) return true
    try {
      await confirmSlugChangeIfNeeded(getValues())
      if (post.status === 'PUBLISHED') await confirmSaveWhilePublished()
      return true
    } catch {
      return false
    }
  }

  const saveOnly = async (): Promise<AdminPostDetail> => {
    if (!post) throw new Error('Bài viết chưa sẵn sàng')
    if (!isDirty) return post
    const values = getValues()
    try {
      const res = await updateMutation.mutateAsync({ values, payload: buildPayload(values) })
      return res.post
    } catch {
      // `useEntityMutation` đã tự toast lỗi PUT — đánh dấu để nơi gọi (RVW-030
      // "chỉ 1 toast lỗi") không toast lại lần 2 cho cùng 1 lỗi.
      throw new SaveFailedError()
    }
  }

  // Dùng cho mọi nút chuyển trạng thái ở `PublishPanel` — không mở tab nên hỏi
  // rồi lưu gộp 1 bước vẫn đúng thứ tự (không dính lỗi RVW-030).
  const ensureSaved = async (): Promise<AdminPostDetail> => {
    const ok = await confirmSaveIfNeeded()
    if (!ok) throw new SaveCancelledError()
    return saveOnly()
  }

  const doUpdate = (values: BasicFormFields) => updateMutation.mutate({ values, payload: buildPayload(values) })

  const onSubmit = async (values: BasicFormFields) => {
    if (!isEditing) {
      createMutation.mutate(buildPayload(values))
      return
    }
    try {
      await confirmSlugChangeIfNeeded(values)
    } catch {
      return
    }
    doUpdate(values)
  }

  const handleCoverChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0] ?? null
    event.target.value = ''
    if (!file) return
    const error = validateImageFile(file)
    if (error) {
      toast.error(error)
      return
    }
    coverMutation.mutate(file)
  }

  const fetchRelatedPostOptions = async (query: string): Promise<PickerOption[]> => {
    const { posts } = await getBlogPosts({ search: query || undefined, limit: 20 })
    return posts
      .filter((p) => p.id !== id)
      .map((p) => ({ id: p.id, label: p.title, sublabel: BLOG_STATUS_LABEL[p.status] }))
  }

  const fetchRelatedProductOptions = async (query: string): Promise<PickerOption[]> => {
    if (!query.trim()) return []
    const { products } = await getBlogProductOptions(query, 20)
    return products.map((p) => ({ id: p.id, label: p.name, sublabel: p.isActive ? undefined : 'Ngừng bán' }))
  }

  const previewTitle = formValues.seoTitle || formValues.title || 'Tiêu đề bài viết'
  const previewDescription = formValues.seoDescription || formValues.excerpt || 'Mô tả sẽ hiển thị ở đây.'

  if (isEditing && isLoadingPost) return <Loading fullScreen={false} />
  if (isEditing && isPostError) {
    return (
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Alert severity="error">Không tải được bài viết.</Alert>
      </Container>
    )
  }

  return (
    <Container maxWidth="lg" sx={{ py: { xs: 3, md: 4 } }}>
      <Stack direction="row" spacing={1} sx={{ alignItems: 'center', mb: 1 }}>
        <IconButton size="small" onClick={() => navigate('/blog/posts')}>
          <ArrowBackRounded fontSize="small" />
        </IconButton>
        <Typography variant="body2" sx={{ color: BRAND.slate }}>
          Bài viết
        </Typography>
      </Stack>
      <Typography variant="h5" sx={{ fontWeight: 700, color: BRAND.ink, mb: 3 }}>
        {isEditing ? 'Sửa bài viết' : 'Thêm bài viết'}
      </Typography>

      <Box component="form" onSubmit={handleSubmit(onSubmit)}>
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: '1fr',
            gap: '24px',
            alignItems: 'start',
            '@media (min-width: 960px)': { gridTemplateColumns: 'minmax(0, 1fr) 360px' },
          }}
        >
          <Box sx={COLUMN_SX}>
            <SectionCard title="Thông tin cơ bản">
              <Stack spacing={2.5}>
                <TextField
                  label="Tiêu đề"
                  fullWidth
                  required
                  error={Boolean(errors.title)}
                  helperText={errors.title?.message}
                  {...register('title', {
                    required: 'Vui lòng nhập tiêu đề',
                    maxLength: { value: 200, message: 'Tối đa 200 ký tự' },
                  })}
                />

                <TextField
                  label="Slug"
                  fullWidth
                  helperText="Để trống sẽ tự tạo từ tiêu đề"
                  {...register('slug', {
                    onChange: () => {
                      slugTouchedRef.current = true
                    },
                  })}
                />

                <TextField
                  label="Tóm tắt"
                  fullWidth
                  multiline
                  minRows={2}
                  error={Boolean(errors.excerpt)}
                  helperText={errors.excerpt?.message ?? `${formValues.excerpt.length}/500`}
                  {...register('excerpt', { maxLength: { value: 500, message: 'Tối đa 500 ký tự' } })}
                />

                <Box>
                  <Typography variant="body2" sx={{ mb: 1, color: BRAND.slate }}>
                    Nội dung
                  </Typography>
                  <RichTextEditor
                    value={contentHtml}
                    onChange={setContentHtml}
                    onUploadImage={uploadBlogContentImage}
                    onUploadingChange={setUploadingImages}
                  />
                  {uploadingImages && (
                    <Typography variant="caption" sx={{ color: BRAND.slate, display: 'block', mt: 0.5 }}>
                      Đang tải ảnh lên — chờ xong rồi mới lưu để ảnh không bị thiếu trong bài.
                    </Typography>
                  )}
                </Box>
              </Stack>
            </SectionCard>

            <SectionCard title="Phân loại">
              <Stack spacing={2.5}>
                <Controller
                  name="categoryId"
                  control={control}
                  render={({ field }) => (
                    <TextField select label="Danh mục" fullWidth {...field}>
                      <MenuItem value="">— Chưa chọn —</MenuItem>
                      {categoryTree.map((c) => (
                        <MenuItem key={c.id} value={c.id}>
                          {blogCategoryOptionLabel(c)}
                        </MenuItem>
                      ))}
                    </TextField>
                  )}
                />

                <Controller
                  name="contentType"
                  control={control}
                  render={({ field }) => (
                    <TextField select label="Loại nội dung" fullWidth {...field}>
                      <MenuItem value="">— Chưa chọn —</MenuItem>
                      {contentTypes.map((ct) => (
                        <MenuItem key={ct.value} value={ct.value}>
                          {ct.label}
                        </MenuItem>
                      ))}
                    </TextField>
                  )}
                />

                <Autocomplete
                  multiple
                  options={allTags}
                  value={tags}
                  onChange={(_, next) => setTags(next.slice(0, 20))}
                  getOptionLabel={(t) => t.name}
                  isOptionEqualToValue={(a, b) => a.id === b.id}
                  renderInput={(params) => (
                    <TextField {...params} label={`Tags (${tags.length}/20)`} placeholder="Tìm tag..." />
                  )}
                />

                <TextField
                  label="Tên hiển thị tác giả"
                  fullWidth
                  placeholder="Để trống sẽ dùng tên tài khoản đang đăng nhập"
                  error={Boolean(errors.authorDisplayName)}
                  helperText={errors.authorDisplayName?.message}
                  {...register('authorDisplayName', { maxLength: { value: 100, message: 'Tối đa 100 ký tự' } })}
                />

                <TextField
                  label="Thời gian đọc (phút)"
                  type="number"
                  fullWidth
                  placeholder={post ? `Đang tự động: ${post.readingTimeMinutes} phút` : 'Tự động tính theo nội dung'}
                  helperText="Để trống sẽ tự tính theo số từ trong nội dung (BR-blog-016)"
                  slotProps={{ htmlInput: { min: 1, max: 600, step: 1 } }}
                  {...register('readingTimeMinutes')}
                />
              </Stack>
            </SectionCard>

            <SectionCard title="Bài viết liên quan">
              <AsyncMultiPicker
                label="Bài viết liên quan"
                values={relatedPosts}
                onChange={setRelatedPosts}
                fetchOptions={fetchRelatedPostOptions}
                maxItems={6}
                placeholder="Tìm theo tiêu đề..."
                helperText="Tối đa 6 bài — hệ thống tự bổ sung bài cùng danh mục nếu chưa đủ (BR-blog-019)"
              />
            </SectionCard>

            <SectionCard title="Sản phẩm liên quan">
              <AsyncMultiPicker
                label="Sản phẩm liên quan"
                values={relatedProducts}
                onChange={setRelatedProducts}
                fetchOptions={fetchRelatedProductOptions}
                maxItems={20}
                placeholder="Nhập tên hoặc SKU để tìm..."
              />
            </SectionCard>

            <SectionCard title="Câu hỏi thường gặp (FAQ)">
              <FaqEditor value={faqs} onChange={setFaqs} />
            </SectionCard>

            <SectionCard title="SEO">
              <Stack spacing={2.5}>
                <TextField
                  label="SEO Title"
                  fullWidth
                  error={Boolean(errors.seoTitle)}
                  helperText={errors.seoTitle?.message ?? `${formValues.seoTitle.length}/200 — để trống dùng Tiêu đề bài`}
                  {...register('seoTitle', { maxLength: { value: 200, message: 'Tối đa 200 ký tự' } })}
                />
                <TextField
                  label="SEO Description"
                  fullWidth
                  multiline
                  minRows={2}
                  error={Boolean(errors.seoDescription)}
                  helperText={
                    errors.seoDescription?.message ?? `${formValues.seoDescription.length}/320 — để trống dùng Tóm tắt`
                  }
                  {...register('seoDescription', { maxLength: { value: 320, message: 'Tối đa 320 ký tự' } })}
                />
                <TextField
                  label="SEO Keywords"
                  fullWidth
                  placeholder="Cách nhau bằng dấu phẩy"
                  error={Boolean(errors.seoKeywords)}
                  helperText={errors.seoKeywords?.message}
                  {...register('seoKeywords', { maxLength: { value: 255, message: 'Tối đa 255 ký tự' } })}
                />
                <TextField
                  label="Canonical URL"
                  fullWidth
                  placeholder="Để trống dùng URL mặc định của bài"
                  error={Boolean(errors.canonicalUrl)}
                  helperText={errors.canonicalUrl?.message}
                  {...register('canonicalUrl', {
                    maxLength: { value: 500, message: 'Tối đa 500 ký tự' },
                    pattern: { value: /^https?:\/\/.+/i, message: 'Phải là URL http(s) hợp lệ' },
                  })}
                />

                <Divider />

                <Box>
                  <Typography
                    variant="caption"
                    sx={{ color: BRAND.slate, textTransform: 'uppercase', letterSpacing: '.05em', mb: 1, display: 'block' }}
                  >
                    Xem trước kết quả tìm kiếm
                  </Typography>
                  <Box sx={{ p: 2, border: `1px solid ${BRAND.lineSoft}`, borderRadius: 2 }}>
                    <Typography sx={{ color: '#1a0dab', fontSize: 18, lineHeight: 1.3 }} noWrap>
                      {previewTitle}
                    </Typography>
                    <Typography sx={{ color: '#006621', fontSize: 13 }}>
                      mobivexa.vn/tin-tuc/{formValues.slug || 'slug-bai-viet'}
                    </Typography>
                    <Typography sx={{ color: '#545454', fontSize: 13, mt: 0.5 }}>{previewDescription}</Typography>
                  </Box>
                </Box>
              </Stack>
            </SectionCard>
          </Box>

          <Box sx={COLUMN_SX}>
            <SectionCard title="Lưu">
              <Stack spacing={1.5}>
                <Button
                  type="submit"
                  fullWidth
                  variant="contained"
                  loading={createMutation.isPending || updateMutation.isPending}
                  disabled={uploadingImages}
                  sx={{ bgcolor: BRAND.teal, textTransform: 'none', fontWeight: 600, '&:hover': { bgcolor: BRAND.tealHover } }}
                >
                  {isEditing ? 'Lưu thay đổi' : 'Lưu nháp bài viết'}
                </Button>
                {uploadingImages && (
                  <Typography variant="caption" sx={{ color: BRAND.slate }}>
                    Đang tải ảnh trong nội dung lên — nút Lưu tạm khoá tới khi xong.
                  </Typography>
                )}
                {!isEditing && (
                  <Typography variant="caption" sx={{ color: BRAND.slate }}>
                    Bài mới luôn ở trạng thái Nháp. Sau khi lưu, bạn có thể thêm ảnh đại diện, xuất bản hoặc hẹn
                    lịch ở trang sửa bài.
                  </Typography>
                )}
              </Stack>
            </SectionCard>

            {isEditing && post && (
              <SectionCard title="Xuất bản">
                {/* key buộc remount khi trạng thái/giờ hẹn đổi (vd sau khi huỷ lịch rồi
                    hẹn lại) — tránh input giờ hẹn cục bộ của PublishPanel bị vênh với
                    dữ liệu server mà không cần thêm effect đồng bộ lại. */}
                <PublishPanel
                  key={`${post.status}-${post.scheduledAt ?? ''}`}
                  post={post}
                  dirty={isDirty}
                  saving={updateMutation.isPending || uploadingImages}
                  ensureSaved={ensureSaved}
                  confirmSaveIfNeeded={confirmSaveIfNeeded}
                  saveOnly={saveOnly}
                />
              </SectionCard>
            )}

            {isEditing && post && (
              <SectionCard title="Ảnh đại diện">
                <Stack spacing={1.5} sx={{ alignItems: 'center' }}>
                  <Box
                    sx={{
                      width: '100%',
                      aspectRatio: '16 / 9',
                      borderRadius: 2,
                      overflow: 'hidden',
                      bgcolor: BRAND.surfaceTint,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      border: `1px dashed ${BRAND.lineStrong}`,
                    }}
                  >
                    {post.coverImageUrl ? (
                      <Box component="img" src={post.coverImageUrl} alt="" sx={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    ) : (
                      <ImageOutlined sx={{ color: BRAND.slate }} />
                    )}
                  </Box>
                  <Stack direction="row" spacing={1} sx={{ width: '100%' }}>
                    <Button
                      component="label"
                      variant="outlined"
                      size="small"
                      fullWidth
                      startIcon={<CloudUploadOutlined />}
                      disabled={coverMutation.isPending}
                      sx={{ textTransform: 'none' }}
                    >
                      {post.coverImageUrl ? 'Đổi ảnh' : 'Tải ảnh lên'}
                      <input type="file" hidden accept={ALLOWED_IMAGE_ACCEPT} onChange={handleCoverChange} />
                    </Button>
                    {post.coverImageUrl && (
                      <Button
                        variant="outlined"
                        color="error"
                        size="small"
                        disabled={deleteCoverMutation.isPending}
                        onClick={() => deleteCoverMutation.mutate()}
                        sx={{ textTransform: 'none' }}
                      >
                        Xoá
                      </Button>
                    )}
                  </Stack>
                </Stack>
              </SectionCard>
            )}
          </Box>
        </Box>
      </Box>

      <Dialog open={slugWarningOpen} onClose={() => resolveSlugWarning(false)}>
        <DialogTitle>Đổi slug bài đã công khai?</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Bài viết này đã từng công khai. Đổi Slug sẽ làm hỏng URL cũ (có thể đã được công cụ tìm kiếm lập chỉ
            mục hoặc đã được chia sẻ) — hệ thống KHÔNG tự động chuyển hướng URL cũ sang URL mới (FR-blog-027).
            Bạn có chắc muốn tiếp tục?
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => resolveSlugWarning(false)}>Huỷ</Button>
          <Button color="warning" variant="contained" onClick={() => resolveSlugWarning(true)}>
            Vẫn đổi Slug
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog open={publishedSaveConfirmOpen} onClose={() => resolvePublishedSaveConfirm(false)}>
        <DialogTitle>Lưu thay đổi vào bài đang công khai?</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Bài viết này đang ở trạng thái Đã xuất bản. Có thay đổi chưa lưu — tiếp tục sẽ lưu NGAY, cập nhật
            luôn nội dung đang hiển thị công khai, trước khi thực hiện thao tác bạn vừa chọn.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => resolvePublishedSaveConfirm(false)}>Huỷ</Button>
          <Button color="warning" variant="contained" onClick={() => resolvePublishedSaveConfirm(true)}>
            Lưu và tiếp tục
          </Button>
        </DialogActions>
      </Dialog>

      <ConfirmDiscardDialog
        open={blocker.state === 'blocked'}
        onDiscard={() => {
          if (blocker.state === 'blocked') blocker.proceed()
        }}
        onKeep={() => {
          if (blocker.state === 'blocked') blocker.reset()
        }}
      />
    </Container>
  )
}
