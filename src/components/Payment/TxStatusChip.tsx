import { Chip } from '@mui/material'
import type { SePayTxStatus } from '../../services/PaymentServices/PaymentTypes'
import { chipTone, lookupTone } from '../common/chipTone'
import { TX_STATUS_META } from './txStatus'

export default function TxStatusChip({ status }: { status: SePayTxStatus }) {
  const tone = lookupTone(TX_STATUS_META, status)
  return <Chip size="small" label={tone.label} sx={chipTone(tone)} />
}
