// =============================================================
// frontend/src/pages/Recommendation.jsx
// =============================================================
// PURPOSE:
//   Career Recommendation page with student profile form.
//   Sections:
//   1. Multi-step student profile form
//   2. Career recommendation results (top 3)
//   3. Skill gap analysis with charts
//   4. Similar students (KNN)
//   5. Improvement roadmap
//   6. Download report
// =============================================================

import { useState } from 'react'
import {
    RadarChart, Radar, PolarGrid, PolarAngleAxis,
    ResponsiveContainer, BarChart, Bar, XAxis, YAxis,
    Tooltip, Cell, CartesianGrid
} from 'recharts'
import api from '../api/axiosConfig'
import LoadingSpinner from '../components/LoadingSpinner'

const COLORS = ['#6366f1', '#8b5cf6', '#ec4899', '#f59e0b', '#10b981']
const MEDALS = ['🥇', '🥈', '🥉']

// ── Career icons ──
const CAREER_ICONS = {
    'Software Engineer':     '💻',
    'Data Scientist':        '📊',
    'Web Developer':         '🌐',
    'Network Engineer':      '🔌',
    'Cybersecurity Analyst': '🔐',
    'Mobile App Developer':  '📱',
    'IT Support Specialist': '🖥️',
    'AI/ML Engineer':        '🤖',
    'UX/UI Designer':        '🎨',
    'Graphic Designer':      '✏️',
    'Banking Officer':       '🏦',
    'Chartered Accountant':  '📒',
    'Financial Analyst':     '💹',
    'Civil Servant':         '🏛️',
    'Medical Doctor':        '🏥',
    'Nurse':                 '💊',
    'Civil Engineer':        '🏗️',
    'Journalist':            '📰',
    'Lawyer/Advocate':       '⚖️',
    'Teacher':               '📚',
}

// ── Step labels ──
const STEPS = ['Personal', 'Academics', 'Skills', 'Interests', 'Review']

// ── Initial form state ──
const INITIAL_FORM = {
    name: '', age: 21, education: 'Bachelor', gpa: 3.0,
    math_score: 70, science_score: 70, english_score: 70,
    computer_score: 70, art_score: 50, economics_score: 60,
    coding_skill: 3, problem_solving: 3, communication: 3,
    creativity: 3, leadership: 3, analytical_thinking: 3,
    interest_technology: 0, interest_design: 0,
    interest_research: 0, interest_finance: 0,
    interest_healthcare: 0, interest_engineering: 0,
}

// ── Slider component ──
const Slider = ({ label, name, value, min, max, onChange, color = '#6366f1' }) => (
    <div className="mb-4">
        <div className="flex justify-between items-center mb-1">
            <label className="text-slate-300 text-sm font-medium">{label}</label>
            <span className="font-bold text-sm px-2 py-0.5 rounded"
                  style={{ color, background: `${color}22` }}>
                {value}{max === 5 ? '/5' : ''}
            </span>
        </div>
        <input
            type="range" min={min} max={max} step="1"
            value={value}
            onChange={e => onChange(name, Number(e.target.value))}
            className="w-full h-2 rounded-full appearance-none cursor-pointer"
            style={{ accentColor: color }}
        />
        <div className="flex justify-between text-xs text-slate-500 mt-1">
            <span>{min === 0 ? '0' : 'Beginner'}</span>
            <span>{max === 5 ? 'Expert' : max}</span>
        </div>
    </div>
)

// ── Interest checkbox ──
const InterestCheck = ({ label, name, value, onChange, icon }) => (
    <button
        onClick={() => onChange(name, value === 1 ? 0 : 1)}
        className={`
            flex items-center gap-2 px-4 py-2 rounded-xl
            border-2 transition-all duration-200 text-sm font-medium
            ${value === 1
                ? 'border-primary bg-primary/20 text-primary'
                : 'border-dark-700 bg-dark-900 text-slate-400 hover:border-dark-600'
            }
        `}
    >
        <span>{icon}</span>
        <span>{label}</span>
        {value === 1 && <span className="text-xs">✓</span>}
    </button>
)

const Recommendation = () => {
    const [step,       setStep]       = useState(0)
    const [form,       setForm]       = useState(INITIAL_FORM)
    const [loading,    setLoading]    = useState(false)
    const [results,    setResults]    = useState(null)
    const [skillGaps,  setSkillGaps]  = useState([])
    const [roadmap,    setRoadmap]    = useState(null)
    const [similar,    setSimilar]    = useState(null)
    const [activeCareer, setActiveCareer] = useState(0)
    const [error,      setError]      = useState(null)

    // ── Update form field ──
    const updateForm = (name, value) => {
        setForm(prev => ({ ...prev, [name]: value }))
    }

    // ── Submit form ──
    const handleSubmit = async () => {
        if (!form.name.trim()) {
            setError('Please enter your name')
            return
        }
        setLoading(true)
        setError(null)

        try {
            // Call all endpoints in parallel
            const [recRes, simRes] = await Promise.all([
                api.post('/api/recommend/', form),
                api.post('/api/recommend/similar', form),
            ])

            setResults(recRes.data)
            setSimilar(simRes.data)

            // Fetch skill gaps for top 3 careers
            const gaps = await Promise.all(
                recRes.data.recommendations.map(rec =>
                    api.post('/api/recommend/skill-gap', {
                        student: form,
                        career:  rec.career,
                    })
                )
            )
            setSkillGaps(gaps.map(g => g.data))

            // Fetch roadmap for top career
            const roadmapRes = await api.post('/api/recommend/roadmap', {
                student: form,
                career:  recRes.data.recommendations[0].career,
            })
            setRoadmap(roadmapRes.data)

        } catch (err) {
            setError('Failed to get recommendations. Make sure backend is running.')
            console.error(err)
        } finally {
            setLoading(false)
        }
    }

    // ── Download report ──
    const downloadReport = () => {
        if (!results) return
        const lines = [
            '='.repeat(60),
            '    AI-POWERED CAREER RECOMMENDATION REPORT',
            '    Nepal Career System',
            '='.repeat(60),
            `Student Name : ${form.name}`,
            `Age          : ${form.age}`,
            `Education    : ${form.education}`,
            `GPA          : ${form.gpa}`,
            '',
            'TOP 3 CAREER RECOMMENDATIONS',
            '-'.repeat(40),
            ...results.recommendations.map((r, i) =>
                `${i + 1}. ${r.career} — ${r.match_pct}% Match (RF: ${r.rf_prob}% | KNN: ${r.knn_prob}%)`
            ),
            '',
            'SKILL GAP ANALYSIS',
            '-'.repeat(40),
            ...(skillGaps[0]?.skills || []).map(s =>
                `${s.label.padEnd(25)} Your: ${s.student_level}  Required: ${s.required_level}  Gap: ${s.gap}  ${s.status}`
            ),
            '',
            'IMPROVEMENT ROADMAP',
            '-'.repeat(40),
            ...(roadmap?.roadmap || []).map(s =>
                `Step ${s.step}: ${s.skill} (${s.priority} Priority)\n` +
                s.actions.map(a => `   → ${a.action} | ${a.resource}`).join('\n')
            ),
            '',
            '='.repeat(60),
            'Generated by AI Career Recommendation System — Nepal',
            '='.repeat(60),
        ]
        const blob = new Blob([lines.join('\n')], { type: 'text/plain' })
        const url  = URL.createObjectURL(blob)
        const a    = document.createElement('a')
        a.href     = url
        a.download = `${form.name.replace(/\s+/g, '_')}_career_report.txt`
        a.click()
        URL.revokeObjectURL(url)
    }

    // ── Step indicator ──
    const StepIndicator = () => (
        <div className="flex items-center justify-center gap-0 mb-8 flex-wrap gap-y-2">
            {STEPS.map((s, i) => (
                <div key={i} className="flex items-center">
                    <div
                        onClick={() => i < step && setStep(i)}
                        className={`
                            w-8 h-8 rounded-full flex items-center justify-center
                            text-xs font-bold transition-all duration-300
                            ${i < step  ? 'bg-green-500 text-white cursor-pointer' :
                              i === step ? 'bg-primary text-white ring-4 ring-primary/30' :
                                           'bg-dark-700 text-slate-400'}
                        `}
                    >
                        {i < step ? '✓' : i + 1}
                    </div>
                    <span className={`
                        text-xs ml-1 mr-3
                        ${i === step ? 'text-primary font-semibold' : 'text-slate-500'}
                    `}>
                        {s}
                    </span>
                    {i < 4 && (
                        <div className={`
                            w-6 h-0.5 mr-1
                            ${i < step ? 'bg-green-500' : 'bg-dark-700'}
                        `} />
                    )}
                </div>
            ))}
        </div>
    )

    // ══════════════════════════════════════════════
    // FORM STEPS
    // ══════════════════════════════════════════════

    const renderStep = () => {
        // ── STEP 0: Personal Info ──
        if (step === 0) return (
            <div className="space-y-4">
                <h3 className="text-white font-bold text-lg mb-4">
                    👤 Personal Information
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label className="text-slate-400 text-sm block mb-1">
                            Full Name *
                        </label>
                        <input
                            type="text"
                            placeholder="e.g. Aarav Sharma"
                            value={form.name}
                            onChange={e => updateForm('name', e.target.value)}
                            className="input-field"
                        />
                    </div>
                    <div>
                        <label className="text-slate-400 text-sm block mb-1">Age</label>
                        <input
                            type="number" min={16} max={40}
                            value={form.age}
                            onChange={e => updateForm('age', Number(e.target.value))}
                            className="input-field"
                        />
                    </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label className="text-slate-400 text-sm block mb-1">
                            Education Level
                        </label>
                        <select
                            value={form.education}
                            onChange={e => updateForm('education', e.target.value)}
                            className="input-field"
                        >
                            {['Diploma', "Bachelor", "Master", "PhD"].map(e => (
                                <option key={e} value={e}>{e}</option>
                            ))}
                        </select>
                    </div>
                    <div>
                        <label className="text-slate-400 text-sm block mb-1">
                            GPA (0.0 – 4.0)
                        </label>
                        <input
                            type="number" min={0} max={4} step={0.1}
                            value={form.gpa}
                            onChange={e => updateForm('gpa', Number(e.target.value))}
                            className="input-field"
                        />
                    </div>
                </div>
            </div>
        )

        // ── STEP 1: Academics ──
        if (step === 1) return (
            <div>
                <h3 className="text-white font-bold text-lg mb-4">
                    📚 Academic Subject Scores (0–100)
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8">
                    {[
                        { label: '📐 Mathematics',  name: 'math_score'      },
                        { label: '🔬 Science',       name: 'science_score'   },
                        { label: '📝 English',       name: 'english_score'   },
                        { label: '💻 Computer',      name: 'computer_score'  },
                        { label: '🎨 Art',           name: 'art_score'       },
                        { label: '💰 Economics',     name: 'economics_score' },
                    ].map(s => (
                        <Slider
                            key={s.name}
                            label={s.label}
                            name={s.name}
                            value={form[s.name]}
                            min={0} max={100}
                            onChange={updateForm}
                            color="#8b5cf6"
                        />
                    ))}
                </div>
            </div>
        )

        // ── STEP 2: Skills ──
        if (step === 2) return (
            <div>
                <h3 className="text-white font-bold text-lg mb-4">
                    🛠️ Skills Assessment (1 = Beginner, 5 = Expert)
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8">
                    {[
                        { label: '💻 Coding / Programming', name: 'coding_skill'        },
                        { label: '🧠 Problem Solving',      name: 'problem_solving'     },
                        { label: '🗣️ Communication',        name: 'communication'       },
                        { label: '🎨 Creativity',           name: 'creativity'          },
                        { label: '👑 Leadership',           name: 'leadership'          },
                        { label: '🔍 Analytical Thinking',  name: 'analytical_thinking' },
                    ].map(s => (
                        <Slider
                            key={s.name}
                            label={s.label}
                            name={s.name}
                            value={form[s.name]}
                            min={1} max={5}
                            onChange={updateForm}
                            color="#6366f1"
                        />
                    ))}
                </div>
            </div>
        )

        // ── STEP 3: Interests ──
        if (step === 3) return (
            <div>
                <h3 className="text-white font-bold text-lg mb-2">
                    ❤️ Areas of Interest
                </h3>
                <p className="text-slate-400 text-sm mb-6">
                    Select all that apply to you
                </p>
                <div className="flex flex-wrap gap-3">
                    {[
                        { label: 'Technology',   name: 'interest_technology',  icon: '💻' },
                        { label: 'Design',       name: 'interest_design',      icon: '🎨' },
                        { label: 'Research',     name: 'interest_research',    icon: '🔬' },
                        { label: 'Finance',      name: 'interest_finance',     icon: '💰' },
                        { label: 'Healthcare',   name: 'interest_healthcare',  icon: '🏥' },
                        { label: 'Engineering',  name: 'interest_engineering', icon: '⚙️' },
                    ].map(i => (
                        <InterestCheck
                            key={i.name}
                            label={i.label}
                            name={i.name}
                            value={form[i.name]}
                            onChange={updateForm}
                            icon={i.icon}
                        />
                    ))}
                </div>
            </div>
        )

        // ── STEP 4: Review ──
        if (step === 4) return (
            <div>
                <h3 className="text-white font-bold text-lg mb-4">
                    ✅ Review Your Profile
                </h3>
                <div className="space-y-3">
                    {[
                        { label: '👤 Personal',    value: `${form.name} | ${form.education} | GPA: ${form.gpa} | Age: ${form.age}` },
                        { label: '📚 Scores',      value: `Math: ${form.math_score} | Science: ${form.science_score} | Computer: ${form.computer_score} | English: ${form.english_score}` },
                        { label: '🛠️ Skills',     value: `Coding: ${form.coding_skill}/5 | Problem: ${form.problem_solving}/5 | Comm: ${form.communication}/5 | Creativity: ${form.creativity}/5` },
                        { label: '❤️ Interests',  value: [
                            form.interest_technology  && 'Technology',
                            form.interest_design      && 'Design',
                            form.interest_research    && 'Research',
                            form.interest_finance     && 'Finance',
                            form.interest_healthcare  && 'Healthcare',
                            form.interest_engineering && 'Engineering',
                        ].filter(Boolean).join(', ') || 'None selected' },
                    ].map(row => (
                        <div key={row.label}
                             className="bg-dark-900 rounded-xl p-4
                                        border border-dark-700">
                            <div className="text-xs text-slate-500 mb-1 font-semibold">
                                {row.label}
                            </div>
                            <div className="text-slate-300 text-sm">{row.value}</div>
                        </div>
                    ))}
                </div>
                {error && (
                    <div className="mt-4 p-3 bg-red-500/10 border border-red-500/30
                                    rounded-lg text-red-400 text-sm">
                        {error}
                    </div>
                )}
            </div>
        )
    }

    // ══════════════════════════════════════════════
    // MAIN RENDER
    // ══════════════════════════════════════════════
    return (
        <div className="max-w-5xl mx-auto px-4 py-8 animate-fade-in">

            {/* ── Page Header ── */}
            <div className="mb-8">
                <h1 className="text-3xl font-bold text-white mb-2">
                    🎯 Career Recommendation
                </h1>
                <p className="text-slate-400">
                    Fill in your profile to get AI-powered career recommendations
                </p>
            </div>

            {/* ══════════════════════════════════════
                FORM SECTION
            ══════════════════════════════════════ */}
            {!results && (
                <div className="card mb-6">
                    <StepIndicator />
                    {renderStep()}

                    {/* Navigation buttons */}
                    <div className="flex gap-3 mt-8">
                        {step > 0 && (
                            <button
                                onClick={() => setStep(s => s - 1)}
                                className="btn-outline flex-1"
                            >
                                ← Previous
                            </button>
                        )}
                        {step < 4 ? (
                            <button
                                onClick={() => setStep(s => s + 1)}
                                className="btn-primary flex-2 flex-1"
                            >
                                Continue →
                            </button>
                        ) : (
                            <button
                                onClick={handleSubmit}
                                disabled={loading}
                                className={`btn-primary flex-1 ${loading ? 'opacity-60 cursor-not-allowed' : ''}`}
                            >
                                {loading
                                    ? '🤖 AI Analyzing your profile...'
                                    : '🚀 Get Career Recommendations'
                                }
                            </button>
                        )}
                    </div>
                </div>
            )}

            {/* Loading */}
            {loading && (
                <LoadingSpinner message="AI is analyzing your profile..." />
            )}

            {/* ══════════════════════════════════════
                RESULTS SECTION
            ══════════════════════════════════════ */}
            {results && !loading && (
                <div className="space-y-6 animate-fade-in">

                    {/* ── Results Header ── */}
                    <div className="flex items-center justify-between flex-wrap gap-3">
                        <h2 className="text-2xl font-bold text-white">
                            🏆 Results for {results.student_name}
                        </h2>
                        <div className="flex gap-3">
                            <button
                                onClick={downloadReport}
                                className="btn-outline text-sm px-4 py-2"
                            >
                                📄 Download Report
                            </button>
                            <button
                                onClick={() => {
                                    setResults(null)
                                    setStep(0)
                                    setForm(INITIAL_FORM)
                                }}
                                className="btn-primary text-sm px-4 py-2"
                            >
                                🔄 New Analysis
                            </button>
                        </div>
                    </div>

                    {/* ── Career Recommendation Cards ── */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        {results.recommendations.map((rec, i) => (
                            <button
                                key={rec.career}
                                onClick={() => setActiveCareer(i)}
                                className={`
                                    card text-left transition-all duration-200
                                    ${activeCareer === i
                                        ? 'border-primary ring-2 ring-primary/30'
                                        : 'hover:border-dark-600'
                                    }
                                `}
                            >
                                {/* Medal + icon */}
                                <div className="flex items-center justify-between mb-3">
                                    <span className="text-2xl">{MEDALS[i]}</span>
                                    <span className="text-2xl">
                                        {CAREER_ICONS[rec.career] || '🎯'}
                                    </span>
                                </div>

                                {/* Career name */}
                                <h3 className="text-white font-bold mb-1 text-sm">
                                    {rec.career}
                                </h3>

                                {/* Match percentage */}
                                <div className="text-3xl font-black mb-2"
                                     style={{ color: COLORS[i] }}>
                                    {rec.match_pct}%
                                </div>

                                {/* Progress bar */}
                                <div className="h-1.5 bg-dark-700 rounded-full mb-3">
                                    <div className="h-full rounded-full"
                                         style={{
                                             width: `${rec.match_pct}%`,
                                             background: COLORS[i]
                                         }} />
                                </div>

                                {/* RF + KNN breakdown */}
                                <div className="text-xs text-slate-500">
                                    RF: {rec.rf_prob}% | KNN: {rec.knn_prob}%
                                </div>
                            </button>
                        ))}
                    </div>

                    {/* ── Skill Gap Analysis ── */}
                    {skillGaps[activeCareer] && (
                        <div className="card">
                            <h3 className="text-white font-bold text-lg mb-2">
                                📊 Skill Gap Analysis —{' '}
                                {results.recommendations[activeCareer].career}
                            </h3>
                            <p className="text-slate-400 text-sm mb-6">
                                Purple = your level, compare against required level
                            </p>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

                                {/* Radar Chart */}
                                <div>
                                    <ResponsiveContainer width="100%" height={280}>
                                        <RadarChart
                                            data={skillGaps[activeCareer].skills.map(s => ({
                                                skill:    s.label,
                                                yours:    s.student_level,
                                                required: s.required_level,
                                            }))}
                                        >
                                            <PolarGrid stroke="#334155" />
                                            <PolarAngleAxis
                                                dataKey="skill"
                                                tick={{ fill: '#94a3b8', fontSize: 10 }}
                                            />
                                            <Radar name="Required" dataKey="required"
                                                   stroke="#f59e0b" fill="#f59e0b"
                                                   fillOpacity={0.2} />
                                            <Radar name="Yours" dataKey="yours"
                                                   stroke="#6366f1" fill="#6366f1"
                                                   fillOpacity={0.4} />
                                        </RadarChart>
                                    </ResponsiveContainer>
                                    <div className="flex gap-4 justify-center text-xs">
                                        <span className="flex items-center gap-1">
                                            <div className="w-3 h-3 rounded bg-primary/60" />
                                            <span className="text-slate-400">Your Level</span>
                                        </span>
                                        <span className="flex items-center gap-1">
                                            <div className="w-3 h-3 rounded bg-yellow-500/60" />
                                            <span className="text-slate-400">Required</span>
                                        </span>
                                    </div>
                                </div>

                                {/* Skill Gap Table */}
                                <div className="space-y-3">
                                    {skillGaps[activeCareer].skills.map(s => (
                                        <div key={s.skill}>
                                            <div className="flex justify-between
                                                            items-center mb-1">
                                                <span className="text-slate-300 text-xs
                                                                 font-medium">
                                                    {s.label}
                                                </span>
                                                <span className={`text-xs font-bold px-2
                                                                   py-0.5 rounded-full
                                                    ${s.status === 'Met'
                                                        ? 'bg-green-500/20 text-green-400'
                                                        : s.status === 'Minor Gap'
                                                            ? 'bg-yellow-500/20 text-yellow-400'
                                                            : s.status === 'Moderate Gap'
                                                                ? 'bg-orange-500/20 text-orange-400'
                                                                : 'bg-red-500/20 text-red-400'
                                                    }`}>
                                                    {s.status}
                                                </span>
                                            </div>
                                            <div className="flex gap-2 items-center">
                                                <div className="flex-1 h-2 bg-dark-700
                                                                rounded-full overflow-hidden">
                                                    {/* Required level bar */}
                                                    <div className="h-full rounded-full
                                                                    bg-yellow-500/40"
                                                         style={{ width: `${s.required_level * 20}%` }}
                                                    />
                                                </div>
                                                <div className="flex-1 h-2 bg-dark-700
                                                                rounded-full overflow-hidden">
                                                    {/* Student level bar */}
                                                    <div className="h-full rounded-full
                                                                    bg-primary"
                                                         style={{ width: `${s.student_level * 20}%` }}
                                                    />
                                                </div>
                                                <span className="text-xs text-slate-500 w-12
                                                                 text-right shrink-0">
                                                    {s.student_level}/{s.required_level}
                                                </span>
                                            </div>
                                        </div>
                                    ))}

                                    {/* Summary metrics */}
                                    <div className="grid grid-cols-3 gap-2 mt-4">
                                        {[
                                            { label: '✅ Met',      value: skillGaps[activeCareer].met_count,  color: '#10b981' },
                                            { label: '⚠️ Gaps',    value: skillGaps[activeCareer].gap_count,  color: '#f59e0b' },
                                            { label: '📊 Avg Gap', value: skillGaps[activeCareer].avg_gap,    color: '#6366f1' },
                                        ].map(m => (
                                            <div key={m.label}
                                                 className="bg-dark-900 rounded-lg p-2
                                                            text-center border border-dark-700">
                                                <div className="font-bold text-lg"
                                                     style={{ color: m.color }}>
                                                    {m.value}
                                                </div>
                                                <div className="text-slate-500 text-xs">
                                                    {m.label}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* ── Similar Students ── */}
                    {similar?.similar_students && (
                        <div className="card">
                            <h3 className="text-white font-bold text-lg mb-2">
                                👥 Similar Students (KNN)
                            </h3>
                            <p className="text-slate-400 text-sm mb-4">
                                Students with similar profiles from our Nepal dataset
                            </p>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                {similar.similar_students.map((s, i) => (
                                    <div key={i}
                                         className="bg-dark-900 rounded-xl p-4
                                                    border border-dark-700">
                                        <div className="flex items-center gap-3 mb-3">
                                            <div className="w-10 h-10 rounded-full
                                                            bg-primary/20 flex items-center
                                                            justify-center font-bold text-primary">
                                                {s.name?.[0] || '?'}
                                            </div>
                                            <div>
                                                <div className="text-white font-semibold text-sm">
                                                    {s.name}
                                                </div>
                                                <div className="text-slate-400 text-xs">
                                                    {s.education} | GPA: {s.gpa}
                                                </div>
                                            </div>
                                        </div>
                                        <div className="text-xs text-primary font-bold mb-2">
                                            → {s.career}
                                        </div>
                                        <div className="flex items-center justify-between">
                                            <span className="text-slate-500 text-xs">
                                                Similarity
                                            </span>
                                            <span className="text-green-400 font-bold text-xs">
                                                {s.similarity_score}%
                                            </span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* ── Improvement Roadmap ── */}
                    {roadmap?.roadmap && roadmap.roadmap.length > 0 && (
                        <div className="card">
                            <h3 className="text-white font-bold text-lg mb-2">
                                🗺️ Improvement Roadmap
                            </h3>
                            <p className="text-slate-400 text-sm mb-6">
                                Step-by-step guide to reach{' '}
                                <strong className="text-primary">
                                    {results.recommendations[0].career}
                                </strong>
                            </p>

                            <div className="space-y-4">
                                {roadmap.roadmap.map((step, i) => (
                                    <div key={i}
                                         className="flex gap-4 p-4 rounded-xl
                                                    border border-dark-700 bg-dark-900">
                                        {/* Step number */}
                                        <div className="w-10 h-10 rounded-xl shrink-0
                                                        flex items-center justify-center
                                                        font-bold text-white text-lg"
                                             style={{ background: COLORS[i % COLORS.length] }}>
                                            {step.step}
                                        </div>

                                        <div className="flex-1">
                                            {/* Skill + priority */}
                                            <div className="flex items-center gap-2 mb-2">
                                                <h4 className="text-white font-bold text-sm">
                                                    {step.skill}
                                                </h4>
                                                <span className={`
                                                    text-xs px-2 py-0.5 rounded-full font-medium
                                                    ${step.priority === 'High'
                                                        ? 'bg-red-500/20 text-red-400'
                                                        : step.priority === 'Medium'
                                                            ? 'bg-orange-500/20 text-orange-400'
                                                            : 'bg-yellow-500/20 text-yellow-400'
                                                    }
                                                `}>
                                                    {step.priority} Priority
                                                </span>
                                                <span className="text-xs text-slate-500">
                                                    Gap: {step.gap}
                                                </span>
                                            </div>

                                            {/* Actions */}
                                            <div className="space-y-2">
                                                {step.actions.map((action, j) => (
                                                    <div key={j}
                                                         className="text-xs text-slate-400
                                                                    border-l-2 border-dark-700
                                                                    pl-3">
                                                        <span className="text-slate-300
                                                                         font-medium">
                                                            {action.action}
                                                        </span>
                                                        <span className="text-primary mx-1">
                                                            → {action.resource}
                                                        </span>
                                                        <span className="text-slate-500">
                                                            ({action.duration})
                                                        </span>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            {roadmap.roadmap.length === 0 && (
                                <div className="text-center py-8">
                                    <div className="text-4xl mb-3">🎉</div>
                                    <p className="text-green-400 font-bold">
                                        Congratulations! You meet all skill requirements!
                                    </p>
                                </div>
                            )}
                        </div>
                    )}

                </div>
            )}
        </div>
    )
}

export default Recommendation