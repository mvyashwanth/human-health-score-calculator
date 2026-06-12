export function Spinner({ text = 'Loading…' }) {
  return (
    <div className="flex flex-col items-center justify-center py-20 gap-3">
      <div className="w-8 h-8 border-4 border-mint border-t-transparent rounded-full animate-spin" />
      <p className="text-sm text-navy-200">{text}</p>
    </div>
  )
}

export function Empty({ icon = '🩺', title = 'Nothing here yet', sub = '', action }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 gap-3 text-center">
      <span className="text-5xl">{icon}</span>
      <p className="font-display text-lg text-navy-800">{title}</p>
      {sub && <p className="text-sm text-navy-200 max-w-xs">{sub}</p>}
      {action}
    </div>
  )
}

export function StatCard({ label, value, sub, delay = 0 }) {
  return (
    <div className="card animate-slide-up" style={{ animationDelay: `${delay}ms` }}>
      <p className="text-xs font-semibold uppercase tracking-widest text-navy-200 mb-1">{label}</p>
      <p className="font-display text-4xl text-navy-800 leading-none">{value ?? '—'}</p>
      {sub && <p className="text-xs text-navy-200 mt-1">{sub}</p>}
    </div>
  )
}
