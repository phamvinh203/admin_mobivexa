import type { BlogCategory } from './BlogCategoryTypes'

// Cùng thuật toán với services/CategoryServices/categoryTree.ts (danh mục sản
// phẩm) — giữ bản sao riêng ở đây thay vì import chéo sang feature khác, để sửa
// danh mục bài viết không bao giờ đụng tới code danh mục sản phẩm đang chạy.
export interface BlogCategoryNode extends BlogCategory {
  depth: number
}

/** Xếp danh mục theo thứ tự cây: mỗi danh mục con nằm ngay sau cha của nó, kèm
 *  `depth` để bên hiển thị biết thụt vào bao nhiêu cấp. */
export function flattenBlogCategoryTree(categories: BlogCategory[]): BlogCategoryNode[] {
  const byParent = new Map<string | null, BlogCategory[]>()
  for (const category of categories) {
    const key = category.parentId ?? null
    const siblings = byParent.get(key) ?? []
    siblings.push(category)
    byParent.set(key, siblings)
  }

  const result: BlogCategoryNode[] = []
  const walk = (parentId: string | null, depth: number) => {
    for (const category of byParent.get(parentId) ?? []) {
      result.push({ ...category, depth })
      walk(category.id, depth + 1)
    }
  }
  walk(null, 0)

  // Danh mục không tới được từ gốc (parentId trỏ vào bản ghi đã mất) vẫn phải hiện
  // ra — rơi khỏi bảng thì admin không còn đường nào sửa lại chúng.
  if (result.length < categories.length) {
    const shown = new Set(result.map((node) => node.id))
    for (const category of categories) {
      if (!shown.has(category.id)) result.push({ ...category, depth: 0 })
    }
  }

  return result
}

/** Id của `rootId` và toàn bộ nhánh con bên dưới nó — loại khỏi dropdown "danh
 *  mục cha" để tránh chọn con cháu của chính mình (tạo chu trình). */
export function blogCategorySubtreeIds(categories: BlogCategory[], rootId: string): Set<string> {
  const childrenOf = new Map<string, string[]>()
  for (const category of categories) {
    if (!category.parentId) continue
    childrenOf.set(category.parentId, [...(childrenOf.get(category.parentId) ?? []), category.id])
  }

  const ids = new Set<string>()
  const stack = [rootId]
  while (stack.length > 0) {
    const id = stack.pop() as string
    if (ids.has(id)) continue
    ids.add(id)
    stack.push(...(childrenOf.get(id) ?? []))
  }
  return ids
}

/** Nhãn cho dropdown: thụt vào theo cấp để nhìn ra quan hệ cha/con. */
export function blogCategoryOptionLabel({ depth, name }: BlogCategoryNode): string {
  return depth === 0 ? name : `${'— '.repeat(depth)}${name}`
}
