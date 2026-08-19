// =============================================================
// frontend/src/components/LoadingSpinner.jsx
// =============================================================
// PURPOSE:
//   Reusable loading animation component.
//   Shown while waiting for API responses.
//   Used by all pages.
// =============================================================

const LoadingSpinner = ({ message = "Loading..." }) => {
    return (
        <div className="flex flex-col items-center justify-center py-20">

            {/* Spinning circle animation */}
            <div className="relative">
                {/* Outer ring */}
                <div className="w-16 h-16 rounded-full border-4 border-dark-700" />
                {/* Spinning colored arc */}
                <div className="w-16 h-16 rounded-full border-4 border-primary
                                border-t-transparent animate-spin absolute top-0 left-0" />
            </div>

            {/* Loading message */}
            <p className="mt-4 text-slate-400 text-sm animate-pulse">
                {message}
            </p>
        </div>
    )
}

export default LoadingSpinner