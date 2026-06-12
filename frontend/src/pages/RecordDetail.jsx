import { useState, useEffect } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { getRecord, deleteRecord, aiRecommend, aiReport } from '../services/api'
import ScoreBadge from '../components/ScoreBadge'
import { Spinner } from '../components/Feedback'

export default function RecordDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [record,  setRecord]  = useState(null)
  const [loading, setLoading] = useState(true)
  const [aiLoad,  setAiLoad]  = useState({ recommend: false, report: false })
  const [aiError, setAiError] = useState('')

  useEffect(() => {
    getRecord(id).then(r => setRecord(r.data)).catch(() => navigate('/records')).finally(() => setLoading(false))
  }, [id])

  const handleDelete = async () => {
    if (!confirm('Delete this record?')) return
    await deleteRecord(id); navigate('/records')
  }

  const handleAI = async (type) => {
    setAiError(''); setAiLoad(l => ({...l, [type]: true}))
    try {
      const res = await (type === 'recommend' ? aiRecommend(id) : aiReport(id))
      setRecord(res.data)
    } catch { setAiError(`AI ${type} failed. Try again.`) }
    finally { setAiLoad(l => ({...l, [type]: false})) }
  }

  if (loading) return <Spinner text="Loading record…" />
  if (!record)  return null

  const metrics = [
    ['Age', record.age, 'yrs'], ['BMI', record.bmi, ''],
    ['Systolic BP', record.bloodPressureSystolic, 'mmHg'],
    ['Diastolic BP', record.bloodPressureDiastolic, 'mmHg'],
    ['Cholesterol', record.cholesterol, 'mg/dL'], ['Blood Sugar', record.bloodSugar, 'mg/dL'],
    ['Exercise', record.exerciseHoursPerWeek, 'hrs/wk'], ['Sleep', record.sleepHoursPerDay, 'hrs/day'],
    ['Smoking', record.smoking ? 'Yes 🚬' : 'No ✅', ''],
    ['Alcohol', record.alcoholUnitsPerWeek, 'u/wk'], ['Stress', record.stressLevel, '/10'],
  ]

  let recs = []
  if (record.aiRecommendations) {
    try { const p = JSON.parse(record.aiRecommendations); recs = Array.isArray(p) ? p : [] } catch {}
  }
 let report = null
if (record.aiReport) {
  try {
    let p = record.aiReport
    // Parse if string
    if (typeof p === 'string') {
      const cleaned = p.replace(/```json/g,'').replace(/```/g,'').trim()
      p = JSON.parse(cleaned)
    }
    // Handle nested: {"report": {...}, "is_fallback": false}
    if (p?.report && typeof p.report === 'object') {
      p = p.report
    }
    // Accept if it has any content
    if (p && typeof p === 'object') {
      report = p
    }
  } catch (e) {
    console.log('Report parse error:', e)
    console.log('Raw aiReport:', record.aiReport)
  }
}

  return (
    <div className="max-w-4xl space-y-5">
      <div className="animate-fade-in">
        <Link to="/records" className="text-xs text-navy-200 hover:text-navy-500 flex items-center gap-1 mb-3 w-fit">◀ Back</Link>
        <div className="flex flex-wrap items-start gap-4">
          <div className="flex-1">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-navy-100 flex items-center justify-center text-xl font-bold text-navy-700">
                {record.title?.charAt(0).toUpperCase()}
              </div>
              <div>
                <h2 className="font-display text-2xl text-navy-800">{record.title}</h2>
                <p className="text-sm text-navy-200">Created {new Date(record.createdAt).toLocaleDateString()}</p>
              </div>
            </div>
            <div className="mt-3"><ScoreBadge score={record.healthScore} size="lg" /></div>
          </div>
          <div className="flex gap-2 flex-shrink-0">
            <Link to={`/records/${id}/edit`} className="btn-ghost text-sm">✏️ Edit</Link>
            <button onClick={handleDelete} className="btn-danger text-sm">🗑 Delete</button>
          </div>
        </div>
      </div>

      {/* Metrics */}
      <div className="card">
        <h3 className="font-semibold text-navy-700 text-sm mb-4">Health Metrics</h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
          {metrics.map(([label, value, unit]) => (
            <div key={label} className="bg-[#F0F4F8] rounded-xl p-3 text-center">
              <p className="text-xs text-navy-200 mb-1">{label}</p>
              <p className="font-mono text-sm font-semibold text-navy-800">{value ?? '—'}<span className="text-xs font-body text-navy-200 ml-0.5">{unit}</span></p>
            </div>
          ))}
        </div>
      </div>

      {/* AI Description */}
      {record.aiDescription && (
        <div className="ai-panel">
          <div className="flex items-center gap-2 mb-2">
            <span className="w-6 h-6 rounded-lg bg-mint flex items-center justify-center text-white text-xs">🤖</span>
            <h3 className="font-semibold text-navy-700 text-sm">AI Health Description</h3>
            {record.isFallback && <span className="chip bg-amber-100 text-amber-700">Fallback</span>}
          </div>
          <p className="text-sm text-navy-600 leading-relaxed">{record.aiDescription}</p>
        </div>
      )}

      {/* AI Buttons */}
      <div className="flex flex-wrap gap-3">
        <button onClick={() => handleAI('recommend')} disabled={aiLoad.recommend} className="btn-mint text-sm disabled:opacity-60">
          {aiLoad.recommend ? <><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"/>Generating…</> : '💡 AI Recommendations'}
        </button>
        <button onClick={() => handleAI('report')} disabled={aiLoad.report} className="btn-ghost text-sm disabled:opacity-60">
          {aiLoad.report ? <><span className="w-4 h-4 border-2 border-navy-200 border-t-navy-600 rounded-full animate-spin"/>Generating…</> : '📄 Generate Report'}
        </button>
        {aiError && <p className="text-xs text-red-500 self-center">{aiError}</p>}
      </div>

      {/* Recommendations */}
      {recs.length > 0 && (
        <div className="card">
          <h3 className="font-semibold text-navy-700 text-sm mb-4">💡 AI Recommendations</h3>
          <div className="space-y-3">
            {recs.map((rec, i) => (
              <div key={i} className="flex items-start gap-3 p-4 bg-[#F0F4F8] rounded-xl">
                <span className={`chip flex-shrink-0 mt-0.5 ${rec.priority==='HIGH'?'bg-red-100 text-red-700':rec.priority==='MEDIUM'?'bg-amber-100 text-amber-700':'bg-green-100 text-green-700'}`}>{rec.priority}</span>
                <div>
                  <p className="text-xs font-semibold text-navy-200 uppercase mb-1">{rec.action_type}</p>
                  <p className="text-sm text-navy-700">{rec.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Report */}
      {report && (
        <div className="card border-t-4 border-mint">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-navy-700 text-sm">📄 Health Report</h3>
            <span className={`chip ${report.risk_level==='LOW'?'bg-green-100 text-green-700':report.risk_level==='MODERATE'?'bg-amber-100 text-amber-700':report.risk_level==='HIGH'?'bg-orange-100 text-orange-700':'bg-red-100 text-red-700'}`}>
              Risk: {report.risk_level}
            </span>
          </div>
          {report.summary  && <p className="text-sm text-navy-400 italic mb-3 pb-3 border-b border-navy-50">{report.summary}</p>}
          {report.overview && <p className="text-sm text-navy-700 leading-relaxed mb-4">{report.overview}</p>}
          {report.key_findings?.length > 0 && (
            <div className="mb-4">
              <p className="text-xs font-semibold text-navy-200 uppercase mb-2">Key Findings</p>
              <ul className="space-y-1">
                {report.key_findings.map((f,i) => <li key={i} className="flex gap-2 text-sm text-navy-700"><span className="text-mint">✓</span>{f}</li>)}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
