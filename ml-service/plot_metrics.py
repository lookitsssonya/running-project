import matplotlib.pyplot as plt
import numpy as np
import pandas as pd
import seaborn as sns
from sklearn.model_selection import train_test_split

from model import load_model

sns.set_theme(style="darkgrid")
plt.rcParams["figure.figsize"] = (10, 6)
plt.rcParams["font.size"] = 12


def main():
    print("Загрузка данных...")
    df = pd.read_csv("data/workouts.csv")

    required_cols = [
        "distance_km",
        "average_heartrate",
        "total_elevation_gain",
        "hour_of_day",
        "day_of_week",
        "type",
    ]
    X = df[required_cols]
    y = df["average_pace"]

    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42
    )

    print("Загрузка модели...")
    model = load_model()
    if model is None:
        print("Ошибка: модель не найдена. Сначала запусти train.py")
        return

    y_pred = model.predict(X_test)

    print("Построение графика 1 (Actual vs Predicted)...")
    plt.figure(figsize=(8, 8))
    plt.scatter(
        y_test,
        y_pred,
        alpha=0.6,
        color="#00d4ff",
        edgecolors="white",
        linewidth=0.5,
    )

    min_val = min(y_test.min(), y_pred.min())
    max_val = max(y_test.max(), y_pred.max())
    plt.plot(
        [min_val, max_val],
        [min_val, max_val],
        "r--",
        lw=2,
        label="Идеальный прогноз",
    )

    plt.xlabel("Реальный темп (сек/км)")
    plt.ylabel("Предсказанный темп (сек/км)")
    plt.title("Сравнение реального и предсказанного темпа")
    plt.legend()
    plt.tight_layout()
    plt.savefig("plot_actual_vs_predicted.png", dpi=300)
    plt.close()

    print("Построение графика 2 (Feature Importance)...")
    preprocessor = model.named_steps["preprocessor"]
    rf_model = model.named_steps["model"]

    cat_encoder = preprocessor.named_transformers_["cat"]
    cat_features = cat_encoder.get_feature_names_out(["type"])
    num_features = preprocessor.transformers_[0][2]

    all_features = list(num_features) + list(cat_features)

    importances = rf_model.feature_importances_

    indices = np.argsort(importances)[::-1]

    plt.figure(figsize=(10, 6))
    plt.bar(
        range(len(importances)),
        importances[indices],
        color="#c8ff00",
        align="center",
    )
    plt.xticks(
        range(len(importances)),
        [all_features[i] for i in indices],
        rotation=45,
        ha="right",
    )
    plt.title("Важность признаков для прогноза темпа")
    plt.ylabel("Относительная важность")
    plt.tight_layout()
    plt.savefig("plot_feature_importance.png", dpi=300)
    plt.close()

    print("Построение графика 3 (Error Distribution)...")
    errors = y_test - y_pred

    plt.figure(figsize=(10, 6))
    sns.histplot(errors, bins=20, kde=True, color="#a855f7")
    plt.axvline(x=0, color="r", linestyle="--", label="Нулевая ошибка")
    plt.xlabel("Ошибка прогноза (сек/км) [Реальный - Предсказанный]")
    plt.ylabel("Количество тренировок")
    plt.title("Распределение ошибок прогноза")
    plt.legend()
    plt.tight_layout()
    plt.savefig("plot_error_distribution.png", dpi=300)
    plt.close()

    print("Готово! Созданы 3 файла:")
    print(" - plot_actual_vs_predicted.png")
    print(" - plot_feature_importance.png")
    print(" - plot_error_distribution.png")


if __name__ == "__main__":
    main()
