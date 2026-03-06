import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <div className="flex flex-col items-center gap-3 py-24 text-center">
      <title>Page not found — Tokenomi</title>
      <p className="text-6xl font-bold text-slate-700">404</p>
      <h1 className="text-xl font-semibold">Page not found</h1>
      <p className="text-slate-400">The page you're looking for doesn't exist.</p>
      <Link
        to="/"
        className="mt-2 rounded-lg bg-slate-800 px-4 py-2 text-sm font-medium hover:bg-slate-700"
      >
        Back to markets
      </Link>
    </div>
  )
}
