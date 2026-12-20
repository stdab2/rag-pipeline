import { useMemo, useState } from 'react'
import { sortFiles, type SortKey } from '@/features/files/lib/sort-files'
import type { StoredFile } from '@/features/files/types'

export function useFilesTable(files: StoredFile[]) {
	const [search, setSearch] = useState('')
	const [sortKey, setSortKey] = useState<SortKey>('uploadedAt')
	const [sortAsc, setSortAsc] = useState(false)
	const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set())

	const visibleFiles = useMemo(() => {
		const query = search.toLowerCase()
		const matching = files.filter((file) => file.name.toLowerCase().includes(query))
		return sortFiles(matching, sortKey, sortAsc)
	}, [files, search, sortKey, sortAsc])

	const selected = useMemo(() => {
		const existingIds = new Set(files.map((file) => file.id))
		return new Set([...selectedIds].filter((id) => existingIds.has(id)))
	}, [files, selectedIds])

	const allSelected = visibleFiles.length > 0 && visibleFiles.every((f) => selected.has(f.id))

	const toggleSort = (key: SortKey) => {
		if (sortKey === key) {
			setSortAsc((asc) => !asc)
		} else {
			setSortKey(key)
			setSortAsc(true)
		}
	}

	const toggleAll = () => {
		setSelectedIds(allSelected ? new Set() : new Set(visibleFiles.map((f) => f.id)))
	}

	const toggleOne = (id: string) => {
		setSelectedIds((prev) => {
			const next = new Set(prev)
			if (next.has(id)) next.delete(id)
			else next.add(id)
			return next
		})
	}

	return {
		search,
		setSearch,
		sortKey,
		sortAsc,
		toggleSort,
		visibleFiles,
		selected,
		allSelected,
		toggleAll,
		toggleOne,
	}
}
