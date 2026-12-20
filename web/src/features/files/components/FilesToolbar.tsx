import { Search } from 'lucide-react'

interface FilesToolbarProps {
	search: string
	onSearchChange: (value: string) => void
	resultCount: number
}

export function FilesToolbar({ search, onSearchChange, resultCount }: FilesToolbarProps) {
	return (
		<div className="flex items-center gap-3 px-4 py-2.5 bg-aws-bg border-b border-aws-border">
			<div className="relative flex-1 max-w-sm">
				<Search
					size={13}
					className="absolute left-2.5 top-1/2 -translate-y-1/2 text-aws-muted"
				/>
				<input
					value={search}
					onChange={(e) => onSearchChange(e.target.value)}
					placeholder="Search files…"
					className="w-full pl-8 pr-3 py-1.5 text-sm border border-aws-border rounded bg-white
							text-aws-text placeholder:text-aws-muted
							focus:outline-none focus:border-aws-blue focus:ring-1 focus:ring-aws-blue"
				/>
			</div>
			<span className="text-xs text-aws-muted ml-auto">
				{resultCount} result{resultCount !== 1 ? 's' : ''}
			</span>
		</div>
	)
}
