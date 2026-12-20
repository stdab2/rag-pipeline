import { useEffect } from 'react'
import { AlertCircle, CheckCircle, RefreshCw } from 'lucide-react'
import { getErrorMessage } from '@/shared/api/api-error'
import { Loading } from '@/shared/components/ui/Loading'
import { useReindexFile } from '@/features/files/hooks/useReindexFile'

const SUCCESS_DISPLAY_MS = 3000

export function ReindexButton({ fileId }: { fileId: string }) {
	const { mutate, isPending, isSuccess, isError, error, reset } = useReindexFile()

	useEffect(() => {
		if (!isSuccess) return
		const timeout = setTimeout(reset, SUCCESS_DISPLAY_MS)
		return () => clearTimeout(timeout)
	}, [isSuccess, reset])

	const title = isError ? getErrorMessage(error) : 'Re-index'

	return (
		<button
			onClick={() => mutate(fileId)}
			title={title}
			aria-label={title}
			disabled={isPending || isSuccess}
			className="text-aws-muted hover:text-aws-blue transition-colors cursor-pointer disabled:cursor-default"
		>
			{isPending && <Loading variant="inline" size={14} />}
			{isSuccess && <CheckCircle size={14} className="text-status-indexed" />}
			{isError && <AlertCircle size={14} className="text-status-error" />}
			{!isPending && !isSuccess && !isError && <RefreshCw size={14} />}
		</button>
	)
}
