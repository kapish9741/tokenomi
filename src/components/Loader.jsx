export function Skeleton({ className = '', style }) {
  return <div className={`skeleton ${className}`} style={style} />
}

export function TableSkeleton({ rows = 10 }) {
  return (
    <div className="container skeleton-rows" aria-busy="true" aria-label="Loading">
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="skeleton-row">
          <Skeleton style={{ width: 30, height: 30, borderRadius: '50%' }} />
          <Skeleton style={{ width: 140, height: 14 }} />
          <Skeleton style={{ width: 80, height: 14, marginLeft: 'auto' }} />
          <Skeleton style={{ width: 60, height: 14 }} />
          <Skeleton style={{ width: 88, height: 14 }} />
        </div>
      ))}
    </div>
  )
}
