
import numpy as np
from sklearn.linear_model import LinearRegression

def forecast_monthly_bill(monthly_bills):

    bills = np.array(monthly_bills, dtype=float)

    if len(bills) < 3:
        raise ValueError(
            "At least 3 months of bill history are required."
        )

    if not np.all(np.isfinite(bills)) or np.any(bills < 0):
        raise ValueError(
            "Bill amounts must be finite and non-negative."
        )

    # Prepare monthly timeline
    months = np.arange(len(bills)).reshape(-1, 1)

    # Train forecasting model
    model = LinearRegression()
    model.fit(months, bills)

    # Predict next month's bill
    next_month = np.array([[len(bills)]])
    predicted_bill = float(model.predict(next_month)[0])

    predicted_bill = max(0, predicted_bill)

    # Calculate average bill
    average_bill = float(np.mean(bills))

    # Identify spending trend
    if model.coef_[0] > 1:
        trend = "Increasing"
    elif model.coef_[0] < -1:
        trend = "Decreasing"
    else:
        trend = "Stable"

    return {
        "months_analysed": len(bills),
        "average_monthly_bill": round(average_bill, 2),
        "predicted_next_month_bill": round(predicted_bill, 2),
        "monthly_trend": trend,
        "currency": "INR",
        "message": (
            f"Your electricity bill trend is {trend.lower()}. "
            "This forecast is based on your previous bill history."
        )
    }