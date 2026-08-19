# =============================================================
# backend/routes/recommend_routes.py
# =============================================================
# PURPOSE:
#   API endpoints for career recommendations.
#   React sends student profile data here and gets back
#   career recommendations, skill gaps, and roadmap.
#
# ENDPOINTS:
#   POST /api/recommend          → get career recommendations
#   POST /api/recommend/skill-gap → get skill gap for a career
#   POST /api/recommend/roadmap  → get improvement roadmap
#   POST /api/recommend/similar  → find similar students
# =============================================================

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import Optional

from modules.recommender import get_recommendations, get_similar_students
from modules.skill_gap import calculate_skill_gap, generate_roadmap
from modules.ml_models import train_all_models

router = APIRouter(prefix="/api/recommend", tags=["Recommendations"])

# ── Cache models ──
_models_cache = None

def get_models():
    global _models_cache
    if _models_cache is None:
        _models_cache = train_all_models()
    return _models_cache


# =============================================================
# Pydantic Models — Data Validation
# =============================================================
# Pydantic automatically validates incoming data from React.
# If React sends wrong data type, FastAPI returns a clear error.
# This is better than manually checking every field.

class StudentProfile(BaseModel):
    """
    Defines the expected structure of student data
    sent from React form.
    All fields have default values so partial profiles work.
    """
    # Personal info
    name:       str   = "Student"
    age:        int   = 21
    education:  str   = "Bachelor"
    gpa:        float = 3.0

    # Academic scores (0-100)
    math_score:       float = 70
    science_score:    float = 70
    english_score:    float = 70
    computer_score:   float = 70
    art_score:        float = 50
    economics_score:  float = 60

    # Skills (1-5)
    coding_skill:        int = 3
    problem_solving:     int = 3
    communication:       int = 3
    creativity:          int = 3
    leadership:          int = 3
    analytical_thinking: int = 3

    # Interests (0 or 1)
    interest_technology:  int = 0
    interest_design:      int = 0
    interest_research:    int = 0
    interest_finance:     int = 0
    interest_healthcare:  int = 0
    interest_engineering: int = 0


class SkillGapRequest(BaseModel):
    """Request body for skill gap analysis."""
    student: StudentProfile
    career:  str


# =============================================================
# ENDPOINT 1: Get Recommendations
# =============================================================
@router.post("/")
def recommend(profile: StudentProfile):
    """
    Main recommendation endpoint.
    React sends student profile → FastAPI returns top 3 careers.

    Request body: StudentProfile
    Response: recommendations list with match percentages

    Example:
    POST /api/recommend
    Body: { "name": "John", "coding_skill": 4, ... }

    Response:
    {
        "student_name": "John",
        "recommendations": [
            {"career": "Software Engineer", "match_pct": 87.5, ...},
            ...
        ]
    }
    """
    try:
        models = get_models()

        # Convert Pydantic model to plain dict
        # model_dump() extracts all field values as dictionary
        student_dict = profile.model_dump()

        result = get_recommendations(student_dict, models)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# =============================================================
# ENDPOINT 2: Skill Gap Analysis
# =============================================================
@router.post("/skill-gap")
def skill_gap(request: SkillGapRequest):
    """
    Returns skill gap analysis for a specific career.
    React calls this for each recommended career tab.

    Request body: { student: {...}, career: "Software Engineer" }
    Response: skill gap details and summary
    """
    try:
        student_dict = request.student.model_dump()
        gap_data     = calculate_skill_gap(student_dict, request.career)
        return gap_data
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# =============================================================
# ENDPOINT 3: Improvement Roadmap
# =============================================================
@router.post("/roadmap")
def roadmap(request: SkillGapRequest):
    """
    Returns improvement roadmap for a career.
    React calls this to display the step-by-step roadmap.
    """
    try:
        student_dict = request.student.model_dump()
        gap_data     = calculate_skill_gap(student_dict, request.career)
        roadmap_data = generate_roadmap(gap_data)
        return {
            "career":  request.career,
            "roadmap": roadmap_data,
            "total_steps": len(roadmap_data),
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# =============================================================
# ENDPOINT 4: Similar Students
# =============================================================
@router.post("/similar")
def similar_students(profile: StudentProfile):
    """
    Returns 3 most similar students from dataset.
    React uses this for the KNN similarity section.
    """
    try:
        models       = get_models()
        student_dict = profile.model_dump()
        similar      = get_similar_students(student_dict, models, n=3)
        return {"similar_students": similar}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))