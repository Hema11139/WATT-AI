
import numpy as np
from sklearn.ensemble import RandomForestRegressor
from sklearn.model_selection import train_test_split
from sklearn.metrics import mean_absolute_error

# Reproducible training data
np.random.seed(42)

# Generate sample household data
samples = 3000

household_size = np.random.randint(1, 9, samples)
ac_count = np.random.randint(0, 5, samples)
ac_hours = np.random.uniform(0, 16, samples)
fan_count = np.random.randint(1, 9, samples)
fan_hours = np.random.uniform(2, 24, samples)
fridge_count = np.random.randint(0, 4, samples)
tv_count = np.random.randint(0, 5, samples)
tv_hours = np.random.uniform(0, 12, samples)
light_count = np.random.randint(2, 16, samples)
light_hours = np.random.uniform(2, 16, samples)
washing_loads = np.random.randint(0, 16, samples)

# Prepare input features
X = np.column_stack([
    household_size,
    ac_count,
    ac_hours,
    fan_count,
    fan_hours,
    fridge_count,
    tv_count,
    tv_hours,
    light_count,
    light_hours,
    washing_loads
])

# Generate approximate daily electricity consumption
y = (
    ac_count * ac_hours * 0.9
    + fan_count * fan_hours * 0.07
    + fridge_count * 1.2
    + tv_count * tv_hours * 0.1
    + light_count * light_hours * 0.009
    + washing_loads * 0.8 / 7
    + household_size * 0.15
    + np.random.normal(0, 0.5, samples)
)

y = np.maximum(y, 0.1)

# Split training and testing data
X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2, random_state=42
)

# Create Random Forest model
model = RandomForestRegressor(
    n_estimators=150,
    random_state=42,
    min_samples_leaf=2
)

# Train the model
model.fit(X_train, y_train)

# Evaluate model
predictions = model.predict(X_test)
mae = mean_absolute_error(y_test, predictions)

print("WATT AI ENERGY MODEL TRAINED SUCCESSFULLY!")
print(f"Mean Absolute Error: {mae:.2f} kWh/day")

# Energy prediction function
def predict_energy(data):

    features = np.array([[
        data["household_size"],
        data["ac_count"],
        data["ac_hours_per_day"],
        data["fan_count"],
        data["fan_hours_per_day"],
        data["fridge_count"],
        data["tv_count"],
        data["tv_hours_per_day"],
        data["light_count"],
        data["light_hours_per_day"],
        data["washing_machine_loads_per_week"]
    ]])

    daily_energy = float(model.predict(features)[0])

    monthly_energy = daily_energy * 30

    monthly_bill = monthly_energy * data["rate_per_kwh"]

    return {
        "daily_consumption_kwh": round(daily_energy, 2),
        "monthly_consumption_kwh": round(monthly_energy, 2),
        "estimated_monthly_bill": round(monthly_bill, 2),
        "currency": "INR"
    }