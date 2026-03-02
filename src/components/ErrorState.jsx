export default function ErrorState({ error, onRetry, title = 'Something went wrong' }) {
  return (
    <div
      role="alert"
      className="flex flex-col items-center gap-3 rounded-2xl border border-rose-500/30 bg-rose-500/5 p-8 text-center"
    >
      <i className="bi bi-exclamation-triangle text-3xl text-rose-400" />
      <h2 className="font-semibold">{title}</h2>
      <p className="max-w-md text-sm text-slate-400">{error?.message ?? 'Please try again.'}</p>
      {onRetry && (
        <button
          type="button"
          onClick={() => onRetry()}
          className="rounded-lg bg-slate-800 px-4 py-2 text-sm font-medium hover:bg-slate-700"
        >
          <i className="bi bi-arrow-clockwise mr-1.5" />
          Try again
        </button>
      )}
    </div>
  )
}
