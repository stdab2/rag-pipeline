import type { KeyboardEvent } from 'react'
import { FileText, Send } from 'lucide-react'
import { cn } from '@/shared/lib/cn'
import type { StoredFile } from '@/features/files'

const MAX_TEXTAREA_HEIGHT = 120

interface ChatInputProps {
	value: string
	onChange: (value: string) => void
	onSubmit: () => void
	selectedFiles: StoredFile[]
	disabled: boolean
	canSend: boolean
}

export function ChatInput({
	value,
	onChange,
	onSubmit,
	selectedFiles,
	disabled,
	canSend,
}: ChatInputProps) {
	const onKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
		if (e.key === 'Enter' && !e.shiftKey) {
			e.preventDefault()
			if (canSend) onSubmit()
		}
	}

	return (
		<div className="border-t border-aws-border bg-white px-4 py-3">
			{selectedFiles.length > 0 && (
				<div className="flex flex-wrap gap-1 mb-2">
					{selectedFiles.map((file) => (
						<span
							key={file.id}
							className="inline-flex items-center gap-1 px-2 py-0.5 text-[11px] rounded
                                             bg-aws-blue-light text-aws-blue border border-aws-blue/20"
						>
							<FileText size={9} />
							{file.name}
						</span>
					))}
				</div>
			)}
			<div className="flex items-end gap-2">
				<textarea
					value={value}
					onChange={(e) => onChange(e.target.value)}
					onKeyDown={onKeyDown}
					placeholder={
						selectedFiles.length === 0
							? 'Select files first…'
							: 'Ask a question… (Enter to send, Shift+Enter for newline)'
					}
					disabled={disabled}
					rows={1}
					style={{
						resize: 'none',
						minHeight: '38px',
						maxHeight: `${MAX_TEXTAREA_HEIGHT}px`,
					}}
					className="flex-1 px-3 py-2 text-sm border border-aws-border rounded bg-white
                         text-aws-text placeholder:text-aws-muted
                         focus:outline-none focus:border-aws-blue focus:ring-1 focus:ring-aws-blue
                         disabled:opacity-50 disabled:cursor-not-allowed
                         overflow-y-auto"
					onInput={(e) => {
						const textarea = e.currentTarget
						textarea.style.height = 'auto'
						textarea.style.height = `${Math.min(textarea.scrollHeight, MAX_TEXTAREA_HEIGHT)}px`
					}}
				/>
				<button
					onClick={onSubmit}
					disabled={!canSend}
					aria-label="Send"
					className={cn(
						'aws-btn-primary h-[38px] px-3',
						!canSend && 'opacity-40 cursor-not-allowed'
					)}
				>
					<Send size={14} />
				</button>
			</div>
			<p className="text-[11px] text-aws-muted mt-1.5">
				Responses are generated from selected documents only — not from general knowledge.
			</p>
		</div>
	)
}
