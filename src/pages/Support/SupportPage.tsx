import { useEffect, useRef, useState } from 'react'
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  Alert,
  Box,
  Button,
  Chip,
  Container,
  Divider,
  IconButton,
  List,
  ListItemButton,
  Paper,
  Stack,
  Tab,
  Tabs,
  TextField,
  Tooltip,
  Typography,
} from '@mui/material'
import SendRoundedIcon from '@mui/icons-material/SendRounded'
import SupportAgentRoundedIcon from '@mui/icons-material/SupportAgentRounded'
import CheckCircleRoundedIcon from '@mui/icons-material/CheckCircleRounded'
import ForumRoundedIcon from '@mui/icons-material/ForumRounded'
import { BRAND } from '../../config/brand'
import { formatDateTime } from '../../utils/date'
import { getApiErrorMessage } from '../../utils/apiError'
import Loading from '../../components/common/Loading'
import {
  claimSupportTicket,
  closeSupportTicket,
  getSupportTicket,
  getSupportTickets,
  sendSupportTicketMessage,
} from '../../services/SupportServices/SupportServices'
import type {
  AdminSupportTicketListItem,
  SupportMessage,
  SupportTicket,
  SupportTicketStatus,
} from '../../services/SupportServices/SupportTypes'

type StatusFilter = SupportTicketStatus | 'ALL'

/** Màu/label trạng thái — chỉ 3 trạng thái, định nghĩa tại chỗ cho khỏi thêm file. */
const STATUS_META: Record<SupportTicketStatus, { label: string; color: 'warning' | 'primary' | 'default' }> = {
  OPEN: { label: 'Đang chờ', color: 'warning' },
  IN_PROGRESS: { label: 'Đang hỗ trợ', color: 'primary' },
  CLOSED: { label: 'Đã đóng', color: 'default' },
}

const FILTERS: Array<{ value: StatusFilter; label: string }> = [
  { value: 'ALL', label: 'Tất cả' },
  { value: 'OPEN', label: 'Chờ nhận' },
  { value: 'IN_PROGRESS', label: 'Đang hỗ trợ' },
  { value: 'CLOSED', label: 'Đã đóng' },
]

export default function SupportPage() {
  const queryClient = useQueryClient()
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('ALL')
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [draft, setDraft] = useState('')
  const [actionError, setActionError] = useState<string | null>(null)

  // Queue poll 5s: ticket mới của khách hiện ra mà staff không phải F5 — đây là
  // "realtime" v1 theo đề xuất #2 (polling, không websocket). keepPreviousData như
  // mọi list page khác: đổi tab lọc giữ danh sách cũ thay vì flash Loading.
  const listQuery = useQuery({
    queryKey: ['support-tickets', statusFilter],
    queryFn: () => getSupportTickets(statusFilter === 'ALL' ? undefined : statusFilter),
    refetchInterval: 5000,
    placeholderData: keepPreviousData,
  })

  // Phiên đã CLOSED thì dừng poll — khách không nhắn được nữa, không có tin mới.
  const detailQuery = useQuery({
    queryKey: ['support-ticket', selectedId],
    queryFn: () => getSupportTicket(selectedId as string),
    enabled: selectedId !== null,
    refetchInterval: (query) => (query.state.data?.status === 'CLOSED' ? false : 3000),
  })

  const refreshList = () => queryClient.invalidateQueries({ queryKey: ['support-tickets'] })

  // onSuccess nhận ticket mới từ BE — setQueryData là hiện ngay kết quả, invalidate
  // list để badge trạng thái/cột "tin cuối" bắt kịp (list tự poll 5s nên cũng tự lành).
  // Lỗi đi qua getApiErrorMessage để lấy message tiếng Việt BE trả — 409 "Nhân viên X
  // đã nhận phiên này" là thông báo quan trọng nhất của trang queue.
  const claimMutation = useMutation({
    mutationFn: claimSupportTicket,
    onSuccess: (ticket) => {
      setActionError(null)
      queryClient.setQueryData(['support-ticket', ticket.id], ticket)
      refreshList()
    },
    onError: (err: unknown) => setActionError(getApiErrorMessage(err, 'Nhận phiên thất bại. Vui lòng thử lại.')),
  })
  const sendMutation = useMutation({
    mutationFn: (payload: { id: string; content: string }) => sendSupportTicketMessage(payload.id, payload.content),
    onSuccess: (ticket) => {
      setActionError(null)
      queryClient.setQueryData(['support-ticket', ticket.id], ticket)
      refreshList()
    },
    onError: (err: unknown) => setActionError(getApiErrorMessage(err, 'Không gửi được tin nhắn. Vui lòng thử lại.')),
  })
  const closeMutation = useMutation({
    mutationFn: closeSupportTicket,
    onSuccess: (ticket) => {
      setActionError(null)
      queryClient.setQueryData(['support-ticket', ticket.id], ticket)
      refreshList()
    },
    onError: (err: unknown) => setActionError(getApiErrorMessage(err, 'Đóng phiên thất bại. Vui lòng thử lại.')),
  })

  const tickets = listQuery.data?.tickets ?? []
  const counts = listQuery.data?.counts
  const ticket = detailQuery.data ?? null
  const isBusy = claimMutation.isPending || sendMutation.isPending || closeMutation.isPending

  const handleSend = () => {
    if (!ticket || draft.trim() === '') return
    // Xoá draft NGAY khi bấm gửi (optimistic) thay vì trong onSuccess muộn — staff
    // đổi sang phiên khác và gõ dở trong vòng 1 RTT sẽ không bị xoá oan.
    const content = draft
    setDraft('')
    sendMutation.mutate({ id: ticket.id, content })
  }

  return (
    <Container maxWidth="xl" sx={{ py: 3 }}>
      <Stack direction="row" sx={{ mb: 2, flexWrap: 'wrap', gap: 1, alignItems: 'center', justifyContent: 'space-between' }}>
        <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
          <SupportAgentRoundedIcon sx={{ color: BRAND.teal }} />
          <Typography variant="h6" sx={{ fontWeight: 700 }}>
            Chat hỗ trợ
          </Typography>
        </Stack>
        {counts && (
          <Stack direction="row" spacing={1}>
            <Chip size="small" color="warning" label={`${counts.open} chờ nhận`} />
            <Chip size="small" color="primary" label={`${counts.inProgress} đang hỗ trợ`} />
            <Chip size="small" label={`${counts.closed} đã đóng`} />
          </Stack>
        )}
      </Stack>

      <Box sx={{ display: 'flex', gap: 2, alignItems: 'stretch' }}>
        {/* ─── Cột trái: hàng đợi ─── */}
        <Paper sx={{ width: 340, flexShrink: 0, display: 'flex', flexDirection: 'column' }} variant="outlined">
          <Tabs
            value={statusFilter}
            onChange={(_, value: StatusFilter) => setStatusFilter(value)}
            variant="fullWidth"
            sx={{ borderBottom: '1px solid', borderColor: 'divider' }}
          >
            {FILTERS.map((f) => (
              <Tab key={f.value} value={f.value} label={f.label} sx={{ minHeight: 48, fontSize: 13 }} />
            ))}
          </Tabs>

          {listQuery.isLoading ? (
            <Loading fullScreen={false} />
          ) : listQuery.isError ? (
            <Alert severity="error" sx={{ m: 1.5 }}>
              Không tải được danh sách phiên.
            </Alert>
          ) : tickets.length === 0 ? (
            <Box sx={{ p: 4, textAlign: 'center', color: 'text.secondary' }}>
              <ForumRoundedIcon sx={{ fontSize: 40, color: 'text.disabled' }} />
              <Typography variant="body2" sx={{ mt: 1 }}>
                Không có phiên nào ở trạng thái này.
              </Typography>
            </Box>
          ) : (
            <List disablePadding sx={{ overflowY: 'auto', flex: 1 }}>
              {tickets.map((item) => (
                <TicketRow
                  key={item.id}
                  item={item}
                  selected={item.id === selectedId}
                  onSelect={() => {
                    setSelectedId(item.id)
                    setActionError(null)
                    setDraft('')
                  }}
                />
              ))}
            </List>
          )}
        </Paper>

        {/* ─── Cột phải: khung hội thoại ─── */}
        <Paper sx={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', minHeight: 520 }} variant="outlined">
          {selectedId === null ? (
            <EmptyHint />
          ) : detailQuery.isPending ? (
            // Chưa có data của phiên đang chọn — Loading thay vì EmptyHint (EmptyHint
            // ở đây là nói dối UI: row bên trái đang selected mà khung phải bảo "chọn đi").
            <Loading fullScreen={false} />
          ) : detailQuery.isError ? (
            <Box sx={{ m: 'auto', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1.5, maxWidth: 320 }}>
              <Alert severity="error">Không tải được phiên này — có thể vừa bị xoá hoặc mất kết nối.</Alert>
              <Button variant="outlined" size="small" onClick={() => detailQuery.refetch()}>
                Thử lại
              </Button>
            </Box>
          ) : ticket ? (
            <Conversation
              ticket={ticket}
              draft={draft}
              onDraftChange={setDraft}
              onSend={handleSend}
              onClaim={() => claimMutation.mutate(ticket.id)}
              onClose={() => closeMutation.mutate(ticket.id)}
              isBusy={isBusy}
              isSending={sendMutation.isPending}
            />
          ) : null}

          {actionError && (
            <Alert severity="error" sx={{ m: 1.5 }} onClose={() => setActionError(null)}>
              {actionError}
            </Alert>
          )}
        </Paper>
      </Box>
    </Container>
  )
}

function TicketRow({ item, selected, onSelect }: { item: AdminSupportTicketListItem; selected: boolean; onSelect: () => void }) {
  const meta = STATUS_META[item.status]
  return (
    <ListItemButton onClick={onSelect} selected={selected} divider>
      <Box sx={{ width: '100%', minWidth: 0 }}>
        <Stack direction="row" sx={{ gap: 1, alignItems: 'center', justifyContent: 'space-between' }}>
          <Typography variant="subtitle2" noWrap>
            {item.customerName}
          </Typography>
          <Chip size="small" color={meta.color} label={meta.label} sx={{ height: 22, fontSize: 11 }} />
        </Stack>
        <Typography variant="body2" noWrap sx={{ color: 'text.secondary' }}>
          {item.lastMessage ? (item.lastMessage.sender === 'CUSTOMER' ? '' : `${item.lastMessage.senderName}: `) + item.lastMessage.content : '(không có nội dung)'}
        </Typography>
        <Typography variant="caption" sx={{ color: 'text.disabled' }}>
          {formatDateTime(item.createdAt)}
          {item.claimedByName ? ` · ${item.claimedByName}` : ''}
        </Typography>
      </Box>
    </ListItemButton>
  )
}

function EmptyHint() {
  return (
    <Box sx={{ m: 'auto', textAlign: 'center', color: 'text.secondary', maxWidth: 320 }}>
      <SupportAgentRoundedIcon sx={{ fontSize: 48, color: 'text.disabled' }} />
      <Typography variant="subtitle2" sx={{ mt: 1 }}>
        Chọn một phiên ở danh sách bên trái
      </Typography>
      <Typography variant="body2" sx={{ mt: 0.5 }}>
        Phiên mới của khách (khách bấm “Kết nối nhân viên” trên web) sẽ tự xuất hiện trong vài giây.
      </Typography>
    </Box>
  )
}

function Conversation({
  ticket,
  draft,
  onDraftChange,
  onSend,
  onClaim,
  onClose,
  isBusy,
  isSending,
}: {
  ticket: SupportTicket
  draft: string
  onDraftChange: (value: string) => void
  onSend: () => void
  onClaim: () => void
  onClose: () => void
  isBusy: boolean
  isSending: boolean
}) {
  const isClosed = ticket.status === 'CLOSED'

  // Tự cuộn xuống tin mới nhất — chỉ khi staff đang ở gần đáy (đang theo dõi hội
  // thoại); đang lướt đọc lại lịch sử thì không giật trang.
  const threadRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const thread = threadRef.current
    if (!thread) return
    const nearBottom = thread.scrollHeight - thread.scrollTop - thread.clientHeight < 120
    if (nearBottom) thread.scrollTop = thread.scrollHeight
  }, [ticket.messages.length, ticket.id])

  return (
    <>
      {/* Header: thông tin khách + hành động nhận/đóng phiên */}
      <Box sx={{ px: 2, py: 1.5, borderBottom: '1px solid', borderColor: 'divider' }}>
        <Stack direction="row" sx={{ flexWrap: 'wrap', gap: 1, alignItems: 'center', justifyContent: 'space-between' }}>
          <Box sx={{ minWidth: 0 }}>
            <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
              <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
                {ticket.customerName}
              </Typography>
              <Chip size="small" color={STATUS_META[ticket.status].color} label={STATUS_META[ticket.status].label} />
            </Stack>
            <Typography variant="caption" sx={{ color: 'text.secondary' }}>
              Tạo {formatDateTime(ticket.createdAt)}
              {ticket.claimedByName ? ` · đang phụ trách: ${ticket.claimedByName}` : ''}
            </Typography>
          </Box>
          <Stack direction="row" spacing={1}>
            {ticket.status === 'OPEN' && (
              <Tooltip title="Nhận phiên để báo khách rằng bạn đã vào hỗ trợ">
                <Button variant="contained" size="small" startIcon={<SupportAgentRoundedIcon />} onClick={onClaim} disabled={isBusy} sx={{ bgcolor: BRAND.teal, '&:hover': { bgcolor: BRAND.tealHover } }}>
                  Nhận hỗ trợ
                </Button>
              </Tooltip>
            )}
            {!isClosed && (
              <Tooltip title="Kết thúc phiên — khách sẽ không nhắn được nữa">
                <Button variant="outlined" size="small" color="inherit" startIcon={<CheckCircleRoundedIcon />} onClick={onClose} disabled={isBusy}>
                  Đóng phiên
                </Button>
              </Tooltip>
            )}
          </Stack>
        </Stack>
      </Box>

      {/* Hội thoại */}
      <Box
        ref={threadRef}
        role="log"
        aria-live="polite"
        sx={{ flex: 1, minHeight: 0, overflowY: 'auto', px: 2, py: 2, display: 'flex', flexDirection: 'column', gap: 1.25 }}
      >
        {ticket.messages.map((message) => (
          <MessageRow key={message.id} message={message} />
        ))}
      </Box>

      <Divider />
      {/* Composer — phiên OPEN vẫn nhắn được: BE tự claim (nhắn là nhận) */}
      <Box sx={{ p: 1.5, display: 'flex', gap: 1, alignItems: 'flex-end' }}>
        <TextField
          placeholder={isClosed ? 'Phiên đã kết thúc' : `Trả lời ${ticket.customerName}…`}
          size="small"
          fullWidth
          multiline
          maxRows={4}
          disabled={isClosed}
          value={draft}
          onChange={(e) => onDraftChange(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              // Guard IME tiếng Việt — Enter chốt từ đang composition không được gửi
              if (e.nativeEvent.isComposing) return
              e.preventDefault()
              handleSendSafe(draft, isSending, onSend)
            }
          }}
        />
        <IconButton
          aria-label="Gửi tin nhắn"
          onClick={onSend}
          disabled={isClosed || isSending || draft.trim() === ''}
          sx={{ bgcolor: BRAND.teal, color: BRAND.ink, '&:hover': { bgcolor: BRAND.tealHover }, '&.Mui-disabled': { bgcolor: 'grey.200' } }}
        >
          <SendRoundedIcon fontSize="small" />
        </IconButton>
      </Box>
      {ticket.status === 'OPEN' && (
        <Typography variant="caption" sx={{ px: 1.5, pb: 1, display: 'block', color: 'text.disabled' }}>
          Trả lời luôn là đã nhận phiên — khách thấy tin trong tối đa 5 giây.
        </Typography>
      )}
    </>
  )
}

// Gõ Enter ở composer: hàm bọc để điều kiện dừng nằm ngoài JSX cho dễ đọc.
function handleSendSafe(draft: string, isSending: boolean, onSend: () => void) {
  if (draft.trim() !== '' && !isSending) onSend()
}

function MessageRow({ message }: { message: SupportMessage }) {
  if (message.sender === 'SYSTEM') {
    return (
      <Typography align="center" variant="caption" sx={{ color: 'text.disabled', px: 2 }}>
        {message.content}
      </Typography>
    )
  }

  const isCustomer = message.sender === 'CUSTOMER'
  return (
    <Box sx={{ display: 'flex', justifyContent: isCustomer ? 'flex-start' : 'flex-end' }}>
      <Box
        sx={{
          maxWidth: '72%',
          px: 1.5,
          py: 1,
          borderRadius: 2,
          borderBottomRightRadius: isCustomer ? 2 : 0.5,
          borderBottomLeftRadius: isCustomer ? 0.5 : 2,
          bgcolor: isCustomer ? 'grey.100' : `${BRAND.teal}1F`,
        }}
      >
        <Typography variant="caption" sx={{ display: 'block', fontWeight: 700, color: isCustomer ? 'text.secondary' : BRAND.teal }}>
          {message.senderName}
        </Typography>
        <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>
          {message.content}
        </Typography>
        <Typography variant="caption" sx={{ display: 'block', textAlign: 'right', color: 'text.disabled' }}>
          {formatDateTime(message.createdAt)}
        </Typography>
      </Box>
    </Box>
  )
}
