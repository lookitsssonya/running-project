import os
from unittest.mock import MagicMock, patch

import pandas as pd
import pytest
from fastapi.testclient import TestClient

from app import app
from model import MODEL_PATH, load_model, predict, train

client = TestClient(app)


@pytest.fixture
def sample_data():
    return pd.DataFrame(
        {
            "distance_km": [
                5.0, 10.0, 21.0, 5.0, 10.0, 42.0, 5.0, 10.0, 15.0, 5.0
            ] * 3,
            "average_heartrate": [
                150, 160, 155, 145, 162, 170, 140, 158, 165, 148
            ] * 3,
            "total_elevation_gain": [
                10, 20, 50, 5, 30, 100, 0, 15, 80, 5
            ] * 3,
            "hour_of_day": [
                8, 18, 7, 9, 19, 6, 10, 17, 15, 8
            ] * 3,
            "day_of_week": [
                1, 3, 6, 2, 4, 0, 5, 1, 3, 2
            ] * 3,
            "type": [
                "easy", "tempo", "long", "recovery", "tempo", "race",
                "easy", "easy", "long", "easy"
            ] * 3,
            "average_pace": [
                360, 300, 330, 390, 290, 270, 380, 350, 340, 365
            ] * 3,
        }
    )


def test_train_model_success(sample_data):
    """Проверка успешного обучения модели и сохранения файла"""
    metrics = train(sample_data)
    assert os.path.exists(MODEL_PATH)
    assert metrics["mae_seconds_per_km"] > 0
    assert 0 <= metrics["r2_score"] <= 1
    assert metrics["samples_total"] == 30


def test_train_insufficient_data():
    """Проверка ошибки при недостатке данных (граничный случай)"""
    df_small = pd.DataFrame(
        {
            "distance_km": [5.0] * 5,
            "average_heartrate": [150] * 5,
            "total_elevation_gain": [10] * 5,
            "hour_of_day": [8] * 5,
            "day_of_week": [1] * 5,
            "type": ["easy"] * 5,
            "average_pace": [360] * 5,
        }
    )
    with pytest.raises(ValueError, match="Not enough data"):
        train(df_small)


def test_predict_success(sample_data):
    """Проверка корректного предсказания"""
    train(sample_data)
    model = load_model()
    features = {
        "distance_km": 10.0,
        "average_heartrate": 155,
        "total_elevation_gain": 20,
        "hour_of_day": 8,
        "day_of_week": 1,
        "type": "easy",
    }
    pace = predict(model, features)
    assert isinstance(pace, float)
    assert 180 < pace < 900


def test_health_endpoint():
    """Проверка эндпоинта /health"""
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json() == {"status": "ok"}


def test_train_endpoint_success(sample_data):
    """Проверка эндпоинта /train (успешный)"""
    payload = {"samples": sample_data.to_dict(orient="records")}
    response = client.post("/train", json=payload)
    assert response.status_code == 200
    assert response.json()["success"] is True


def test_train_endpoint_too_few_samples():
    """Проверка ошибки /train при малом количестве данных"""
    payload = {
        "samples": [
            {
                "distance_km": 5,
                "average_heartrate": 150,
                "total_elevation_gain": 0,
                "hour_of_day": 8,
                "day_of_week": 1,
                "type": "easy",
                "average_pace": 360,
            }
        ]
    }
    response = client.post("/train", json=payload)
    assert response.status_code == 400


@patch("app.load_model")
def test_predict_endpoint_no_model(mock_load_model):
    """Проверка /predict, если модель не обучена"""
    mock_load_model.return_value = None
    payload = {
        "distance_km": 10.0,
        "average_heartrate": 150,
        "total_elevation_gain": 0,
        "hour_of_day": 10,
        "day_of_week": 1,
        "type": "easy",
    }
    response = client.post("/predict", json=payload)
    assert response.status_code == 503
    assert "Model not trained yet" in response.json()["detail"]


@patch("app.load_model")
@patch("app.predict")
def test_predict_endpoint_success(mock_predict, mock_load_model):
    """Проверка /predict (успешный)"""
    mock_load_model.return_value = MagicMock()
    mock_predict.return_value = 300.0

    payload = {
        "distance_km": 10.0,
        "average_heartrate": 150,
        "total_elevation_gain": 0,
        "hour_of_day": 10,
        "day_of_week": 1,
        "type": "easy",
    }
    response = client.post("/predict", json=payload)

    assert response.status_code == 200
    assert response.json()["predicted_pace_formatted"] == "5:00"
