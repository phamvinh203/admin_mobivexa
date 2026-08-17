import { Chip } from '@mui/material'
import type { ReviewStatus } from '../../services/ReviewServices/ReviewTypes'
import { chipTone } from '../common/chipTone'
import { REVIEW_STATUS_META } from './reviewStatus'

export default function ReviewStatusChip({ status }: { status: ReviewStatus }) {
  const tone = REVIEW_STATUS_META[status]
  return <Chip size="small" label={tone.label} sx={chipTone(tone)} />
}
