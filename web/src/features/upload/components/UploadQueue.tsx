import { Upload } from 'lucide-react'
import { ButtonPrimary } from '@/shared/components/ui/ButtonPrimary'
import { UploadQueueItem } from '@/features/upload/components/UploadQueueItem'
import type { UploadItem } from '@/features/upload/types'

interface UploadQueueProps {
	items: UploadItem[]
	queuedCount: number
	onUpload: () => void
	onRemove: (id: string) => void
}

export function UploadQueue({ items, queuedCount, onUpload, onRemove }: UploadQueueProps) {
	return (
		<div className="aws-panel overflow-hidden">
			<div className="flex items-center justify-between px-4 py-2.5 border-b border-aws-border bg-aws-bg">
				<span className="text-xs font-medium text-aws-muted uppercase tracking-wide">
					Files ({items.length})
				</span>
				{queuedCount > 0 && (
					<ButtonPrimary
						className="text-xs py-1"
						onClick={onUpload}
						buttonText={`Upload ${queuedCount} file${queuedCount !== 1 ? 's' : ''}`}
						icon={<Upload size={13} />}
					/>
				)}
			</div>

			<ul className="divide-y divide-aws-border">
				{items.map((item) => (
					<UploadQueueItem key={item.id} item={item} onRemove={() => onRemove(item.id)} />
				))}
			</ul>
		</div>
	)
}
