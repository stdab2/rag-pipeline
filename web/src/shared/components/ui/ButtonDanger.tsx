import { cn } from '@/shared/lib/cn'

interface ButtonDangerProps {
	onClick?: () => void
	buttonText?: string
	icon?: React.ReactNode
	className?: string
	disabled?: boolean
}

const awsStyleButtonDanger =
	'inline-flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium\
                                bg-white text-status-error border border-status-error rounded\
                                hover:bg-status-error-bg\
                                transition-colors duration-100 cursor-pointer select-none'

export function ButtonDanger({
	onClick,
	buttonText,
	icon,
	className,
	disabled = false,
}: ButtonDangerProps) {
	return (
		<button
			className={cn(
				awsStyleButtonDanger,
				'disabled:opacity-50 disabled:cursor-not-allowed',
				className
			)}
			onClick={onClick}
			disabled={disabled}
		>
			{icon}
			{buttonText}
		</button>
	)
}
