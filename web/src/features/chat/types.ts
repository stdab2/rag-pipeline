export interface Chat {
	id: string
	title: string
}

export interface ChatMessage {
	id: string
	role: 'user' | 'assistant'
	content: string
	created_at: string
}

export interface SendMessageInput {
	content: string
	fileIds: string[]
}

export interface SendMessageResponse {
	user_message: ChatMessage
	ai_response: ChatMessage
}
