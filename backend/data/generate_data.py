# =============================================================
# backend/data/generate_data.py
# =============================================================
# PURPOSE:
#   Generate 2000 realistic Nepal-specific student career
#   records for ML training.
#
# HOW TO RUN:
#   cd backend/data
#   python generate_data.py
#
# OUTPUT:
#   backend/data/career_data.csv (2000 rows)
# =============================================================

import pandas as pd
import numpy as np
import random
import os

# Set seed for reproducibility
# Same seed = same data every run
np.random.seed(42)
random.seed(42)

# =============================================================
# STEP 1: Define 50 Nepal-Relevant Careers
# Each career has:
#   - name: career label
#   - sector: industry sector
#   - skill_profile: ideal skill levels (1-5)
#   - score_profile: ideal subject scores (0-100)
#   - interests: which interests match (1=yes, 0=no)
#   - gpa_range: typical GPA range [min, max]
#   - education: typical education level
# =============================================================

CAREERS = [
    # ── TECHNOLOGY ──
    {
        "name": "Software Engineer",
        "sector": "Technology",
        "skill_profile": {
            "coding_skill": (4.5, 0.5),
            "problem_solving": (4.3, 0.5),
            "communication": (3.0, 0.5),
            "creativity": (3.2, 0.5),
            "leadership": (2.8, 0.5),
            "analytical_thinking": (4.2, 0.5),
        },
        "score_profile": {
            "math_score": (88, 7),
            "science_score": (82, 7),
            "english_score": (75, 8),
            "computer_score": (92, 5),
            "art_score": (60, 10),
            "economics_score": (65, 10),
        },
        "interests": [1, 0, 1, 0, 0, 1],
        "gpa_range": (3.4, 4.0),
        "education": ["Bachelor", "Master"],
    },
    {
        "name": "Data Scientist",
        "sector": "Technology",
        "skill_profile": {
            "coding_skill": (4.5, 0.5),
            "problem_solving": (4.8, 0.4),
            "communication": (3.2, 0.5),
            "creativity": (3.0, 0.5),
            "leadership": (3.0, 0.5),
            "analytical_thinking": (4.9, 0.3),
        },
        "score_profile": {
            "math_score": (93, 5),
            "science_score": (88, 6),
            "english_score": (76, 7),
            "computer_score": (90, 6),
            "art_score": (55, 10),
            "economics_score": (70, 10),
        },
        "interests": [1, 0, 1, 0, 0, 1],
        "gpa_range": (3.6, 4.0),
        "education": ["Master", "PhD"],
    },
    {
        "name": "Web Developer",
        "sector": "Technology",
        "skill_profile": {
            "coding_skill": (4.2, 0.5),
            "problem_solving": (3.8, 0.5),
            "communication": (3.3, 0.5),
            "creativity": (4.0, 0.5),
            "leadership": (2.8, 0.5),
            "analytical_thinking": (3.7, 0.5),
        },
        "score_profile": {
            "math_score": (80, 8),
            "science_score": (75, 8),
            "english_score": (78, 7),
            "computer_score": (88, 6),
            "art_score": (70, 10),
            "economics_score": (62, 10),
        },
        "interests": [1, 1, 0, 0, 0, 0],
        "gpa_range": (3.0, 3.8),
        "education": ["Bachelor", "Diploma"],
    },
    {
        "name": "Network Engineer",
        "sector": "Technology",
        "skill_profile": {
            "coding_skill": (3.5, 0.5),
            "problem_solving": (4.0, 0.5),
            "communication": (3.2, 0.5),
            "creativity": (2.8, 0.5),
            "leadership": (3.0, 0.5),
            "analytical_thinking": (4.0, 0.5),
        },
        "score_profile": {
            "math_score": (82, 8),
            "science_score": (80, 7),
            "english_score": (72, 8),
            "computer_score": (87, 6),
            "art_score": (55, 10),
            "economics_score": (60, 10),
        },
        "interests": [1, 0, 0, 0, 0, 1],
        "gpa_range": (3.0, 3.7),
        "education": ["Bachelor", "Diploma"],
    },
    {
        "name": "Cybersecurity Analyst",
        "sector": "Technology",
        "skill_profile": {
            "coding_skill": (4.0, 0.5),
            "problem_solving": (4.5, 0.4),
            "communication": (3.2, 0.5),
            "creativity": (3.0, 0.5),
            "leadership": (3.2, 0.5),
            "analytical_thinking": (4.5, 0.4),
        },
        "score_profile": {
            "math_score": (85, 7),
            "science_score": (82, 7),
            "english_score": (74, 8),
            "computer_score": (90, 5),
            "art_score": (55, 10),
            "economics_score": (62, 10),
        },
        "interests": [1, 0, 1, 0, 0, 1],
        "gpa_range": (3.2, 3.9),
        "education": ["Bachelor", "Master"],
    },
    {
        "name": "Mobile App Developer",
        "sector": "Technology",
        "skill_profile": {
            "coding_skill": (4.3, 0.5),
            "problem_solving": (4.0, 0.5),
            "communication": (3.0, 0.5),
            "creativity": (4.2, 0.5),
            "leadership": (2.8, 0.5),
            "analytical_thinking": (3.8, 0.5),
        },
        "score_profile": {
            "math_score": (82, 8),
            "science_score": (76, 8),
            "english_score": (76, 7),
            "computer_score": (89, 6),
            "art_score": (65, 10),
            "economics_score": (60, 10),
        },
        "interests": [1, 1, 0, 0, 0, 0],
        "gpa_range": (3.0, 3.8),
        "education": ["Bachelor", "Diploma"],
    },
    {
        "name": "IT Support Specialist",
        "sector": "Technology",
        "skill_profile": {
            "coding_skill": (2.8, 0.5),
            "problem_solving": (3.8, 0.5),
            "communication": (4.0, 0.5),
            "creativity": (2.8, 0.5),
            "leadership": (3.0, 0.5),
            "analytical_thinking": (3.5, 0.5),
        },
        "score_profile": {
            "math_score": (72, 8),
            "science_score": (70, 8),
            "english_score": (76, 7),
            "computer_score": (82, 7),
            "art_score": (58, 10),
            "economics_score": (62, 10),
        },
        "interests": [1, 0, 0, 0, 0, 0],
        "gpa_range": (2.8, 3.5),
        "education": ["Bachelor", "Diploma"],
    },
    {
        "name": "AI/ML Engineer",
        "sector": "Technology",
        "skill_profile": {
            "coding_skill": (4.8, 0.3),
            "problem_solving": (4.8, 0.3),
            "communication": (3.0, 0.5),
            "creativity": (3.5, 0.5),
            "leadership": (3.0, 0.5),
            "analytical_thinking": (4.9, 0.2),
        },
        "score_profile": {
            "math_score": (95, 4),
            "science_score": (90, 5),
            "english_score": (76, 7),
            "computer_score": (93, 4),
            "art_score": (52, 10),
            "economics_score": (68, 10),
        },
        "interests": [1, 0, 1, 0, 0, 1],
        "gpa_range": (3.7, 4.0),
        "education": ["Master", "PhD"],
    },

    # ── DESIGN & CREATIVE ──
    {
        "name": "UX/UI Designer",
        "sector": "Design",
        "skill_profile": {
            "coding_skill": (2.5, 0.5),
            "problem_solving": (3.5, 0.5),
            "communication": (4.5, 0.4),
            "creativity": (4.8, 0.3),
            "leadership": (3.0, 0.5),
            "analytical_thinking": (3.2, 0.5),
        },
        "score_profile": {
            "math_score": (68, 10),
            "science_score": (65, 10),
            "english_score": (82, 7),
            "computer_score": (75, 8),
            "art_score": (92, 5),
            "economics_score": (65, 10),
        },
        "interests": [1, 1, 0, 0, 0, 0],
        "gpa_range": (3.0, 3.8),
        "education": ["Bachelor", "Diploma"],
    },
    {
        "name": "Graphic Designer",
        "sector": "Design",
        "skill_profile": {
            "coding_skill": (1.8, 0.5),
            "problem_solving": (3.0, 0.5),
            "communication": (4.0, 0.5),
            "creativity": (4.9, 0.2),
            "leadership": (2.8, 0.5),
            "analytical_thinking": (2.8, 0.5),
        },
        "score_profile": {
            "math_score": (62, 10),
            "science_score": (60, 10),
            "english_score": (78, 8),
            "computer_score": (72, 8),
            "art_score": (95, 4),
            "economics_score": (60, 10),
        },
        "interests": [0, 1, 0, 0, 0, 0],
        "gpa_range": (2.7, 3.5),
        "education": ["Bachelor", "Diploma"],
    },
    {
        "name": "Video Editor",
        "sector": "Design",
        "skill_profile": {
            "coding_skill": (1.5, 0.5),
            "problem_solving": (3.0, 0.5),
            "communication": (3.8, 0.5),
            "creativity": (4.8, 0.3),
            "leadership": (2.5, 0.5),
            "analytical_thinking": (2.8, 0.5),
        },
        "score_profile": {
            "math_score": (60, 10),
            "science_score": (58, 10),
            "english_score": (76, 8),
            "computer_score": (70, 8),
            "art_score": (90, 5),
            "economics_score": (58, 10),
        },
        "interests": [0, 1, 0, 0, 0, 0],
        "gpa_range": (2.5, 3.4),
        "education": ["Bachelor", "Diploma"],
    },

    # ── BANKING & FINANCE ──
    {
        "name": "Banking Officer",
        "sector": "Finance",
        "skill_profile": {
            "coding_skill": (2.0, 0.5),
            "problem_solving": (3.5, 0.5),
            "communication": (4.5, 0.4),
            "creativity": (2.8, 0.5),
            "leadership": (3.8, 0.5),
            "analytical_thinking": (4.2, 0.5),
        },
        "score_profile": {
            "math_score": (80, 8),
            "science_score": (68, 10),
            "english_score": (82, 7),
            "computer_score": (70, 8),
            "art_score": (58, 10),
            "economics_score": (90, 5),
        },
        "interests": [0, 0, 0, 1, 0, 0],
        "gpa_range": (3.0, 3.8),
        "education": ["Bachelor", "Master"],
    },
    {
        "name": "Chartered Accountant",
        "sector": "Finance",
        "skill_profile": {
            "coding_skill": (2.0, 0.5),
            "problem_solving": (4.2, 0.5),
            "communication": (3.8, 0.5),
            "creativity": (2.5, 0.5),
            "leadership": (3.5, 0.5),
            "analytical_thinking": (4.5, 0.4),
        },
        "score_profile": {
            "math_score": (88, 6),
            "science_score": (70, 8),
            "english_score": (78, 7),
            "computer_score": (68, 8),
            "art_score": (55, 10),
            "economics_score": (93, 5),
        },
        "interests": [0, 0, 0, 1, 0, 0],
        "gpa_range": (3.3, 4.0),
        "education": ["Bachelor", "Master"],
    },
    {
        "name": "Financial Analyst",
        "sector": "Finance",
        "skill_profile": {
            "coding_skill": (2.5, 0.5),
            "problem_solving": (4.0, 0.5),
            "communication": (3.8, 0.5),
            "creativity": (2.8, 0.5),
            "leadership": (3.5, 0.5),
            "analytical_thinking": (4.5, 0.4),
        },
        "score_profile": {
            "math_score": (86, 7),
            "science_score": (70, 8),
            "english_score": (80, 7),
            "computer_score": (72, 8),
            "art_score": (55, 10),
            "economics_score": (91, 5),
        },
        "interests": [0, 0, 1, 1, 0, 0],
        "gpa_range": (3.2, 3.9),
        "education": ["Bachelor", "Master"],
    },
    {
        "name": "Stock Market Analyst",
        "sector": "Finance",
        "skill_profile": {
            "coding_skill": (2.8, 0.5),
            "problem_solving": (4.2, 0.5),
            "communication": (3.8, 0.5),
            "creativity": (3.0, 0.5),
            "leadership": (3.2, 0.5),
            "analytical_thinking": (4.7, 0.4),
        },
        "score_profile": {
            "math_score": (88, 6),
            "science_score": (68, 8),
            "english_score": (78, 7),
            "computer_score": (72, 8),
            "art_score": (52, 10),
            "economics_score": (93, 5),
        },
        "interests": [0, 0, 1, 1, 0, 0],
        "gpa_range": (3.2, 3.9),
        "education": ["Bachelor", "Master"],
    },
    {
        "name": "Insurance Agent",
        "sector": "Finance",
        "skill_profile": {
            "coding_skill": (1.5, 0.5),
            "problem_solving": (3.2, 0.5),
            "communication": (4.8, 0.3),
            "creativity": (3.0, 0.5),
            "leadership": (3.8, 0.5),
            "analytical_thinking": (3.5, 0.5),
        },
        "score_profile": {
            "math_score": (72, 8),
            "science_score": (65, 8),
            "english_score": (80, 7),
            "computer_score": (62, 8),
            "art_score": (58, 10),
            "economics_score": (85, 6),
        },
        "interests": [0, 0, 0, 1, 0, 0],
        "gpa_range": (2.7, 3.5),
        "education": ["Bachelor", "Diploma"],
    },

    # ── GOVERNMENT / PUBLIC SERVICE ──
    {
        "name": "Civil Servant (Loksewa)",
        "sector": "Government",
        "skill_profile": {
            "coding_skill": (1.5, 0.5),
            "problem_solving": (4.0, 0.5),
            "communication": (4.2, 0.5),
            "creativity": (2.8, 0.5),
            "leadership": (4.0, 0.5),
            "analytical_thinking": (4.2, 0.5),
        },
        "score_profile": {
            "math_score": (78, 8),
            "science_score": (72, 8),
            "english_score": (80, 7),
            "computer_score": (65, 8),
            "art_score": (62, 10),
            "economics_score": (80, 7),
        },
        "interests": [0, 0, 1, 0, 0, 0],
        "gpa_range": (3.2, 4.0),
        "education": ["Bachelor", "Master"],
    },
    {
        "name": "Police Officer",
        "sector": "Government",
        "skill_profile": {
            "coding_skill": (1.2, 0.4),
            "problem_solving": (3.8, 0.5),
            "communication": (4.2, 0.5),
            "creativity": (2.5, 0.5),
            "leadership": (4.5, 0.4),
            "analytical_thinking": (3.8, 0.5),
        },
        "score_profile": {
            "math_score": (70, 8),
            "science_score": (68, 8),
            "english_score": (72, 8),
            "computer_score": (58, 8),
            "art_score": (60, 10),
            "economics_score": (68, 8),
        },
        "interests": [0, 0, 0, 0, 1, 0],
        "gpa_range": (2.7, 3.5),
        "education": ["Bachelor", "Diploma"],
    },
    {
        "name": "Army Officer",
        "sector": "Government",
        "skill_profile": {
            "coding_skill": (1.5, 0.5),
            "problem_solving": (3.8, 0.5),
            "communication": (4.0, 0.5),
            "creativity": (2.5, 0.5),
            "leadership": (4.8, 0.3),
            "analytical_thinking": (3.8, 0.5),
        },
        "score_profile": {
            "math_score": (72, 8),
            "science_score": (70, 8),
            "english_score": (70, 8),
            "computer_score": (60, 8),
            "art_score": (58, 10),
            "economics_score": (65, 8),
        },
        "interests": [0, 0, 0, 0, 1, 0],
        "gpa_range": (2.7, 3.5),
        "education": ["Bachelor", "Diploma"],
    },
    {
        "name": "Diplomat/Foreign Affairs",
        "sector": "Government",
        "skill_profile": {
            "coding_skill": (1.8, 0.5),
            "problem_solving": (4.0, 0.5),
            "communication": (4.8, 0.3),
            "creativity": (3.5, 0.5),
            "leadership": (4.5, 0.4),
            "analytical_thinking": (4.0, 0.5),
        },
        "score_profile": {
            "math_score": (75, 8),
            "science_score": (70, 8),
            "english_score": (92, 5),
            "computer_score": (68, 8),
            "art_score": (65, 10),
            "economics_score": (82, 7),
        },
        "interests": [0, 0, 1, 0, 0, 0],
        "gpa_range": (3.5, 4.0),
        "education": ["Master", "PhD"],
    },

    # ── EDUCATION ──
    {
        "name": "School Teacher",
        "sector": "Education",
        "skill_profile": {
            "coding_skill": (1.5, 0.5),
            "problem_solving": (3.5, 0.5),
            "communication": (4.8, 0.3),
            "creativity": (3.8, 0.5),
            "leadership": (4.0, 0.5),
            "analytical_thinking": (3.5, 0.5),
        },
        "score_profile": {
            "math_score": (75, 8),
            "science_score": (72, 8),
            "english_score": (85, 6),
            "computer_score": (65, 8),
            "art_score": (70, 10),
            "economics_score": (70, 8),
        },
        "interests": [0, 0, 1, 0, 0, 0],
        "gpa_range": (2.8, 3.6),
        "education": ["Bachelor", "Master"],
    },
    {
        "name": "University Professor",
        "sector": "Education",
        "skill_profile": {
            "coding_skill": (2.0, 0.5),
            "problem_solving": (4.5, 0.4),
            "communication": (4.5, 0.4),
            "creativity": (3.8, 0.5),
            "leadership": (4.0, 0.5),
            "analytical_thinking": (4.5, 0.4),
        },
        "score_profile": {
            "math_score": (85, 7),
            "science_score": (82, 7),
            "english_score": (88, 6),
            "computer_score": (70, 8),
            "art_score": (68, 10),
            "economics_score": (75, 8),
        },
        "interests": [0, 0, 1, 0, 0, 0],
        "gpa_range": (3.6, 4.0),
        "education": ["PhD"],
    },
    {
        "name": "Education Counselor",
        "sector": "Education",
        "skill_profile": {
            "coding_skill": (1.5, 0.5),
            "problem_solving": (3.8, 0.5),
            "communication": (4.8, 0.3),
            "creativity": (3.5, 0.5),
            "leadership": (3.8, 0.5),
            "analytical_thinking": (3.8, 0.5),
        },
        "score_profile": {
            "math_score": (68, 8),
            "science_score": (65, 8),
            "english_score": (87, 6),
            "computer_score": (65, 8),
            "art_score": (65, 10),
            "economics_score": (72, 8),
        },
        "interests": [0, 0, 1, 0, 1, 0],
        "gpa_range": (2.8, 3.6),
        "education": ["Bachelor", "Master"],
    },

    # ── HEALTHCARE ──
    {
        "name": "Medical Doctor",
        "sector": "Healthcare",
        "skill_profile": {
            "coding_skill": (1.5, 0.5),
            "problem_solving": (4.8, 0.3),
            "communication": (4.5, 0.4),
            "creativity": (3.0, 0.5),
            "leadership": (4.0, 0.5),
            "analytical_thinking": (4.8, 0.3),
        },
        "score_profile": {
            "math_score": (88, 6),
            "science_score": (95, 4),
            "english_score": (82, 7),
            "computer_score": (70, 8),
            "art_score": (60, 10),
            "economics_score": (65, 10),
        },
        "interests": [0, 0, 1, 0, 1, 0],
        "gpa_range": (3.7, 4.0),
        "education": ["Master", "PhD"],
    },
    {
        "name": "Nurse",
        "sector": "Healthcare",
        "skill_profile": {
            "coding_skill": (1.2, 0.4),
            "problem_solving": (3.8, 0.5),
            "communication": (4.5, 0.4),
            "creativity": (2.8, 0.5),
            "leadership": (3.5, 0.5),
            "analytical_thinking": (3.8, 0.5),
        },
        "score_profile": {
            "math_score": (72, 8),
            "science_score": (85, 6),
            "english_score": (78, 7),
            "computer_score": (62, 8),
            "art_score": (60, 10),
            "economics_score": (60, 10),
        },
        "interests": [0, 0, 0, 0, 1, 0],
        "gpa_range": (3.0, 3.8),
        "education": ["Bachelor", "Diploma"],
    },
    {
        "name": "Pharmacist",
        "sector": "Healthcare",
        "skill_profile": {
            "coding_skill": (1.8, 0.5),
            "problem_solving": (4.2, 0.5),
            "communication": (4.0, 0.5),
            "creativity": (2.5, 0.5),
            "leadership": (3.2, 0.5),
            "analytical_thinking": (4.3, 0.5),
        },
        "score_profile": {
            "math_score": (82, 7),
            "science_score": (90, 5),
            "english_score": (76, 7),
            "computer_score": (65, 8),
            "art_score": (55, 10),
            "economics_score": (62, 10),
        },
        "interests": [0, 0, 1, 0, 1, 0],
        "gpa_range": (3.2, 3.9),
        "education": ["Bachelor", "Master"],
    },
    {
        "name": "Public Health Officer",
        "sector": "Healthcare",
        "skill_profile": {
            "coding_skill": (1.8, 0.5),
            "problem_solving": (4.0, 0.5),
            "communication": (4.3, 0.5),
            "creativity": (3.0, 0.5),
            "leadership": (4.0, 0.5),
            "analytical_thinking": (4.2, 0.5),
        },
        "score_profile": {
            "math_score": (75, 8),
            "science_score": (85, 6),
            "english_score": (80, 7),
            "computer_score": (65, 8),
            "art_score": (58, 10),
            "economics_score": (68, 8),
        },
        "interests": [0, 0, 1, 0, 1, 0],
        "gpa_range": (3.0, 3.8),
        "education": ["Bachelor", "Master"],
    },
    {
        "name": "Dentist",
        "sector": "Healthcare",
        "skill_profile": {
            "coding_skill": (1.5, 0.5),
            "problem_solving": (4.2, 0.5),
            "communication": (4.3, 0.5),
            "creativity": (3.5, 0.5),
            "leadership": (3.5, 0.5),
            "analytical_thinking": (4.2, 0.5),
        },
        "score_profile": {
            "math_score": (82, 7),
            "science_score": (90, 5),
            "english_score": (78, 7),
            "computer_score": (65, 8),
            "art_score": (68, 10),
            "economics_score": (62, 10),
        },
        "interests": [0, 0, 0, 0, 1, 0],
        "gpa_range": (3.4, 4.0),
        "education": ["Master"],
    },

    # ── ENGINEERING ──
    {
        "name": "Civil Engineer",
        "sector": "Engineering",
        "skill_profile": {
            "coding_skill": (2.5, 0.5),
            "problem_solving": (4.5, 0.4),
            "communication": (3.5, 0.5),
            "creativity": (3.8, 0.5),
            "leadership": (3.8, 0.5),
            "analytical_thinking": (4.5, 0.4),
        },
        "score_profile": {
            "math_score": (90, 6),
            "science_score": (88, 6),
            "english_score": (74, 8),
            "computer_score": (72, 8),
            "art_score": (65, 10),
            "economics_score": (65, 10),
        },
        "interests": [0, 0, 0, 0, 0, 1],
        "gpa_range": (3.3, 4.0),
        "education": ["Bachelor", "Master"],
    },
    {
        "name": "Electrical Engineer",
        "sector": "Engineering",
        "skill_profile": {
            "coding_skill": (3.2, 0.5),
            "problem_solving": (4.5, 0.4),
            "communication": (3.2, 0.5),
            "creativity": (3.5, 0.5),
            "leadership": (3.5, 0.5),
            "analytical_thinking": (4.5, 0.4),
        },
        "score_profile": {
            "math_score": (92, 5),
            "science_score": (90, 5),
            "english_score": (72, 8),
            "computer_score": (78, 7),
            "art_score": (58, 10),
            "economics_score": (62, 10),
        },
        "interests": [1, 0, 0, 0, 0, 1],
        "gpa_range": (3.3, 4.0),
        "education": ["Bachelor", "Master"],
    },
    {
        "name": "Mechanical Engineer",
        "sector": "Engineering",
        "skill_profile": {
            "coding_skill": (2.8, 0.5),
            "problem_solving": (4.5, 0.4),
            "communication": (3.2, 0.5),
            "creativity": (3.8, 0.5),
            "leadership": (3.5, 0.5),
            "analytical_thinking": (4.5, 0.4),
        },
        "score_profile": {
            "math_score": (90, 6),
            "science_score": (90, 5),
            "english_score": (70, 8),
            "computer_score": (72, 8),
            "art_score": (62, 10),
            "economics_score": (60, 10),
        },
        "interests": [0, 0, 0, 0, 0, 1],
        "gpa_range": (3.3, 4.0),
        "education": ["Bachelor", "Master"],
    },
    {
        "name": "Architecture",
        "sector": "Engineering",
        "skill_profile": {
            "coding_skill": (2.0, 0.5),
            "problem_solving": (4.2, 0.5),
            "communication": (3.8, 0.5),
            "creativity": (4.8, 0.3),
            "leadership": (3.5, 0.5),
            "analytical_thinking": (4.2, 0.5),
        },
        "score_profile": {
            "math_score": (85, 7),
            "science_score": (80, 7),
            "english_score": (76, 7),
            "computer_score": (75, 8),
            "art_score": (90, 5),
            "economics_score": (65, 10),
        },
        "interests": [0, 1, 0, 0, 0, 1],
        "gpa_range": (3.2, 3.9),
        "education": ["Bachelor", "Master"],
    },
    {
        "name": "Environmental Engineer",
        "sector": "Engineering",
        "skill_profile": {
            "coding_skill": (2.5, 0.5),
            "problem_solving": (4.2, 0.5),
            "communication": (3.8, 0.5),
            "creativity": (3.5, 0.5),
            "leadership": (3.5, 0.5),
            "analytical_thinking": (4.3, 0.5),
        },
        "score_profile": {
            "math_score": (83, 7),
            "science_score": (87, 6),
            "english_score": (76, 7),
            "computer_score": (70, 8),
            "art_score": (62, 10),
            "economics_score": (65, 10),
        },
        "interests": [0, 0, 1, 0, 0, 1],
        "gpa_range": (3.2, 3.9),
        "education": ["Bachelor", "Master"],
    },

    # ── MEDIA & COMMUNICATION ──
    {
        "name": "Journalist",
        "sector": "Media",
        "skill_profile": {
            "coding_skill": (1.5, 0.5),
            "problem_solving": (3.5, 0.5),
            "communication": (4.9, 0.2),
            "creativity": (4.5, 0.4),
            "leadership": (3.5, 0.5),
            "analytical_thinking": (3.8, 0.5),
        },
        "score_profile": {
            "math_score": (65, 10),
            "science_score": (62, 10),
            "english_score": (92, 5),
            "computer_score": (68, 8),
            "art_score": (78, 8),
            "economics_score": (72, 8),
        },
        "interests": [0, 0, 1, 0, 0, 0],
        "gpa_range": (2.8, 3.6),
        "education": ["Bachelor", "Master"],
    },
    {
        "name": "Content Creator",
        "sector": "Media",
        "skill_profile": {
            "coding_skill": (2.0, 0.5),
            "problem_solving": (3.0, 0.5),
            "communication": (4.5, 0.4),
            "creativity": (4.8, 0.3),
            "leadership": (3.0, 0.5),
            "analytical_thinking": (3.0, 0.5),
        },
        "score_profile": {
            "math_score": (62, 10),
            "science_score": (60, 10),
            "english_score": (88, 6),
            "computer_score": (70, 8),
            "art_score": (88, 6),
            "economics_score": (62, 10),
        },
        "interests": [1, 1, 0, 0, 0, 0],
        "gpa_range": (2.5, 3.4),
        "education": ["Bachelor", "Diploma"],
    },
    {
        "name": "Radio/TV Presenter",
        "sector": "Media",
        "skill_profile": {
            "coding_skill": (1.2, 0.4),
            "problem_solving": (3.2, 0.5),
            "communication": (4.9, 0.2),
            "creativity": (4.5, 0.4),
            "leadership": (3.5, 0.5),
            "analytical_thinking": (3.0, 0.5),
        },
        "score_profile": {
            "math_score": (60, 10),
            "science_score": (58, 10),
            "english_score": (90, 5),
            "computer_score": (65, 8),
            "art_score": (80, 8),
            "economics_score": (65, 8),
        },
        "interests": [0, 1, 0, 0, 0, 0],
        "gpa_range": (2.5, 3.4),
        "education": ["Bachelor", "Diploma"],
    },
    {
        "name": "Photographer",
        "sector": "Media",
        "skill_profile": {
            "coding_skill": (1.5, 0.5),
            "problem_solving": (3.0, 0.5),
            "communication": (3.8, 0.5),
            "creativity": (4.8, 0.3),
            "leadership": (2.5, 0.5),
            "analytical_thinking": (2.8, 0.5),
        },
        "score_profile": {
            "math_score": (60, 10),
            "science_score": (58, 10),
            "english_score": (75, 8),
            "computer_score": (68, 8),
            "art_score": (93, 5),
            "economics_score": (60, 10),
        },
        "interests": [0, 1, 0, 0, 0, 0],
        "gpa_range": (2.5, 3.3),
        "education": ["Bachelor", "Diploma"],
    },

    # ── BUSINESS & MANAGEMENT ──
    {
        "name": "Business Analyst",
        "sector": "Business",
        "skill_profile": {
            "coding_skill": (2.2, 0.5),
            "problem_solving": (4.0, 0.5),
            "communication": (4.5, 0.4),
            "creativity": (3.2, 0.5),
            "leadership": (4.2, 0.5),
            "analytical_thinking": (4.5, 0.4),
        },
        "score_profile": {
            "math_score": (80, 8),
            "science_score": (68, 8),
            "english_score": (84, 6),
            "computer_score": (72, 8),
            "art_score": (60, 10),
            "economics_score": (90, 5),
        },
        "interests": [0, 0, 1, 1, 0, 0],
        "gpa_range": (3.0, 3.8),
        "education": ["Bachelor", "Master"],
    },
    {
        "name": "Entrepreneur",
        "sector": "Business",
        "skill_profile": {
            "coding_skill": (2.5, 0.5),
            "problem_solving": (4.5, 0.4),
            "communication": (4.5, 0.4),
            "creativity": (4.5, 0.4),
            "leadership": (4.8, 0.3),
            "analytical_thinking": (4.2, 0.5),
        },
        "score_profile": {
            "math_score": (78, 8),
            "science_score": (70, 8),
            "english_score": (82, 7),
            "computer_score": (72, 8),
            "art_score": (70, 10),
            "economics_score": (88, 6),
        },
        "interests": [1, 0, 0, 1, 0, 0],
        "gpa_range": (3.0, 3.8),
        "education": ["Bachelor", "Master"],
    },
    {
        "name": "Marketing Manager",
        "sector": "Business",
        "skill_profile": {
            "coding_skill": (2.0, 0.5),
            "problem_solving": (3.8, 0.5),
            "communication": (4.8, 0.3),
            "creativity": (4.5, 0.4),
            "leadership": (4.2, 0.5),
            "analytical_thinking": (3.8, 0.5),
        },
        "score_profile": {
            "math_score": (72, 8),
            "science_score": (65, 8),
            "english_score": (88, 6),
            "computer_score": (70, 8),
            "art_score": (75, 8),
            "economics_score": (86, 6),
        },
        "interests": [0, 1, 0, 1, 0, 0],
        "gpa_range": (3.0, 3.8),
        "education": ["Bachelor", "Master"],
    },
    {
        "name": "Human Resources Manager",
        "sector": "Business",
        "skill_profile": {
            "coding_skill": (1.8, 0.5),
            "problem_solving": (3.8, 0.5),
            "communication": (4.8, 0.3),
            "creativity": (3.5, 0.5),
            "leadership": (4.5, 0.4),
            "analytical_thinking": (3.8, 0.5),
        },
        "score_profile": {
            "math_score": (70, 8),
            "science_score": (65, 8),
            "english_score": (87, 6),
            "computer_score": (68, 8),
            "art_score": (65, 10),
            "economics_score": (82, 7),
        },
        "interests": [0, 0, 1, 1, 0, 0],
        "gpa_range": (3.0, 3.8),
        "education": ["Bachelor", "Master"],
    },
    {
        "name": "Supply Chain Manager",
        "sector": "Business",
        "skill_profile": {
            "coding_skill": (2.2, 0.5),
            "problem_solving": (4.2, 0.5),
            "communication": (4.0, 0.5),
            "creativity": (3.0, 0.5),
            "leadership": (4.2, 0.5),
            "analytical_thinking": (4.3, 0.5),
        },
        "score_profile": {
            "math_score": (80, 7),
            "science_score": (72, 8),
            "english_score": (80, 7),
            "computer_score": (70, 8),
            "art_score": (58, 10),
            "economics_score": (87, 6),
        },
        "interests": [0, 0, 0, 1, 0, 1],
        "gpa_range": (3.0, 3.8),
        "education": ["Bachelor", "Master"],
    },

    # ── LAW ──
    {
        "name": "Lawyer/Advocate",
        "sector": "Law",
        "skill_profile": {
            "coding_skill": (1.2, 0.4),
            "problem_solving": (4.5, 0.4),
            "communication": (4.8, 0.3),
            "creativity": (3.8, 0.5),
            "leadership": (4.2, 0.5),
            "analytical_thinking": (4.5, 0.4),
        },
        "score_profile": {
            "math_score": (70, 8),
            "science_score": (65, 8),
            "english_score": (92, 5),
            "computer_score": (62, 8),
            "art_score": (68, 10),
            "economics_score": (78, 8),
        },
        "interests": [0, 0, 1, 0, 0, 0],
        "gpa_range": (3.2, 4.0),
        "education": ["Bachelor", "Master"],
    },
    {
        "name": "Legal Consultant",
        "sector": "Law",
        "skill_profile": {
            "coding_skill": (1.5, 0.5),
            "problem_solving": (4.3, 0.5),
            "communication": (4.7, 0.3),
            "creativity": (3.5, 0.5),
            "leadership": (4.0, 0.5),
            "analytical_thinking": (4.5, 0.4),
        },
        "score_profile": {
            "math_score": (72, 8),
            "science_score": (65, 8),
            "english_score": (91, 5),
            "computer_score": (65, 8),
            "art_score": (65, 10),
            "economics_score": (80, 7),
        },
        "interests": [0, 0, 1, 1, 0, 0],
        "gpa_range": (3.3, 4.0),
        "education": ["Master"],
    },

    # ── AGRICULTURE ──
    {
        "name": "Agricultural Scientist",
        "sector": "Agriculture",
        "skill_profile": {
            "coding_skill": (2.0, 0.5),
            "problem_solving": (4.2, 0.5),
            "communication": (3.5, 0.5),
            "creativity": (3.5, 0.5),
            "leadership": (3.2, 0.5),
            "analytical_thinking": (4.3, 0.5),
        },
        "score_profile": {
            "math_score": (80, 7),
            "science_score": (88, 6),
            "english_score": (74, 8),
            "computer_score": (65, 8),
            "art_score": (60, 10),
            "economics_score": (70, 8),
        },
        "interests": [0, 0, 1, 0, 0, 1],
        "gpa_range": (3.0, 3.8),
        "education": ["Bachelor", "Master"],
    },
    {
        "name": "Veterinary Doctor",
        "sector": "Agriculture",
        "skill_profile": {
            "coding_skill": (1.5, 0.5),
            "problem_solving": (4.3, 0.5),
            "communication": (4.0, 0.5),
            "creativity": (3.0, 0.5),
            "leadership": (3.2, 0.5),
            "analytical_thinking": (4.3, 0.5),
        },
        "score_profile": {
            "math_score": (78, 7),
            "science_score": (90, 5),
            "english_score": (74, 8),
            "computer_score": (62, 8),
            "art_score": (60, 10),
            "economics_score": (62, 10),
        },
        "interests": [0, 0, 1, 0, 1, 0],
        "gpa_range": (3.2, 3.9),
        "education": ["Bachelor", "Master"],
    },

    # ── TOURISM & HOSPITALITY ──
    {
        "name": "Hotel Manager",
        "sector": "Tourism",
        "skill_profile": {
            "coding_skill": (1.8, 0.5),
            "problem_solving": (3.8, 0.5),
            "communication": (4.8, 0.3),
            "creativity": (3.8, 0.5),
            "leadership": (4.5, 0.4),
            "analytical_thinking": (3.5, 0.5),
        },
        "score_profile": {
            "math_score": (70, 8),
            "science_score": (65, 8),
            "english_score": (88, 6),
            "computer_score": (68, 8),
            "art_score": (72, 8),
            "economics_score": (82, 7),
        },
        "interests": [0, 0, 0, 1, 0, 0],
        "gpa_range": (2.8, 3.6),
        "education": ["Bachelor", "Diploma"],
    },
    {
        "name": "Tour Guide",
        "sector": "Tourism",
        "skill_profile": {
            "coding_skill": (1.2, 0.4),
            "problem_solving": (3.5, 0.5),
            "communication": (4.9, 0.2),
            "creativity": (4.0, 0.5),
            "leadership": (3.8, 0.5),
            "analytical_thinking": (3.0, 0.5),
        },
        "score_profile": {
            "math_score": (60, 10),
            "science_score": (62, 10),
            "english_score": (90, 5),
            "computer_score": (60, 8),
            "art_score": (72, 8),
            "economics_score": (70, 8),
        },
        "interests": [0, 0, 0, 1, 0, 0],
        "gpa_range": (2.5, 3.4),
        "education": ["Bachelor", "Diploma"],
    },
    {
        "name": "Chef/Culinary Artist",
        "sector": "Tourism",
        "skill_profile": {
            "coding_skill": (1.2, 0.4),
            "problem_solving": (3.5, 0.5),
            "communication": (4.0, 0.5),
            "creativity": (4.8, 0.3),
            "leadership": (3.8, 0.5),
            "analytical_thinking": (3.2, 0.5),
        },
        "score_profile": {
            "math_score": (62, 10),
            "science_score": (65, 10),
            "english_score": (72, 8),
            "computer_score": (58, 8),
            "art_score": (85, 7),
            "economics_score": (68, 8),
        },
        "interests": [0, 1, 0, 0, 0, 0],
        "gpa_range": (2.5, 3.3),
        "education": ["Diploma", "Bachelor"],
    },

    # ── SOCIAL WORK & NGO ──
    {
        "name": "Social Worker",
        "sector": "Social",
        "skill_profile": {
            "coding_skill": (1.2, 0.4),
            "problem_solving": (3.8, 0.5),
            "communication": (4.8, 0.3),
            "creativity": (3.5, 0.5),
            "leadership": (4.2, 0.5),
            "analytical_thinking": (3.5, 0.5),
        },
        "score_profile": {
            "math_score": (62, 10),
            "science_score": (65, 10),
            "english_score": (84, 6),
            "computer_score": (62, 8),
            "art_score": (70, 10),
            "economics_score": (72, 8),
        },
        "interests": [0, 0, 1, 0, 1, 0],
        "gpa_range": (2.7, 3.5),
        "education": ["Bachelor", "Master"],
    },
    {
        "name": "NGO Program Officer",
        "sector": "Social",
        "skill_profile": {
            "coding_skill": (1.8, 0.5),
            "problem_solving": (4.0, 0.5),
            "communication": (4.5, 0.4),
            "creativity": (3.8, 0.5),
            "leadership": (4.2, 0.5),
            "analytical_thinking": (3.8, 0.5),
        },
        "score_profile": {
            "math_score": (68, 8),
            "science_score": (68, 8),
            "english_score": (88, 6),
            "computer_score": (68, 8),
            "art_score": (68, 10),
            "economics_score": (75, 8),
        },
        "interests": [0, 0, 1, 0, 1, 0],
        "gpa_range": (3.0, 3.8),
        "education": ["Bachelor", "Master"],
    },
    {
        "name": "Psychologist",
        "sector": "Social",
        "skill_profile": {
            "coding_skill": (1.5, 0.5),
            "problem_solving": (4.2, 0.5),
            "communication": (4.8, 0.3),
            "creativity": (3.8, 0.5),
            "leadership": (3.5, 0.5),
            "analytical_thinking": (4.2, 0.5),
        },
        "score_profile": {
            "math_score": (68, 8),
            "science_score": (72, 8),
            "english_score": (88, 6),
            "computer_score": (65, 8),
            "art_score": (70, 10),
            "economics_score": (68, 8),
        },
        "interests": [0, 0, 1, 0, 1, 0],
        "gpa_range": (3.2, 3.9),
        "education": ["Master", "PhD"],
    },

    # ── RESEARCH & SCIENCE ──
    {
        "name": "Research Scientist",
        "sector": "Research",
        "skill_profile": {
            "coding_skill": (3.5, 0.5),
            "problem_solving": (4.8, 0.3),
            "communication": (3.5, 0.5),
            "creativity": (4.0, 0.5),
            "leadership": (3.2, 0.5),
            "analytical_thinking": (4.9, 0.2),
        },
        "score_profile": {
            "math_score": (92, 5),
            "science_score": (93, 4),
            "english_score": (78, 7),
            "computer_score": (80, 7),
            "art_score": (58, 10),
            "economics_score": (65, 10),
        },
        "interests": [1, 0, 1, 0, 0, 1],
        "gpa_range": (3.7, 4.0),
        "education": ["PhD"],
    },
    {
        "name": "Geologist",
        "sector": "Research",
        "skill_profile": {
            "coding_skill": (2.5, 0.5),
            "problem_solving": (4.3, 0.5),
            "communication": (3.5, 0.5),
            "creativity": (3.5, 0.5),
            "leadership": (3.2, 0.5),
            "analytical_thinking": (4.5, 0.4),
        },
        "score_profile": {
            "math_score": (83, 7),
            "science_score": (90, 5),
            "english_score": (74, 8),
            "computer_score": (70, 8),
            "art_score": (62, 10),
            "economics_score": (62, 10),
        },
        "interests": [0, 0, 1, 0, 0, 1],
        "gpa_range": (3.2, 3.9),
        "education": ["Bachelor", "Master"],
    },

    # ── SPORTS & FITNESS ──
    {
        "name": "Sports Coach",
        "sector": "Sports",
        "skill_profile": {
            "coding_skill": (1.2, 0.4),
            "problem_solving": (3.8, 0.5),
            "communication": (4.5, 0.4),
            "creativity": (3.5, 0.5),
            "leadership": (4.8, 0.3),
            "analytical_thinking": (3.5, 0.5),
        },
        "score_profile": {
            "math_score": (62, 10),
            "science_score": (65, 10),
            "english_score": (75, 8),
            "computer_score": (58, 8),
            "art_score": (68, 10),
            "economics_score": (62, 10),
        },
        "interests": [0, 0, 0, 0, 1, 0],
        "gpa_range": (2.5, 3.3),
        "education": ["Bachelor", "Diploma"],
    },
    {
        "name": "Fitness Trainer",
        "sector": "Sports",
        "skill_profile": {
            "coding_skill": (1.2, 0.4),
            "problem_solving": (3.5, 0.5),
            "communication": (4.5, 0.4),
            "creativity": (3.5, 0.5),
            "leadership": (4.2, 0.5),
            "analytical_thinking": (3.2, 0.5),
        },
        "score_profile": {
            "math_score": (60, 10),
            "science_score": (65, 10),
            "english_score": (72, 8),
            "computer_score": (55, 8),
            "art_score": (65, 10),
            "economics_score": (60, 10),
        },
        "interests": [0, 0, 0, 0, 1, 0],
        "gpa_range": (2.4, 3.2),
        "education": ["Diploma", "Bachelor"],
    },
]

# =============================================================
# STEP 2: Nepal-Specific Data
# =============================================================

NEPALI_NAMES_MALE = [
    "Aarav", "Aditya", "Arjun", "Ayush", "Bibek", "Bikash",
    "Binod", "Bishal", "Deepak", "Dinesh", "Dipesh", "Gaurav",
    "Govinda", "Hari", "Krishna", "Kumar", "Lochan", "Mahesh",
    "Manish", "Milan", "Nabin", "Nirajan", "Pawan", "Pradip",
    "Pramod", "Prashant", "Prateek", "Pratik", "Rajesh", "Rakesh",
    "Ram", "Ramesh", "Roshan", "Sagar", "Sameer", "Sandesh",
    "Sanjay", "Santosh", "Saroj", "Shyam", "Simran", "Sishir",
    "Sujit", "Sunil", "Suraj", "Suresh", "Ujjwal", "Utsav",
    "Vikash", "Yam", "Yuvraj", "Ashok", "Bimal", "Diwash",
    "Ganesh", "Laxman", "Naresh", "Prabhat", "Rabindra", "Subash"
]

NEPALI_NAMES_FEMALE = [
    "Aakriti", "Alisha", "Anita", "Anjali", "Anuja", "Apsara",
    "Archana", "Astha", "Barsha", "Bhumika", "Bipana", "Deepa",
    "Diksha", "Elina", "Gita", "Jyoti", "Kabita", "Kamala",
    "Kritika", "Kshitij", "Laxmi", "Manisha", "Mina", "Namrata",
    "Nandita", "Nisha", "Poonam", "Pooja", "Prabha", "Pratima",
    "Priya", "Radhika", "Rashmi", "Rekha", "Renuka", "Rojina",
    "Sabitri", "Sarita", "Shreya", "Shristi", "Sita", "Smriti",
    "Soni", "Subha", "Sujata", "Sunita", "Sweta", "Uma",
    "Usha", "Yashoda", "Anisha", "Binita", "Champa", "Dipa",
    "Lalita", "Manju", "Parbati", "Sabina", "Sangita", "Sushma"
]

PROVINCES = [
    "Koshi Province", "Madhesh Province", "Bagmati Province",
    "Gandaki Province", "Lumbini Province", "Karnali Province",
    "Sudurpashchim Province"
]

SCHOOL_TYPES = ["Government", "Private", "Community", "Boarding"]

MEDIUM_OF_INSTRUCTION = ["English", "Nepali", "Both"]

DISTRICTS = [
    "Kathmandu", "Lalitpur", "Bhaktapur", "Pokhara", "Biratnagar",
    "Butwal", "Dharan", "Hetauda", "Itahari", "Janakpur",
    "Birgunj", "Nepalgunj", "Dhangadhi", "Tulsipur", "Ghorahi"
]


# =============================================================
# STEP 3: Generate Student Records
# =============================================================

def generate_student(student_id: int, career: dict) -> dict:
    """
    Generate one realistic student record for a given career.

    Args:
        student_id: Unique student ID
        career:     Career dictionary from CAREERS list

    Returns:
        dict: One student record
    """

    # ── Gender and Name ──
    gender = random.choice(["Male", "Female"])
    if gender == "Male":
        name = random.choice(NEPALI_NAMES_MALE)
    else:
        name = random.choice(NEPALI_NAMES_FEMALE)

    # ── Education ──
    education = random.choice(career["education"])

    # ── GPA ──
    gpa_min, gpa_max = career["gpa_range"]
    gpa = round(np.clip(np.random.normal(
        (gpa_min + gpa_max) / 2,
        (gpa_max - gpa_min) / 4
    ), gpa_min, gpa_max), 2)

    # ── Age based on education ──
    age_map = {
        "Diploma":  (18, 22),
        "Bachelor": (20, 25),
        "Master":   (23, 28),
        "PhD":      (26, 32),
    }
    age_range = age_map.get(education, (20, 25))
    age = random.randint(*age_range)

    # ── Skills — sampled from normal distribution ──
    skills = {}
    for skill, (mean, std) in career["skill_profile"].items():
        val = np.random.normal(mean, std)
        skills[skill] = int(np.clip(round(val), 1, 5))

    # ── Academic Scores ──
    scores = {}
    for subject, (mean, std) in career["score_profile"].items():
        val = np.random.normal(mean, std)
        scores[subject] = int(np.clip(round(val), 40, 100))

    # ── Interests ──
    base_interests = career["interests"].copy()
    # Add small random noise — not every student has identical interests
    noisy_interests = []
    for interest in base_interests:
        if interest == 1:
            # 85% chance to keep 1
            noisy_interests.append(1 if random.random() < 0.85 else 0)
        else:
            # 15% chance to add unexpected interest
            noisy_interests.append(1 if random.random() < 0.15 else 0)

    # ── Nepal-specific fields ──
    province    = random.choice(PROVINCES)
    district    = random.choice(DISTRICTS)
    school_type = random.choice(SCHOOL_TYPES)
    medium      = random.choice(MEDIUM_OF_INSTRUCTION)

    return {
        "student_id":              student_id,
        "name":                    name,
        "age":                     age,
        "gender":                  gender,
        "province":                province,
        "district":                district,
        "school_type":             school_type,
        "medium_of_instruction":   medium,
        "education":               education,
        "gpa":                     gpa,
        "math_score":              scores["math_score"],
        "science_score":           scores["science_score"],
        "english_score":           scores["english_score"],
        "computer_score":          scores["computer_score"],
        "art_score":               scores["art_score"],
        "economics_score":         scores["economics_score"],
        "coding_skill":            skills["coding_skill"],
        "problem_solving":         skills["problem_solving"],
        "communication":           skills["communication"],
        "creativity":              skills["creativity"],
        "leadership":              skills["leadership"],
        "analytical_thinking":     skills["analytical_thinking"],
        "interest_technology":     noisy_interests[0],
        "interest_design":         noisy_interests[1],
        "interest_research":       noisy_interests[2],
        "interest_finance":        noisy_interests[3],
        "interest_healthcare":     noisy_interests[4],
        "interest_engineering":    noisy_interests[5],
        "career_label":            career["name"],
        "sector":                  career["sector"],
    }


# =============================================================
# STEP 4: Generate Full Dataset
# =============================================================

def generate_dataset(total_students: int = 2000) -> pd.DataFrame:
    """
    Generate the full dataset with balanced career distribution.

    Args:
        total_students: Total number of student records

    Returns:
        pd.DataFrame: Complete dataset
    """

    students_per_career = total_students // len(CAREERS)
    remainder           = total_students % len(CAREERS)

    print(f"Generating dataset...")
    print(f"Total careers:          {len(CAREERS)}")
    print(f"Students per career:    {students_per_career}")
    print(f"Total students:         {total_students}")
    print("-" * 40)

    all_students = []
    student_id   = 1

    for i, career in enumerate(CAREERS):
        # Add one extra student to some careers for remainder
        count = students_per_career + (1 if i < remainder else 0)

        for _ in range(count):
            student = generate_student(student_id, career)
            all_students.append(student)
            student_id += 1

        print(f"✅ {career['name']:<30} → {count} students generated")

    df = pd.DataFrame(all_students)

    # Shuffle the dataset so careers are not in order
    df = df.sample(frac=1, random_state=42).reset_index(drop=True)
    df["student_id"] = range(1, len(df) + 1)

    return df


# =============================================================
# STEP 5: Save Dataset
# =============================================================

if __name__ == "__main__":
    print("=" * 50)
    print("  Nepal Career Dataset Generator")
    print("=" * 50)

    # Generate 2000 students
    df = generate_dataset(total_students=2000)

    # Save to CSV
    output_path = os.path.join(
        os.path.dirname(os.path.abspath(__file__)),
        "career_data.csv"
    )
    df.to_csv(output_path, index=False)

    print("\n" + "=" * 50)
    print(f"✅ Dataset saved to: {output_path}")
    print(f"📊 Total records:    {len(df)}")
    print(f"📋 Total columns:    {len(df.columns)}")
    print(f"🎯 Unique careers:   {df['career_label'].nunique()}")
    print(f"👥 Gender split:     {df['gender'].value_counts().to_dict()}")
    print(f"🎓 Education split:  {df['education'].value_counts().to_dict()}")
    print(f"🏙️  Provinces:       {df['province'].nunique()}")
    print("=" * 50)
    print("\nCareer distribution:")
    print(df['career_label'].value_counts().to_string())