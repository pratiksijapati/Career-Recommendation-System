// =============================================================
// frontend/src/App.jsx — Final Complete Version
// =============================================================
// All 5 pages connected with routing.
// Navbar appears on every page.
// =============================================================

import { BrowserRouter, Routes, Route } from 'react-router-dom'

// Components
import Navbar from './components/Navbar'

// Pages
import Home           from './pages/Home'
import EDA            from './pages/EDA'
import MLModels       from './pages/MLModels'
import Recommendation from './pages/Recommendation'
import Dashboard      from './pages/Dashboard'

function App() {
    return (
        <BrowserRouter>
            <div className="min-h-screen bg-dark-900">

                {/* Navbar on every page */}
                <Navbar />

                {/* Page content based on URL */}
                <Routes>
                    <Route path="/"               element={<Home />}           />
                    <Route path="/eda"             element={<EDA />}            />
                    <Route path="/ml"              element={<MLModels />}       />
                    <Route path="/recommendation"  element={<Recommendation />} />
                    <Route path="/dashboard"       element={<Dashboard />}      />

                    {/* 404 page for unknown routes */}
                    <Route path="*" element={
                        <div className="max-w-7xl mx-auto px-4 py-20 text-center">
                            <div className="text-6xl mb-4">404</div>
                            <h2 className="text-2xl font-bold text-white mb-2">
                                Page Not Found
                            </h2>
                            <p className="text-slate-400 mb-6">
                                The page you are looking for does not exist.
                            </p>
                            <a href="/"
                               className="btn-primary inline-block px-8 py-3">
                                🏠 Go Home
                            </a>
                        </div>
                    } />
                </Routes>

            </div>
        </BrowserRouter>
    )
}

export default App