import { useMutation, useQueryClient } from '@tanstack/react-query'
import { chatApi, messagesQueryKey } from '@/features/chat/api/chat.api'
import type { ChatMessage, SendMessageInput } from '@/features/chat/types'

function createTemporaryId() {
	return `temp-${Date.now()}-${Math.random().toString(36).slice(2)}`
}

export function useSendMessage(chatId: string) {
	const queryClient = useQueryClient()
	const queryKey = messagesQueryKey(chatId)

	const removeMessage = (id: string) =>
		queryClient.setQueryData<ChatMessage[]>(queryKey, (messages = []) =>
			messages.filter((message) => message.id !== id)
		)

	return useMutation({
		mutationFn: (input: SendMessageInput) => chatApi.sendMessage(chatId, input),
		onMutate: async ({ content }) => {
			await queryClient.cancelQueries({ queryKey })
			const optimisticMessage: ChatMessage = {
				id: createTemporaryId(),
				role: 'user',
				content,
				created_at: new Date().toISOString(),
			}
			queryClient.setQueryData<ChatMessage[]>(queryKey, (messages = []) => [
				...messages,
				optimisticMessage,
			])
			return { optimisticId: optimisticMessage.id }
		},
		onError: (_error, _input, result) => {
			if (result) removeMessage(result.optimisticId)
		},
		onSuccess: ({ user_message, ai_response }, _input, { optimisticId }) => {
			queryClient.setQueryData<ChatMessage[]>(queryKey, (messages = []) => [
				...messages.filter((message) => message.id !== optimisticId),
				user_message,
				ai_response,
			])
		},
	})
}
