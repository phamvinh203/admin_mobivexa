import { Chip } from '@mui/material'
import { BLOG_STATUS_LABEL, type BlogPostStatus } from '../../services/BlogPostServices/BlogPostTypes'

const COLOR: Record<BlogPostStatus, 'default' | 'warning' | 'success'> = {
  DRAFT: 'default',
  SCHEDULED: 'warning',
  PUBLISHED: 'success',
  ARCHIVED: 'default',
}

export default function BlogStatusChip({ status }: { status: BlogPostStatus }) {
  return (
    <Chip
      size="small"
      variant={status === 'PUBLISHED' || status === 'SCHEDULED' ? 'filled' : 'outlined'}
      color={COLOR[status]}
      label={BLOG_STATUS_LABEL[status]}
    />
  )
}
