import { useState } from 'react'
import { CheckSquare, ChevronRight, Square } from 'lucide-react'
import { cn } from '@/shared/lib/cn'
import { ErrorMessage } from '@/shared/components/ui/ErrorMessage'
import { Loading } from '@/shared/components/ui/Loading'
import type { StoredFile } from '@/features/files'

interface ContextFilesSidebarProps {
	files: StoredFile[]
	selected: Set<string>
	onToggle: (id: string) => void
	isLoading: boolean
	error: unknown
	onRetry: () => void
}

export function ContextFilesSidebar({
	files,
	selected,
	onToggle,
	isLoading,
	error,
	onRetry,
}: ContextFilesSidebarProps) {
	const [open, setOpen] = useState(true)

	return (
		<aside
			className={cn(
				'border-r border-aws-border bg-white flex flex-col shrink-0 transition-all duration-200',
				open ? 'w-64' : 'w-10'
			)}
		>
			<button
				onClick={() => setOpen((o) => !o)}
				className="flex items-center justify-between gap-2 px-3 py-2.5 border-b border-aws-border text-aws-muted hover:bg-aws-bg transition-colors w-full"
			>
				{open && <span className="aws-label">Context files</span>}
				<ChevronRight
					size={14}
					className={cn(
						'transition-transform duration-200 shrink-0',
						open && 'rotate-180'
					)}
				/>
			</button>

			{open && (
				<>
					<div className="flex-1 overflow-y-auto">
						{isLoading && (
							<Loading variant="inline" label="Loading files…" className="p-4" />
						)}
						{error != null && (
							<ErrorMessage
								error={error}
								onRetry={onRetry}
								variant="inline"
								className="p-4"
							/>
						)}
						{!isLoading && error == null && files.length === 0 && (
							<p className="text-xs text-aws-muted p-4">No files available.</p>
						)}
						{files.length > 0 && (
							<ul className="divide-y divide-aws-border">
								{files.map((file) => {
									const active = selected.has(file.id)
									return (
										<li key={file.id}>
											<button
												onClick={() => onToggle(file.id)}
												className={cn(
													'w-full flex items-start gap-2.5 px-3 py-2.5 text-left transition-colors hover:bg-aws-bg',
													active && 'bg-aws-blue-light'
												)}
											>
												{active ? (
													<CheckSquare
														size={14}
														className="text-aws-blue mt-0.5 shrink-0"
													/>
												) : (
													<Square
														size={14}
														className="text-aws-muted mt-0.5 shrink-0"
													/>
												)}
												<div className="min-w-0">
													<p
														className={cn(
															'text-xs font-medium truncate',
															active
																? 'text-aws-blue'
																: 'text-aws-text'
														)}
													>
														{file.name}
													</p>
													<p className="text-[11px] text-aws-muted mt-0.5 font-mono">
														{file.content_type.split('/')[1]}
													</p>
												</div>
											</button>
										</li>
									)
								})}
							</ul>
						)}
					</div>

					<div className="px-3 py-2.5 border-t border-aws-border bg-aws-bg">
						<p className="text-xs text-aws-muted">
							<span className="font-medium text-aws-text">{selected.size}</span> of{' '}
							{files.length} selected
						</p>
					</div>
				</>
			)}
		</aside>
	)
}
