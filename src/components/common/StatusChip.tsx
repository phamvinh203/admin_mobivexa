import { Chip } from '@mui/material'

interface StatusChipProps {
  active: boolean
  activeLabel?: string
  inactiveLabel?: string
}

export default function StatusChip({
  active,
  activeLabel = 'Đang hoạt động',
  inactiveLabel = 'Ngừng hoạt động',
}: StatusChipProps) {
  return (
    <Chip
      size="small"
      variant={active ? 'filled' : 'outlined'}
      color={active ? 'success' : 'default'}
      label={active ? activeLabel : inactiveLabel}
    />
  )
}
