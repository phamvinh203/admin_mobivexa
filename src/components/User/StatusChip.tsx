import { Chip } from '@mui/material'

export default function StatusChip({ active }: { active: boolean }) {
  return (
    <Chip
      size="small"
      variant={active ? 'filled' : 'outlined'}
      color={active ? 'success' : 'default'}
      label={active ? 'Đang hoạt động' : 'Đã khoá'}
    />
  )
}
