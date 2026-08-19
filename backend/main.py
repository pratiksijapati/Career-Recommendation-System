# =============================================================
# backend/main.py — FastAPI Entry Point (Updated)
# =============================================================

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

# Import all route files
from routes import eda_routes, ml_routes, recommend_routes

# Create FastAPI app
app = FastAPI(
    title="Career Recommendation API",
    version="1.0.0",
    description="AI-Powered Career Recommendation System"
)

# ── CORS Middleware ──
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Register all route files ──
# Each router adds its endpoints to the app
# prefix is already set inside each route file
app.include_router(eda_routes.router)
app.include_router(ml_routes.router)
app.include_router(recommend_routes.router)

# ── Root endpoint ──
@app.get("/")
def root():
    return {
        "message": "Career Recommendation API is running!",
        "version": "1.0.0",
        "docs":    "Visit /docs for API documentation",
        "endpoints": {
            "eda":         "/api/eda/summary",
            "ml":          "/api/ml/train",
            "recommend":   "/api/recommend",
            "health":      "/api/health",
        }
    }

# ── Health check ──
@app.get("/api/health")
def health_check():
    return {"status": "healthy", "message": "Backend is running"}