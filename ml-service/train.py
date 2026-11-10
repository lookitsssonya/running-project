"""
Обучение модели на CSV-файле.

Использование:
    python train.py data/workouts.csv
"""

import sys
import pandas as pd
from model import train


def main():
    if len(sys.argv) < 2:
        print("Usage: python train.py <csv_file>")
        sys.exit(1)

    csv_path = sys.argv[1]
    df = pd.read_csv(csv_path)

    print(f"Loaded {len(df)} rows from {csv_path}")
    print(f"Columns: {list(df.columns)}")

    metrics = train(df)

    print("\n=== Training complete ===")
    for k, v in metrics.items():
        print(f"  {k}: {v}")


if __name__ == "__main__":
    main()
