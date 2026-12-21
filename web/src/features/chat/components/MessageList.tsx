import { useEffect, useRef } from 'react'
import { Bot } from 'lucide-react'
import { ErrorMessage } from '@/shared/components/ui/ErrorMessage'
import { Loading } from '@/shared/components/ui/Loading'
import { ChatEmptyState } from '@/features/chat/components/ChatEmptyState'
import { MessageBubble } from '@/features/chat/components/MessageBubble'
import { chatErrorMessages } from '@/features/chat/errors'
import type { ChatMessage } from '@/features/chat/types'

interface MessageListProps {
	messages: ChatMessage[]
	isSending: boolean
	sendError: unknown
	onPickQuestion: (question: string) => void
}

export function MessageList({ messages, isSending, sendError, onPickQuestion }: MessageListProps) {
	const containerRef = useRef<HTMLDivElement>(null)
	const hasSendError = sendError != null
	const isEmpty = messages.length === 0 && !isSending

	useEffect(() => {
		const container = containerRef.current
		if (container) container.scrollTo({ top: container.scrollHeight, behavior: 'smooth' })
	}, [messages.length, isSending, hasSendError])

	return (
		<div ref={containerRef} className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
			{isEmpty && <ChatEmptyState onPickQuestion={onPickQuestion} />}

			{messages.map((message) => (
				<MessageBubble key={message.id} message={message} />
			))}

			{isSending && (
				<div className="flex gap-3">
					<div className="w-7 h-7 rounded-full bg-aws-bg border border-aws-border flex items-center justify-center shrink-0 mt-0.5">
						<Bot size={13} className="text-aws-muted" />
					</div>
					<div className="bg-white border border-aws-border rounded rounded-tl-none px-3.5 py-2.5 shadow-sm">
						<Loading variant="inline" size={14} />
					</div>
				</div>
			)}

			{hasSendError && (
				<ErrorMessage
					error={sendError}
					title="Your message could not be sent"
					overrides={chatErrorMessages}
				/>
			)}
		</div>
	)
}
