import { AlertCircle, RotateCw } from 'lucide-react'
import { getErrorMessage, type ErrorMessages } from '@/shared/api/api-error'
import { cn } from '@/shared/lib/cn'

interface ErrorMessageProps {
	error: unknown
	title?: string
	overrides?: ErrorMessages
	onRetry?: () => void
	variant?: 'inline' | 'block'
	className?: string
}

export function ErrorMessage({
	error,
	title,
	overrides,
	onRetry,
	variant = 'block',
	className,
}: ErrorMessageProps) {
	const message = getErrorMessage(error, overrides)

	if (variant === 'inline') {
		return (
			<p
				role="alert"
				className={cn('flex items-center gap-1.5 text-xs text-status-error', className)}
			>
				<AlertCircle size={12} className="shrink-0" />
				<span>{message}</span>
				{onRetry && (
					<button onClick={onRetry} className="ml-1 font-medium underline cursor-pointer">
						Retry
					</button>
				)}
			</p>
		)
	}

	return (
		<div
			role="alert"
			className={cn(
				'flex items-start gap-3 rounded border border-status-error/40 bg-status-error-bg px-4 py-3',
				className
			)}
		>
			<AlertCircle size={16} className="text-status-error shrink-0 mt-0.5" />
			<div className="flex-1 min-w-0">
				{title && <p className="text-sm font-medium text-aws-text">{title}</p>}
				<p className="text-sm text-aws-text">{message}</p>
			</div>
			{onRetry && (
				<button onClick={onRetry} className="aws-btn-secondary shrink-0 py-1 text-xs">
					<RotateCw size={12} />
					Retry
				</button>
			)}
		</div>
	)
}
