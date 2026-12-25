import { MessageSquarePlus } from 'lucide-react'
import { ErrorMessage } from '@/shared/components/ui/ErrorMessage'

interface StartChatProps {
	onStart: () => void
	isStarting: boolean
	error: unknown
	notice?: string
}

export function StartChat({ onStart, isStarting, error, notice }: StartChatProps) {
	return (
		<div
			className="flex flex-1 flex-col items-center justify-center gap-3 px-6 text-center"
			style={{ height: 'calc(100vh - 48px)' }}
		>
			{notice && <p className="text-xs text-aws-muted">{notice}</p>}
			<button
				type="button"
				onClick={onStart}
				disabled={isStarting}
				className="aws-btn-primary inline-flex items-center gap-1.5"
			>
				<MessageSquarePlus size={14} />
				{isStarting ? 'Starting…' : 'Start a chat'}
			</button>
			{error != null && (
				<ErrorMessage error={error} title="Could not start a chat" variant="inline" />
			)}
		</div>
	)
}
