# =============================================================
# backend/modules/ml_models.py
# =============================================================
# PURPOSE:
#   Train and evaluate all 3 ML algorithms:
#   1. Random Forest  — career prediction
#   2. KNN            — similarity matching
#   3. K-Means        — student clustering
#
#   Returns plain Python dicts (no Streamlit, no matplotlib)
#   FastAPI converts these dicts to JSON automatically
#
# USED BY:
#   routes/ml_routes.py
#   modules/recommender.py
# =============================================================

import numpy as np
import pandas as pd

from sklearn.ensemble import RandomForestClassifier
from sklearn.neighbors import KNeighborsClassifier
from sklearn.cluster import KMeans
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import LabelEncoder, StandardScaler
from sklearn.metrics import (
    accuracy_score,
    confusion_matrix,
    classification_report
)

from modules.data_loader import (
    load_data, SKILL_COLS, SCORE_COLS,
    INTEREST_COLS, FEATURE_COLS, TARGET_COL
)


# =============================================================
# STEP 1: Prepare Data
# =============================================================

def prepare_data(df: pd.DataFrame) -> dict:
    """
    Prepare features and labels for ML training.

    Steps:
        1. Select feature columns (skills + scores + interests)
        2. Select target column (career_label)
        3. Encode text labels → numbers (LabelEncoder)
        4. Split into 80% train / 20% test
        5. Scale all features (StandardScaler)

    Why encode labels?
        ML models work with numbers not text.
        "Software Engineer" → 0
        "Data Scientist"    → 1
        "UX Designer"       → 2
        "Business Analyst"  → 3

    Why scale features?
        KNN uses distance between data points.
        math_score range: 0-100
        coding_skill range: 1-5
        Without scaling, math_score dominates distance calculation.
        After scaling, all features have equal influence.

    Returns:
        dict containing all prepared data objects
    """

    X = df[FEATURE_COLS].values   # Feature matrix
    y = df[TARGET_COL].values     # Target labels

    # Encode career text labels to numbers
    le = LabelEncoder()
    y_encoded = le.fit_transform(y)

    # Split data: 80% for training, 20% for testing
    # stratify=y_encoded ensures equal career representation
    # random_state=42 ensures same split every run
    X_train, X_test, y_train, y_test = train_test_split(
        X, y_encoded,
        test_size=0.2,
        random_state=42,
        stratify=y_encoded
    )

    # Scale features to mean=0, std=1
    scaler = StandardScaler()
    X_train_scaled = scaler.fit_transform(X_train)

    # IMPORTANT: use transform() not fit_transform() on test data
    # We use the same scaling learned from training data
    # This prevents data leakage
    X_test_scaled = scaler.transform(X_test)

    return {
        "X_train":        X_train,
        "X_test":         X_test,
        "y_train":        y_train,
        "y_test":         y_test,
        "X_train_scaled": X_train_scaled,
        "X_test_scaled":  X_test_scaled,
        "label_encoder":  le,
        "scaler":         scaler,
        "feature_cols":   FEATURE_COLS,
        "career_names":   le.classes_.tolist(),
    }


# =============================================================
# STEP 2: Random Forest
# =============================================================

def train_random_forest(data: dict) -> dict:
    """
    Train and evaluate Random Forest classifier.

    Why Random Forest?
        - Builds 100 decision trees
        - Each tree votes on the career
        - Majority vote = final prediction
        - Very accurate for tabular data
        - Provides feature importance scores

    Args:
        data: Dictionary from prepare_data()

    Returns:
        dict with model, accuracy, confusion matrix,
        classification report, feature importances
    """

    rf = RandomForestClassifier(
        n_estimators=100,   # 100 decision trees
        random_state=42,    # reproducibility
        max_depth=10,       # max tree depth (prevents overfitting)
        min_samples_split=2 # min samples to split a node
    )

    # Train on training data
    rf.fit(data["X_train"], data["y_train"])

    # Predict on test data (data model has never seen)
    y_pred = rf.predict(data["X_test"])

    # Calculate accuracy percentage
    acc = accuracy_score(data["y_test"], y_pred)

    # Confusion matrix: actual vs predicted
    cm = confusion_matrix(data["y_test"], y_pred)

    # Detailed report: precision, recall, f1 per career
    report = classification_report(
        data["y_test"], y_pred,
        target_names=data["career_names"],
        output_dict=True
    )

    # Feature importances: which features matter most
    importances = dict(zip(
        FEATURE_COLS,
        rf.feature_importances_.tolist()
    ))
    # Sort by importance descending
    importances = dict(
        sorted(importances.items(),
               key=lambda x: x[1], reverse=True)
    )

    return {
        "model":          rf,
        "accuracy":       round(acc * 100, 2),
        "confusion_matrix": cm.tolist(),
        "career_names":   data["career_names"],
        "report":         report,
        "importances":    importances,
        "train_samples":  len(data["X_train"]),
        "test_samples":   len(data["X_test"]),
    }


# =============================================================
# STEP 3: KNN
# =============================================================

def train_knn(data: dict) -> dict:
    """
    Train and evaluate KNN classifier.

    Why KNN?
        - Finds 5 most similar students
        - Recommends the career most of them chose
        - Intuitive: "students like you became X"
        - Uses SCALED features (distance-based algorithm)

    Note: Uses X_train_scaled and X_test_scaled
          because KNN relies on distance calculations.

    Args:
        data: Dictionary from prepare_data()

    Returns:
        dict with model, accuracy, confusion matrix,
        classification report
    """

    knn = KNeighborsClassifier(
        n_neighbors=5,       # look at 5 most similar students
        metric='euclidean',  # straight-line distance
        weights='distance'   # closer neighbors have more influence
    )

    # Train on SCALED data
    knn.fit(data["X_train_scaled"], data["y_train"])

    # Predict on SCALED test data
    y_pred = knn.predict(data["X_test_scaled"])

    acc    = accuracy_score(data["y_test"], y_pred)
    cm     = confusion_matrix(data["y_test"], y_pred)
    report = classification_report(
        data["y_test"], y_pred,
        target_names=data["career_names"],
        output_dict=True
    )

    return {
        "model":            knn,
        "accuracy":         round(acc * 100, 2),
        "confusion_matrix": cm.tolist(),
        "career_names":     data["career_names"],
        "report":           report,
        "n_neighbors":      5,
    }


# =============================================================
# STEP 4: K-Means Clustering
# =============================================================

def train_kmeans(df: pd.DataFrame, data: dict) -> dict:
    """
    Train K-Means clustering on full dataset.

    Why K-Means?
        - Unsupervised: no career labels needed
        - Finds natural student groupings
        - Each cluster = a student profile type
        - Helps understand hidden patterns

    Note: K-Means uses ALL data (not just train set)
          because it is unsupervised — no test evaluation needed.

    Args:
        df:   Full cleaned DataFrame
        data: Dictionary from prepare_data() (for scaler)

    Returns:
        dict with cluster assignments and summary
    """

    # Scale ALL features using the same scaler
    scaler    = data["scaler"]
    X_all     = df[FEATURE_COLS].values
    X_scaled  = scaler.transform(X_all)

    kmeans = KMeans(
        n_clusters=4,    # 4 clusters = 4 student profile types
        random_state=42, # reproducibility
        n_init=10,       # run 10 times, keep best result
        max_iter=300     # max iterations per run
    )

    # fit_predict: trains AND assigns cluster labels
    cluster_labels = kmeans.fit_predict(X_scaled)

    # Add cluster assignments to dataframe copy
    df_c = df.copy()
    df_c["cluster"] = cluster_labels

    # Calculate average skills per cluster
    skill_means = df_c.groupby("cluster")[SKILL_COLS].mean().round(2)

    # Find dominant career in each cluster
    dominant = (
        df_c.groupby("cluster")[TARGET_COL]
        .agg(lambda x: x.value_counts().index[0])
    )

    # Build cluster summary
    cluster_summary = []
    for i in range(4):
        cluster_summary.append({
            "cluster_id":       i,
            "student_count":    int((cluster_labels == i).sum()),
            "dominant_career":  dominant[i],
            "avg_skills":       skill_means.loc[i].to_dict(),
        })

    return {
        "model":           kmeans,
        "cluster_labels":  cluster_labels.tolist(),
        "cluster_summary": cluster_summary,
        "n_clusters":      4,
    }


# =============================================================
# STEP 5: Train All Models Together
# =============================================================

def train_all_models() -> dict:
    """
    Convenience function: loads data and trains all 3 models.
    Called by FastAPI routes that need all models ready.

    Returns:
        dict containing all trained models and results
    """
    df   = load_data()
    data = prepare_data(df)
    rf   = train_random_forest(data)
    knn  = train_knn(data)
    km   = train_kmeans(df, data)

    return {
        "data":    data,
        "rf":      rf,
        "knn":     knn,
        "kmeans":  km,
        "df":      df,
    }