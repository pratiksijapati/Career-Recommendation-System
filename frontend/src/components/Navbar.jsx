// =============================================================
// frontend/src/components/Navbar.jsx
// =============================================================
// PURPOSE:
//   Top navigation bar shown on all pages.
//   Contains logo, project title, and nav links.
//   Active link is highlighted based on current URL.
// =============================================================

import { Link, useLocation } from 'react-router-dom'

// Navigation links configuration
// path = URL, label = display text, icon = emoji
const NAV_LINKS = [
    { path: '/',               label: 'Home',            icon: '🏠' },
    { path: '/eda',            label: 'Data Analysis',   icon: '📊' },
    { path: '/ml',             label: 'ML Models',       icon: '🤖' },
    { path: '/recommendation', label: 'Recommend',       icon: '🎯' },
    { path: '/dashboard',      label: 'Dashboard',       icon: '📈' },
]

const Navbar = () => {
    // useLocation gives current URL path
    // Used to highlight active nav link
    const location = useLocation()

    return (
        <nav className="bg-dark-800 border-b border-dark-700 sticky top-0 z-50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between h-16">

                    {/* ── Logo and Title ── */}
                    <Link to="/" className="flex items-center gap-3 no-underline">
                        <span className="text-2xl">🎓</span>
                        <div>
                            <h1 className="text-white font-bold text-lg leading-none">
                                Career AI
                            </h1>
                            <p className="text-slate-400 text-xs leading-none">
                                Nepal Career System
                            </p>
                        </div>
                    </Link>

                    {/* ── Navigation Links ── */}
                    <div className="flex items-center gap-1">
                        {NAV_LINKS.map((link) => {
                            // Check if this link matches current URL
                            const isActive = location.pathname === link.path

                            return (
                                <Link
                                    key={link.path}
                                    to={link.path}
                                    className={`
                                        flex items-center gap-2 px-3 py-2 rounded-lg
                                        text-sm font-medium transition-all duration-200
                                        no-underline
                                        ${isActive
                                            // Active: highlighted with primary color
                                            ? 'bg-primary text-white'
                                            // Inactive: subtle hover effect
                                            : 'text-slate-400 hover:text-white hover:bg-dark-700'
                                        }
                                    `}
                                >
                                    <span>{link.icon}</span>
                                    <span className="hidden md:block">{link.label}</span>
                                </Link>
                            )
                        })}
                    </div>

                    {/* ── Status Indicator ── */}
                    <div className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                        <span className="text-slate-400 text-xs hidden sm:block">
                            System Online
                        </span>
                    </div>

                </div>
            </div>
        </nav>
    )
}

export default Navbar