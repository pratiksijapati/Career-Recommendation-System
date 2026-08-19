# =============================================================
# backend/modules/recommender.py
# =============================================================
# PURPOSE:
#   Takes a student profile and returns career recommendations.
#   Combines RF (60%) + KNN (40%) probability scores
#   to calculate final match percentage.
#
# USED BY:
#   routes/recommend_routes.py
# =============================================================

import numpy as np
import pandas as pd
from sklearn.preprocessing import StandardScaler

from modules.data_loader import (
    load_data, FEATURE_COLS, SKILL_COLS, TARGET_COL
)

# ── Required skill levels per career (scale 1-5) ──
# Defines the "ideal" student profile for each career
# Used in skill gap analysis
CAREER_REQUIREMENTS = {
    "Software Engineer": {
        "coding_skill":        5,
        "problem_solving":     4,
        "communication":       3,
        "creativity":          3,
        "leadership":          3,
        "analytical_thinking": 4,
    },
    "Data Scientist": {
        "coding_skill":        5,
        "problem_solving":     5,
        "communication":       3,
        "creativity":          2,
        "leadership":          3,
        "analytical_thinking": 5,
    },
    "UX Designer": {
        "coding_skill":        2,
        "problem_solving":     3,
        "communication":       5,
        "creativity":          5,
        "leadership":          3,
        "analytical_thinking": 3,
    },
    "Business Analyst": {
        "coding_skill":        2,
        "problem_solving":     3,
        "communication":       5,
        "creativity":          3,
        "leadership":          5,
        "analytical_thinking": 4,
    },
}


def get_recommendations(student: dict, models: dict) -> dict:
    """
    Generate career recommendations for a student.

    How it works:
        1. Convert student dict to feature vector
        2. Scale the vector using the trained scaler
        3. RF predicts probability for each career
        4. KNN predicts probability for each career
        5. Combine: 60% RF + 40% KNN = final match %
        6. Sort by match % and return top 3

    Why combine RF and KNN?
        RF is more accurate overall.
        KNN adds similarity-based perspective.
        Combining gives more balanced recommendations.

    Args:
        student: Dict with student profile values
        models:  Dict from train_all_models()

    Returns:
        dict with top 3 recommendations and details
    """

    rf      = models["rf"]["model"]
    knn     = models["knn"]["model"]
    scaler  = models["data"]["scaler"]
    le      = models["data"]["label_encoder"]
    careers = models["data"]["career_names"]

    # Build feature vector in correct order
    # student.get(col, 0) returns 0 if key missing (safe default)
    feature_vector = [student.get(col, 0) for col in FEATURE_COLS]

    # Convert to 2D array: shape (1, n_features)
    # Models expect 2D input even for single student
    X = np.array(feature_vector).reshape(1, -1)

    # Scale using the same scaler fitted on training data
    X_scaled = scaler.transform(X)

    # Get probability scores from both models
    # predict_proba returns array like [0.70, 0.20, 0.05, 0.05]
    # Each value = probability for one career
    rf_probs  = rf.predict_proba(X_scaled)[0]
    knn_probs = knn.predict_proba(X_scaled)[0]

    # Combine probabilities: RF 60% + KNN 40%
    combined = 0.6 * rf_probs + 0.4 * knn_probs

    # Build recommendations list
    recommendations = []
    for i, career in enumerate(careers):
        recommendations.append({
            "career":     career,
            "match_pct":  round(float(combined[i]) * 100, 1),
            "rf_prob":    round(float(rf_probs[i]) * 100, 1),
            "knn_prob":   round(float(knn_probs[i]) * 100, 1),
        })

    # Sort by match percentage highest first
    recommendations.sort(key=lambda x: x["match_pct"], reverse=True)

    # Return top 3
    return {
        "student_name":    student.get("name", "Student"),
        "recommendations": recommendations[:3],
        "all_scores":      recommendations,
    }


def get_similar_students(student: dict, models: dict, n: int = 3) -> list:
    """
    Find N most similar students from the dataset using KNN.

    Args:
        student: Student profile dictionary
        models:  Dict from train_all_models()
        n:       Number of similar students to return

    Returns:
        List of similar student records
    """

    knn    = models["knn"]["model"]
    scaler = models["data"]["scaler"]
    df     = models["df"]

    # Prepare student vector
    feature_vector = [student.get(col, 0) for col in FEATURE_COLS]
    X = np.array(feature_vector).reshape(1, -1)
    X_scaled = scaler.transform(X)

    # Get nearest neighbor indices and distances
    distances, indices = knn.kneighbors(X_scaled, n_neighbors=n)

    # Retrieve similar students from dataframe
    similar = []
    for dist, idx in zip(distances[0], indices[0]):
        row = df.iloc[idx]
        similar.append({
            "name":             str(row.get("name", "Unknown")),
            "education":        str(row.get("education", "")),
            "gpa":              float(row.get("gpa", 0)),
            "career":           str(row.get(TARGET_COL, "")),
            "similarity_score": round((1 - dist / (dist + 1)) * 100, 1),
            "coding_skill":     int(row.get("coding_skill", 0)),
            "problem_solving":  int(row.get("problem_solving", 0)),
            "communication":    int(row.get("communication", 0)),
            "creativity":       int(row.get("creativity", 0)),
        })

    return similar