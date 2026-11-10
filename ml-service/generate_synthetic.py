import os

import numpy as np
import pandas as pd

np.random.seed(42)
os.makedirs("data", exist_ok=True)

n_users = 100
workouts_per_user = 2
types = ["easy", "long", "tempo", "interval", "race", "recovery", "fartlek"]

type_factors = {
    "recovery": 1.20,
    "easy": 1.10,
    "long": 1.05,
    "fartlek": 1.00,
    "tempo": 0.95,
    "interval": 0.90,
    "race": 0.85,
}

rows = []

for user_id in range(n_users):
    user_max_hr = np.random.normal(190, 5)
    user_easy_pace = np.random.normal(330, 15)

    for _ in range(workouts_per_user):
        workout_type = np.random.choice(
            types, p=[0.3, 0.2, 0.15, 0.1, 0.05, 0.1, 0.1]
        )

        if workout_type == "long":
            distance_km = np.random.uniform(15, 30)
        elif workout_type == "recovery":
            distance_km = np.random.uniform(3, 6)
        elif workout_type in ["interval", "tempo"]:
            distance_km = np.random.uniform(6, 12)
        else:
            distance_km = np.random.uniform(5, 15)

        pace = user_easy_pace * type_factors[workout_type]
        pace += (distance_km - 10) * 1.0
        pace += np.random.normal(0, 2)
        pace = max(180, pace)

        hr = 250 - (pace / 3.0)
        hr += (user_max_hr - 190) * 0.5
        hr += np.random.normal(0, 1)
        hr = max(100, min(220, hr))

        total_elevation_gain = np.random.uniform(0, 150)
        hour_of_day = np.random.randint(5, 22)
        day_of_week = np.random.randint(0, 7)

        rows.append(
            {
                "distance_km": round(distance_km, 2),
                "average_heartrate": round(hr, 1),
                "total_elevation_gain": round(total_elevation_gain, 1),
                "hour_of_day": hour_of_day,
                "day_of_week": day_of_week,
                "type": workout_type,
                "average_pace": round(pace, 1),
            }
        )

df = pd.DataFrame(rows)
df.to_csv("data/workouts.csv", index=False)
print(f"Сгенерировано {len(df)} тренировок в data/workouts.csv")
