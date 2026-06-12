// ScoreBadge.jsx
export default function ScoreBadge({ score, size = 'md' }) {
  const s = parseFloat(score) || 0
  const { cls, label } =
    s >= 75 ? { cls: 'bg-green-100 text-green-700 border border-green-200',  label: 'Excellent' } :
    s >= 50 ? { cls: 'bg-blue-100 text-blue-700 border border-blue-200',     label: 'Good' }      :
    s >= 30 ? { cls: 'bg-amber-100 text-amber-700 border border-amber-200',  label: 'Fair' }      :
              { cls: 'bg-red-100 text-red-700 border border-red-200',        label: 'Poor' }
  const sizes = { sm: 'text-xs px-2 py-0.5', md: 'text-sm px-3 py-1', lg: 'text-base px-4 py-1.5 font-bold' }
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full font-semibold font-mono ${cls} ${sizes[size]}`}>
      {s.toFixed(1)} <span className="font-body font-normal text-xs">— {label}</span>
    </span>
  )
}
