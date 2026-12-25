import { useState } from 'react'
import { useMutation } from '@tanstack/react-query'
import { chatApi } from '@/features/chat/api/chat.api'
import { CHAT_ID_STORAGE_KEY } from '@/features/chat/constants'

export function useChatId() {
	const [chatId, setChatId] = useState(() => localStorage.getItem(CHAT_ID_STORAGE_KEY))

	const createChat = useMutation({
		mutationFn: chatApi.createChat,
		onSuccess: ({ id }) => {
			localStorage.setItem(CHAT_ID_STORAGE_KEY, id)
			setChatId(id)
		},
	})

	return {
		chatId,
		startChat: () => createChat.mutate(),
		isStarting: createChat.isPending,
		startError: createChat.error,
	}
}
