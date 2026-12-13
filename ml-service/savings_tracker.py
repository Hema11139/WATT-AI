
def calculate_savings(data):

    previous_consumption = data["previous_consumption_kwh"]
    current_consumption = data["current_consumption_kwh"]
    rate = data["rate_per_kwh"]

    # Calculate energy savings
    energy_saved = previous_consumption - current_consumption

    # Calculate financial savings
    money_saved = energy_saved * rate

    # Calculate savings percentage
    if previous_consumption > 0:
        savings_percentage = (
            energy_saved / previous_consumption
        ) * 100
    else:
        savings_percentage = 0

    # Determine savings status
    if energy_saved > 0:
        status = "Energy Savings Achieved"
        message = (
            "Great! Your household has reduced its "
            "electricity consumption."
        )

    elif energy_saved < 0:
        status = "Consumption Increased"
        message = (
            "Your electricity consumption has increased. "
            "Review your appliance usage."
        )

    else:
        status = "No Change"
        message = (
            "Your electricity consumption remains unchanged."
        )

    return {
        "previous_consumption_kwh": round(
            previous_consumption, 2
        ),
        "current_consumption_kwh": round(
            current_consumption, 2
        ),
        "energy_saved_kwh": round(energy_saved, 2),
        "money_saved_inr": round(money_saved, 2),
        "savings_percentage": round(savings_percentage, 2),
        "status": status,
        "message": message
    }