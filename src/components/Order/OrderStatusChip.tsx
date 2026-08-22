import { Chip } from '@mui/material'
import type { OrderStatus } from '../../services/OrderServices/OrderTypes'
import { chipTone, lookupTone } from '../common/chipTone'
import { ORDER_STATUS_META } from './orderStatus'

export default function OrderStatusChip({ status }: { status: OrderStatus }) {
  const tone = lookupTone(ORDER_STATUS_META, status)
  return <Chip size="small" label={tone.label} sx={chipTone(tone)} />
}
