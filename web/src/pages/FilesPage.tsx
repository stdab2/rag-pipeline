import { Trash2 } from 'lucide-react'
import { ButtonDanger } from '@/shared/components/ui/ButtonDanger'
import { ErrorMessage } from '@/shared/components/ui/ErrorMessage'
import { Loading } from '@/shared/components/ui/Loading'
import { FilesTable, FilesToolbar, useDeleteFiles, useFiles, useFilesTable } from '@/features/files'

export function FilesPage() {
	const filesQuery = useFiles()
	const deleteFiles = useDeleteFiles()
	const files = filesQuery.data ?? []
	const table = useFilesTable(files)

	const deletingIds = deleteFiles.isPending ? (deleteFiles.variables ?? []) : []
	const remove = (ids: string[]) => deleteFiles.mutate(ids)

	return (
		<div className="px-6 py-8 max-w-6xl mx-auto w-full">
			<div className="flex items-start justify-between mb-6">
				<div>
					<h1 className="text-xl font-semibold text-aws-text">File Manager</h1>
					{filesQuery.isSuccess && (
						<p className="text-sm text-aws-muted mt-1">
							{files.length} documents in knowledge base
						</p>
					)}
				</div>
				{table.selected.size > 0 && (
					<ButtonDanger
						onClick={() => remove([...table.selected])}
						disabled={deleteFiles.isPending}
						buttonText={`Delete ${table.selected.size} selected`}
						icon={<Trash2 size={14} />}
					/>
				)}
			</div>

			{deleteFiles.isError && (
				<ErrorMessage
					error={deleteFiles.error}
					title="Failed to delete files"
					onRetry={() => remove(deleteFiles.variables ?? [])}
					className="mb-4"
				/>
			)}

			{filesQuery.isPending && <Loading label="Loading files…" />}

			{filesQuery.isError && (
				<ErrorMessage
					error={filesQuery.error}
					title="Failed to load files"
					onRetry={() => filesQuery.refetch()}
				/>
			)}

			{filesQuery.isSuccess && (
				<div className="aws-panel overflow-hidden">
					<FilesToolbar
						search={table.search}
						onSearchChange={table.setSearch}
						resultCount={table.visibleFiles.length}
					/>
					<FilesTable
						files={table.visibleFiles}
						selected={table.selected}
						allSelected={table.allSelected}
						deletingIds={deletingIds}
						sortKey={table.sortKey}
						sortAsc={table.sortAsc}
						onSort={table.toggleSort}
						onToggleAll={table.toggleAll}
						onToggleOne={table.toggleOne}
						onDelete={(id) => remove([id])}
					/>
				</div>
			)}
		</div>
	)
}
