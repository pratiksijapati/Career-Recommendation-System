# =============================================================
# backend/routes/ml_routes.py
# =============================================================
# PURPOSE:
#   API endpoints for ML model results.
#   React calls these to display model accuracy,
#   confusion matrices, feature importances, clusters.
#
# ENDPOINTS:
#   GET /api/ml/train    → train all models, return results
#   GET /api/ml/rf       → Random Forest results only
#   GET /api/ml/knn      → KNN results only
#   GET /api/ml/kmeans   → K-Means cluster results
# =============================================================

from fastapi import APIRouter, HTTPException
from modules.ml_models import train_all_models

router = APIRouter(prefix="/api/ml", tags=["ML Models"])

# ── Cache trained models ──
# Training takes a few seconds so we cache results
# after first call and reuse for subsequent calls
_models_cache = None

def get_models():
    """Get or train all models."""
    global _models_cache
    if _models_cache is None:
        _models_cache = train_all_models()
    return _models_cache


# =============================================================
# ENDPOINT 1: Train All Models
# =============================================================
@router.get("/train")
def train_models():
    """
    Train all ML models and return combined results.
    React calls this when ML page loads.

    Returns accuracy, confusion matrices, feature importances,
    cluster summaries for all 3 models.
    """
    try:
        models = get_models()

        return {
            "status": "success",
            "random_forest": {
                "accuracy":         models["rf"]["accuracy"],
                "train_samples":    models["rf"]["train_samples"],
                "test_samples":     models["rf"]["test_samples"],
                "confusion_matrix": models["rf"]["confusion_matrix"],
                "career_names":     models["rf"]["career_names"],
                "importances":      models["rf"]["importances"],
                "report":           models["rf"]["report"],
            },
            "knn": {
                "accuracy":         models["knn"]["accuracy"],
                "n_neighbors":      models["knn"]["n_neighbors"],
                "confusion_matrix": models["knn"]["confusion_matrix"],
                "career_names":     models["knn"]["career_names"],
                "report":           models["knn"]["report"],
            },
            "kmeans": {
                "n_clusters":      models["kmeans"]["n_clusters"],
                "cluster_summary": models["kmeans"]["cluster_summary"],
            },
            "comparison": {
                "rf_accuracy":  models["rf"]["accuracy"],
                "knn_accuracy": models["knn"]["accuracy"],
                "winner": (
                    "Random Forest"
                    if models["rf"]["accuracy"] >= models["knn"]["accuracy"]
                    else "KNN"
                )
            }
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# =============================================================
# ENDPOINT 2: Random Forest Only
# =============================================================
@router.get("/rf")
def get_rf_results():
    """Returns only Random Forest results."""
    try:
        models = get_models()
        return {
            "accuracy":         models["rf"]["accuracy"],
            "confusion_matrix": models["rf"]["confusion_matrix"],
            "career_names":     models["rf"]["career_names"],
            "importances":      models["rf"]["importances"],
            "report":           models["rf"]["report"],
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# =============================================================
# ENDPOINT 3: KNN Only
# =============================================================
@router.get("/knn")
def get_knn_results():
    """Returns only KNN results."""
    try:
        models = get_models()
        return {
            "accuracy":         models["knn"]["accuracy"],
            "n_neighbors":      models["knn"]["n_neighbors"],
            "confusion_matrix": models["knn"]["confusion_matrix"],
            "career_names":     models["knn"]["career_names"],
            "report":           models["knn"]["report"],
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# =============================================================
# ENDPOINT 4: K-Means Only
# =============================================================
@router.get("/kmeans")
def get_kmeans_results():
    """Returns only K-Means cluster results."""
    try:
        models = get_models()
        return {
            "n_clusters":      models["kmeans"]["n_clusters"],
            "cluster_summary": models["kmeans"]["cluster_summary"],
            "cluster_labels":  models["kmeans"]["cluster_labels"],
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))