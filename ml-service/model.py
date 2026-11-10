"""
Модель для прогноза темпа бега.

Признаки (features):
- distance_km: дистанция в км
- average_heartrate: средний пульс
- total_elevation_gain: набор высоты
- hour_of_day: час старта (0-23)
- day_of_week: день недели (0-6)
- type_encoded: тип тренировки (one-hot)

Целевая переменная (target):
- average_pace: темп в секундах на километр
"""

import os

import joblib
import pandas as pd
from sklearn.compose import ColumnTransformer
from sklearn.ensemble import RandomForestRegressor
from sklearn.metrics import mean_absolute_error, r2_score
from sklearn.model_selection import train_test_split
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder

MODEL_PATH = os.path.join(
    os.path.dirname(__file__), "models", "pace_model.pkl"
)

WORKOUT_TYPES = [
    "easy",
    "long",
    "tempo",
    "interval",
    "race",
    "recovery",
    "fartlek",
]


def build_pipeline():
    """Создаёт sklearn-pipeline с препроцессингом и моделью."""
    numeric_features = [
        "distance_km",
        "average_heartrate",
        "total_elevation_gain",
        "hour_of_day",
        "day_of_week",
    ]
    categorical_features = ["type"]

    preprocessor = ColumnTransformer(
        transformers=[
            ("num", "passthrough", numeric_features),
            (
                "cat",
                OneHotEncoder(
                    handle_unknown="ignore", categories=[WORKOUT_TYPES]
                ),
                categorical_features,
            ),
        ]
    )

    model = RandomForestRegressor(
        n_estimators=200,
        max_depth=12,
        min_samples_leaf=3,
        random_state=42,
        n_jobs=-1,
    )

    return Pipeline([("preprocessor", preprocessor), ("model", model)])


def train(df: pd.DataFrame) -> dict:
    """
    Обучает модель на DataFrame с колонками:
    distance_km, average_heartrate, total_elevation_gain, hour_of_day,
    day_of_week, type, average_pace
    """
    required = [
        "distance_km",
        "average_heartrate",
        "total_elevation_gain",
        "hour_of_day",
        "day_of_week",
        "type",
        "average_pace",
    ]
    missing = [c for c in required if c not in df.columns]
    if missing:
        raise ValueError(f"Missing columns: {missing}")

    X = df[required[:-1]]
    y = df["average_pace"]

    if len(df) < 10:
        raise ValueError(
            f"Not enough data to train: {len(df)} rows (need at least 10)"
        )

    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42
    )

    pipeline = build_pipeline()
    pipeline.fit(X_train, y_train)

    y_pred = pipeline.predict(X_test)
    mae = mean_absolute_error(y_test, y_pred)
    r2 = r2_score(y_test, y_pred)

    os.makedirs(os.path.dirname(MODEL_PATH), exist_ok=True)
    joblib.dump(pipeline, MODEL_PATH)

    return {
        "samples_total": len(df),
        "samples_train": len(X_train),
        "samples_test": len(X_test),
        "mae_seconds_per_km": round(mae, 2),
        "mae_formatted": f"{int(mae // 60)}:{int(mae % 60):02d}",
        "r2_score": round(r2, 4),
        "model_path": MODEL_PATH,
    }


def load_model():
    """Загружает сохранённую модель."""
    if not os.path.exists(MODEL_PATH):
        return None
    return joblib.load(MODEL_PATH)


def predict(model, features: dict) -> float:
    """
    Предсказывает темп (сек/км).
    features: distance_km, average_heartrate, total_elevation_gain,
    hour_of_day, day_of_week, type
    """
    X = pd.DataFrame([features])
    pred = model.predict(X)[0]
    return float(pred)
