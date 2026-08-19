// =============================================================
// frontend/src/pages/Dashboard.jsx
// =============================================================
// PURPOSE:
//   Final integrated dashboard showing complete system overview.
//   Sections:
//   1. System metrics overview
//   2. Dataset summary charts
//   3. ML model performance
//   4. Career & sector insights
//   5. Nepal-specific analysis
//   6. System architecture
//   7. Project completion summary
// =============================================================

import { useState, useEffect } from 'react'
import {
    BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
    PieChart, Pie, Cell, RadarChart, Radar, PolarGrid,
    PolarAngleAxis, CartesianGrid, Legend
} from 'recharts'
import api from '../api/axiosConfig'
import LoadingSpinner from '../components/LoadingSpinner'
import { Link } from 'react-router-dom'

const COLORS = [
    '#6366f1','#8b5cf6','#ec4899','#f59e0b',
    '#10b981','#3b82f6','#ef4444','#14b8a6',
]

// ── Custom Tooltip ──
const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
        return (
            <div className="bg-dark-800 border border-dark-700 rounded-lg p-3 text-sm">
                <p className="text-slate-300 font-medium mb-1">{label}</p>
                {payload.map((p, i) => (
                    <p key={i} style={{ color: p.color }}>
                        {p.name}: {typeof p.value === 'number'
                            ? p.value.toFixed(1) : p.value}
                    </p>
                ))}
            </div>
        )
    }
    return null
}

// ── Metric Card ──
const MetricCard = ({ icon, label, value, color, subtext }) => (
    <div className="metric-card">
        <div className="text-2xl mb-2">{icon}</div>
        <div className="text-2xl font-bold mb-1" style={{ color }}>
            {value}
        </div>
        <div className="text-slate-400 text-sm">{label}</div>
        {subtext && (
            <div className="text-slate-500 text-xs mt-1">{subtext}</div>
        )}
    </div>
)

const Dashboard = () => {
    const [summary,  setSummary]  = useState(null)
    const [careers,  setCareers]  = useState(null)
    const [skills,   setSkills]   = useState(null)
    const [mlData,   setMlData]   = useState(null)
    const [nepal,    setNepal]    = useState(null)
    const [loading,  setLoading]  = useState(true)
    const [mlLoading,setMlLoading]= useState(true)
    const [error,    setError]    = useState(null)

    // Fetch EDA data and ML data separately
    // ML takes longer so we show EDA first
    useEffect(() => {
        const fetchEDA = async () => {
            try {
                const [sumRes, carRes, skRes, nepRes] = await Promise.all([
                    api.get('/api/eda/summary'),
                    api.get('/api/eda/careers'),
                    api.get('/api/eda/skills'),
                    api.get('/api/eda/nepal'),
                ])
                setSummary(sumRes.data)
                setCareers(carRes.data)
                setSkills(skRes.data)
                setNepal(nepRes.data)
            } catch (err) {
                setError('Failed to load dashboard data.')
            } finally {
                setLoading(false)
            }
        }

        const fetchML = async () => {
            try {
                const res = await api.get('/api/ml/train')
                setMlData(res.data)
            } catch (err) {
                console.error('ML data failed:', err)
            } finally {
                setMlLoading(false)
            }
        }

        fetchEDA()
        fetchML()
    }, [])

    if (loading) return (
        <LoadingSpinner message="Loading dashboard data..." />
    )

    if (error) return (
        <div className="max-w-7xl mx-auto px-4 py-8">
            <div className="card border-red-500/50 text-center">
                <p className="text-red-400">{error}</p>
            </div>
        </div>
    )

    // Top 8 careers for pie chart
    const topCareers = careers?.data?.slice(0, 8) || []

    // Skills data for radar (first 4 careers)
    const skillRadarData = skills?.data?.slice(0, 4).map(d => ({
        career: d.career.split(' ')[0],
        coding: d.coding_skill,
        problem: d.problem_solving,
        comm: d.communication,
        creative: d.creativity,
        lead: d.leadership,
        analytical: d.analytical_thinking,
    })) || []

    return (
        <div className="max-w-7xl mx-auto px-4 py-8 animate-fade-in">

            {/* ── Page Header ── */}
            <div className="mb-8">
                <h1 className="text-3xl font-bold text-white mb-2">
                    📈 System Dashboard
                </h1>
                <p className="text-slate-400">
                    Complete overview of the AI Career Recommendation System
                </p>
            </div>

            {/* ══════════════════════════════════════════════
                SECTION 1: SYSTEM OVERVIEW METRICS
            ══════════════════════════════════════════════ */}
            <div className="mb-8">
                <h2 className="section-title">🔢 System Overview</h2>
                <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
                    <MetricCard icon="👨‍🎓" label="Students"
                        value={summary?.total_students}
                        color="#6366f1" />
                    <MetricCard icon="🎯" label="Careers"
                        value={summary?.career_count}
                        color="#8b5cf6" />
                    <MetricCard icon="🏢" label="Sectors"
                        value={nepal?.sector_distribution?.length || 15}
                        color="#ec4899" />
                    <MetricCard icon="📋" label="Features"
                        value={summary?.total_features}
                        color="#f59e0b" />
                    <MetricCard
                        icon="🌲" label="RF Accuracy"
                        value={mlLoading ? '...' : `${mlData?.random_forest?.accuracy}%`}
                        color="#10b981"
                        subtext="Random Forest"
                    />
                    <MetricCard
                        icon="👥" label="KNN Accuracy"
                        value={mlLoading ? '...' : `${mlData?.knn?.accuracy}%`}
                        color="#3b82f6"
                        subtext="K-Nearest Neighbors"
                    />
                </div>
            </div>

            {/* ══════════════════════════════════════════════
                SECTION 2: DATASET OVERVIEW
            ══════════════════════════════════════════════ */}
            <div className="mb-8">
                <h2 className="section-title">📁 Dataset Overview</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

                    {/* Career Distribution Bar */}
                    <div className="card">
                        <h3 className="text-white font-bold mb-4">
                            Career Distribution (Top 15)
                        </h3>
                        <ResponsiveContainer width="100%" height={280}>
                            <BarChart
                                data={careers?.data?.slice(0, 15) || []}
                                margin={{ top: 5, right: 20, left: 0, bottom: 80 }}
                            >
                                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                                <XAxis
                                    dataKey="career"
                                    tick={{ fill: '#94a3b8', fontSize: 9 }}
                                    angle={-45} textAnchor="end" interval={0}
                                />
                                <YAxis tick={{ fill: '#94a3b8', fontSize: 10 }} />
                                <Tooltip content={<CustomTooltip />} />
                                <Bar dataKey="count" name="Students"
                                     radius={[3, 3, 0, 0]}>
                                    {(careers?.data?.slice(0, 15) || []).map((_, i) => (
                                        <Cell key={i} fill={COLORS[i % COLORS.length]} />
                                    ))}
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    </div>

                    {/* Sector Pie Chart */}
                    <div className="card">
                        <h3 className="text-white font-bold mb-4">
                            Sector Distribution
                        </h3>
                        <ResponsiveContainer width="100%" height={280}>
                            <PieChart>
                                <Pie
                                    data={nepal?.sector_distribution?.slice(0, 8) || []}
                                    dataKey="count"
                                    nameKey="sector"
                                    cx="50%" cy="50%"
                                    outerRadius={100}
                                    label={({ sector, percentage }) =>
                                        `${sector}: ${percentage}%`
                                    }
                                    labelLine={false}
                                >
                                    {(nepal?.sector_distribution?.slice(0, 8) || [])
                                        .map((_, i) => (
                                            <Cell key={i}
                                                  fill={COLORS[i % COLORS.length]} />
                                        ))
                                    }
                                </Pie>
                                <Tooltip content={<CustomTooltip />} />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>

            {/* ══════════════════════════════════════════════
                SECTION 3: ML MODEL PERFORMANCE
            ══════════════════════════════════════════════ */}
            <div className="mb-8">
                <h2 className="section-title">🤖 ML Model Performance</h2>
                {mlLoading ? (
                    <div className="card text-center py-8">
                        <div className="animate-spin w-8 h-8 rounded-full
                                        border-4 border-dark-700 border-t-primary
                                        mx-auto mb-3" />
                        <p className="text-slate-400 text-sm">
                            Training ML models...
                        </p>
                    </div>
                ) : mlData && (
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

                        {/* RF Card */}
                        <div className="card"
                             style={{ borderColor: '#6366f144' }}>
                            <div className="flex items-center gap-3 mb-4">
                                <span className="text-3xl">🌲</span>
                                <div>
                                    <h3 className="text-white font-bold">
                                        Random Forest
                                    </h3>
                                    <span className="text-xs text-slate-400">
                                        Primary Model
                                    </span>
                                </div>
                            </div>
                            <div className="text-5xl font-black text-primary mb-2">
                                {mlData.random_forest.accuracy}%
                            </div>
                            <div className="h-2 bg-dark-700 rounded-full mb-4">
                                <div className="h-full rounded-full bg-primary"
                                     style={{ width: `${mlData.random_forest.accuracy}%` }}
                                />
                            </div>
                            <div className="space-y-1 text-xs text-slate-400">
                                <div>Trees: 100 estimators</div>
                                <div>Max Depth: 10</div>
                                <div>Weight in recommendation: 60%</div>
                            </div>
                        </div>

                        {/* KNN Card */}
                        <div className="card"
                             style={{ borderColor: '#8b5cf644' }}>
                            <div className="flex items-center gap-3 mb-4">
                                <span className="text-3xl">👥</span>
                                <div>
                                    <h3 className="text-white font-bold">KNN</h3>
                                    <span className="text-xs text-slate-400">
                                        Similarity Model
                                    </span>
                                </div>
                            </div>
                            <div className="text-5xl font-black mb-2"
                                 style={{ color: '#8b5cf6' }}>
                                {mlData.knn.accuracy}%
                            </div>
                            <div className="h-2 bg-dark-700 rounded-full mb-4">
                                <div className="h-full rounded-full"
                                     style={{
                                         width: `${mlData.knn.accuracy}%`,
                                         background: '#8b5cf6'
                                     }} />
                            </div>
                            <div className="space-y-1 text-xs text-slate-400">
                                <div>K = {mlData.knn.n_neighbors} neighbors</div>
                                <div>Metric: Euclidean distance</div>
                                <div>Weight in recommendation: 40%</div>
                            </div>
                        </div>

                        {/* K-Means Card */}
                        <div className="card"
                             style={{ borderColor: '#ec489944' }}>
                            <div className="flex items-center gap-3 mb-4">
                                <span className="text-3xl">🔵</span>
                                <div>
                                    <h3 className="text-white font-bold">K-Means</h3>
                                    <span className="text-xs text-slate-400">
                                        Clustering Model
                                    </span>
                                </div>
                            </div>
                            <div className="text-5xl font-black mb-2"
                                 style={{ color: '#ec4899' }}>
                                {mlData.kmeans.n_clusters}
                            </div>
                            <div className="text-slate-400 text-sm mb-4">
                                Student Clusters Found
                            </div>
                            <div className="space-y-2">
                                {mlData.kmeans.cluster_summary.map((c, i) => (
                                    <div key={i}
                                         className="flex justify-between
                                                    items-center text-xs">
                                        <span className="text-slate-400">
                                            Cluster {c.cluster_id}
                                        </span>
                                        <span style={{ color: COLORS[i] }}
                                              className="font-medium">
                                            {c.dominant_career?.split(' ')[0]}
                                        </span>
                                        <span className="text-slate-500">
                                            {c.student_count} students
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                )}

                {/* Feature Importance Chart */}
                {mlData?.random_forest?.importances && (
                    <div className="card mt-6">
                        <h3 className="text-white font-bold mb-4">
                            🔍 Top Feature Importances (Random Forest)
                        </h3>
                        <ResponsiveContainer width="100%" height={250}>
                            <BarChart
                                data={Object.entries(
                                    mlData.random_forest.importances
                                ).slice(0, 8).map(([k, v]) => ({
                                    feature: k.replace(/_/g, ' '),
                                    importance: parseFloat(v.toFixed(4)),
                                }))}
                                layout="vertical"
                                margin={{ top: 5, right: 40, left: 130, bottom: 5 }}
                            >
                                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                                <XAxis type="number"
                                       tick={{ fill: '#94a3b8', fontSize: 10 }} />
                                <YAxis type="category" dataKey="feature"
                                       tick={{ fill: '#94a3b8', fontSize: 10 }}
                                       width={125} />
                                <Tooltip content={<CustomTooltip />} />
                                <Bar dataKey="importance" name="Importance"
                                     radius={[0, 4, 4, 0]}>
                                    {Object.entries(
                                        mlData.random_forest.importances
                                    ).slice(0, 8).map((_, i) => (
                                        <Cell key={i}
                                              fill={i < 3
                                                  ? '#6366f1'
                                                  : i < 6 ? '#8b5cf6' : '#a78bfa'
                                              } />
                                    ))}
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                        <p className="text-slate-500 text-xs text-center mt-2">
                            📊 These features have the highest influence
                            on career prediction
                        </p>
                    </div>
                )}
            </div>

            {/* ══════════════════════════════════════════════
                SECTION 4: NEPAL ANALYSIS
            ══════════════════════════════════════════════ */}
            {nepal && (
                <div className="mb-8">
                    <h2 className="section-title">🇳🇵 Nepal-Specific Analysis</h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

                        {/* Province Distribution */}
                        <div className="card">
                            <h3 className="text-white font-bold mb-4">
                                🗺️ Students by Province
                            </h3>
                            <ResponsiveContainer width="100%" height={220}>
                                <BarChart
                                    data={nepal.province_distribution}
                                    margin={{ top: 5, right: 20, left: 0, bottom: 60 }}
                                >
                                    <CartesianGrid strokeDasharray="3 3"
                                                   stroke="#334155" />
                                    <XAxis
                                        dataKey="province"
                                        tick={{ fill: '#94a3b8', fontSize: 8 }}
                                        angle={-35} textAnchor="end" interval={0}
                                    />
                                    <YAxis tick={{ fill: '#94a3b8', fontSize: 10 }} />
                                    <Tooltip content={<CustomTooltip />} />
                                    <Bar dataKey="count" name="Students"
                                         radius={[3, 3, 0, 0]}>
                                        {nepal.province_distribution.map((_, i) => (
                                            <Cell key={i}
                                                  fill={COLORS[i % COLORS.length]} />
                                        ))}
                                    </Bar>
                                </BarChart>
                            </ResponsiveContainer>
                        </div>

                        {/* Top Career per Province */}
                        <div className="card">
                            <h3 className="text-white font-bold mb-4">
                                🏆 Top Career by Province
                            </h3>
                            <div className="space-y-3">
                                {Object.entries(
                                    nepal.top_career_by_province || {}
                                ).map(([province, career], i) => (
                                    <div key={province}
                                         className="flex items-center
                                                    justify-between py-2
                                                    border-b border-dark-700
                                                    last:border-0">
                                        <div className="flex items-center gap-2">
                                            <div className="w-2 h-2 rounded-full"
                                                 style={{ background: COLORS[i % COLORS.length] }} />
                                            <span className="text-slate-300 text-sm">
                                                {province.replace(' Province', '')}
                                            </span>
                                        </div>
                                        <span className="text-primary font-medium text-sm">
                                            {career}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* School type + Medium */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
                        <div className="card">
                            <h3 className="text-white font-bold mb-4">
                                🏫 School Type Distribution
                            </h3>
                            <div className="space-y-3">
                                {nepal.school_distribution?.map((s, i) => (
                                    <div key={s.school_type}>
                                        <div className="flex justify-between
                                                        text-sm mb-1">
                                            <span className="text-slate-300">
                                                {s.school_type}
                                            </span>
                                            <span style={{ color: COLORS[i] }}
                                                  className="font-bold">
                                                {s.count} ({s.percentage}%)
                                            </span>
                                        </div>
                                        <div className="h-2 bg-dark-700 rounded-full">
                                            <div className="h-full rounded-full"
                                                 style={{
                                                     width: `${s.percentage}%`,
                                                     background: COLORS[i]
                                                 }} />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="card">
                            <h3 className="text-white font-bold mb-4">
                                📖 Medium of Instruction
                            </h3>
                            <div className="grid grid-cols-3 gap-3">
                                {nepal.medium_distribution?.map((m, i) => (
                                    <div key={m.medium}
                                         className="text-center p-4 rounded-xl"
                                         style={{
                                             background: `${COLORS[i]}22`,
                                             border: `1px solid ${COLORS[i]}44`
                                         }}>
                                        <div className="text-2xl font-black mb-1"
                                             style={{ color: COLORS[i] }}>
                                            {m.count}
                                        </div>
                                        <div className="text-white font-medium text-xs">
                                            {m.medium}
                                        </div>
                                        <div className="text-slate-400 text-xs">
                                            {m.percentage}%
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* ══════════════════════════════════════════════
                SECTION 5: SYSTEM ARCHITECTURE
            ══════════════════════════════════════════════ */}
            <div className="mb-8">
                <h2 className="section-title">🏗️ System Architecture</h2>
                <div className="card">
                    <div className="grid grid-cols-1 md:grid-cols-5 gap-3
                                    items-center text-center">
                        {[
                            { icon: '👤', label: 'Student Input',   desc: 'Profile form',         color: '#6366f1' },
                            { icon: '→',  label: '',                 desc: '',                     color: '#334155' },
                            { icon: '🧹', label: 'Preprocessing',   desc: 'Clean & Scale',        color: '#8b5cf6' },
                            { icon: '→',  label: '',                 desc: '',                     color: '#334155' },
                            { icon: '🤖', label: 'ML Models',       desc: 'RF + KNN + K-Means',   color: '#ec4899' },
                        ].map((item, i) => (
                            item.icon === '→'
                                ? <div key={i} className="text-2xl text-slate-600
                                                           hidden md:block">→</div>
                                : <div key={i} className="bg-dark-900 rounded-xl p-4
                                                           border border-dark-700">
                                    <div className="text-3xl mb-2">{item.icon}</div>
                                    <div className="font-bold text-sm"
                                         style={{ color: item.color }}>
                                        {item.label}
                                    </div>
                                    <div className="text-slate-400 text-xs mt-1">
                                        {item.desc}
                                    </div>
                                </div>
                        ))}
                    </div>

                    <div className="flex justify-center my-3 text-slate-600 text-2xl">
                        ↓
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-5 gap-3
                                    items-center text-center">
                        {[
                            { icon: '📊', label: 'Skill Gap',       desc: 'Compare vs required', color: '#f59e0b' },
                            { icon: '←',  label: '',                 desc: '',                    color: '#334155' },
                            { icon: '🎯', label: 'Recommendations', desc: 'Top 3 careers',        color: '#10b981' },
                            { icon: '←',  label: '',                 desc: '',                    color: '#334155' },
                            { icon: '📈', label: 'Match %',         desc: 'RF 60% + KNN 40%',    color: '#3b82f6' },
                        ].map((item, i) => (
                            item.icon === '←'
                                ? <div key={i} className="text-2xl text-slate-600
                                                           hidden md:block">←</div>
                                : <div key={i} className="bg-dark-900 rounded-xl p-4
                                                           border border-dark-700">
                                    <div className="text-3xl mb-2">{item.icon}</div>
                                    <div className="font-bold text-sm"
                                         style={{ color: item.color }}>
                                        {item.label}
                                    </div>
                                    <div className="text-slate-400 text-xs mt-1">
                                        {item.desc}
                                    </div>
                                </div>
                        ))}
                    </div>

                    <div className="flex justify-center mt-3 text-slate-600 text-2xl">
                        ↓
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mt-3">
                        {[
                            { icon: '🗺️', label: 'Improvement Roadmap', desc: 'Step-by-step skill building plan', color: '#6366f1' },
                            { icon: '👥', label: 'Similar Students',     desc: 'KNN-matched peers from dataset',    color: '#8b5cf6' },
                            { icon: '📄', label: 'Career Report',        desc: 'Downloadable .txt report',          color: '#ec4899' },
                        ].map((item, i) => (
                            <div key={i} className="bg-dark-900 rounded-xl p-4
                                                    border border-dark-700 text-center">
                                <div className="text-3xl mb-2">{item.icon}</div>
                                <div className="font-bold text-sm"
                                     style={{ color: item.color }}>
                                    {item.label}
                                </div>
                                <div className="text-slate-400 text-xs mt-1">
                                    {item.desc}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* ══════════════════════════════════════════════
                SECTION 6: PROJECT COMPLETION
            ══════════════════════════════════════════════ */}
            <div className="mb-8">
                <h2 className="section-title">🎓 Project Completion Summary</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

                    {/* Phases */}
                    <div className="card">
                        <h3 className="text-white font-bold mb-4">
                            📋 Development Phases
                        </h3>
                        {[
                            { phase: 'Phase 1', title: 'Project Setup',         done: true  },
                            { phase: 'Phase 2', title: 'Backend + ML Models',   done: true  },
                            { phase: 'Phase 3', title: 'React Frontend',        done: true  },
                            { phase: 'Phase 4', title: 'Charts & Components',   done: true  },
                            { phase: 'Phase 5', title: 'Integration & Polish',  done: true  },
                        ].map(p => (
                            <div key={p.phase}
                                 className="flex items-center gap-3 py-3
                                            border-b border-dark-700 last:border-0">
                                <div className={`w-6 h-6 rounded-full flex items-center
                                                 justify-center text-xs font-bold
                                    ${p.done
                                        ? 'bg-green-500 text-white'
                                        : 'bg-dark-700 text-slate-400'
                                    }`}>
                                    {p.done ? '✓' : '○'}
                                </div>
                                <span className="text-slate-400 text-sm font-medium w-16">
                                    {p.phase}
                                </span>
                                <span className={`text-sm ${p.done
                                    ? 'text-white'
                                    : 'text-slate-500'}`}>
                                    {p.title}
                                </span>
                                {p.done && (
                                    <span className="ml-auto text-green-400 text-xs">
                                        ✅ Done
                                    </span>
                                )}
                            </div>
                        ))}
                    </div>

                    {/* Tech Stack */}
                    <div className="card">
                        <h3 className="text-white font-bold mb-4">
                            🛠️ Technology Stack
                        </h3>
                        <div className="grid grid-cols-2 gap-3">
                            {[
                                { name: 'React + Vite',    icon: '⚛️',  cat: 'Frontend'   },
                                { name: 'FastAPI',         icon: '⚡',  cat: 'Backend'    },
                                { name: 'Scikit-learn',    icon: '🧠',  cat: 'ML Engine'  },
                                { name: 'Pandas / NumPy',  icon: '🐼',  cat: 'Data'       },
                                { name: 'Tailwind CSS',    icon: '🎨',  cat: 'Styling'    },
                                { name: 'Recharts',        icon: '📊',  cat: 'Charts'     },
                                { name: 'Axios',           icon: '📡',  cat: 'API Calls'  },
                                { name: 'Uvicorn',         icon: '🦄',  cat: 'Server'     },
                            ].map(t => (
                                <div key={t.name}
                                     className="bg-dark-900 rounded-lg p-3
                                                border border-dark-700 flex
                                                items-center gap-2">
                                    <span className="text-lg">{t.icon}</span>
                                    <div>
                                        <div className="text-white text-xs font-semibold">
                                            {t.name}
                                        </div>
                                        <div className="text-slate-500 text-xs">
                                            {t.cat}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Success banner */}
                <div className="card mt-6 text-center"
                     style={{ borderColor: '#10b98144',
                              background: '#10b98108' }}>
                    <div className="text-5xl mb-3">🎉</div>
                    <h3 className="text-white font-bold text-2xl mb-2">
                        Project Complete!
                    </h3>
                    <p className="text-slate-400 max-w-2xl mx-auto mb-6">
                        AI-Powered Career Recommendation & Skill Gap Analysis System
                        for Nepali Students — Built with React, FastAPI, and Scikit-learn
                    </p>
                    <div className="flex gap-4 justify-center flex-wrap">
                        <Link to="/recommendation">
                            <button className="btn-primary px-8 py-3">
                                🚀 Try Career Recommendation
                            </button>
                        </Link>
                        <Link to="/eda">
                            <button className="btn-outline px-8 py-3">
                                📊 Explore Data
                            </button>
                        </Link>
                    </div>
                </div>
            </div>

            {/* Footer */}
            <div className="text-center py-8 border-t border-dark-700">
                <p className="text-slate-500 text-sm">
                    🎓 Final Year Project &nbsp;|&nbsp;
                    AI-Powered Career Recommendation System &nbsp;|&nbsp;
                    Nepal 🇳🇵 &nbsp;|&nbsp;
                    Built with ❤️ using React + FastAPI + Scikit-learn
                </p>
            </div>

        </div>
    )
}

export default Dashboard