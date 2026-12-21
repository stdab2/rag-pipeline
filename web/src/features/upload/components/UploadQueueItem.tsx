import { CheckCircle2, FileText, X } from 'lucide-react'
import { formatBytes } from '@/shared/lib/format'
import { ErrorMessage } from '@/shared/components/ui/ErrorMessage'
import { Loading } from '@/shared/components/ui/Loading'
import { uploadErrorMessages } from '@/features/upload/errors'
import type { UploadItem } from '@/features/upload/types'

interface UploadQueueItemProps {
	item: UploadItem
	onRemove: () => void
}

export function UploadQueueItem({ item, onRemove }: UploadQueueItemProps) {
	const canRemove = item.status === 'queued' || item.status === 'error'

	return (
		<li className="flex items-center gap-3 px-4 py-3">
			<FileText size={16} className="text-aws-muted shrink-0" />

			<div className="flex-1 min-w-0">
				<div className="flex items-center justify-between gap-2">
					<span className="text-sm truncate text-aws-text">{item.file.name}</span>
					<span className="text-xs text-aws-muted shrink-0">
						{formatBytes(item.file.size)}
					</span>
				</div>

				{item.status === 'uploading' && (
					<div className="mt-1.5 h-1 bg-aws-border rounded-full overflow-hidden">
						<div
							className="h-full bg-aws-blue transition-all duration-150 rounded-full"
							style={{ width: `${item.progress}%` }}
						/>
					</div>
				)}

				{item.status === 'queued' && <span className="text-xs text-aws-muted">Queued</span>}

				{item.status === 'error' && (
					<ErrorMessage
						error={item.error}
						overrides={uploadErrorMessages}
						variant="inline"
						className="mt-1"
					/>
				)}
			</div>

			<div className="shrink-0 flex items-center">
				{item.status === 'uploading' && <Loading variant="inline" size={16} />}
				{item.status === 'done' && (
					<CheckCircle2 size={16} className="text-status-indexed" />
				)}
				{canRemove && (
					<button
						onClick={onRemove}
						aria-label={`Remove ${item.file.name}`}
						className="text-aws-muted hover:text-status-error transition-colors cursor-pointer"
					>
						<X size={15} />
					</button>
				)}
			</div>
		</li>
	)
}
