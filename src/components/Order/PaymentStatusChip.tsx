import { Chip } from '@mui/material'
import type { PaymentStatus } from '../../services/OrderServices/OrderTypes'
import { chipTone, lookupTone } from '../common/chipTone'
import { PAYMENT_STATUS_META } from './orderStatus'

export default function PaymentStatusChip({ status }: { status: PaymentStatus }) {
  const tone = lookupTone(PAYMENT_STATUS_META, status)
  return <Chip size="small" label={tone.label} sx={chipTone(tone)} />
}
