import { useQuery } from '@tanstack/react-query'
import { chatApi, messagesQueryKey } from '@/features/chat/api/chat.api'

export function useMessages(chatId: string) {
	return useQuery({
		queryKey: messagesQueryKey(chatId),
		queryFn: ({ signal }) => chatApi.getMessages(chatId, signal),
	})
}
