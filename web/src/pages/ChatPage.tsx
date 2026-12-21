import { useState } from 'react'
import { FileText } from 'lucide-react'
import { ErrorMessage } from '@/shared/components/ui/ErrorMessage'
import { Loading } from '@/shared/components/ui/Loading'
import { useFiles } from '@/features/files'
import {
	CHAT_ID,
	ChatInput,
	ContextFilesSidebar,
	MessageList,
	useFileSelection,
	useMessages,
	useSendMessage,
} from '@/features/chat'

export function ChatPage() {
	const filesQuery = useFiles()
	const files = filesQuery.data ?? []
	const { selected, selectedFiles, toggle } = useFileSelection(files)
	const messagesQuery = useMessages(CHAT_ID)
	const sendMessage = useSendMessage(CHAT_ID)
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
