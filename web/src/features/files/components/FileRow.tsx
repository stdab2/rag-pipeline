import { FileText, Trash2 } from 'lucide-react'
import { cn } from '@/shared/lib/cn'
import { formatBytes, formatDate } from '@/shared/lib/format'
import { ReindexButton } from '@/features/files/components/ReindexButton'
import type { StoredFile } from '@/features/files/types'

interface FileRowProps {
	file: StoredFile
	selected: boolean
	deleting: boolean
	onToggle: () => void
	onDelete: () => void
}

export function FileRow({ file, selected, deleting, onToggle, onDelete }: FileRowProps) {
	return (
		<tr
			className={cn(
				'transition-colors duration-75',
				selected ? 'bg-aws-blue-light' : 'hover:bg-aws-bg',
				deleting && 'opacity-50'
			)}
		>
			<td className="px-4 py-3 w-10">
				<input
					type="checkbox"
					checked={selected}
					onChange={onToggle}
					className="accent-aws-blue"
				/>
			</td>
			<td className="px-4 py-3">
				<div className="flex items-center gap-2">
					<FileText size={14} className="text-aws-muted shrink-0" />
					<span className="text-aws-text font-medium">{file.name}</span>
				</div>
			</td>
			<td className="px-4 py-3 text-aws-muted whitespace-nowrap">{formatBytes(file.size)}</td>
			<td className="px-4 py-3 font-mono text-xs text-aws-muted">{file.content_type}</td>
			<td className="px-4 py-3 text-aws-muted whitespace-nowrap">
				{formatDate(file.created_at)}
			</td>
			<td className="px-4 py-3">
				<div className="flex items-center justify-end gap-2">
					<ReindexButton fileId={file.id} />
					<button
						onClick={onDelete}
						disabled={deleting}
						title="Delete"
						aria-label="Delete"
						className="text-aws-muted hover:text-status-error transition-colors cursor-pointer disabled:cursor-default"
					>
						<Trash2 size={14} />
					</button>
				</div>
			</td>
		</tr>
	)
}
