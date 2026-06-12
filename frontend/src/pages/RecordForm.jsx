import { useState, useEffect } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { createRecord, updateRecord, getRecord } from '../services/api'
import { Spinner } from '../components/Feedback'

const FIELDS = [
  { key:'title',                 label:'Full Name / Title',      type:'text',   required:true, span:2, placeholder:'e.g. John Smith' },
  { key:'age',                   label:'Age',                    type:'number', required:true, min:0, max:150, placeholder:'35' },
  { key:'bmi',                   label:'BMI',                    type:'number', step:'0.1', min:0, placeholder:'24.5' },
  { key:'bloodPressureSystolic', label:'BP Systolic (mmHg)',     type:'number', min:0, max:300, placeholder:'120' },
  { key:'bloodPressureDiastolic',label:'BP Diastolic (mmHg)',    type:'number', min:0, max:200, placeholder:'80' },
  { key:'cholesterol',           label:'Cholesterol (mg/dL)',    type:'number', min:0, placeholder:'190' },
  { key:'bloodSugar',            label:'Blood Sugar (mg/dL)',    type:'number', step:'0.1', min:0, placeholder:'95.0' },
  { key:'exerciseHoursPerWeek',  label:'Exercise (hrs/week)',    type:'number', step:'0.5', min:0, placeholder:'3.5' },
  { key:'sleepHoursPerDay',      label:'Sleep (hrs/day)',        type:'number', step:'0.5', min:0, max:24, placeholder:'7.5' },
  { key:'alcoholUnitsPerWeek',   label:'Alcohol (units/week)',   type:'number', min:0, placeholder:'4' },
  { key:'stressLevel',           label:'Stress Level (1–10)',    type:'number', min:1, max:10, placeholder:'5' },
]

const DEFAULTS = { title:'',age:'',bmi:'',bloodPressureSystolic:'',bloodPressureDiastolic:'',cholesterol:'',bloodSugar:'',exerciseHoursPerWeek:'',sleepHoursPerDay:'',smoking:false,alcoholUnitsPerWeek:'',stressLevel:'' }

export default function RecordForm() {
  const { id } = useParams()
  const navigate = useNavigate()
  const isEdit = Boolean(id)
  const [form,     setForm]     = useState(DEFAULTS)
  const [loading,  setLoading]  = useState(false)
  const [fetching, setFetching] = useState(isEdit)
  const [error,    setError]    = useState('')

  useEffect(() => {
    if (!isEdit) return
    getRecord(id).then(res => {
      const r = res.data
      setForm({ title:r.title||'', age:r.age||'', bmi:r.bmi||'', bloodPressureSystolic:r.bloodPressureSystolic||'', bloodPressureDiastolic:r.bloodPressureDiastolic||'', cholesterol:r.cholesterol||'', bloodSugar:r.bloodSugar||'', exerciseHoursPerWeek:r.exerciseHoursPerWeek||'', sleepHoursPerDay:r.sleepHoursPerDay||'', smoking:r.smoking||false, alcoholUnitsPerWeek:r.alcoholUnitsPerWeek||'', stressLevel:r.stressLevel||'' })
    }).catch(() => navigate('/records')).finally(() => setFetching(false))
  }, [id, isEdit])

  const handleSubmit = async e => {
    e.preventDefault(); setError(''); setLoading(true)
    const payload = Object.fromEntries(Object.entries(form).map(([k,v]) => [k, v==='' ? null : v]))
    try {
      if (isEdit) { await updateRecord(id, payload); navigate(`/records/${id}`) }
      else { const res = await createRecord(payload); navigate(`/records/${res.data.id}`) }
    } catch (err) {
      const d = err.response?.data
      setError(d?.message || (d?.fieldErrors ? Object.entries(d.fieldErrors).map(([k,v])=>`${k}: ${v}`).join(', ') : 'Save failed.'))
    } finally { setLoading(false) }
  }

  if (fetching) return <Spinner text="Loading record…" />

  return (
    <div className="max-w-2xl space-y-5">
      <div className="animate-fade-in">
        <Link to="/records" className="text-xs text-navy-200 hover:text-navy-500 flex items-center gap-1 mb-3 w-fit">◀ Back</Link>
        <h2 className="font-display text-2xl text-navy-800">{isEdit ? 'Edit Health Record' : 'New Health Record'}</h2>
        <p className="text-sm text-navy-200 mt-1">Fill in health metrics. Score is calculated automatically.</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        {error && <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl px-4 py-3 text-sm">{error}</div>}

        <div className="card">
          <h3 className="font-semibold text-navy-700 text-sm mb-4 pb-3 border-b border-navy-50">Health Metrics</h3>
          <div className="grid grid-cols-2 gap-4">
            {FIELDS.map(f => (
              <div key={f.key} className={f.span===2 ? 'col-span-2' : ''}>
                <label className="input-label">{f.label}{f.required && <span className="text-red-400 ml-0.5">*</span>}</label>
                <input className="input" type={f.type} step={f.step} min={f.min} max={f.max}
                  required={f.required} placeholder={f.placeholder}
                  value={form[f.key]} onChange={e => setForm(f2 => ({...f2, [f.key]: e.target.value}))} />
              </div>
            ))}
            {/* Smoking toggle */}
            <div className="col-span-2">
              <label className="flex items-center justify-between cursor-pointer">
                <div>
                  <p className="text-sm font-medium text-navy-700">Smoking status</p>
                  <p className="text-xs text-navy-200">{form.smoking ? 'Yes — reduces score by 20 points' : 'No — good for health score'}</p>
                </div>
                <div onClick={() => setForm(f => ({...f, smoking: !f.smoking}))}
                  className={`w-12 h-6 rounded-full cursor-pointer transition-colors relative ${form.smoking ? 'bg-red-400' : 'bg-navy-100'}`}>
                  <div className={`absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${form.smoking ? 'translate-x-6' : 'translate-x-0.5'}`} />
                </div>
              </label>
            </div>
          </div>
        </div>

        <div className="flex gap-3">
          <button type="submit" disabled={loading} className="btn-primary disabled:opacity-60">
            {loading ? <><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"/>{isEdit?'Updating…':'Creating…'}</> : isEdit ? 'Update Record' : 'Create Record'}
          </button>
          <Link to={isEdit ? `/records/${id}` : '/records'} className="btn-ghost">Cancel</Link>
        </div>
      </form>
    </div>
  )
}
