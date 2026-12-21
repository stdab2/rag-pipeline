import { Bot, User } from 'lucide-react'
import ReactMarkdown from 'react-markdown'
import { cn } from '@/shared/lib/cn'
import { formatDate } from '@/shared/lib/format'
import type { ChatMessage } from '@/features/chat/types'

export function MessageBubble({ message }: { message: ChatMessage }) {
	const isUser = message.role === 'user'
	return (
		<div className={cn('flex gap-3', isUser && 'flex-row-reverse')}>
			<div
				className={cn(
					'w-7 h-7 rounded-full flex items-center justify-center shrink-0 mt-0.5',
					isUser
						? 'bg-aws-blue text-white'
						: 'bg-aws-bg border border-aws-border text-aws-muted'
				)}
			>
				{isUser ? <User size={13} /> : <Bot size={13} />}
			</div>
			<div className={cn('max-w-[75%]', isUser && 'items-end flex flex-col')}>
				<div
					className={cn(
						'rounded px-3.5 py-2.5 text-sm leading-relaxed shadow-sm',
						isUser
							? 'bg-aws-blue text-white rounded-tr-none'
							: 'bg-white border border-aws-border text-aws-text rounded-tl-none'
					)}
				>
					<ReactMarkdown>{message.content}</ReactMarkdown>
				</div>
				<span className="text-[11px] text-aws-muted mt-1 px-0.5">
					{formatDate(message.created_at)}
				</span>
			</div>
		</div>
	)
}
