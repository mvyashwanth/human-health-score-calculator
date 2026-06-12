import { useState, useEffect } from 'react'
import { getRecords, getStats } from '../services/api'
import { Spinner, StatCard } from '../components/Feedback'
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, Tooltip,
  ResponsiveContainer, Cell, RadarChart, PolarGrid,
  PolarAngleAxis, PolarRadiusAxis, Radar, Legend
} from 'recharts'

const PERIODS = [{ label: 'All time', days: 0 }, { label: 'Last 30d', days: 30 }, { label: 'Last 7d', days: 7 }]

const TIP = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-white border border-navy-100 rounded-xl shadow px-3 py-2 text-xs">
      {label && <p className="font-semibold text-navy-600 mb-1">{label}</p>}
      {payload.map((p, i) => <p key={i} style={{ color: p.color }}>{p.name}: {typeof p.value === 'number' ? p.value.toFixed(1) : p.value}</p>)}
    </div>
  )
}

export default function Analytics() {
  const [records, setRecords] = useState([])
  const [stats,   setStats]   = useState(null)
  const [period,  setPeriod]  = useState(0)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([getRecords(0, 200), getStats()])
      .then(([r, s]) => { setRecords(r.data.content || []); setStats(s.data) })
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <Spinner text="Loading analytics…" />

  const now = new Date()
  const filtered = period === 0 ? records : records.filter(r => {
    const diff = (now - new Date(r.createdAt)) / (1000 * 60 * 60 * 24)
    return diff <= period
  })

  const avg = key => {
    const vals = filtered.map(r => parseFloat(r[key])).filter(v => !isNaN(v))
    return vals.length ? vals.reduce((a, b) => a + b, 0) / vals.length : 0
  }

  const distData = [
    { name: '0–25',   fill: '#FF5757', count: filtered.filter(r => parseFloat(r.healthScore) <= 25).length },
    { name: '26–50',  fill: '#F5A623', count: filtered.filter(r => { const s = parseFloat(r.healthScore); return s > 25 && s <= 50 }).length },
    { name: '51–75',  fill: '#1B4F8A', count: filtered.filter(r => { const s = parseFloat(r.healthScore); return s > 50 && s <= 75 }).length },
    { name: '76–100', fill: '#00C896', count: filtered.filter(r => parseFloat(r.healthScore) > 75).length },
  ]

  const timeMap = {}
  filtered.forEach(r => {
    const d = new Date(r.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })
    if (!timeMap[d]) timeMap[d] = { date: d, scores: [] }
    timeMap[d].scores.push(parseFloat(r.healthScore) || 0)
  })
  const timeData = Object.values(timeMap).slice(-20).map(d => ({
    date: d.date, avg: d.scores.reduce((a, b) => a + b, 0) / d.scores.length
  }))

  const radarData = [
    { subject: 'Exercise',   value: Math.min(10, avg('exerciseHoursPerWeek')),                  fullMark: 10 },
    { subject: 'Sleep',      value: Math.min(10, avg('sleepHoursPerDay')),                       fullMark: 10 },
    { subject: 'Low Stress', value: Math.max(0, 10 - avg('stressLevel')),                       fullMark: 10 },
    { subject: 'No Alcohol', value: Math.max(0, 10 - Math.min(10, avg('alcoholUnitsPerWeek') / 2)), fullMark: 10 },
    { subject: 'Score/10',   value: avg('healthScore') / 10,                                    fullMark: 10 },
  ]

  const bmiData = [
    { name: 'Under\n<18.5',  fill: '#1B4F8A', count: filtered.filter(r => r.bmi && parseFloat(r.bmi) < 18.5).length },
    { name: 'Normal\n18-25', fill: '#00C896', count: filtered.filter(r => r.bmi && parseFloat(r.bmi) >= 18.5 && parseFloat(r.bmi) < 25).length },
    { name: 'Over\n25-30',   fill: '#F5A623', count: filtered.filter(r => r.bmi && parseFloat(r.bmi) >= 25 && parseFloat(r.bmi) < 30).length },
    { name: 'Obese\n≥30',    fill: '#FF5757', count: filtered.filter(r => r.bmi && parseFloat(r.bmi) >= 30).length },
  ]

  const smokers    = filtered.filter(r => r.smoking).length
  const nonSmokers = filtered.length - smokers
  const avgScore   = (filtered.reduce((a, r) => a + (parseFloat(r.healthScore) || 0), 0) / (filtered.length || 1)).toFixed(1)

  return (
    <div className="space-y-6">
      {/* Header + period selector */}
      <div className="flex flex-wrap items-center justify-between gap-3 animate-fade-in">
        <div>
          <h2 className="font-display text-2xl text-navy-800">Analytics</h2>
          <p className="text-sm text-navy-200 mt-0.5">{filtered.length} records analysed</p>
        </div>
        <div className="flex bg-white rounded-xl border border-navy-100 p-1 shadow-card">
          {PERIODS.map(p => (
            <button key={p.days} onClick={() => setPeriod(p.days)}
              className={`px-4 py-1.5 rounded-lg text-xs font-medium transition-all ${period === p.days ? 'bg-navy-800 text-white' : 'text-navy-200 hover:text-navy-700'}`}>
              {p.label}
            </button>
          ))}
        </div>
      </div>

      {/* Summary KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Records"    value={filtered.length}                         delay={0} />
        <StatCard label="Avg Score"  value={avgScore}          sub="out of 100"      delay={50} />
        <StatCard label="Smokers"    value={`${smokers} / ${filtered.length}`}       delay={100} />
        <StatCard label="Avg Stress" value={avg('stressLevel').toFixed(1) + ' / 10'} delay={150} />
      </div>

      {/* Score over time */}
      <div className="card animate-slide-up">
        <h3 className="font-semibold text-navy-700 text-sm mb-4">Average Health Score Over Time</h3>
        {timeData.length < 2
          ? <p className="text-sm text-navy-200 text-center py-8">Not enough data points yet.</p>
          : <ResponsiveContainer width="100%" height={200}>
              <AreaChart data={timeData}>
                <defs>
                  <linearGradient id="scoreGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%"  stopColor="#00C896" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#00C896" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#8FAEC4' }} tickLine={false} axisLine={false} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 10, fill: '#8FAEC4' }} tickLine={false} axisLine={false} />
                <Tooltip content={<TIP />} />
                <Area type="monotone" dataKey="avg" name="Avg Score" stroke="#00C896" strokeWidth={2} fill="url(#scoreGrad)" dot={false} />
              </AreaChart>
            </ResponsiveContainer>
        }
      </div>

      {/* 3 charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="card animate-slide-up">
          <h3 className="font-semibold text-navy-700 text-sm mb-4">Score Distribution</h3>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={distData} barCategoryGap="30%">
              <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#8FAEC4' }} tickLine={false} axisLine={false} />
              <YAxis allowDecimals={false} tick={{ fontSize: 10, fill: '#8FAEC4' }} tickLine={false} axisLine={false} />
              <Tooltip content={<TIP />} cursor={{ fill: '#F0F4F8' }} />
              <Bar dataKey="count" name="Records" radius={[4, 4, 0, 0]}>
                {distData.map((d, i) => <Cell key={i} fill={d.fill} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="card animate-slide-up">
          <h3 className="font-semibold text-navy-700 text-sm mb-4">BMI Distribution</h3>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={bmiData} barCategoryGap="30%">
              <XAxis dataKey="name" tick={{ fontSize: 9, fill: '#8FAEC4' }} tickLine={false} axisLine={false} />
              <YAxis allowDecimals={false} tick={{ fontSize: 10, fill: '#8FAEC4' }} tickLine={false} axisLine={false} />
              <Tooltip content={<TIP />} cursor={{ fill: '#F0F4F8' }} />
              <Bar dataKey="count" name="Records" radius={[4, 4, 0, 0]}>
                {bmiData.map((d, i) => <Cell key={i} fill={d.fill} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="card animate-slide-up">
          <h3 className="font-semibold text-navy-700 text-sm mb-4">Lifestyle Radar</h3>
          <ResponsiveContainer width="100%" height={180}>
            <RadarChart data={radarData} cx="50%" cy="50%" outerRadius="65%">
              <PolarGrid stroke="#E8EDF2" />
              <PolarAngleAxis dataKey="subject" tick={{ fontSize: 9, fill: '#8FAEC4' }} />
              <PolarRadiusAxis angle={30} domain={[0, 10]} tick={false} axisLine={false} />
              <Radar name="Average" dataKey="value" stroke="#00C896" fill="#00C896" fillOpacity={0.25} />
              <Tooltip content={<TIP />} />
            </RadarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Smoking bar */}
      <div className="card animate-slide-up">
        <h3 className="font-semibold text-navy-700 text-sm mb-4">Smoking Status</h3>
        <div className="flex items-center gap-4">
          <div className="flex-1 bg-navy-50 rounded-full h-3 overflow-hidden">
            <div className="h-full bg-red-400 rounded-full transition-all duration-700"
              style={{ width: filtered.length ? `${(smokers / filtered.length) * 100}%` : '0%' }} />
          </div>
          <div className="flex-shrink-0 text-sm">
            <span className="font-semibold text-red-500">{smokers}</span>
            <span className="text-navy-200"> smokers · </span>
            <span className="font-semibold text-mint">{nonSmokers}</span>
            <span className="text-navy-200"> non-smokers</span>
          </div>
        </div>
      </div>
    </div>
  )
}
