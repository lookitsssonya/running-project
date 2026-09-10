"""Генерация синтетических тренировок для обучения модели."""
import pandas as pd
import numpy as np
from datetime import datetime, timedelta

np.random.seed(42)

n = 200
rows = []

types = ["easy", "long", "tempo", "interval", "race", "recovery", "fartlek"]
type_factors = {
    "recovery": 1.15,
    "easy": 1.0,
    "long": 1.02,
    "fartlek": 0.95,
    "tempo": 0.88,
    "interval": 0.82,
    "race": 0.78,
}

for i in range(n):
    workout_type = np.random.choice(types, p=[0.3, 0.2, 0.15, 0.1, 0.05, 0.1, 0.1])

    # Базовая дистанция зависит от типа
    if workout_type == "long":
        distance_km = np.random.uniform(15, 30)
    elif workout_type == "recovery":
        distance_km = np.random.uniform(3, 6)
    elif workout_type in ["interval", "tempo"]:
        distance_km = np.random.uniform(6, 12)
    else:
        distance_km = np.random.uniform(5, 15)

    # Базовый темп ~ 330 сек/км, модификаторы
    base_pace = 330
    base_pace *= type_factors[workout_type]
    base_pace += np.random.normal(0, 15)
    # Чем длиннее — тем медленнее
    base_pace += (distance_km - 10) * 1.5

    average_pace = max(180, base_pace)

    # Пульс обратно коррелирует с темпом
    average_heartrate = 190 - (average_pace / 4) + np.random.normal(0, 5)
    average_heartrate = max(100, min(200, average_heartrate))

    # Прочее
    total_elevation_gain = np.random.uniform(0, 300)
    hour_of_day = np.random.randint(5, 22)
    day_of_week = np.random.randint(0, 7)

    rows.append({
        "distance_km": round(distance_km, 2),
        "average_heartrate": round(average_heartrate, 1),
        "total_elevation_gain": round(total_elevation_gain, 1),
        "hour_of_day": hour_of_day,
        "day_of_week": day_of_week,
        "type": workout_type,
        "average_pace": round(average_pace, 1),
    })

df = pd.DataFrame(rows)
df.to_csv("data/workouts.csv", index=False)
print(f"Generated {len(df)} rows to data/workouts.csv")
print(df.describe())