import { http } from '@/shared/api/http-client'
import type { ChatMessage, SendMessageInput, SendMessageResponse } from '@/features/chat/types'

export const messagesQueryKey = (chatId: string) => ['chat', chatId, 'messages'] as const

export const chatApi = {
	getMessages: (chatId: string, signal?: AbortSignal) =>
		http.get<ChatMessage[]>(`/chat/${encodeURIComponent(chatId)}/messages`, { signal }),
	sendMessage: (chatId: string, { content, fileIds }: SendMessageInput) =>
		http.post<SendMessageResponse>('/chat/message', {
			chat_id: chatId,
			content,
			file_ids: fileIds,
		}),
}
