import { useEffect, useRef } from 'react'
import { EditorContent, useEditor } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import { Placeholder } from '@tiptap/extensions'
import Image from '@tiptap/extension-image'
import { TextSelection } from '@tiptap/pm/state'
import type { EditorView } from '@tiptap/pm/view'
import { toast } from 'react-toastify'
import { ALLOWED_IMAGE_ACCEPT, ALLOWED_IMAGE_TYPES } from '../../utils/imageUpload'

interface RichTextEditorProps {
  value: string
  onChange: (html: string) => void
}

/** Ảnh dán vào mô tả được nhúng thẳng dưới dạng data URL nên nằm luôn trong chuỗi
 *  HTML gửi lên API — giới hạn chặt hơn ảnh sản phẩm (5MB) để mô tả không phình
 *  tới mức vỡ giới hạn body. Khi backend có endpoint upload trả URL thì chỉ cần
 *  thay `readAsDataUrl` bằng lời gọi upload đó, phần còn lại giữ nguyên. */
const MAX_INLINE_IMAGE_MB = 2

// Khai báo ở cấp module: useEditor so sánh mảng extensions theo tham chiếu, tạo
// mới mỗi lần render sẽ khiến nó gọi setOptions() lại sau từng phím gõ.
// allowBase64 cần cho cả hai chiều: chèn ảnh mới và parse lại mô tả đã lưu.
const EXTENSIONS = [
  StarterKit,
  Placeholder.configure({ placeholder: 'Mô tả sản phẩm...' }),
  Image.configure({ allowBase64: true }),
]

function imageFilesFrom(data: DataTransfer | null): File[] {
  if (!data) return []
  // Một số nguồn copy chỉ điền `items`, để `files` rỗng.
  const files = data.files.length
    ? Array.from(data.files)
    : Array.from(data.items)
        .filter((item) => item.kind === 'file')
        .map((item) => item.getAsFile())
        .filter((file): file is File => file !== null)
  return files.filter((file) => file.type.startsWith('image/'))
}

function readAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result))
    reader.onerror = () => reject(reader.error)
    reader.readAsDataURL(file)
  })
}

/** Đọc song song rồi chèn tuần tự: các lần đọc file độc lập nhau, chỉ khâu chèn mới
 *  cần đúng thứ tự vì replaceSelectionWith đẩy con trỏ ra sau ảnh vừa chèn.
 *  Đặt con trỏ về `dropPos` trước để thả ảnh đúng chỗ. */
async function insertImages(view: EditorView, files: File[], dropPos?: number) {
  if (dropPos !== undefined) {
    const selection = TextSelection.near(view.state.doc.resolve(dropPos))
    view.dispatch(view.state.tr.setSelection(selection))
  }

  const accepted = files.filter((file) => {
    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      toast.error('Ảnh trong mô tả chỉ chấp nhận JPG, PNG, WebP')
      return false
    }
    if (file.size > MAX_INLINE_IMAGE_MB * 1024 * 1024) {
      toast.error(`Ảnh trong mô tả không được vượt quá ${MAX_INLINE_IMAGE_MB}MB`)
      return false
    }
    return true
  })

  const images = await Promise.all(
    accepted.map((file) =>
      readAsDataUrl(file)
        .then((src) => ({ src, alt: file.name }))
        .catch(() => null),
    ),
  )

  for (const image of images) {
    if (!image) {
      toast.error('Không đọc được ảnh vừa dán')
      continue
    }
    const node = view.state.schema.nodes.image.create(image)
    view.dispatch(view.state.tr.replaceSelectionWith(node))
  }
}

// Cũng ở cấp module vì hai handler không phụ thuộc props — xem chú thích EXTENSIONS.
const EDITOR_PROPS = {
  handlePaste: (view: EditorView, event: ClipboardEvent) => {
    const files = imageFilesFrom(event.clipboardData)
    if (!files.length) return false // không phải ảnh: để TipTap dán text/HTML như cũ
    event.preventDefault()
    void insertImages(view, files)
    return true
  },
  handleDrop: (view: EditorView, event: DragEvent, _slice: unknown, moved: boolean) => {
    if (moved) return false // kéo-thả nội dung có sẵn trong chính editor
    const files = imageFilesFrom(event.dataTransfer)
    if (!files.length) return false
    event.preventDefault()
    const pos = view.posAtCoords({ left: event.clientX, top: event.clientY })?.pos
    void insertImages(view, files, pos)
    return true
  },
}

interface ToolbarButtonProps {
  active: boolean
  onClick: () => void
  label: string
  title: string
}

function ToolbarButton({ active, onClick, label, title }: ToolbarButtonProps) {
  return (
    <button
      type="button"
      className={`pf-editor-btn ${active ? 'is-active' : ''}`}
      onMouseDown={(e) => e.preventDefault()}
      onClick={onClick}
      title={title}
    >
      {label}
    </button>
  )
}

export default function RichTextEditor({ value, onChange }: RichTextEditorProps) {
  // HTML lần cuối chính editor phát ra — dùng để nhận biết `value` mới đến từ
  // bên ngoài hay chỉ là tiếng vọng của phím vừa gõ, khỏi serialize lại lần hai.
  const lastEmittedRef = useRef(value)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const editor = useEditor({
    extensions: EXTENSIONS,
    editorProps: EDITOR_PROPS,
    content: value,
    onUpdate: ({ editor: e }) => {
      const html = e.getHTML()
      lastEmittedRef.current = html
      onChange(html)
    },
  })

  // Nạp lại nội dung khi value đổi từ bên ngoài (ví dụ tải xong sản phẩm cần sửa).
  useEffect(() => {
    if (!editor || value === lastEmittedRef.current) return
    lastEmittedRef.current = value
    editor.commands.setContent(value, { emitUpdate: false })
  }, [value, editor])

  if (!editor) return null

  const pickImages = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files ?? [])
    // Xoá value để chọn lại đúng file vừa rồi vẫn kích hoạt onChange.
    event.target.value = ''
    if (!files.length) return
    editor.commands.focus()
    await insertImages(editor.view, files)
  }

  const insertImageUrl = () => {
    const url = window.prompt('Nhập URL ảnh:')?.trim()
    if (!url) return
    // Chỉ nhận http(s): chặn javascript:/data: lọt vào mô tả rồi render ở storefront.
    if (!/^https?:\/\//i.test(url)) {
      toast.error('URL ảnh phải bắt đầu bằng http:// hoặc https://')
      return
    }
    editor.chain().focus().setImage({ src: url }).run()
  }

  // StarterKit đã đăng ký sẵn link/underline nên không cần cài thêm extension.
  const toggleLink = () => {
    if (editor.isActive('link')) {
      editor.chain().focus().unsetLink().run()
      return
    }

    const url = window.prompt('Nhập URL liên kết:')?.trim()
    if (!url) return
    if (!/^https?:\/\//i.test(url)) {
      toast.error('URL liên kết phải bắt đầu bằng http:// hoặc https://')
      return
    }

    // Chưa bôi đen chữ nào thì chèn chính URL làm phần chữ hiển thị, nếu không
    // setLink sẽ đánh dấu một vùng rỗng và người dùng thấy như không có gì xảy ra.
    if (editor.state.selection.empty) {
      editor
        .chain()
        .focus()
        .insertContent({ type: 'text', text: url, marks: [{ type: 'link', attrs: { href: url } }] })
        .run()
      return
    }
    editor.chain().focus().extendMarkRange('link').setLink({ href: url }).run()
  }

  return (
    <div className="pf-editor">
      <div className="pf-editor-toolbar">
        <ToolbarButton active={editor.isActive('bold')} onClick={() => editor.chain().focus().toggleBold().run()} label="B" title="Đậm" />
        <ToolbarButton active={editor.isActive('italic')} onClick={() => editor.chain().focus().toggleItalic().run()} label="I" title="Nghiêng" />
        <ToolbarButton
          active={editor.isActive('underline')}
          onClick={() => editor.chain().focus().toggleUnderline().run()}
          label="U"
          title="Gạch chân"
        />
        <ToolbarButton
          active={editor.isActive('strike')}
          onClick={() => editor.chain().focus().toggleStrike().run()}
          label="S"
          title="Gạch ngang"
        />
        <span className="pf-editor-sep" />
        <ToolbarButton
          active={editor.isActive('heading', { level: 3 })}
          onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
          label="H"
          title="Tiêu đề"
        />
        <ToolbarButton
          active={editor.isActive('bulletList')}
          onClick={() => editor.chain().focus().toggleBulletList().run()}
          label="•"
          title="Danh sách"
        />
        <ToolbarButton
          active={editor.isActive('orderedList')}
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
          label="1."
          title="Danh sách số"
        />
        <ToolbarButton
          active={editor.isActive('blockquote')}
          onClick={() => editor.chain().focus().toggleBlockquote().run()}
          label="❝"
          title="Trích dẫn"
        />
        <ToolbarButton
          active={editor.isActive('link')}
          onClick={toggleLink}
          label="🔗"
          title={editor.isActive('link') ? 'Bỏ liên kết' : 'Chèn liên kết'}
        />
        <span className="pf-editor-sep" />
        <ToolbarButton
          active={editor.isActive('image')}
          onClick={() => fileInputRef.current?.click()}
          label="🖼"
          title="Chèn ảnh từ máy"
        />
        <ToolbarButton active={false} onClick={insertImageUrl} label="URL" title="Chèn ảnh từ URL" />
      </div>
      <input
        ref={fileInputRef}
        type="file"
        accept={ALLOWED_IMAGE_ACCEPT}
        multiple
        hidden
        onChange={pickImages}
      />
      <EditorContent editor={editor} className="pf-editor-content" />
    </div>
  )
}
