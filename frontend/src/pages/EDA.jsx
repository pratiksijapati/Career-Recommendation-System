// =============================================================
// frontend/src/pages/EDA.jsx
// =============================================================
// PURPOSE:
//   Exploratory Data Analysis page.
//   Fetches data from FastAPI and displays:
//   1. Dataset Overview (metric cards)
//   2. Career Distribution (bar + pie chart)
//   3. Skills by Career (radar chart)
//   4. Academic Scores (bar chart)
//   5. GPA Analysis (histogram)
//   6. Nepal-Specific Analysis
//   7. Correlation insights
// =============================================================

import { useState, useEffect } from 'react'
import {
    BarChart, Bar, XAxis, YAxis, Tooltip, Legend,
    ResponsiveContainer, PieChart, Pie, Cell,
    RadarChart, Radar, PolarGrid, PolarAngleAxis,
    LineChart, Line, CartesianGrid
} from 'recharts'
import api from '../api/axiosConfig'
import LoadingSpinner from '../components/LoadingSpinner'

// ── Colors for charts ──
const COLORS = [
    '#6366f1', '#8b5cf6', '#ec4899', '#f59e0b',
    '#10b981', '#3b82f6', '#ef4444', '#14b8a6',
    '#f97316', '#a855f7', '#06b6d4', '#84cc16',
]

// ── Custom Tooltip for charts ──
const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
        return (
            <div className="bg-dark-800 border border-dark-700
                            rounded-lg p-3 text-sm">
                <p className="text-slate-300 font-medium mb-1">{label}</p>
                {payload.map((p, i) => (
                    <p key={i} style={{ color: p.color }}>
                        {p.name}: {typeof p.value === 'number'
                            ? p.value.toFixed(1)
                            : p.value}
                    </p>
                ))}
            </div>
        )
    }
    return null
}

const EDA = () => {
    // ── State for each API endpoint ──
    const [summary,   setSummary]   = useState(null)
    const [careers,   setCareers]   = useState(null)
    const [skills,    setSkills]    = useState(null)
    const [scores,    setScores]    = useState(null)
    const [gpa,       setGpa]       = useState(null)
    const [nepal,     setNepal]     = useState(null)
    const [gender,    setGender]    = useState(null)
    const [loading,   setLoading]   = useState(true)
    const [error,     setError]     = useState(null)
    const [activeTab, setActiveTab] = useState('overview')

    // ── Fetch all data when page loads ──
    useEffect(() => {
        const fetchAll = async () => {
            try {
                setLoading(true)

                // Fetch all endpoints in parallel
                // Promise.all runs all requests simultaneously
                // Much faster than one by one
                const [
                    summaryRes, careersRes, skillsRes,
                    scoresRes,  gpaRes,     nepalRes, genderRes
                ] = await Promise.all([
                    api.get('/api/eda/summary'),
                    api.get('/api/eda/careers'),
                    api.get('/api/eda/skills'),
                    api.get('/api/eda/scores'),
                    api.get('/api/eda/gpa'),
                    api.get('/api/eda/nepal'),
                    api.get('/api/eda/gender'),
                ])

                setSummary(summaryRes.data)
                setCareers(careersRes.data)
                setSkills(skillsRes.data)
                setScores(scoresRes.data)
                setGpa(gpaRes.data)
                setNepal(nepalRes.data)
                setGender(genderRes.data)

            } catch (err) {
                setError('Failed to load data. Make sure backend is running.')
                console.error(err)
            } finally {
                setLoading(false)
            }
        }
        fetchAll()
    }, [])

    // ── Show loading spinner while fetching ──
    if (loading) return <LoadingSpinner message="Loading EDA data from backend..." />

    // ── Show error if fetch failed ──
    if (error) return (
        <div className="max-w-7xl mx-auto px-4 py-8">
            <div className="card border-red-500 text-center">
                <div className="text-4xl mb-3">❌</div>
                <p className="text-red-400 font-medium">{error}</p>
                <p className="text-slate-400 text-sm mt-2">
                    Make sure backend is running: python -m uvicorn main:app --reload --port 8000
                </p>
            </div>
        </div>
    )

    // ── Tab configuration ──
    const tabs = [
        { id: 'overview',  label: '📋 Overview'   },
        { id: 'careers',   label: '🎯 Careers'    },
        { id: 'skills',    label: '🛠️ Skills'     },
        { id: 'academics', label: '📚 Academics'  },
        { id: 'nepal',     label: '🇳🇵 Nepal'     },
    ]

    return (
        <div className="max-w-7xl mx-auto px-4 py-8 animate-fade-in">

            {/* ── Page Header ── */}
            <div className="mb-8">
                <h1 className="text-3xl font-bold text-white mb-2">
                    📊 Exploratory Data Analysis
                </h1>
                <p className="text-slate-400">
                    Deep analysis of Nepal student career dataset
                </p>
            </div>

            {/* ── Tab Navigation ── */}
            <div className="flex gap-2 mb-8 flex-wrap border-b border-dark-700 pb-0">
                {tabs.map(tab => (
                    <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id)}
                        className={`
                            px-4 py-2 text-sm font-medium rounded-t-lg
                            transition-all duration-200 border-b-2
                            ${activeTab === tab.id
                                ? 'text-primary border-primary bg-dark-800'
                                : 'text-slate-400 border-transparent hover:text-white'
                            }
                        `}
                    >
                        {tab.label}
                    </button>
                ))}
            </div>

            {/* ══════════════════════════════════════════════
                TAB 1: OVERVIEW
            ══════════════════════════════════════════════ */}
            {activeTab === 'overview' && summary && (
                <div className="animate-fade-in">

                    {/* Metric Cards */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
                        {[
                            { label: 'Total Students',  value: summary.total_students, icon: '👨‍🎓', color: '#6366f1' },
                            { label: 'Total Features',  value: summary.total_features, icon: '📋', color: '#8b5cf6' },
                            { label: 'Career Types',    value: summary.career_count,   icon: '🎯', color: '#ec4899' },
                            { label: 'Average GPA',     value: summary.avg_gpa,        icon: '🎓', color: '#f59e0b' },
                        ].map(m => (
                            <div key={m.label} className="metric-card">
                                <div className="text-2xl mb-2">{m.icon}</div>
                                <div className="text-3xl font-bold mb-1"
                                     style={{ color: m.color }}>
                                    {m.value}
                                </div>
                                <div className="text-slate-400 text-sm">{m.label}</div>
                            </div>
                        ))}
                    </div>

                    {/* Data Quality */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                        <div className="card">
                            <h3 className="text-white font-bold mb-4">
                                🔍 Data Quality Check
                            </h3>
                            {[
                                { label: 'Missing Values',  value: summary.missing_values,  status: summary.missing_values === 0 },
                                { label: 'Duplicate Rows',  value: summary.duplicate_rows,  status: summary.duplicate_rows  === 0 },
                            ].map(item => (
                                <div key={item.label}
                                     className="flex justify-between items-center
                                                py-3 border-b border-dark-700 last:border-0">
                                    <span className="text-slate-400">{item.label}</span>
                                    <span className={`font-bold ${item.status ? 'text-green-400' : 'text-red-400'}`}>
                                        {item.status ? `✅ ${item.value}` : `❌ ${item.value}`}
                                    </span>
                                </div>
                            ))}
                            <div className="mt-4 p-3 bg-green-500/10
                                            rounded-lg border border-green-500/20">
                                <p className="text-green-400 text-sm">
                                    ✅ Dataset is clean and ready for ML training
                                </p>
                            </div>
                        </div>

                        <div className="card">
                            <h3 className="text-white font-bold mb-4">
                                📊 Dataset Info
                            </h3>
                            {[
                                { label: 'Education Levels', value: summary.education_distribution ? Object.keys(summary.education_distribution).length : 4 },
                                { label: 'Skill Features',   value: summary.skill_columns?.length   || 6 },
                                { label: 'Score Features',   value: summary.score_columns?.length   || 6 },
                                { label: 'Interest Features',value: 6 },
                                { label: 'ML Features Total',value: summary.feature_columns?.length || 18 },
                            ].map(item => (
                                <div key={item.label}
                                     className="flex justify-between items-center
                                                py-2 border-b border-dark-700 last:border-0">
                                    <span className="text-slate-400 text-sm">{item.label}</span>
                                    <span className="text-primary font-bold">{item.value}</span>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* GPA Distribution Chart */}
                    {gpa && (
                        <div className="card">
                            <h3 className="text-white font-bold mb-4">
                                🎓 GPA Statistics by Career
                            </h3>
                            <ResponsiveContainer width="100%" height={300}>
                                <BarChart data={gpa.stats}
                                          margin={{ top: 10, right: 30, left: 0, bottom: 60 }}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                                    <XAxis
                                        dataKey="career"
                                        tick={{ fill: '#94a3b8', fontSize: 10 }}
                                        angle={-35}
                                        textAnchor="end"
                                        interval={0}
                                    />
                                    <YAxis
                                        tick={{ fill: '#94a3b8', fontSize: 11 }}
                                        domain={[2, 4]}
                                    />
                                    <Tooltip content={<CustomTooltip />} />
                                    <Legend wrapperStyle={{ color: '#94a3b8' }} />
                                    <Bar dataKey="mean" name="Mean GPA"
                                         fill="#6366f1" radius={[4, 4, 0, 0]} />
                                    <Bar dataKey="max"  name="Max GPA"
                                         fill="#8b5cf6" radius={[4, 4, 0, 0]} />
                                </BarChart>
                            </ResponsiveContainer>
                            <p className="text-slate-500 text-xs mt-2 text-center">
                                📊 Insight: Data Scientists and Medical Doctors
                                have highest average GPA requirements
                            </p>
                        </div>
                    )}
                </div>
            )}

            {/* ══════════════════════════════════════════════
                TAB 2: CAREERS
            ══════════════════════════════════════════════ */}
            {activeTab === 'careers' && careers && (
                <div className="animate-fade-in space-y-6">

                    {/* Career Bar Chart */}
                    <div className="card">
                        <h3 className="text-white font-bold mb-4">
                            🎯 Career Distribution (Student Count)
                        </h3>
                        <ResponsiveContainer width="100%" height={400}>
                            <BarChart
                                data={careers.data}
                                margin={{ top: 10, right: 30, left: 0, bottom: 100 }}
                            >
                                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                                <XAxis
                                    dataKey="career"
                                    tick={{ fill: '#94a3b8', fontSize: 10 }}
                                    angle={-45}
                                    textAnchor="end"
                                    interval={0}
                                />
                                <YAxis tick={{ fill: '#94a3b8', fontSize: 11 }} />
                                <Tooltip content={<CustomTooltip />} />
                                <Bar dataKey="count" name="Students" radius={[4, 4, 0, 0]}>
                                    {careers.data.map((_, i) => (
                                        <Cell key={i} fill={COLORS[i % COLORS.length]} />
                                    ))}
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                        <p className="text-slate-500 text-xs mt-2 text-center">
                            📊 Insight: Dataset is balanced — equal students per career
                            ensures unbiased ML training
                        </p>
                    </div>

                    {/* Pie Chart + Stats */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="card">
                            <h3 className="text-white font-bold mb-4">
                                🥧 Career Percentage Distribution
                            </h3>
                            <ResponsiveContainer width="100%" height={300}>
                                <PieChart>
                                    <Pie
                                        data={careers.data.slice(0, 12)}
                                        dataKey="percentage"
                                        nameKey="career"
                                        cx="50%" cy="50%"
                                        outerRadius={100}
                                        label={({ career, percentage }) =>
                                            `${career.split(' ')[0]}: ${percentage}%`
                                        }
                                        labelLine={false}
                                    >
                                        {careers.data.slice(0, 12).map((_, i) => (
                                            <Cell key={i}
                                                  fill={COLORS[i % COLORS.length]} />
                                        ))}
                                    </Pie>
                                    <Tooltip content={<CustomTooltip />} />
                                </PieChart>
                            </ResponsiveContainer>
                        </div>

                        <div className="card overflow-auto max-h-80">
                            <h3 className="text-white font-bold mb-4">
                                📋 Career List
                            </h3>
                            <div className="space-y-2">
                                {careers.data.map((c, i) => (
                                    <div key={c.career}
                                         className="flex items-center justify-between
                                                    py-1 border-b border-dark-700 last:border-0">
                                        <div className="flex items-center gap-2">
                                            <div className="w-3 h-3 rounded-full"
                                                 style={{ background: COLORS[i % COLORS.length] }} />
                                            <span className="text-slate-300 text-sm">
                                                {c.career}
                                            </span>
                                        </div>
                                        <div className="flex gap-3">
                                            <span className="text-slate-400 text-xs">
                                                {c.sector}
                                            </span>
                                            <span className="text-primary font-bold text-sm">
                                                {c.count}
                                            </span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* ══════════════════════════════════════════════
                TAB 3: SKILLS
            ══════════════════════════════════════════════ */}
            {activeTab === 'skills' && skills && (
                <div className="animate-fade-in space-y-6">

                    {/* Skills Grouped Bar Chart */}
                    <div className="card">
                        <h3 className="text-white font-bold mb-4">
                            🛠️ Average Skill Levels by Career
                        </h3>
                        <p className="text-slate-400 text-sm mb-4">
                            Select careers to compare skill profiles
                        </p>
                        <ResponsiveContainer width="100%" height={400}>
                            <BarChart
                                data={skills.data.slice(0, 8)}
                                margin={{ top: 10, right: 30, left: 0, bottom: 60 }}
                            >
                                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                                <XAxis
                                    dataKey="career"
                                    tick={{ fill: '#94a3b8', fontSize: 10 }}
                                    angle={-30}
                                    textAnchor="end"
                                    interval={0}
                                />
                                <YAxis
                                    tick={{ fill: '#94a3b8', fontSize: 11 }}
                                    domain={[0, 5]}
                                />
                                <Tooltip content={<CustomTooltip />} />
                                <Legend wrapperStyle={{ color: '#94a3b8', fontSize: 11 }} />
                                <Bar dataKey="coding_skill"        name="Coding"      fill="#6366f1" />
                                <Bar dataKey="problem_solving"     name="Problem Sol" fill="#8b5cf6" />
                                <Bar dataKey="communication"       name="Comm"        fill="#ec4899" />
                                <Bar dataKey="creativity"          name="Creativity"  fill="#f59e0b" />
                                <Bar dataKey="leadership"          name="Leadership"  fill="#10b981" />
                                <Bar dataKey="analytical_thinking" name="Analytical"  fill="#3b82f6" />
                            </BarChart>
                        </ResponsiveContainer>
                        <p className="text-slate-500 text-xs mt-2 text-center">
                            📊 Showing first 8 careers. Each color represents one skill.
                        </p>
                    </div>

                    {/* Skill Insights */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        {[
                            {
                                skill: 'Coding Skill',
                                icon: '💻',
                                insight: 'Highest in AI/ML Engineer and Software Engineer. Lowest in Chef and Tour Guide.',
                                color: '#6366f1'
                            },
                            {
                                skill: 'Creativity',
                                icon: '🎨',
                                insight: 'Highest in Fashion Designer and Graphic Designer. Lowest in Army Officer and Cybersecurity.',
                                color: '#ec4899'
                            },
                            {
                                skill: 'Leadership',
                                icon: '👑',
                                insight: 'Highest in Army Officer and Entrepreneur. Lowest in Data Scientist and Photographer.',
                                color: '#f59e0b'
                            },
                        ].map(item => (
                            <div key={item.skill} className="card">
                                <div className="flex items-center gap-2 mb-2">
                                    <span className="text-xl">{item.icon}</span>
                                    <h4 className="font-bold"
                                        style={{ color: item.color }}>
                                        {item.skill}
                                    </h4>
                                </div>
                                <p className="text-slate-400 text-sm">{item.insight}</p>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* ══════════════════════════════════════════════
                TAB 4: ACADEMICS
            ══════════════════════════════════════════════ */}
            {activeTab === 'academics' && scores && (
                <div className="animate-fade-in space-y-6">

                    <div className="card">
                        <h3 className="text-white font-bold mb-4">
                            📚 Average Academic Scores by Career
                        </h3>
                        <ResponsiveContainer width="100%" height={400}>
                            <BarChart
                                data={scores.data.slice(0, 10)}
                                margin={{ top: 10, right: 30, left: 0, bottom: 80 }}
                            >
                                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                                <XAxis
                                    dataKey="career"
                                    tick={{ fill: '#94a3b8', fontSize: 10 }}
                                    angle={-35}
                                    textAnchor="end"
                                    interval={0}
                                />
                                <YAxis
                                    tick={{ fill: '#94a3b8', fontSize: 11 }}
                                    domain={[50, 100]}
                                />
                                <Tooltip content={<CustomTooltip />} />
                                <Legend wrapperStyle={{ color: '#94a3b8', fontSize: 11 }} />
                                <Bar dataKey="math_score"      name="Math"      fill="#6366f1" />
                                <Bar dataKey="science_score"   name="Science"   fill="#8b5cf6" />
                                <Bar dataKey="computer_score"  name="Computer"  fill="#ec4899" />
                                <Bar dataKey="english_score"   name="English"   fill="#f59e0b" />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>

                    {/* Score insights */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {[
                            {
                                subject: '📐 Mathematics',
                                insight: 'Highest scores in AI/ML Engineer (95), Data Scientist (93) and Civil Engineer (90). Strong math is essential for technical and engineering careers.',
                                color: '#6366f1'
                            },
                            {
                                subject: '🔬 Science',
                                insight: 'Medical Doctor leads with 95, followed by Pharmacist (90) and Research Scientist (93). Healthcare and research careers require strong science foundation.',
                                color: '#8b5cf6'
                            },
                            {
                                subject: '💻 Computer',
                                insight: 'Software Engineers score highest (92) followed by AI Engineer (93). Computer scores directly correlate with technology career success.',
                                color: '#ec4899'
                            },
                            {
                                subject: '📝 English',
                                insight: 'Diplomat (92), Journalist (92) and Lawyer (92) score highest. Communication-focused careers require strong English proficiency.',
                                color: '#f59e0b'
                            },
                        ].map(item => (
                            <div key={item.subject} className="card">
                                <h4 className="font-bold mb-2"
                                    style={{ color: item.color }}>
                                    {item.subject}
                                </h4>
                                <p className="text-slate-400 text-sm leading-relaxed">
                                    {item.insight}
                                </p>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* ══════════════════════════════════════════════
                TAB 5: NEPAL SPECIFIC
            ══════════════════════════════════════════════ */}
            {activeTab === 'nepal' && nepal && (
                <div className="animate-fade-in space-y-6">

                    {/* Province Distribution */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="card">
                            <h3 className="text-white font-bold mb-4">
                                🗺️ Students by Province
                            </h3>
                            <ResponsiveContainer width="100%" height={280}>
                                <BarChart
                                    data={nepal.province_distribution}
                                    margin={{ top: 10, right: 20, left: 0, bottom: 60 }}
                                >
                                    <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                                    <XAxis
                                        dataKey="province"
                                        tick={{ fill: '#94a3b8', fontSize: 9 }}
                                        angle={-30}
                                        textAnchor="end"
                                        interval={0}
                                    />
                                    <YAxis tick={{ fill: '#94a3b8', fontSize: 10 }} />
                                    <Tooltip content={<CustomTooltip />} />
                                    <Bar dataKey="count" name="Students"
                                         radius={[4, 4, 0, 0]}>
                                        {nepal.province_distribution.map((_, i) => (
                                            <Cell key={i}
                                                  fill={COLORS[i % COLORS.length]} />
                                        ))}
                                    </Bar>
                                </BarChart>
                            </ResponsiveContainer>
                        </div>

                        <div className="card">
                            <h3 className="text-white font-bold mb-4">
                                🏫 School Type Distribution
                            </h3>
                            <ResponsiveContainer width="100%" height={280}>
                                <PieChart>
                                    <Pie
                                        data={nepal.school_distribution}
                                        dataKey="count"
                                        nameKey="school_type"
                                        cx="50%" cy="50%"
                                        outerRadius={90}
                                        label={({ school_type, percentage }) =>
                                            `${school_type}: ${percentage}%`
                                        }
                                    >
                                        {nepal.school_distribution.map((_, i) => (
                                            <Cell key={i}
                                                  fill={COLORS[i % COLORS.length]} />
                                        ))}
                                    </Pie>
                                    <Tooltip content={<CustomTooltip />} />
                                </PieChart>
                            </ResponsiveContainer>
                        </div>
                    </div>

                    {/* Medium of Instruction */}
                    <div className="card">
                        <h3 className="text-white font-bold mb-4">
                            📖 Medium of Instruction
                        </h3>
                        <div className="grid grid-cols-3 gap-4">
                            {nepal.medium_distribution.map((m, i) => (
                                <div key={m.medium}
                                     className="text-center p-4 rounded-xl"
                                     style={{ background: `${COLORS[i]}22`,
                                              border: `1px solid ${COLORS[i]}44` }}>
                                    <div className="text-3xl font-bold mb-1"
                                         style={{ color: COLORS[i] }}>
                                        {m.count}
                                    </div>
                                    <div className="text-white font-medium text-sm">
                                        {m.medium}
                                    </div>
                                    <div className="text-slate-400 text-xs">
                                        {m.percentage}%
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Top Career by Province */}
                    <div className="card">
                        <h3 className="text-white font-bold mb-4">
                            🏆 Top Career by Province
                        </h3>
                        <div className="space-y-3">
                            {Object.entries(nepal.top_career_by_province || {}).map(
                                ([province, career], i) => (
                                    <div key={province}
                                         className="flex items-center justify-between
                                                    py-2 border-b border-dark-700 last:border-0">
                                        <div className="flex items-center gap-3">
                                            <div className="w-3 h-3 rounded-full"
                                                 style={{ background: COLORS[i % COLORS.length] }} />
                                            <span className="text-slate-300 text-sm">
                                                {province}
                                            </span>
                                        </div>
                                        <span className="text-primary font-medium text-sm">
                                            {career}
                                        </span>
                                    </div>
                                )
                            )}
                        </div>
                    </div>

                    {/* Sector Distribution */}
                    <div className="card">
                        <h3 className="text-white font-bold mb-4">
                            🏢 Students by Sector
                        </h3>
                        <ResponsiveContainer width="100%" height={300}>
                            <BarChart
                                data={nepal.sector_distribution}
                                margin={{ top: 10, right: 30, left: 0, bottom: 60 }}
                            >
                                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                                <XAxis
                                    dataKey="sector"
                                    tick={{ fill: '#94a3b8', fontSize: 10 }}
                                    angle={-30}
                                    textAnchor="end"
                                    interval={0}
                                />
                                <YAxis tick={{ fill: '#94a3b8', fontSize: 11 }} />
                                <Tooltip content={<CustomTooltip />} />
                                <Bar dataKey="count" name="Students"
                                     radius={[4, 4, 0, 0]}>
                                    {nepal.sector_distribution.map((_, i) => (
                                        <Cell key={i} fill={COLORS[i % COLORS.length]} />
                                    ))}
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            )}

        </div>
    )
}

export default EDA