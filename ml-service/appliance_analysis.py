
def analyze_appliances(data):

    appliances = []

    # Appliance consumption calculations
    appliance_data = {
        "Air Conditioner": {
            "count": data["ac_count"],
            "hours": data["ac_hours_per_day"],
            "power": 0.9
        },
        "Ceiling Fan": {
            "count": data["fan_count"],
            "hours": data["fan_hours_per_day"],
            "power": 0.07
        },
        "Refrigerator": {
            "count": data["fridge_count"],
            "hours": 24,
            "power": 0.05
        },
        "Television": {
            "count": data["tv_count"],
            "hours": data["tv_hours_per_day"],
            "power": 0.1
        },
        "LED Lights": {
            "count": data["light_count"],
            "hours": data["light_hours_per_day"],
            "power": 0.009
        },
        "Washing Machine": {
            "count": 1 if data["washing_machine_loads_per_week"] > 0 else 0,
            "hours": data["washing_machine_loads_per_week"] / 7,
            "power": 0.8
        }
    }

    total_consumption = 0
    rate = data["rate_per_kwh"]

    for name, details in appliance_data.items():

        daily_energy = (
            details["count"]
            * details["hours"]
            * details["power"]
        )

        monthly_energy = daily_energy * 30
        monthly_cost = monthly_energy * rate

        total_consumption += monthly_energy

        appliances.append({
            "appliance": name,
            "daily_consumption_kwh": round(daily_energy, 2),
            "monthly_consumption_kwh": round(monthly_energy, 2),
            "monthly_cost": round(monthly_cost, 2)
        })

    # Calculate consumption percentage
    for appliance in appliances:
        if total_consumption > 0:
            appliance["consumption_percentage"] = round(
                appliance["monthly_consumption_kwh"]
                / total_consumption * 100, 2
            )
        else:
            appliance["consumption_percentage"] = 0

    # Identify highest consuming appliance
    highest = max(
        appliances,
        key=lambda item: item["monthly_consumption_kwh"]
    )

    return {
        "total_monthly_consumption_kwh": round(
            total_consumption, 2
        ),
        "total_monthly_cost": round(
            total_consumption * rate, 2
        ),
        "highest_consuming_appliance": highest["appliance"],
        "appliance_breakdown": appliances
    }