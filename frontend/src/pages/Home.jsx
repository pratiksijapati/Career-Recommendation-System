// =============================================================
// frontend/src/pages/Home.jsx
// =============================================================
// PURPOSE:
//   Landing page of the application.
//   Shows project title, features, tech stack,
//   Nepal context, and navigation cards.
// =============================================================

import { Link } from 'react-router-dom'
import { useState, useEffect } from 'react'
import api from '../api/axiosConfig'

const Home = () => {
    // State to store dataset stats from backend
    const [stats, setStats] = useState(null)

    // Fetch basic stats when page loads
    useEffect(() => {
        const fetchStats = async () => {
            try {
                const res = await api.get('/api/eda/summary')
                setStats(res.data)
            } catch (err) {
                console.error('Could not fetch stats:', err)
            }
        }
        fetchStats()
    }, [])

    // Feature cards data
    const features = [
        {
            icon: '📊',
            title: 'Exploratory Data Analysis',
            desc: 'Deep analysis of Nepal student dataset with interactive charts and insights',
            color: '#6366f1',
            path: '/eda'
        },
        {
            icon: '🤖',
            title: 'Machine Learning Models',
            desc: 'Random Forest, KNN and K-Means algorithms trained and compared',
            color: '#8b5cf6',
            path: '/ml'
        },
        {
            icon: '🎯',
            title: 'Career Recommendation',
            desc: 'AI-powered personalized career recommendations with match percentage',
            color: '#ec4899',
            path: '/recommendation'
        },
        {
            icon: '📈',
            title: 'Dashboard',
            desc: 'Complete overview of all analysis, models and system performance',
            color: '#f59e0b',
            path: '/dashboard'
        },
    ]

    // Tech stack
    const techStack = [
        { name: 'React',        icon: '⚛️',  category: 'Frontend'    },
        { name: 'FastAPI',      icon: '⚡',  category: 'Backend'     },
        { name: 'Scikit-learn', icon: '🧠',  category: 'ML'          },
        { name: 'Pandas',       icon: '🐼',  category: 'Data'        },
        { name: 'Tailwind CSS', icon: '🎨',  category: 'Styling'     },
        { name: 'Recharts',     icon: '📊',  category: 'Charts'      },
    ]

    return (
        <div className="max-w-7xl mx-auto px-4 py-8 animate-fade-in">

            {/* ══════════════════════════════════════════════
                SECTION 1: Hero
            ══════════════════════════════════════════════ */}
            <div className="text-center mb-12">
                <div className="text-6xl mb-4">🎓</div>
                <h1 className="text-4xl md:text-5xl font-extrabold text-white mb-4">
                    AI-Powered Career
                    <span className="text-transparent bg-clip-text
                                     bg-gradient-to-r from-primary to-secondary">
                        {' '}Recommendation
                    </span>
                </h1>
                <p className="text-slate-400 text-lg max-w-2xl mx-auto mb-6">
                    Skill Gap Analysis System for Nepali Students
                    using Machine Learning
                </p>

                {/* CTA Buttons */}
                <div className="flex items-center justify-center gap-4 flex-wrap">
                    <Link to="/recommendation">
                        <button className="btn-primary text-base px-8 py-3">
                            🚀 Get Career Recommendation
                        </button>
                    </Link>
                    <Link to="/eda">
                        <button className="btn-outline text-base px-8 py-3">
                            📊 Explore Data
                        </button>
                    </Link>
                </div>
            </div>

            {/* ══════════════════════════════════════════════
                SECTION 2: Live Stats from Backend
            ══════════════════════════════════════════════ */}
            {stats && (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-12">
                    {[
                        { label: 'Students',      value: stats.total_students, icon: '👨‍🎓' },
                        { label: 'Careers',       value: stats.career_count,   icon: '🎯' },
                        { label: 'Features',      value: stats.total_features, icon: '📋' },
                        { label: 'Avg GPA',       value: stats.avg_gpa,        icon: '🎓' },
                    ].map((stat) => (
                        <div key={stat.label} className="metric-card">
                            <div className="text-2xl mb-2">{stat.icon}</div>
                            <div className="text-2xl font-bold text-primary">
                                {stat.value}
                            </div>
                            <div className="text-slate-400 text-sm">
                                {stat.label}
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* ══════════════════════════════════════════════
                SECTION 3: Feature Cards
            ══════════════════════════════════════════════ */}
            <div className="mb-12">
                <h2 className="section-title text-center">✨ System Features</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    {features.map((feat) => (
                        <Link
                            key={feat.path}
                            to={feat.path}
                            className="no-underline group"
                        >
                            <div className="card hover:border-primary
                                            transition-all duration-300
                                            group-hover:transform
                                            group-hover:-translate-y-1
                                            h-full">
                                {/* Icon */}
                                <div
                                    className="text-3xl mb-3 w-12 h-12 rounded-xl
                                                flex items-center justify-center"
                                    style={{ background: `${feat.color}22` }}
                                >
                                    {feat.icon}
                                </div>

                                {/* Content */}
                                <h3 className="text-white font-bold mb-2">
                                    {feat.title}
                                </h3>
                                <p className="text-slate-400 text-sm leading-relaxed">
                                    {feat.desc}
                                </p>

                                {/* Arrow */}
                                <div className="mt-4 text-primary text-sm font-medium
                                                group-hover:translate-x-1 transition-transform">
                                    Explore →
                                </div>
                            </div>
                        </Link>
                    ))}
                </div>
            </div>

            {/* ══════════════════════════════════════════════
                SECTION 4: Nepal Context
            ══════════════════════════════════════════════ */}
            <div className="card mb-12">
                <div className="flex items-start gap-4">
                    <span className="text-4xl">🇳🇵</span>
                    <div>
                        <h2 className="text-white font-bold text-xl mb-2">
                            Nepal-Specific Career System
                        </h2>
                        <p className="text-slate-400 leading-relaxed mb-4">
                            This system is specifically designed for Nepali students,
                            covering careers relevant to Nepal's employment market
                            across all 7 provinces. The dataset includes Nepal-specific
                            attributes like province, district, school type and
                            medium of instruction.
                        </p>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                            {[
                                { label: '7 Provinces',      icon: '🗺️' },
                                { label: '56 Careers',       icon: '💼' },
                                { label: '15 Sectors',       icon: '🏢' },
                                { label: '2000 Students',    icon: '👥' },
                            ].map((item) => (
                                <div key={item.label}
                                     className="bg-dark-900 rounded-lg p-3 text-center">
                                    <div className="text-xl mb-1">{item.icon}</div>
                                    <div className="text-slate-300 text-sm font-medium">
                                        {item.label}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            {/* ══════════════════════════════════════════════
                SECTION 5: ML Algorithms
            ══════════════════════════════════════════════ */}
            <div className="mb-12">
                <h2 className="section-title text-center">🤖 ML Algorithms Used</h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {[
                        {
                            name:  'Random Forest',
                            icon:  '🌲',
                            color: '#6366f1',
                            role:  'Primary Prediction Model',
                            desc:  'Builds 100 decision trees and takes majority vote for career prediction. Most accurate model.',
                            metric: '60% weight in final recommendation'
                        },
                        {
                            name:  'K-Nearest Neighbors',
                            icon:  '👥',
                            color: '#8b5cf6',
                            role:  'Similarity Matching',
                            desc:  'Finds 5 most similar students and recommends careers they chose. Intuitive and explainable.',
                            metric: '40% weight in final recommendation'
                        },
                        {
                            name:  'K-Means Clustering',
                            icon:  '🔵',
                            color: '#ec4899',
                            role:  'Profile Grouping',
                            desc:  'Groups students into 4 natural clusters without labels. Reveals hidden profile patterns.',
                            metric: 'Unsupervised analysis'
                        },
                    ].map((algo) => (
                        <div key={algo.name} className="card">
                            {/* Header */}
                            <div className="flex items-center gap-3 mb-3">
                                <div
                                    className="w-10 h-10 rounded-lg flex items-center
                                                justify-center text-xl"
                                    style={{ background: `${algo.color}22` }}
                                >
                                    {algo.icon}
                                </div>
                                <div>
                                    <h3 className="text-white font-bold text-sm">
                                        {algo.name}
                                    </h3>
                                    <p style={{ color: algo.color }}
                                       className="text-xs font-medium">
                                        {algo.role}
                                    </p>
                                </div>
                            </div>

                            {/* Description */}
                            <p className="text-slate-400 text-sm leading-relaxed mb-3">
                                {algo.desc}
                            </p>

                            {/* Metric badge */}
                            <div
                                className="text-xs px-3 py-1 rounded-full inline-block"
                                style={{
                                    background: `${algo.color}22`,
                                    color: algo.color
                                }}
                            >
                                {algo.metric}
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* ══════════════════════════════════════════════
                SECTION 6: Tech Stack
            ══════════════════════════════════════════════ */}
            <div className="mb-12">
                <h2 className="section-title text-center">🛠️ Technology Stack</h2>
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
                    {techStack.map((tech) => (
                        <div key={tech.name}
                             className="card text-center hover:border-primary
                                        transition-colors duration-200">
                            <div className="text-2xl mb-2">{tech.icon}</div>
                            <div className="text-white font-semibold text-sm">
                                {tech.name}
                            </div>
                            <div className="text-slate-500 text-xs mt-1">
                                {tech.category}
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* ══════════════════════════════════════════════
                SECTION 7: Footer
            ══════════════════════════════════════════════ */}
            <div className="text-center py-8 border-t border-dark-700">
                <p className="text-slate-500 text-sm">
                    🎓 Final Year Project &nbsp;|&nbsp;
                    AI-Powered Career Recommendation System &nbsp;|&nbsp;
                    Nepal 🇳🇵
                </p>
            </div>

        </div>
    )
}

export default Home