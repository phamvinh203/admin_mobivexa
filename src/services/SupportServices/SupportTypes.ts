/** Hợp đồng ghim cứng với be_mobivexa — src/types/support.type.ts. */

export type SupportTicketStatus = 'OPEN' | 'IN_PROGRESS' | 'CLOSED'
export type SupportSender = 'CUSTOMER' | 'STAFF' | 'SYSTEM'

export interface SupportMessage {
  id: string
  sender: SupportSender
  senderName: string
  content: string
  createdAt: string
}

export interface SupportTicket {
  id: string
  status: SupportTicketStatus
  customerName: string
  claimedByName: string | null
  closedAt: string | null
  createdAt: string
  updatedAt: string
  messages: SupportMessage[]
}

export interface AdminSupportTicketListItem {
  id: string
  status: SupportTicketStatus
  customerName: string
  claimedByName: string | null
  createdAt: string
  updatedAt: string
  lastMessage: {
    sender: SupportSender
    senderName: string
    content: string
    createdAt: string
  } | null
}

export interface AdminSupportTicketCounts {
  open: number
  inProgress: number
  closed: number
}

export interface AdminSupportTicketListDto {
  tickets: AdminSupportTicketListItem[]
  counts: AdminSupportTicketCounts
}
