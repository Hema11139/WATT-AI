
import numpy as np
from sklearn.ensemble import IsolationForest


def detect_anomalies(consumption_history):

    values = np.array(consumption_history, dtype=float)

    if len(values) < 10:
        raise ValueError(
            "At least 10 consumption records are required."
        )

    if np.any(values < 0) or not np.all(np.isfinite(values)):
        raise ValueError(
            "Consumption values must be finite and non-negative."
        )

    # Train anomaly detection model
    model = IsolationForest(
        contamination=0.10,
        random_state=42
    )

    model.fit(values.reshape(-1, 1))

    predictions = model.predict(values.reshape(-1, 1))

    normal_values = values[predictions == 1]

    average_consumption = float(np.mean(normal_values))
    latest_consumption = float(values[-1])

    # Identify unusual usage
    latest_prediction = int(predictions[-1])

    if latest_prediction == -1:
        status = "Unusual Consumption Detected"
        message = (
            "Your latest electricity consumption "
            "is unusual compared with previous records."
        )
        recommendation = (
            "Check appliance usage and review "
            "whether any appliance is running unnecessarily."
        )
    else:
        status = "Normal Consumption"
        message = (
            "Your latest electricity consumption "
            "is within the detected normal pattern."
        )
        recommendation = (
            "Continue monitoring your electricity usage."
        )

    return {
        "status": status,
        "latest_consumption_kwh": round(latest_consumption, 2),
        "average_consumption_kwh": round(
            average_consumption, 2
        ),
        "message": message,
        "recommendation": recommendation
    }
