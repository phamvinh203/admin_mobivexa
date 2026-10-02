export interface BlogTag {
  id: string
  name: string
  slug: string
  createdAt: string
  /** Chỉ có ở endpoint admin — `posts` chỉ đếm bài CHƯA xoá mềm. */
  _count?: { posts: number }
}

export interface BlogTagListResponse {
  tags: BlogTag[]
}

export interface BlogTagFormValues {
  name: string
  slug?: string
}

export interface BlogTagMutationResponse {
  message: string
  tag: BlogTag
}

export interface MessageResponse {
  message: string
}
