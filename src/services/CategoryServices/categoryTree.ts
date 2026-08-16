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
  return result
}

/** Nhãn cho dropdown: thụt vào theo cấp để nhìn ra quan hệ cha/con.
 *  Dùng dấu gạch thay vì khoảng trắng vì thẻ <option> không giữ khoảng trắng đầu dòng. */
export function categoryOptionLabel({ depth, name }: CategoryNode): string {
  return depth === 0 ? name : `${'— '.repeat(depth)}${name}`
}
