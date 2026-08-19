# =============================================================
# backend/modules/data_loader.py
# =============================================================
# PURPOSE:
#   Load the Nepal career dataset, clean it, and provide
#   column definitions to all other modules.
#
# UPDATED:
#   Added Nepal-specific columns:
#   province, district, school_type,
#   medium_of_instruction, sector
# =============================================================

import pandas as pd
import numpy as np
import os

# ── File path ──
BASE_DIR  = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA_PATH = os.path.join(BASE_DIR, "data", "career_data.csv")

# ── Column definitions ──

# Skills rated 1-5
SKILL_COLS = [
    "coding_skill", "problem_solving", "communication",
    "creativity", "leadership", "analytical_thinking"
]

# Academic subject scores 0-100
SCORE_COLS = [
    "math_score", "science_score", "english_score",
    "computer_score", "art_score", "economics_score"
]

# Interest flags: 0 or 1
INTEREST_COLS = [
    "interest_technology", "interest_design", "interest_research",
    "interest_finance", "interest_healthcare", "interest_engineering"
]

# Nepal-specific columns
NEPAL_COLS = [
    "province", "district", "school_type",
    "medium_of_instruction"
]

# All features used by ML models
# Note: Nepal-specific cols are categorical so
# we exclude them from ML features for now
FEATURE_COLS = SKILL_COLS + SCORE_COLS + INTEREST_COLS

# Target column
TARGET_COL = "career_label"


def load_data() -> pd.DataFrame:
    """
    Load the CSV file and return a cleaned DataFrame.

    Returns:
        pd.DataFrame: Cleaned Nepal student career dataset

    Raises:
        FileNotFoundError: If CSV file is missing
    """
    if not os.path.exists(DATA_PATH):
        raise FileNotFoundError(
            f"Dataset not found at: {DATA_PATH}\n"
            f"Please run: python data/generate_data.py first"
        )

    df = pd.read_csv(DATA_PATH)
    df = _clean_data(df)
    return df


def _clean_data(df: pd.DataFrame) -> pd.DataFrame:
    """
    Clean and validate the raw DataFrame.

    Steps:
        1. Strip whitespace from column names
        2. Strip whitespace from string values
        3. Remove duplicate rows
        4. Fill missing numeric values with median
        5. Fill missing text values with mode
        6. Clip skill scores to [1, 5]
        7. Clip academic scores to [0, 100]
        8. Clip GPA to [0.0, 4.0]

    Args:
        df: Raw DataFrame from pd.read_csv()

    Returns:
        pd.DataFrame: Cleaned DataFrame
    """

    # Step 1: Clean column names
    df.columns = df.columns.str.strip().str.lower()

    # Step 2: Strip whitespace from string columns
    str_cols = df.select_dtypes(include="object").columns
    for col in str_cols:
        df[col] = df[col].str.strip()

    # Step 3: Remove duplicates
    df.drop_duplicates(inplace=True)

    # Step 4: Fill missing numeric values with median
    num_cols = df.select_dtypes(include=[np.number]).columns
    for col in num_cols:
        if df[col].isnull().sum() > 0:
            df[col] = df[col].fillna(df[col].median())

    # Step 5: Fill missing text values with mode
    for col in str_cols:
        if df[col].isnull().sum() > 0:
            df[col] = df[col].fillna(df[col].mode()[0])

    # Step 6: Clip skill scores to [1, 5]
    for col in SKILL_COLS:
        if col in df.columns:
            df[col] = df[col].clip(1, 5)

    # Step 7: Clip academic scores to [0, 100]
    for col in SCORE_COLS:
        if col in df.columns:
            df[col] = df[col].clip(0, 100)

    # Step 8: Clip GPA to [0.0, 4.0]
    if "gpa" in df.columns:
        df["gpa"] = df["gpa"].clip(0.0, 4.0)

    return df


def get_data_summary(df: pd.DataFrame) -> dict:
    """
    Generate summary statistics about the dataset.

    Args:
        df: Cleaned DataFrame

    Returns:
        dict: Key statistics including Nepal-specific stats
    """

    # Career distribution
    career_dist = df[TARGET_COL].value_counts().to_dict()

    # Province distribution
    province_dist = {}
    if "province" in df.columns:
        province_dist = df["province"].value_counts().to_dict()

    # Sector distribution
    sector_dist = {}
    if "sector" in df.columns:
        sector_dist = df["sector"].value_counts().to_dict()

    # School type distribution
    school_dist = {}
    if "school_type" in df.columns:
        school_dist = df["school_type"].value_counts().to_dict()

    # Education distribution
    edu_dist = df["education"].value_counts().to_dict()

    # Gender distribution
    gender_dist = df["gender"].value_counts().to_dict()

    return {
        # Basic stats
        "total_students":    int(len(df)),
        "total_features":    int(len(df.columns)),
        "career_count":      int(df[TARGET_COL].nunique()),
        "missing_values":    int(df.isnull().sum().sum()),
        "duplicate_rows":    int(df.duplicated().sum()),
        "avg_gpa":           round(float(df["gpa"].mean()), 2),

        # Career info
        "careers":           sorted(df[TARGET_COL].unique().tolist()),
        "career_distribution": career_dist,

        # Nepal-specific
        "provinces":         df["province"].unique().tolist()
                             if "province" in df.columns else [],
        "province_distribution": province_dist,
        "sector_distribution":   sector_dist,
        "school_distribution":   school_dist,

        # Demographics
        "education_distribution": edu_dist,
        "gender_distribution":    gender_dist,

        # Column info
        "skill_columns":    SKILL_COLS,
        "score_columns":    SCORE_COLS,
        "feature_columns":  FEATURE_COLS,
        "nepal_columns":    NEPAL_COLS,
    }


def get_career_sectors(df: pd.DataFrame) -> dict:
    """
    Get careers grouped by sector.
    Useful for React dropdown/filter components.

    Args:
        df: Cleaned DataFrame

    Returns:
        dict: {sector: [career1, career2, ...]}
    """
    if "sector" not in df.columns:
        return {}

    sectors = {}
    for sector, group in df.groupby("sector"):
        sectors[sector] = sorted(
            group[TARGET_COL].unique().tolist()
        )
    return sectors