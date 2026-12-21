import { AlertCircle, X } from 'lucide-react'
import type { RejectedFile } from '@/features/upload/types'

interface RejectedFilesProps {
	files: RejectedFile[]
	onDismiss: (id: string) => void
}

export function RejectedFiles({ files, onDismiss }: RejectedFilesProps) {
	return (
		<ul
			role="alert"
			className="rounded border border-status-error/40 bg-status-error-bg divide-y divide-status-error/20"
		>
			{files.map((file) => (
				<li key={file.id} className="flex items-center gap-3 px-4 py-2.5">
					<AlertCircle size={14} className="text-status-error shrink-0" />
					<p className="flex-1 min-w-0 text-sm text-aws-text">
						<span className="font-medium">{file.name}</span>
						<span className="text-aws-muted"> — {file.reason}</span>
					</p>
					<button
						onClick={() => onDismiss(file.id)}
						aria-label={`Dismiss ${file.name}`}
						className="text-aws-muted hover:text-aws-text transition-colors cursor-pointer"
					>
						<X size={14} />
					</button>
				</li>
			))}
		</ul>
	)
}
