import { Chip } from '@mui/material'

interface StatusChipProps {
  active: boolean
  inactiveLabel?: string
}

export default function StatusChip({ active, inactiveLabel = 'Ngừng hoạt động' }: StatusChipProps) {
  return (
    <Chip
      size="small"
      variant={active ? 'filled' : 'outlined'}
      color={active ? 'success' : 'default'}
      label={active ? 'Đang hoạt động' : inactiveLabel}
    />
  )
}
