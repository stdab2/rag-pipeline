import { useState } from 'react'
import { FileText } from 'lucide-react'
import { ErrorMessage } from '@/shared/components/ui/ErrorMessage'
import { Loading } from '@/shared/components/ui/Loading'
import { useFiles } from '@/features/files'
import {
	ChatInput,
	ContextFilesSidebar,
	isChatNotFound,
	MessageList,
	StartChat,
	useChatId,
	useFileSelection,
	useMessages,
	useSendMessage,
} from '@/features/chat'

export function ChatPage() {
	const { chatId, startChat, isStarting, startError } = useChatId()

	if (!chatId) {
		return <StartChat onStart={startChat} isStarting={isStarting} error={startError} />
	}

	return (
		<ChatConversation
			key={chatId}
			chatId={chatId}
			onStartChat={startChat}
			isStarting={isStarting}
			startError={startError}
		/>
	)
}

interface ChatConversationProps {
	chatId: string
	onStartChat: () => void
	isStarting: boolean
	startError: unknown
}

function ChatConversation({ chatId, onStartChat, isStarting, startError }: ChatConversationProps) {
	const filesQuery = useFiles()
	const files = filesQuery.data ?? []
	const { selected, selectedFiles, toggle } = useFileSelection(files)
	const messagesQuery = useMessages(chatId)
	const sendMessage = useSendMessage(chatId)
	const [input, setInput] = useState('')

	const hasContext = selected.size > 0
	const canSend = input.trim().length > 0 && hasContext && !sendMessage.isPending

	const send = () => {
		const content = input.trim()
		if (!canSend) return
		setInput('')
		sendMessage.mutate(
			{ content, fileIds: [...selected] },
			{ onError: () => setInput(content) }
		)
	}

	if (isChatNotFound(messagesQuery.error) || isChatNotFound(sendMessage.error)) {
		return (
			<StartChat
				onStart={onStartChat}
				isStarting={isStarting}
				error={startError}
				notice="Your previous conversation no longer exists."
			/>
		)
	}

	return (
		<div className="flex flex-1 overflow-hidden" style={{ height: 'calc(100vh - 48px)' }}>
			<ContextFilesSidebar
				files={files}
				selected={selected}
				onToggle={toggle}
				isLoading={filesQuery.isPending}
				error={filesQuery.error}
				onRetry={() => filesQuery.refetch()}
			/>

			<div className="flex flex-col flex-1 min-w-0">
				{!hasContext && (
					<div className="px-4 py-2 bg-status-processing-bg border-b border-aws-border text-xs text-status-processing flex items-center gap-1.5">
						<FileText size={12} />
						Select at least one file from the sidebar to enable Q&A.
					</div>
				)}

				{messagesQuery.isSuccess ? (
					<MessageList
						messages={messagesQuery.data}
						isSending={sendMessage.isPending}
						sendError={sendMessage.error}
						onPickQuestion={setInput}
					/>
				) : (
					<div className="flex-1 px-6 py-5">
						{messagesQuery.isPending && <Loading label="Loading conversation…" />}
						{messagesQuery.isError && (
							<ErrorMessage
								error={messagesQuery.error}
								title="Failed to load the conversation"
								onRetry={() => messagesQuery.refetch()}
							/>
						)}
					</div>
				)}

				<ChatInput
					value={input}
					onChange={setInput}
					onSubmit={send}
					selectedFiles={selectedFiles}
					disabled={!hasContext || sendMessage.isPending}
					canSend={canSend}
				/>
			</div>
		</div>
	)
}
