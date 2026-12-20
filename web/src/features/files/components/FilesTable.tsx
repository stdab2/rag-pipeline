import { SortIcon } from '@/shared/components/ui/SortIcon'
import { FileRow } from '@/features/files/components/FileRow'
import type { SortKey } from '@/features/files/lib/sort-files'
import type { StoredFile } from '@/features/files/types'

interface FilesTableProps {
	files: StoredFile[]
	selected: Set<string>
	allSelected: boolean
	deletingIds: string[]
	sortKey: SortKey
	sortAsc: boolean
	onSort: (key: SortKey) => void
	onToggleAll: () => void
	onToggleOne: (id: string) => void
	onDelete: (id: string) => void
}

const thCls =
	'aws-label px-4 py-2.5 text-left cursor-pointer select-none hover:text-aws-text whitespace-nowrap flex items-center gap-1'

export function FilesTable({
	files,
	selected,
	allSelected,
	deletingIds,
	sortKey,
	sortAsc,
	onSort,
	onToggleAll,
	onToggleOne,
	onDelete,
}: FilesTableProps) {
	const sortButton = (key: SortKey, label: string) => (
		<button className={thCls} onClick={() => onSort(key)}>
			{label}
			<SortIcon actualSortKey={sortKey} sortAsc={sortAsc} k={key} />
		</button>
	)

	return (
		<div className="overflow-x-auto">
			<table className="w-full text-sm">
				<thead className="border-b border-aws-border bg-aws-bg">
					<tr>
						<th className="px-4 py-2.5 w-10">
							<input
								type="checkbox"
								checked={allSelected}
								onChange={onToggleAll}
								className="accent-aws-blue"
							/>
						</th>
						<th className="px-0">{sortButton('name', 'Name')}</th>
						<th className="px-0">{sortButton('size', 'Size')}</th>
						<th className="aws-label px-4 py-2.5 text-left">Type</th>
						<th className="px-0">{sortButton('uploadedAt', 'Uploaded')}</th>
						<th className="aws-label px-4 py-2.5 text-right">Actions</th>
					</tr>
				</thead>
				<tbody className="divide-y divide-aws-border">
					{files.length === 0 && (
						<tr>
							<td
								colSpan={6}
								className="px-4 py-10 text-center text-sm text-aws-muted"
							>
								No files found.
							</td>
						</tr>
					)}
					{files.map((file) => (
						<FileRow
							key={file.id}
							file={file}
							selected={selected.has(file.id)}
							deleting={deletingIds.includes(file.id)}
							onToggle={() => onToggleOne(file.id)}
							onDelete={() => onDelete(file.id)}
						/>
					))}
				</tbody>
			</table>
		</div>
	)
}
