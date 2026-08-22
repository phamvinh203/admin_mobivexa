import type { Category } from './CategoryTypes'

export interface CategoryNode extends Category {
  depth: number
}

/** Xếp danh mục theo thứ tự cây: mỗi danh mục con nằm ngay sau cha của nó,
 *  kèm `depth` để bên hiển thị biết thụt vào bao nhiêu cấp. */
export function flattenTree(categories: Category[]): CategoryNode[] {
  const byParent = new Map<string | null, Category[]>()
  for (const category of categories) {
    const key = category.parentId ?? null
    const siblings = byParent.get(key) ?? []
    siblings.push(category)
    byParent.set(key, siblings)
  }

  const result: CategoryNode[] = []
  const walk = (parentId: string | null, depth: number) => {
    for (const category of byParent.get(parentId) ?? []) {
      result.push({ ...category, depth })
      walk(category.id, depth + 1)
    }
  }
  walk(null, 0)

  // Danh mục không tới được từ gốc — parentId trỏ vào bản ghi đã mất, hoặc dữ liệu
  // cũ còn sót chu trình cha/con — vẫn phải hiện ra. Rơi khỏi bảng thì admin không
  // còn đường nào sửa lại chúng.
  if (result.length < categories.length) {
    const shown = new Set(result.map((node) => node.id))
    for (const category of categories) {
      if (!shown.has(category.id)) result.push({ ...category, depth: 0 })
    }
  }

  return result
}

/** Id của `rootId` và toàn bộ nhánh con bên dưới nó. Dùng để loại khỏi dropdown
 *  "danh mục cha": chọn con cháu của chính mình sẽ tạo chu trình. */
export function subtreeIds(categories: Category[], rootId: string): Set<string> {
  const childrenOf = new Map<string, string[]>()
  for (const category of categories) {
    if (!category.parentId) continue
    childrenOf.set(category.parentId, [...(childrenOf.get(category.parentId) ?? []), category.id])
  }

  const ids = new Set<string>()
  const stack = [rootId]
  while (stack.length > 0) {
    const id = stack.pop() as string
    if (ids.has(id)) continue // dữ liệu lỗi có chu trình cũng không làm treo vòng lặp
    ids.add(id)
    stack.push(...(childrenOf.get(id) ?? []))
  }
  return ids
}

/** Nhãn cho dropdown: thụt vào theo cấp để nhìn ra quan hệ cha/con.
 *  Dùng dấu gạch thay vì khoảng trắng vì thẻ <option> không giữ khoảng trắng đầu dòng. */
export function categoryOptionLabel({ depth, name }: CategoryNode): string {
  return depth === 0 ? name : `${'— '.repeat(depth)}${name}`
}
