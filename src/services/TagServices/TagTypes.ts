export interface TagCounts {
  productTags: number
}

export interface Tag {
  id: string
  name: string
  slug: string
  _count: TagCounts
}

export interface TagListResponse {
  tags: Tag[]
}

export interface CreateTagPayload {
  name: string
  slug?: string
}

export interface TagMutationResponse {
  message: string
  tag: Tag
}

export interface DeleteTagResponse {
  message: string
}
