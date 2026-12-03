import { Loader2 } from 'lucide-react'
import { cn } from '@/shared/lib/cn'

interface LoadingProps {
	label?: string
	variant?: 'inline' | 'block'
	size?: number
	className?: string
}

export function Loading({ label, variant = 'block', size = 16, className }: LoadingProps) {
	return (
		<div
			role="status"
			aria-live="polite"
			className={cn(
				'flex items-center gap-2 text-sm text-aws-muted',
				variant === 'block' && 'justify-center py-10',
				className
			)}
		>
			<Loader2 size={size} className="text-aws-blue animate-spin shrink-0" />
			{label ? <span>{label}</span> : <span className="sr-only">Loading</span>}
		</div>
	)
}
