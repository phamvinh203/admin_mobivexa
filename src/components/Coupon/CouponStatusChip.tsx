import { Chip } from '@mui/material'
import { chipTone, lookupTone } from '../common/chipTone'
import { COUPON_STATUS_META, classifyCoupon } from './couponStatus'
import type { Coupon } from '../../services/CouponServices/CouponTypes'

export default function CouponStatusChip({ coupon }: { coupon: Coupon }) {
  const tone = lookupTone(COUPON_STATUS_META, classifyCoupon(coupon))
  return <Chip size="small" label={tone.label} sx={chipTone(tone)} />
}
