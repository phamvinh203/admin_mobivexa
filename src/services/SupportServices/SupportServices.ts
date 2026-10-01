import axiosInstance from '../../config/axiosInstance'
import type { AdminSupportTicketListDto, SupportTicket, SupportTicketStatus } from './SupportTypes'

export async function getSupportTickets(status?: SupportTicketStatus): Promise<AdminSupportTicketListDto> {
  const { data } = await axiosInstance.get<AdminSupportTicketListDto>('/admin/support-tickets', {
    params: status ? { status } : undefined,
  })
  return data
}

export async function getSupportTicket(id: string): Promise<SupportTicket> {
  const { data } = await axiosInstance.get<SupportTicket>(`/admin/support-tickets/${id}`)
  return data
}

/** Nhận phiên (OPEN → IN_PROGRESS) — idempotent với phiên của chính mình. */
export async function claimSupportTicket(id: string): Promise<SupportTicket> {
  const { data } = await axiosInstance.post<SupportTicket>(`/admin/support-tickets/${id}/claim`)
  return data
}

/** Trả lời khách — BE tự claim nếu phiên còn OPEN (nhắn là nhận). */
export async function sendSupportTicketMessage(id: string, content: string): Promise<SupportTicket> {
  const { data } = await axiosInstance.post<SupportTicket>(`/admin/support-tickets/${id}/messages`, { content })
  return data
}

export async function closeSupportTicket(id: string): Promise<SupportTicket> {
  const { data } = await axiosInstance.post<SupportTicket>(`/admin/support-tickets/${id}/close`)
  return data
}
