import { Bot, ChevronRight } from 'lucide-react'
import { EXAMPLE_QUESTIONS } from '@/features/chat/constants'

export function ChatEmptyState({ onPickQuestion }: { onPickQuestion: (question: string) => void }) {
	return (
		<div className="h-full flex flex-col items-center justify-center text-center gap-3 py-16">
			<div className="w-12 h-12 rounded-full bg-aws-bg border border-aws-border flex items-center justify-center">
				<Bot size={20} className="text-aws-muted" />
			</div>
			<div>
				<p className="text-sm font-medium text-aws-text">Ask a question</p>
				<p className="text-xs text-aws-muted mt-1 max-w-xs">
					Select context files from the sidebar, then type your question below. Responses
					are grounded in the selected documents.
				</p>
			</div>
			<div className="aws-panel p-3 text-left max-w-sm w-full mt-2">
				<p className="aws-label mb-2">Example questions</p>
				{EXAMPLE_QUESTIONS.map((question) => (
					<button
						key={question}
						onClick={() => onPickQuestion(question)}
						className="w-full text-left text-xs text-aws-blue hover:underline py-1 flex items-center gap-1.5"
					>
						<ChevronRight size={11} />
						{question}
					</button>
				))}
			</div>
		</div>
	)
}
