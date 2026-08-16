import { Chip } from '@mui/material'
import { ROLE_LABEL, type ManagedUserRole } from '../../services/UserServices/UserTypes'
import { BRAND } from '../../config/brand'

const ROLE_COLOR: Record<ManagedUserRole, { bgcolor: string; color: string }> = {
  ADMIN: { bgcolor: 'rgba(0, 191, 166, 0.12)', color: BRAND.tealHover },
  STAFF: { bgcolor: 'rgba(16, 19, 22, 0.08)', color: BRAND.ink },
  CUSTOMER: { bgcolor: 'rgba(16, 19, 22, 0.06)', color: BRAND.slate },
}

export default function RoleChip({ role }: { role: ManagedUserRole }) {
  return (
    <Chip
      size="small"
      label={ROLE_LABEL[role]}
      sx={{ fontWeight: 600, ...ROLE_COLOR[role] }}
    />
  )
}
