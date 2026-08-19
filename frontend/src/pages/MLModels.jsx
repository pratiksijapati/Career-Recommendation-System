// =============================================================
// frontend/src/pages/MLModels.jsx
// =============================================================
// PURPOSE:
//   Machine Learning Models results page.
//   Fetches trained model results from FastAPI and displays:
//   1. Model Overview (accuracy metrics)
//   2. Random Forest results (confusion matrix + importances)
//   3. KNN results (confusion matrix + report)
//   4. K-Means clustering results
//   5. Model comparison
// =============================================================

import { useState, useEffect } from 'react'
import {
    BarChart, Bar, XAxis, YAxis, Tooltip,
    ResponsiveContainer, Cell, CartesianGrid,
    RadarChart, Radar, PolarGrid, PolarAngleAxis
} from 'recharts'
import api from '../api/axiosConfig'
import LoadingSpinner from '../components/LoadingSpinner'

const COLORS = ['#6366f1','#8b5cf6','#ec4899','#f59e0b','#10b981','#3b82f6']

// ── Custom Tooltip ──
const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
        return (
            <div className="bg-dark-800 border border-dark-700 rounded-lg p-3 text-sm">
                <p className="text-slate-300 font-medium mb-1">{label}</p>
                {payload.map((p, i) => (
                    <p key={i} style={{ color: p.color }}>
                        {p.name}: {typeof p.value === 'number' ? p.value.toFixed(2) : p.value}
                    </p>
                ))}
            </div>
        )
    }
    return null
}

// ── Accuracy Gauge Bar ──
const AccuracyBar = ({ label, accuracy, color }) => (
    <div className="mb-4">
        <div className="flex justify-between mb-1">
            <span className="text-slate-300 font-medium">{label}</span>
            <span className="font-bold text-lg" style={{ color }}>
                {accuracy}%
            </span>
        </div>
        <div className="h-4 bg-dark-700 rounded-full overflow-hidden">
            <div
                className="h-full rounded-full transition-all duration-1000"
                style={{ width: `${accuracy}%`, background: color }}
            />
        </div>
    </div>
)

// ── Confusion Matrix Component ──
const ConfusionMatrix = ({ matrix, careerNames }) => {
    if (!matrix || !careerNames) return null

    // Shorten career names for display
    const shortNames = careerNames.map(n =>
        n.split(' ').slice(0, 2).join(' ')
    )

    return (
        <div className="overflow-auto">
            <table className="text-xs border-collapse w-full">
                <thead>
                    <tr>
                        <th className="p-1 text-slate-500 text-left">A\P</th>
                        {shortNames.map(n => (
                            <th key={n}
                                className="p-1 text-slate-400 text-center"
                                style={{ maxWidth: 60, fontSize: 9 }}>
                                {n}
                            </th>
                        ))}
                    </tr>
                </thead>
                <tbody>
                    {matrix.map((row, i) => (
                        <tr key={i}>
                            <td className="p-1 text-slate-400 font-medium"
                                style={{ fontSize: 9 }}>
                                {shortNames[i]}
                            </td>
                            {row.map((val, j) => (
                                <td key={j}
                                    className="p-1 text-center font-bold rounded"
                                    style={{
                                        background: i === j
                                            ? `rgba(99,102,241,${val / Math.max(...row) * 0.8})`
                                            : val > 0
                                                ? `rgba(239,68,68,${val / Math.max(...row) * 0.5})`
                                                : 'transparent',
                                        color: i === j ? '#a5b4fc' : val > 0 ? '#fca5a5' : '#475569',
                                        fontSize: 10,
                                    }}>
                                    {val}
                                </td>
                            ))}
                        </tr>
                    ))}
                </tbody>
            </table>
            <div className="flex gap-4 mt-2 text-xs">
                <span className="flex items-center gap-1">
                    <div className="w-3 h-3 rounded bg-indigo-500/60" />
                    <span className="text-slate-400">Correct predictions (diagonal)</span>
                </span>
                <span className="flex items-center gap-1">
                    <div className="w-3 h-3 rounded bg-red-500/40" />
                    <span className="text-slate-400">Wrong predictions</span>
                </span>
            </div>
        </div>
    )
}

const MLModels = () => {
    const [mlData,    setMlData]    = useState(null)
    const [loading,   setLoading]   = useState(true)
    const [error,     setError]     = useState(null)
    const [activeTab, setActiveTab] = useState('overview')

    // Fetch ML results on page load
    useEffect(() => {
        const fetchML = async () => {
            try {
                setLoading(true)
                // /api/ml/train trains all models and returns results
                const res = await api.get('/api/ml/train')
                setMlData(res.data)
            } catch (err) {
                setError('Failed to load ML results. Make sure backend is running.')
                console.error(err)
            } finally {
                setLoading(false)
            }
        }
        fetchML()
    }, [])

    if (loading) return (
        <LoadingSpinner message="Training ML models... this may take a moment" />
    )

    if (error) return (
        <div className="max-w-7xl mx-auto px-4 py-8">
            <div className="card border-red-500/50 text-center">
                <div className="text-4xl mb-3">❌</div>
                <p className="text-red-400">{error}</p>
            </div>
        </div>
    )

    // Prepare feature importance data for chart
    const importanceData = mlData?.random_forest?.importances
        ? Object.entries(mlData.random_forest.importances)
            .slice(0, 10)
            .map(([feature, value]) => ({
                feature: feature.replace(/_/g, ' '),
                importance: parseFloat(value.toFixed(4)),
            }))
        : []

    // Prepare cluster data for chart
    const clusterData = mlData?.kmeans?.cluster_summary?.map(c => ({
        name: `Cluster ${c.cluster_id}`,
        students: c.student_count,
        career: c.dominant_career,
    })) || []

    // Tabs
    const tabs = [
        { id: 'overview',  label: '📊 Overview'       },
        { id: 'rf',        label: '🌲 Random Forest'  },
        { id: 'knn',       label: '👥 KNN'            },
        { id: 'kmeans',    label: '🔵 K-Means'        },
        { id: 'compare',   label: '⚖️ Comparison'     },
    ]

    return (
        <div className="max-w-7xl mx-auto px-4 py-8 animate-fade-in">

            {/* ── Page Header ── */}
            <div className="mb-8">
                <h1 className="text-3xl font-bold text-white mb-2">
                    🤖 Machine Learning Models
                </h1>
                <p className="text-slate-400">
                    Training results, evaluation metrics and model comparison
                </p>
            </div>

            {/* ── Tab Navigation ── */}
            <div className="flex gap-2 mb-8 flex-wrap border-b border-dark-700">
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
            {activeTab === 'overview' && mlData && (
                <div className="animate-fade-in space-y-6">

                    {/* Accuracy metric cards */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        {[
                            { label: 'RF Accuracy',    value: `${mlData.random_forest.accuracy}%`, icon: '🌲', color: '#6366f1' },
                            { label: 'KNN Accuracy',   value: `${mlData.knn.accuracy}%`,           icon: '👥', color: '#8b5cf6' },
                            { label: 'K-Means Clusters', value: mlData.kmeans.n_clusters,          icon: '🔵', color: '#ec4899' },
                            { label: 'Winner',         value: mlData.comparison.winner,             icon: '🏆', color: '#f59e0b' },
                        ].map(m => (
                            <div key={m.label} className="metric-card">
                                <div className="text-2xl mb-2">{m.icon}</div>
                                <div className="text-xl font-bold mb-1"
                                     style={{ color: m.color }}>
                                    {m.value}
                                </div>
                                <div className="text-slate-400 text-sm">{m.label}</div>
                            </div>
                        ))}
                    </div>

                    {/* Accuracy bars */}
                    <div className="card">
                        <h3 className="text-white font-bold mb-6">
                            🎯 Model Accuracy Overview
                        </h3>
                        <AccuracyBar
                            label="🌲 Random Forest"
                            accuracy={mlData.random_forest.accuracy}
                            color="#6366f1"
                        />
                        <AccuracyBar
                            label="👥 K-Nearest Neighbors (KNN)"
                            accuracy={mlData.knn.accuracy}
                            color="#8b5cf6"
                        />

                        {/* Winner announcement */}
                        <div className="mt-4 p-4 rounded-xl border"
                             style={{
                                 background: '#6366f122',
                                 borderColor: '#6366f144'
                             }}>
                            <p className="text-primary font-bold">
                                🏆 {mlData.comparison.winner} achieves higher accuracy
                                and is used as the primary recommendation model.
                            </p>
                        </div>
                    </div>

                    {/* ML Pipeline */}
                    <div className="card">
                        <h3 className="text-white font-bold mb-4">
                            🔄 ML Pipeline
                        </h3>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                            {[
                                { step: '1', title: 'Data Loading',      desc: 'Load Nepal CSV dataset', icon: '📁' },
                                { step: '2', title: 'Preprocessing',     desc: 'Clean, encode, scale',   icon: '🧹' },
                                { step: '3', title: 'Train/Test Split',  desc: '80% train / 20% test',   icon: '✂️' },
                                { step: '4', title: 'Model Training',    desc: 'RF, KNN, K-Means',       icon: '🤖' },
                            ].map(s => (
                                <div key={s.step}
                                     className="bg-dark-900 rounded-xl p-4 text-center
                                                border border-dark-700">
                                    <div className="text-2xl mb-2">{s.icon}</div>
                                    <div className="text-primary font-bold text-xs mb-1">
                                        Step {s.step}
                                    </div>
                                    <div className="text-white font-semibold text-sm mb-1">
                                        {s.title}
                                    </div>
                                    <div className="text-slate-400 text-xs">{s.desc}</div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Training info */}
                    <div className="card">
                        <h3 className="text-white font-bold mb-4">
                            📋 Training Details
                        </h3>
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                            {[
                                { label: 'Training Samples', value: mlData.random_forest.train_samples },
                                { label: 'Test Samples',     value: mlData.random_forest.test_samples  },
                                { label: 'Train/Test Split', value: '80% / 20%'                        },
                                { label: 'RF Trees',         value: '100 estimators'                   },
                                { label: 'KNN Neighbors',    value: `K = ${mlData.knn.n_neighbors}`    },
                                { label: 'K-Means Clusters', value: `K = ${mlData.kmeans.n_clusters}`  },
                            ].map(item => (
                                <div key={item.label}
                                     className="bg-dark-900 rounded-lg p-3
                                                border border-dark-700">
                                    <div className="text-slate-400 text-xs mb-1">
                                        {item.label}
                                    </div>
                                    <div className="text-primary font-bold">
                                        {item.value}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}

            {/* ══════════════════════════════════════════════
                TAB 2: RANDOM FOREST
            ══════════════════════════════════════════════ */}
            {activeTab === 'rf' && mlData && (
                <div className="animate-fade-in space-y-6">

                    {/* RF Info card */}
                    <div className="card"
                         style={{ borderColor: '#6366f144',
                                  background: '#6366f108' }}>
                        <div className="flex items-start gap-4">
                            <span className="text-4xl">🌲</span>
                            <div>
                                <h3 className="text-white font-bold text-xl mb-2">
                                    Random Forest Classifier
                                </h3>
                                <p className="text-slate-400 leading-relaxed">
                                    Random Forest builds <strong className="text-white">
                                    100 decision trees</strong> during training.
                                    Each tree sees a random subset of features and data.
                                    Final prediction = majority vote across all trees.
                                    This ensemble approach makes it robust and accurate.
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Accuracy + Confusion Matrix */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="card">
                            <h3 className="text-white font-bold mb-4">
                                🎯 Accuracy
                            </h3>
                            <div className="text-center py-6">
                                <div className="text-6xl font-black text-primary mb-2">
                                    {mlData.random_forest.accuracy}%
                                </div>
                                <div className="text-slate-400">
                                    Test Set Accuracy
                                </div>
                                <div className="text-slate-500 text-sm mt-1">
                                    on {mlData.random_forest.test_samples} unseen samples
                                </div>
                            </div>
                            <div className="h-2 bg-dark-700 rounded-full mt-4">
                                <div
                                    className="h-full rounded-full bg-gradient-to-r
                                               from-primary to-secondary"
                                    style={{ width: `${mlData.random_forest.accuracy}%` }}
                                />
                            </div>
                        </div>

                        <div className="card">
                            <h3 className="text-white font-bold mb-4">
                                📊 Confusion Matrix
                            </h3>
                            <p className="text-slate-400 text-xs mb-3">
                                Rows = Actual career, Columns = Predicted career.
                                Diagonal = correct predictions.
                            </p>
                            <ConfusionMatrix
                                matrix={mlData.random_forest.confusion_matrix}
                                careerNames={mlData.random_forest.career_names}
                            />
                        </div>
                    </div>

                    {/* Feature Importances */}
                    <div className="card">
                        <h3 className="text-white font-bold mb-2">
                            🔍 Top 10 Feature Importances
                        </h3>
                        <p className="text-slate-400 text-sm mb-4">
                            Which features matter most for predicting career?
                            Higher score = more important for prediction.
                        </p>
                        <ResponsiveContainer width="100%" height={320}>
                            <BarChart
                                data={importanceData}
                                layout="vertical"
                                margin={{ top: 5, right: 40, left: 120, bottom: 5 }}
                            >
                                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                                <XAxis
                                    type="number"
                                    tick={{ fill: '#94a3b8', fontSize: 11 }}
                                    domain={[0, 'auto']}
                                />
                                <YAxis
                                    type="category"
                                    dataKey="feature"
                                    tick={{ fill: '#94a3b8', fontSize: 11 }}
                                    width={115}
                                />
                                <Tooltip content={<CustomTooltip />} />
                                <Bar dataKey="importance" name="Importance"
                                     radius={[0, 4, 4, 0]}>
                                    {importanceData.map((_, i) => (
                                        <Cell key={i}
                                              fill={i < 3
                                                  ? '#6366f1'
                                                  : i < 6
                                                      ? '#8b5cf6'
                                                      : '#a78bfa'
                                              }
                                        />
                                    ))}
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                        <p className="text-slate-500 text-xs text-center mt-2">
                            📊 Darker purple = more important feature
                        </p>
                    </div>

                    {/* Classification Report */}
                    <div className="card">
                        <h3 className="text-white font-bold mb-4">
                            📋 Classification Report
                        </h3>
                        <p className="text-slate-400 text-sm mb-4">
                            Precision, Recall and F1-Score per career category.
                        </p>
                        <div className="overflow-auto">
                            <table className="w-full text-sm">
                                <thead>
                                    <tr className="border-b border-dark-700">
                                        {['Career', 'Precision', 'Recall', 'F1-Score', 'Support'].map(h => (
                                            <th key={h}
                                                className="py-2 px-3 text-left
                                                           text-slate-400 font-medium text-xs">
                                                {h}
                                            </th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody>
                                    {mlData.random_forest.career_names.map((career, i) => {
                                        const r = mlData.random_forest.report[career]
                                        if (!r) return null
                                        return (
                                            <tr key={career}
                                                className="border-b border-dark-700/50
                                                           hover:bg-dark-700/30">
                                                <td className="py-2 px-3 text-slate-300
                                                               font-medium text-xs">
                                                    {career}
                                                </td>
                                                <td className="py-2 px-3 text-center">
                                                    <span className="text-green-400 font-bold text-xs">
                                                        {(r.precision * 100).toFixed(1)}%
                                                    </span>
                                                </td>
                                                <td className="py-2 px-3 text-center">
                                                    <span className="text-blue-400 font-bold text-xs">
                                                        {(r.recall * 100).toFixed(1)}%
                                                    </span>
                                                </td>
                                                <td className="py-2 px-3 text-center">
                                                    <span className="text-primary font-bold text-xs">
                                                        {(r['f1-score'] * 100).toFixed(1)}%
                                                    </span>
                                                </td>
                                                <td className="py-2 px-3 text-center
                                                               text-slate-400 text-xs">
                                                    {r.support}
                                                </td>
                                            </tr>
                                        )
                                    })}
                                </tbody>
                            </table>
                        </div>
                        <div className="grid grid-cols-3 gap-3 mt-4">
                            {[
                                { term: 'Precision', color: 'text-green-400', desc: 'Of all predicted as Career X, how many actually are X?' },
                                { term: 'Recall',    color: 'text-blue-400',  desc: 'Of all actual Career X students, how many did we find?' },
                                { term: 'F1-Score',  color: 'text-primary',   desc: 'Harmonic mean of Precision and Recall. Best overall measure.' },
                            ].map(item => (
                                <div key={item.term}
                                     className="bg-dark-900 rounded-lg p-3
                                                border border-dark-700">
                                    <div className={`font-bold text-sm mb-1 ${item.color}`}>
                                        {item.term}
                                    </div>
                                    <div className="text-slate-400 text-xs leading-relaxed">
                                        {item.desc}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}

            {/* ══════════════════════════════════════════════
                TAB 3: KNN
            ══════════════════════════════════════════════ */}
            {activeTab === 'knn' && mlData && (
                <div className="animate-fade-in space-y-6">

                    <div className="card"
                         style={{ borderColor: '#8b5cf644',
                                  background: '#8b5cf608' }}>
                        <div className="flex items-start gap-4">
                            <span className="text-4xl">👥</span>
                            <div>
                                <h3 className="text-white font-bold text-xl mb-2">
                                    K-Nearest Neighbors (KNN)
                                </h3>
                                <p className="text-slate-400 leading-relaxed">
                                    KNN finds the <strong className="text-white">
                                    {mlData.knn.n_neighbors} most similar students
                                    </strong> from the training dataset and recommends
                                    the career that most of them chose.
                                    It is intuitive — "students like you became X."
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="card">
                            <h3 className="text-white font-bold mb-4">🎯 Accuracy</h3>
                            <div className="text-center py-6">
                                <div className="text-6xl font-black mb-2"
                                     style={{ color: '#8b5cf6' }}>
                                    {mlData.knn.accuracy}%
                                </div>
                                <div className="text-slate-400">Test Set Accuracy</div>
                            </div>
                            <div className="h-2 bg-dark-700 rounded-full mt-4">
                                <div className="h-full rounded-full"
                                     style={{
                                         width: `${mlData.knn.accuracy}%`,
                                         background: '#8b5cf6'
                                     }} />
                            </div>

                            {/* KNN Parameters */}
                            <div className="mt-6 space-y-2">
                                {[
                                    { label: 'K (Neighbors)',    value: mlData.knn.n_neighbors },
                                    { label: 'Distance Metric', value: 'Euclidean'             },
                                    { label: 'Weights',         value: 'Distance-based'        },
                                    { label: 'Feature Scaling', value: 'StandardScaler'        },
                                ].map(p => (
                                    <div key={p.label}
                                         className="flex justify-between py-2
                                                    border-b border-dark-700">
                                        <span className="text-slate-400 text-sm">
                                            {p.label}
                                        </span>
                                        <span className="text-secondary font-bold text-sm">
                                            {p.value}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="card">
                            <h3 className="text-white font-bold mb-4">
                                📊 Confusion Matrix
                            </h3>
                            <ConfusionMatrix
                                matrix={mlData.knn.confusion_matrix}
                                careerNames={mlData.knn.career_names}
                            />
                        </div>
                    </div>

                    {/* KNN Classification Report */}
                    <div className="card">
                        <h3 className="text-white font-bold mb-4">
                            📋 Classification Report
                        </h3>
                        <div className="overflow-auto">
                            <table className="w-full text-sm">
                                <thead>
                                    <tr className="border-b border-dark-700">
                                        {['Career', 'Precision', 'Recall', 'F1-Score', 'Support'].map(h => (
                                            <th key={h}
                                                className="py-2 px-3 text-left
                                                           text-slate-400 font-medium text-xs">
                                                {h}
                                            </th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody>
                                    {mlData.knn.career_names.map((career) => {
                                        const r = mlData.knn.report[career]
                                        if (!r) return null
                                        return (
                                            <tr key={career}
                                                className="border-b border-dark-700/50
                                                           hover:bg-dark-700/30">
                                                <td className="py-2 px-3 text-slate-300
                                                               font-medium text-xs">
                                                    {career}
                                                </td>
                                                <td className="py-2 px-3 text-center">
                                                    <span className="text-green-400 font-bold text-xs">
                                                        {(r.precision * 100).toFixed(1)}%
                                                    </span>
                                                </td>
                                                <td className="py-2 px-3 text-center">
                                                    <span className="text-blue-400 font-bold text-xs">
                                                        {(r.recall * 100).toFixed(1)}%
                                                    </span>
                                                </td>
                                                <td className="py-2 px-3 text-center">
                                                    <span className="text-secondary font-bold text-xs">
                                                        {(r['f1-score'] * 100).toFixed(1)}%
                                                    </span>
                                                </td>
                                                <td className="py-2 px-3 text-center
                                                               text-slate-400 text-xs">
                                                    {r.support}
                                                </td>
                                            </tr>
                                        )
                                    })}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            )}

            {/* ══════════════════════════════════════════════
                TAB 4: K-MEANS
            ══════════════════════════════════════════════ */}
            {activeTab === 'kmeans' && mlData && (
                <div className="animate-fade-in space-y-6">

                    <div className="card"
                         style={{ borderColor: '#ec489944',
                                  background: '#ec489908' }}>
                        <div className="flex items-start gap-4">
                            <span className="text-4xl">🔵</span>
                            <div>
                                <h3 className="text-white font-bold text-xl mb-2">
                                    K-Means Clustering
                                </h3>
                                <p className="text-slate-400 leading-relaxed">
                                    K-Means is an <strong className="text-white">
                                    unsupervised algorithm</strong> — it finds natural
                                    student groupings WITHOUT using career labels.
                                    It discovered <strong className="text-white">
                                    {mlData.kmeans.n_clusters} distinct student
                                    profile types</strong> in our Nepal dataset.
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Cluster cards */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {mlData.kmeans.cluster_summary.map((cluster, i) => (
                            <div key={cluster.cluster_id} className="card">
                                <div className="flex items-center justify-between mb-4">
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-xl
                                                        flex items-center justify-center
                                                        font-bold text-white text-lg"
                                             style={{ background: COLORS[i] }}>
                                            {cluster.cluster_id}
                                        </div>
                                        <div>
                                            <div className="text-white font-bold">
                                                Cluster {cluster.cluster_id}
                                            </div>
                                            <div className="text-slate-400 text-xs">
                                                {cluster.student_count} students
                                            </div>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <div className="text-xs text-slate-400 mb-1">
                                            Dominant Career
                                        </div>
                                        <div className="text-xs font-bold"
                                             style={{ color: COLORS[i] }}>
                                            {cluster.dominant_career}
                                        </div>
                                    </div>
                                </div>

                                {/* Skill bars */}
                                <div className="space-y-2">
                                    {Object.entries(cluster.avg_skills || {}).map(([skill, val]) => (
                                        <div key={skill}>
                                            <div className="flex justify-between text-xs mb-1">
                                                <span className="text-slate-400">
                                                    {skill.replace(/_/g, ' ')}
                                                </span>
                                                <span style={{ color: COLORS[i] }}
                                                      className="font-bold">
                                                    {val}/5
                                                </span>
                                            </div>
                                            <div className="h-1.5 bg-dark-700 rounded-full">
                                                <div className="h-full rounded-full"
                                                     style={{
                                                         width: `${val * 20}%`,
                                                         background: COLORS[i]
                                                     }} />
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Cluster distribution chart */}
                    <div className="card">
                        <h3 className="text-white font-bold mb-4">
                            📊 Student Count per Cluster
                        </h3>
                        <ResponsiveContainer width="100%" height={250}>
                            <BarChart data={clusterData}
                                      margin={{ top: 10, right: 30, left: 0, bottom: 5 }}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                                <XAxis dataKey="name"
                                       tick={{ fill: '#94a3b8', fontSize: 12 }} />
                                <YAxis tick={{ fill: '#94a3b8', fontSize: 11 }} />
                                <Tooltip content={<CustomTooltip />} />
                                <Bar dataKey="students" name="Students"
                                     radius={[4, 4, 0, 0]}>
                                    {clusterData.map((_, i) => (
                                        <Cell key={i} fill={COLORS[i]} />
                                    ))}
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            )}

            {/* ══════════════════════════════════════════════
                TAB 5: COMPARISON
            ══════════════════════════════════════════════ */}
            {activeTab === 'compare' && mlData && (
                <div className="animate-fade-in space-y-6">

                    {/* Side by side comparison */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {[
                            {
                                name:     'Random Forest',
                                icon:     '🌲',
                                color:    '#6366f1',
                                accuracy: mlData.random_forest.accuracy,
                                type:     'Supervised',
                                use:      'Primary prediction model',
                                pros:     ['Most accurate', 'Feature importance', 'Resistant to overfitting'],
                                cons:     ['Slower to predict', 'Less interpretable'],
                            },
                            {
                                name:     'KNN',
                                icon:     '👥',
                                color:    '#8b5cf6',
                                accuracy: mlData.knn.accuracy,
                                type:     'Supervised',
                                use:      'Similarity-based recommendation',
                                pros:     ['Intuitive', 'No training phase', 'Finds similar students'],
                                cons:     ['Slower for large datasets', 'Needs scaling'],
                            },
                        ].map(model => (
                            <div key={model.name} className="card"
                                 style={{ borderColor: `${model.color}44` }}>
                                <div className="flex items-center gap-3 mb-4">
                                    <span className="text-3xl">{model.icon}</span>
                                    <div>
                                        <h3 className="text-white font-bold">
                                            {model.name}
                                        </h3>
                                        <span className="text-xs px-2 py-0.5 rounded-full"
                                              style={{
                                                  background: `${model.color}22`,
                                                  color: model.color
                                              }}>
                                            {model.type}
                                        </span>
                                    </div>
                                    <div className="ml-auto text-3xl font-black"
                                         style={{ color: model.color }}>
                                        {model.accuracy}%
                                    </div>
                                </div>

                                <div className="h-2 bg-dark-700 rounded-full mb-4">
                                    <div className="h-full rounded-full"
                                         style={{
                                             width: `${model.accuracy}%`,
                                             background: model.color
                                         }} />
                                </div>

                                <div className="text-slate-400 text-sm mb-3">
                                    <strong className="text-white">Use: </strong>
                                    {model.use}
                                </div>

                                <div className="space-y-1 mb-3">
                                    {model.pros.map(p => (
                                        <div key={p} className="text-green-400 text-xs">
                                            ✅ {p}
                                        </div>
                                    ))}
                                </div>
                                <div className="space-y-1">
                                    {model.cons.map(c => (
                                        <div key={c} className="text-red-400 text-xs">
                                            ⚠️ {c}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Final verdict */}
                    <div className="card text-center"
                         style={{ borderColor: '#f59e0b44',
                                  background: '#f59e0b08' }}>
                        <div className="text-4xl mb-3">🏆</div>
                        <h3 className="text-white font-bold text-xl mb-2">
                            Final Verdict
                        </h3>
                        <p className="text-slate-400 max-w-2xl mx-auto">
                            <strong className="text-yellow-400">
                                {mlData.comparison.winner}
                            </strong> achieves higher accuracy.
                            Our recommendation engine combines both models —
                            <strong className="text-primary"> RF (60%)</strong> +
                            <strong className="text-secondary"> KNN (40%)</strong>
                            — for the most balanced and accurate career recommendations.
                        </p>

                        <div className="flex justify-center gap-8 mt-6">
                            <div>
                                <div className="text-3xl font-black text-primary">
                                    {mlData.random_forest.accuracy}%
                                </div>
                                <div className="text-slate-400 text-sm">
                                    Random Forest
                                </div>
                            </div>
                            <div className="text-slate-600 text-3xl font-light">vs</div>
                            <div>
                                <div className="text-3xl font-black text-secondary">
                                    {mlData.knn.accuracy}%
                                </div>
                                <div className="text-slate-400 text-sm">KNN</div>
                            </div>
                        </div>
                    </div>
                </div>
            )}

        </div>
    )
}

export default MLModels