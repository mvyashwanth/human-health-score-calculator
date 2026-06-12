import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { getStats, getRecords, exportCsv } from '../services/api'
import ScoreBadge from '../components/ScoreBadge'
import { StatCard, Spinner } from '../components/Feedback'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, PieChart, Pie, Legend } from 'recharts'

const TIP = ({ active, payload }) => {
  if (!active || !payload?.length) return null
  return <div className="bg-white border border-navy-100 rounded-xl shadow px-3 py-2 text-xs">
    <p className="font-semibold text-navy-700">{payload[0].name || payload[0].dataKey}</p>
    <p className="text-navy-400">{payload[0].value} records</p>
  </div>
}

export default function Dashboard() {
  const [stats,   setStats]   = useState(null)
  const [records, setRecords] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([getStats(), getRecords(0, 100)])
      .then(([s, r]) => { setStats(s.data); setRecords(r.data.content || []) })
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  const handleExport = async () => {
    try {
      const res = await exportCsv()
      const url = URL.createObjectURL(new Blob([res.data]))
      Object.assign(document.createElement('a'), { href: url, download: 'health_records.csv' }).click()
      URL.revokeObjectURL(url)
    } catch { alert('Export failed') }
  }

  if (loading) return <Spinner text="Loading dashboard…" />

  const bins = [
    { name: '0–25',  min:0,  max:25,  fill:'#FF5757' },
    { name: '26–50', min:26, max:50,  fill:'#F5A623' },
    { name: '51–75', min:51, max:75,  fill:'#1B4F8A' },
    { name: '76–100',min:76, max:100, fill:'#00C896' },
  ]
  const barData = bins.map(b => ({
    name: b.name, fill: b.fill,
    count: records.filter(r => { const s = parseFloat(r.healthScore); return s >= b.min && s <= b.max }).length
  }))
  const pieData = bins.map(b => ({
    name: b.name, fill: b.fill,
    value: records.filter(r => { const s = parseFloat(r.healthScore); return s >= b.min && s <= b.max }).length
  })).filter(d => d.value > 0)

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 animate-fade-in">
        <div>
          <h2 className="font-display text-2xl text-navy-800">Dashboard</h2>
          <p className="text-sm text-navy-200 mt-0.5">Health score overview</p>
        </div>
        <div className="flex gap-2">
          <button onClick={handleExport} className="btn-ghost text-xs">📥 Export CSV</button>
          <Link to="/records/new" className="btn-mint text-xs">➕ New Record</Link>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Total Records"   value={stats?.total ?? 0}  sub="All time"     delay={0} />
        <StatCard label="Active"          value={stats?.active ?? 0} sub="Monitored"    delay={50} />
        <StatCard label="Avg Health Score" value={stats?.avgScore ? parseFloat(stats.avgScore).toFixed(1) : '—'} sub="Out of 100" delay={100} />
        <StatCard label="Excellent"       value={records.filter(r => parseFloat(r.healthScore) >= 75).length} sub="Score ≥ 75" delay={150} />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
        <div className="card lg:col-span-3 animate-slide-up">
          <h3 className="font-semibold text-navy-700 text-sm mb-4">Score Distribution</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={barData} barCategoryGap="30%">
              <XAxis dataKey="name" tick={{ fontSize:10, fill:'#8FAEC4' }} tickLine={false} axisLine={false} />
              <YAxis allowDecimals={false} tick={{ fontSize:10, fill:'#8FAEC4' }} tickLine={false} axisLine={false} />
              <Tooltip content={<TIP />} cursor={{ fill:'#F0F4F8' }} />
              <Bar dataKey="count" radius={[6,6,0,0]}>
                {barData.map((e,i) => <Cell key={i} fill={e.fill} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="card lg:col-span-2 animate-slide-up">
          <h3 className="font-semibold text-navy-700 text-sm mb-4">Status Breakdown</h3>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie data={pieData} cx="45%" cy="50%" innerRadius={48} outerRadius={78} paddingAngle={3} dataKey="value">
                {pieData.map((e,i) => <Cell key={i} fill={e.fill} />)}
              </Pie>
              <Tooltip content={<TIP />} />
              <Legend iconSize={8} iconType="circle" formatter={v => <span style={{fontSize:11,color:'#5C8DAD'}}>{v}</span>} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Recent Records */}
      <div className="card animate-slide-up">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold text-navy-700 text-sm">Recent Records</h3>
          <Link to="/records" className="text-xs text-mint hover:underline">View all →</Link>
        </div>
        {records.length === 0
          ? <p className="text-sm text-navy-200 text-center py-8">No records yet.</p>
          : <div className="space-y-1">
              {records.slice(0,8).map(r => (
                <Link key={r.id} to={`/records/${r.id}`}
                  className="flex items-center gap-4 px-3 py-2.5 rounded-xl hover:bg-navy-50 transition-colors">
                  <div className="w-8 h-8 rounded-full bg-navy-100 flex items-center justify-center text-xs font-bold text-navy-600 flex-shrink-0">
                    {r.title?.charAt(0).toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-navy-800 truncate">{r.title}</p>
                    <p className="text-xs text-navy-200">Age {r.age}</p>
                  </div>
                  <ScoreBadge score={r.healthScore} size="sm" />
                </Link>
              ))}
            </div>
        }
      </div>
    </div>
  )
}
