import { MAX_FILE_SIZE_MB } from '@/features/upload/constants'

export function SupportedFormats() {
	return (
		<div className="aws-panel p-4 bg-aws-blue-light border-aws-blue/30">
			<p className="aws-label text-aws-blue mb-2">Supported formats</p>
			<div className="grid grid-cols-3 gap-x-6 gap-y-1 text-xs text-aws-muted">
				<span>.pdf — PDF documents</span>
			</div>
			<p className="text-xs text-aws-muted mt-3">
				Maximum file size: <strong className="text-aws-text">{MAX_FILE_SIZE_MB} MB</strong>.
				Files are chunked and embedded automatically after upload.
			</p>
		</div>
	)
}
