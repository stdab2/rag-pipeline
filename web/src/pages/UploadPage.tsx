import {
	DropZone,
	RejectedFiles,
	SupportedFormats,
	UploadQueue,
	useUploadQueue,
} from '@/features/upload'

export function UploadPage() {
	const queue = useUploadQueue()

	return (
		<div className="max-w-3xl mx-auto w-full px-6 py-8 space-y-4">
			<div className="mb-6">
				<h1 className="text-xl font-semibold text-aws-text">Upload Documents</h1>
				<p className="text-sm text-aws-muted mt-1">
					Add some files to your knowledge base for indexing and retrieval.
				</p>
			</div>

			<DropZone onFiles={queue.addFiles} />

			{queue.rejectedFiles.length > 0 && (
				<RejectedFiles files={queue.rejectedFiles} onDismiss={queue.dismissRejectedFile} />
			)}

			{queue.items.length > 0 && (
				<UploadQueue
					items={queue.items}
					queuedCount={queue.queuedCount}
					onUpload={queue.startUpload}
					onRemove={queue.removeFile}
				/>
			)}

			<SupportedFormats />
		</div>
	)
}
