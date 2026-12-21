import { useRef, useState } from 'react'
import type { ChangeEvent, DragEvent } from 'react'
import { Upload } from 'lucide-react'
import { cn } from '@/shared/lib/cn'
import { ACCEPTED_EXTENSIONS, MAX_FILE_SIZE_MB } from '@/features/upload/constants'

export function DropZone({ onFiles }: { onFiles: (files: File[]) => void }) {
	const [dragActive, setDragActive] = useState(false)
	const inputRef = useRef<HTMLInputElement>(null)

	const onDragOver = (e: DragEvent<HTMLDivElement>) => {
		e.preventDefault()
		setDragActive(true)
	}

	const onDrop = (e: DragEvent<HTMLDivElement>) => {
		e.preventDefault()
		setDragActive(false)
		onFiles(Array.from(e.dataTransfer.files))
	}

	const onInputChange = (e: ChangeEvent<HTMLInputElement>) => {
		if (e.target.files) onFiles(Array.from(e.target.files))
		e.target.value = ''
	}

	return (
		<div
			role="button"
			tabIndex={0}
			onDragOver={onDragOver}
			onDragLeave={() => setDragActive(false)}
			onDrop={onDrop}
			onClick={() => inputRef.current?.click()}
			onKeyDown={(e) => e.key === 'Enter' && inputRef.current?.click()}
			className={cn(
				'aws-panel flex flex-col items-center justify-center gap-3 py-14 px-8 cursor-pointer',
				'border-2 border-dashed transition-colors duration-150 rounded',
				dragActive
					? 'border-aws-blue bg-aws-blue-light'
					: 'border-aws-border hover:border-aws-border-dark hover:bg-aws-bg'
			)}
		>
			<div
				className={cn(
					'w-12 h-12 rounded-full flex items-center justify-center transition-colors duration-150',
					dragActive ? 'bg-aws-blue text-white' : 'bg-aws-bg text-aws-muted'
				)}
			>
				<Upload size={22} />
			</div>
			<div className="text-center">
				<p className="text-sm font-medium text-aws-text">
					{dragActive ? 'Drop files here' : 'Drag and drop files, or '}
					{!dragActive && <span className="text-aws-blue hover:underline">browse</span>}
				</p>
				<p className="text-xs text-aws-muted mt-1">
					Accepted: {ACCEPTED_EXTENSIONS.join(', ')} · Max {MAX_FILE_SIZE_MB} MB per file
				</p>
			</div>
			<input
				ref={inputRef}
				type="file"
				multiple
				accept={ACCEPTED_EXTENSIONS.join(',')}
				onChange={onInputChange}
				className="hidden"
			/>
		</div>
	)
}
