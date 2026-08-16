export type BannerPosition = 'HERO' | 'LEFT' | 'RIGHT' | 'HORIZONTAL'

export const BANNER_POSITION_LABEL: Record<BannerPosition, string> = {
  HERO: 'Banner chính (full-width đầu trang)',
  LEFT: 'Banner bên trái',
  RIGHT: 'Banner bên phải',
  HORIZONTAL: 'Banner ngang dài',
}

export const ALL_BANNER_POSITIONS = Object.keys(BANNER_POSITION_LABEL) as BannerPosition[]

export interface Banner {
  id: string
  imageUrl: string
  imagePublicId: string
  alt: string
  href: string
  description: string | null
  position: BannerPosition
  isActive: boolean
  sortOrder: number
  createdAt: string
  updatedAt: string
}

export interface BannerListParams {
  position?: BannerPosition
}

export interface BannerListResponse {
  banners: Banner[]
}

export interface BannerFormValues {
  alt: string
  href?: string
  description?: string
  position?: BannerPosition
  isActive?: boolean
  sortOrder?: number
  image?: File | null
}

export interface BannerMutationResponse {
  message: string
  banner: Banner
}

export interface DeleteBannerResponse {
  message: string
}
