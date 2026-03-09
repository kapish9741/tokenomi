import { Link } from 'react-router-dom'
import Icon from '../components/Icon.jsx'

export default function NotFound() {
  return (
    <div className="container not-found">
      <title>Page not found — Tokenomi</title>
      <p className="page-title">404</p>
      <h1 className="error-title">Page not found</h1>
      <p className="error-text">The page you're looking for doesn't exist.</p>
      <Link to="/" className="page-btn">
        <Icon name="arrowLeft" />
        <span>Back to markets</span>
      </Link>
    </div>
  )
}
