# =============================================================
# backend/routes/eda_routes.py
# =============================================================
# PURPOSE:
#   API endpoints for EDA.
#   Now includes Nepal-specific analysis endpoints.
#
# ENDPOINTS:
#   GET /api/eda/summary       → dataset overview
#   GET /api/eda/careers       → career distribution
#   GET /api/eda/skills        → skills by career
#   GET /api/eda/correlation   → correlation matrix
#   GET /api/eda/scores        → academic scores
#   GET /api/eda/gpa           → GPA statistics
#   GET /api/eda/nepal         → Nepal-specific stats
#   GET /api/eda/sectors       → careers by sector
# =============================================================

from fastapi import APIRouter, HTTPException
import pandas as pd
import numpy as np

from modules.data_loader import (
    load_data, get_data_summary, get_career_sectors,
    SKILL_COLS, SCORE_COLS, TARGET_COL
)

router = APIRouter(prefix="/api/eda", tags=["EDA"])

# ── Simple cache ──
_df = None

def get_df():
    global _df
    if _df is None:
        _df = load_data()
    return _df


# =============================================================
# ENDPOINT 1: Dataset Summary
# =============================================================
@router.get("/summary")
def get_summary():
    """
    Returns complete dataset summary including
    Nepal-specific statistics.
    """
    try:
        df = get_df()
        return get_data_summary(df)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# =============================================================
# ENDPOINT 2: Career Distribution
# =============================================================
@router.get("/careers")
def get_career_distribution():
    """
    Returns student count per career.
    React uses this for bar and pie charts.
    """
    try:
        df     = get_df()
        counts = df[TARGET_COL].value_counts()
        total  = len(df)

        data = []
        for career, count in counts.items():
            # Get sector for this career
            sector = ""
            if "sector" in df.columns:
                sector_series = df[df[TARGET_COL] == career]["sector"]
                if len(sector_series) > 0:
                    sector = sector_series.iloc[0]

            data.append({
                "career":     career,
                "count":      int(count),
                "percentage": round(count / total * 100, 1),
                "sector":     sector,
            })

        return {
            "data":  data,
            "total": total,
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# =============================================================
# ENDPOINT 3: Skills by Career
# =============================================================
@router.get("/skills")
def get_skills_by_career():
    """
    Returns average skill levels per career.
    React uses this for radar and grouped bar charts.
    """
    try:
        df          = get_df()
        skill_means = df.groupby(TARGET_COL)[SKILL_COLS].mean().round(2)

        data = []
        for career, row in skill_means.iterrows():
            entry = {"career": career}
            for skill in SKILL_COLS:
                entry[skill] = float(row[skill])
            data.append(entry)

        return {
            "careers": df[TARGET_COL].unique().tolist(),
            "skills":  SKILL_COLS,
            "labels":  [s.replace("_"," ").title() for s in SKILL_COLS],
            "data":    data,
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# =============================================================
# ENDPOINT 4: Correlation Matrix
# =============================================================
@router.get("/correlation")
def get_correlation():
    """
    Returns feature correlation matrix.
    React uses this for heatmap visualization.
    """
    try:
        df       = get_df()
        num_cols = SKILL_COLS + SCORE_COLS
        corr     = df[num_cols].corr().round(3)

        return {
            "features": num_cols,
            "labels":   [c.replace("_"," ").title() for c in num_cols],
            "matrix":   corr.values.tolist(),
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# =============================================================
# ENDPOINT 5: Academic Scores by Career
# =============================================================
@router.get("/scores")
def get_scores_by_career():
    """
    Returns average academic scores per career.
    """
    try:
        df          = get_df()
        score_means = df.groupby(TARGET_COL)[SCORE_COLS].mean().round(2)

        data = []
        for career, row in score_means.iterrows():
            entry = {"career": career}
            for score in SCORE_COLS:
                entry[score] = float(row[score])
            data.append(entry)

        return {
            "careers": df[TARGET_COL].unique().tolist(),
            "scores":  SCORE_COLS,
            "labels":  [s.replace("_"," ").title() for s in SCORE_COLS],
            "data":    data,
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# =============================================================
# ENDPOINT 6: GPA Statistics
# =============================================================
@router.get("/gpa")
def get_gpa_stats():
    """
    Returns GPA statistics per career.
    Also returns all GPA values for histogram.
    """
    try:
        df        = get_df()
        gpa_stats = df.groupby(TARGET_COL)["gpa"].agg(
            ["mean", "min", "max", "std"]
        ).round(3)

        data = []
        for career, row in gpa_stats.iterrows():
            data.append({
                "career": career,
                "mean":   float(row["mean"]),
                "min":    float(row["min"]),
                "max":    float(row["max"]),
                "std":    float(row["std"]),
            })

        return {
            "stats":    data,
            "all_gpas": df["gpa"].tolist(),
            "mean_gpa": round(float(df["gpa"].mean()), 2),
            "min_gpa":  float(df["gpa"].min()),
            "max_gpa":  float(df["gpa"].max()),
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# =============================================================
# ENDPOINT 7: Nepal-Specific Statistics
# =============================================================
@router.get("/nepal")
def get_nepal_stats():
    """
    Returns Nepal-specific dataset statistics.
    Unique to this project — province, district,
    school type, medium of instruction analysis.
    """
    try:
        df = get_df()

        # Province distribution
        province_data = []
        if "province" in df.columns:
            prov_counts = df["province"].value_counts()
            for prov, count in prov_counts.items():
                province_data.append({
                    "province":   prov,
                    "count":      int(count),
                    "percentage": round(count / len(df) * 100, 1),
                })

        # School type distribution
        school_data = []
        if "school_type" in df.columns:
            school_counts = df["school_type"].value_counts()
            for school, count in school_counts.items():
                school_data.append({
                    "school_type": school,
                    "count":       int(count),
                    "percentage":  round(count / len(df) * 100, 1),
                })

        # Medium of instruction
        medium_data = []
        if "medium_of_instruction" in df.columns:
            medium_counts = df["medium_of_instruction"].value_counts()
            for medium, count in medium_counts.items():
                medium_data.append({
                    "medium":     medium,
                    "count":      int(count),
                    "percentage": round(count / len(df) * 100, 1),
                })

        # Sector distribution
        sector_data = []
        if "sector" in df.columns:
            sector_counts = df["sector"].value_counts()
            for sector, count in sector_counts.items():
                sector_data.append({
                    "sector":     sector,
                    "count":      int(count),
                    "percentage": round(count / len(df) * 100, 1),
                })

        # Gender by province
        gender_province = {}
        if "province" in df.columns:
            gp = df.groupby(["province", "gender"]).size().unstack(
                fill_value=0
            )
            for prov in gp.index:
                gender_province[prov] = {
                    col: int(gp.loc[prov, col])
                    for col in gp.columns
                }

        # Top career per province
        top_career_province = {}
        if "province" in df.columns:
            for prov in df["province"].unique():
                prov_df = df[df["province"] == prov]
                top_career_province[prov] = (
                    prov_df[TARGET_COL].value_counts().index[0]
                )

        return {
            "province_distribution":   province_data,
            "school_distribution":     school_data,
            "medium_distribution":     medium_data,
            "sector_distribution":     sector_data,
            "gender_by_province":      gender_province,
            "top_career_by_province":  top_career_province,
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# =============================================================
# ENDPOINT 8: Careers by Sector
# =============================================================
@router.get("/sectors")
def get_sectors():
    """
    Returns careers grouped by sector.
    React uses this for filter dropdowns.
    """
    try:
        df      = get_df()
        sectors = get_career_sectors(df)
        return {
            "sectors":      sectors,
            "sector_count": len(sectors),
            "total_careers": int(df[TARGET_COL].nunique()),
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# =============================================================
# ENDPOINT 9: Gender Distribution
# =============================================================
@router.get("/gender")
def get_gender_distribution():
    """
    Returns gender distribution overall and by career.
    """
    try:
        df = get_df()

        # Overall
        overall = df["gender"].value_counts().to_dict()
        overall = {k: int(v) for k, v in overall.items()}

        # By career
        by_career = []
        gender_career = df.groupby(
            [TARGET_COL, "gender"]
        ).size().unstack(fill_value=0)

        for career in gender_career.index:
            entry = {"career": career}
            for gender in gender_career.columns:
                entry[gender] = int(gender_career.loc[career, gender])
            by_career.append(entry)

        return {
            "overall":   overall,
            "by_career": by_career,
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))