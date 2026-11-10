import os
from typing import List, Optional

import pandas as pd
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field

from model import WORKOUT_TYPES, load_model, predict, train

app = FastAPI(title="Runwise ML Service", version="1.0.0")


class WorkoutSample(BaseModel):
    distance_km: float = Field(..., gt=0, le=100)
    average_heartrate: float = Field(..., ge=40, le=230)
    total_elevation_gain: float = Field(0, ge=0)
    hour_of_day: int = Field(..., ge=0, le=23)
    day_of_week: int = Field(..., ge=0, le=6)
    type: str
    average_pace: float = Field(..., gt=120, lt=900)


class TrainRequest(BaseModel):
    samples: List[WorkoutSample]


class PredictRequest(BaseModel):
    distance_km: float = Field(..., gt=0, le=100)
    average_heartrate: float = Field(..., ge=40, le=230)
    total_elevation_gain: float = Field(0, ge=0)
    hour_of_day: int = Field(..., ge=0, le=23)
    day_of_week: int = Field(..., ge=0, le=6)
    type: str
    user_avg_pace: Optional[float] = Field(
        None, description="Средний темп пользователя (сек/км)"
    )
    user_avg_hr: Optional[float] = Field(
        None, description="Средний пульс пользователя"
    )


@app.get("/health")
def health():
    return {"status": "ok"}


@app.post("/train")
def train_endpoint(request: TrainRequest):
    """Обучает модель на переданной выборке."""
    if len(request.samples) < 10:
        raise HTTPException(
            status_code=400,
            detail=f"Need at least 10 samples, got {len(request.samples)}",
        )

    df = pd.DataFrame([s.model_dump() for s in request.samples])

    unknown_types = set(df["type"].unique()) - set(WORKOUT_TYPES)
    if unknown_types:
        raise HTTPException(
            status_code=400, detail=f"Unknown workout types: {unknown_types}"
        )

    try:
        metrics = train(df)
        return {"success": True, "metrics": metrics}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/predict")
def predict_endpoint(request: PredictRequest):
    """Предсказывает темп (сек/км)."""
    model = load_model()
    if model is None:
        raise HTTPException(
            status_code=503,
            detail="Model not trained yet. Call /train first.",
        )

    if request.type not in WORKOUT_TYPES:
        raise HTTPException(
            status_code=400, detail=f"Unknown workout type: {request.type}"
        )

    try:
        features = request.model_dump()
        features.pop("user_avg_pace", None)
        features.pop("user_avg_hr", None)

        pace = predict(model, features)

        if (
            request.user_avg_pace
            and request.user_avg_hr
            and request.user_avg_hr > 0
        ):
            hr_ratio = request.average_heartrate / request.user_avg_hr
            pace = pace * (1.0 - (hr_ratio - 1.0) * 0.3)

        return {
            "predicted_pace_seconds": round(pace, 2),
            "predicted_pace_formatted": (
                f"{int(pace // 60)}:{int(pace % 60):02d}"
            ),
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/model-info")
def model_info():
    """Информация о текущей модели."""
    model_path = os.path.join(
        os.path.dirname(__file__), "models", "pace_model.pkl"
    )
    if not os.path.exists(model_path):
        return {"trained": False}
    return {
        "trained": True,
        "model_path": model_path,
        "size_bytes": os.path.getsize(model_path),
        "modified_at": os.path.getmtime(model_path),
    }


if __name__ == "__main__":
    import uvicorn

    uvicorn.run(app, host="0.0.0.0", port=5000)
