# =============================================================
# backend/modules/skill_gap.py
# =============================================================
# PURPOSE:
#   Compare student skill levels against career requirements.
#   Generate skill gap report and improvement roadmap.
#   Returns pure Python dicts (no charts — React draws charts)
#
# KEY DIFFERENCE from Streamlit version:
#   No matplotlib here. React will draw all charts
#   using Recharts library on the frontend.
#   This module only returns DATA, not visuals.
#
# USED BY:
#   routes/recommend_routes.py
# =============================================================

from modules.data_loader import SKILL_COLS
from modules.recommender import CAREER_REQUIREMENTS

# ── Improvement resources per skill ──
SKILL_RESOURCES = {
    "coding_skill": [
        {"action":   "Learn Python basics",
         "resource": "freeCodeCamp.org — Python Course",
         "duration": "2-4 weeks"},
        {"action":   "Practice coding problems daily",
         "resource": "LeetCode.com — Easy problems first",
         "duration": "1-2 months"},
        {"action":   "Build a small project",
         "resource": "GitHub — beginner project tutorials",
         "duration": "1 month"},
    ],
    "problem_solving": [
        {"action":   "Practice logical reasoning",
         "resource": "HackerRank — Problem Solving track",
         "duration": "3-4 weeks"},
        {"action":   "Study data structures & algorithms",
         "resource": "CS50 on edX — free Harvard course",
         "duration": "2 months"},
        {"action":   "Join competitive programming",
         "resource": "Codeforces.com — Div 3 contests",
         "duration": "Ongoing"},
    ],
    "communication": [
        {"action":   "Practice public speaking",
         "resource": "Toastmasters International",
         "duration": "3 months"},
        {"action":   "Take business writing course",
         "resource": "Coursera — Business English Communication",
         "duration": "4 weeks"},
        {"action":   "Present projects to peers",
         "resource": "Create 5-minute project demos",
         "duration": "Ongoing"},
    ],
    "creativity": [
        {"action":   "Learn design fundamentals",
         "resource": "Canva Design School — free courses",
         "duration": "2 weeks"},
        {"action":   "Study UX/UI principles",
         "resource": "Google UX Design Certificate — Coursera",
         "duration": "6 months"},
        {"action":   "Practice creative projects",
         "resource": "Dribbble.com — design challenges",
         "duration": "Ongoing"},
    ],
    "leadership": [
        {"action":   "Take on team lead roles",
         "resource": "Volunteer as project lead in group work",
         "duration": "Each semester"},
        {"action":   "Study leadership principles",
         "resource": "LinkedIn Learning — Leadership Foundations",
         "duration": "3 weeks"},
        {"action":   "Read leadership books",
         "resource": "Leaders Eat Last by Simon Sinek",
         "duration": "1 month"},
    ],
    "analytical_thinking": [
        {"action":   "Learn data analysis basics",
         "resource": "Kaggle Learn — Pandas & Data Analysis",
         "duration": "3 weeks"},
        {"action":   "Practice statistics",
         "resource": "Khan Academy — Statistics & Probability",
         "duration": "1 month"},
        {"action":   "Work on data projects",
         "resource": "Kaggle — beginner datasets",
         "duration": "Ongoing"},
    ],
}


def calculate_skill_gap(student: dict, career: str) -> dict:
    """
    Compare student skill levels vs career requirements.

    Gap = Required Level - Student Level
    Positive gap = needs improvement
    Zero/negative gap = requirement met

    Args:
        student: Student profile dictionary
        career:  Career name (must match CAREER_REQUIREMENTS)

    Returns:
        dict with skill gap details and summary stats
    """

    requirements = CAREER_REQUIREMENTS.get(career, {})
    skills        = []
    met_count     = 0
    gap_count     = 0

    for skill in SKILL_COLS:
        student_level  = int(student.get(skill, 1))
        required_level = int(requirements.get(skill, 3))
        gap            = required_level - student_level

        # Determine status
        if gap <= 0:
            status    = "Met"
            met_count += 1
        elif gap == 1:
            status    = "Minor Gap"
            gap_count += 1
        elif gap == 2:
            status    = "Moderate Gap"
            gap_count += 1
        else:
            status    = "Major Gap"
            gap_count += 1

        skills.append({
            "skill":          skill,
            "label":          skill.replace("_", " ").title(),
            "student_level":  student_level,
            "required_level": required_level,
            "gap":            max(gap, 0),
            "status":         status,
        })

    return {
        "career":     career,
        "skills":     skills,
        "met_count":  met_count,
        "gap_count":  gap_count,
        "avg_gap":    round(
            sum(s["gap"] for s in skills) / len(skills), 2
        ),
    }


def generate_roadmap(gap_data: dict) -> list:
    """
    Generate prioritized improvement roadmap from skill gaps.

    Priority:
        1. Major gaps first (gap >= 3)
        2. Moderate gaps (gap == 2)
        3. Minor gaps last (gap == 1)
        4. Met skills skipped

    Args:
        gap_data: Dictionary from calculate_skill_gap()

    Returns:
        List of roadmap steps with actions and resources
    """

    roadmap   = []
    step_num  = 1

    # Sort skills by gap size — biggest gaps fixed first
    skills_with_gap = [
        s for s in gap_data["skills"] if s["gap"] > 0
    ]
    skills_with_gap.sort(key=lambda x: x["gap"], reverse=True)

    for skill_data in skills_with_gap:
        skill     = skill_data["skill"]
        gap       = skill_data["gap"]
        resources = SKILL_RESOURCES.get(skill, [])

        # Assign priority label
        if gap >= 3:
            priority = "High"
        elif gap == 2:
            priority = "Medium"
        else:
            priority = "Low"

        roadmap.append({
            "step":     step_num,
            "skill":    skill_data["label"],
            "gap":      gap,
            "priority": priority,
            "actions":  resources,
        })
        step_num += 1

    return roadmap