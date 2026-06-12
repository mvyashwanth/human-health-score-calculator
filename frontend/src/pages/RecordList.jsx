import { useState, useEffect, useCallback } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { getRecords, searchRecords, deleteRecord } from '../services/api'
import ScoreBadge from '../components/ScoreBadge'
import { Spinner, Empty } from '../components/Feedback'

export default function RecordList() {
  const [records,  setRecords]  = useState([])
  const [total,    setTotal]    = useState(0)
  const [page,     setPage]     = useState(0)
  const [search,   setSearch]   = useState('')
  const [debSearch,setDebSearch]= useState('')
  const [loading,  setLoading]  = useState(true)
  const [deleting, setDeleting] = useState(null)
  const navigate = useNavigate()

  useEffect(() => {
    const t = setTimeout(() => { setDebSearch(search); setPage(0) }, 400)
    return () => clearTimeout(t)
  }, [search])

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const res = debSearch ? await searchRecords(debSearch, page) : await getRecords(page, 10)
      setRecords(res.data.content || [])
      setTotal(res.data.totalElements || 0)
    } catch (e) { console.error(e) }
    finally { setLoading(false) }
  }, [debSearch, page])

  useEffect(() => { load() }, [load])

  const handleDelete = async (id, title) => {
    if (!confirm(`Delete "${title}"?`)) return
    setDeleting(id)
    try { await deleteRecord(id); load() }
    catch { alert('Delete failed') }
    finally { setDeleting(null) }
  }

  const totalPages = Math.ceil(total / 10)

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between animate-fade-in">
        <div>
          <h2 className="font-display text-2xl text-navy-800">Health Records</h2>
          <p className="text-sm text-navy-200">{total} records</p>
        </div>
        <Link to="/records/new" className="btn-mint text-xs">➕ New Record</Link>
      </div>

      <div className="card !p-3">
        <div className="relative">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-navy-200">🔍</span>
          <input className="input pl-8" placeholder="Search by name…"
            value={search} onChange={e => setSearch(e.target.value)} />
        </div>
      </div>

      <div className="card !p-0 overflow-hidden">
        {loading ? <Spinner text="Loading records…" /> : records.length === 0 ? (
          <Empty title={debSearch ? 'No results' : 'No records yet'}
            sub={debSearch ? `Nothing matched "${debSearch}"` : 'Create your first health record'}
            action={<Link to="/records/new" className="btn-mint text-sm">Create record</Link>} />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr>{['Name','Age','BMI','Blood Pressure','Health Score','Status','Actions'].map(h => <th key={h} className="tbl-th">{h}</th>)}</tr>
                </thead>
                <tbody>
                  {records.map(r => (
                    <tr key={r.id} className="hover:bg-navy-50/50 transition-colors">
                      <td className="tbl-td">
                        <Link to={`/records/${r.id}`} className="flex items-center gap-2 group">
                          <div className="w-7 h-7 rounded-full bg-navy-100 flex items-center justify-center text-xs font-bold text-navy-600 group-hover:bg-mint group-hover:text-white transition-colors">
                            {r.title?.charAt(0).toUpperCase()}
                          </div>
                          <span className="font-medium text-navy-800 group-hover:text-mint transition-colors">{r.title}</span>
                        </Link>
                      </td>
                      <td className="tbl-td text-navy-500">{r.age}</td>
                      <td className="tbl-td font-mono text-navy-500">{r.bmi ?? '—'}</td>
                      <td className="tbl-td font-mono text-navy-500">
                        {r.bloodPressureSystolic ? `${r.bloodPressureSystolic}/${r.bloodPressureDiastolic}` : '—'}
                      </td>
                      <td className="tbl-td"><ScoreBadge score={r.healthScore} size="sm" /></td>
                      <td className="tbl-td">
                        <span className={`chip ${
                          r.status==='EXCELLENT'?'bg-green-100 text-green-700':
                          r.status==='GOOD'?'bg-blue-100 text-blue-700':
                          r.status==='FAIR'?'bg-amber-100 text-amber-700':'bg-red-100 text-red-700'}`}>
                          {r.status}
                        </span>
                      </td>
                      <td className="tbl-td">
                        <div className="flex gap-1">
                          <button onClick={() => navigate(`/records/${r.id}`)} className="btn-icon w-7 h-7 text-xs" title="View">👁</button>
                          <button onClick={() => navigate(`/records/${r.id}/edit`)} className="btn-icon w-7 h-7 text-xs" title="Edit">✏️</button>
                          <button onClick={() => handleDelete(r.id, r.title)} disabled={deleting===r.id}
                            className="btn-icon w-7 h-7 text-xs text-red-400" title="Delete">
                            {deleting===r.id ? '⏳' : '🗑'}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {totalPages > 1 && (
              <div className="flex items-center justify-between px-4 py-3 border-t border-navy-50">
                <p className="text-xs text-navy-200">Page {page+1} of {totalPages}</p>
                <div className="flex gap-1">
                  <button onClick={() => setPage(p => Math.max(0,p-1))} disabled={page===0} className="btn-icon w-7 h-7 disabled:opacity-40">◀</button>
                  <button onClick={() => setPage(p => Math.min(totalPages-1,p+1))} disabled={page>=totalPages-1} className="btn-icon w-7 h-7 disabled:opacity-40">▶</button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}
