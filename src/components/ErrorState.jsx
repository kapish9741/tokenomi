import Icon from './Icon.jsx'

export default function ErrorState({ error, onRetry, title = 'Something went wrong' }) {
  return (
    <div role="alert" className="error-state">
      <Icon name="alert" />
      <h2 className="error-title">{title}</h2>
      <p className="error-text">{error?.message ?? 'Please try again.'}</p>
      {onRetry && (
        <button type="button" onClick={() => onRetry()} className="page-btn">
          <Icon name="refresh" />
          <span>Try again</span>
        </button>
      )}
    </div>
  )
}
