
def generate_recommendations(data, analysis):

    recommendations = []
    rate = data["rate_per_kwh"]

    appliances = analysis["appliance_breakdown"]

    # Find the appliance consuming the most electricity
    highest = max(
        appliances,
        key=lambda item: item["monthly_consumption_kwh"]
    )

    highest_name = highest["appliance"]
    highest_percentage = highest["consumption_percentage"]

    # Recommendation based on highest consumption
    if highest["monthly_consumption_kwh"] > 0:
        recommendations.append({
            "category": "High Energy Consumption",
            "appliance": highest_name,
            "priority": "High",
            "message": (
                f"{highest_name} is your highest electricity-consuming "
                f"appliance, accounting for {highest_percentage}% "
                "of estimated usage."
            ),
            "action": (
                "Review its operating hours and avoid unnecessary usage."
            )
        })

    # Air conditioner recommendations
    if data["ac_count"] > 0 and data["ac_hours_per_day"] > 5:
        savings_kwh = (
            data["ac_count"]
            * (data["ac_hours_per_day"] - 5)
            * 0.9
            * 30
            * 0.15
        )

        recommendations.append({
            "category": "Cooling Optimization",
            "appliance": "Air Conditioner",
            "priority": "High",
            "message": (
                "Your air conditioner is used for more than "
                "5 hours per day."
            ),
            "action": (
                "Try reducing unnecessary cooling hours and "
                "using an efficient temperature setting."
            ),
            "potential_monthly_savings_kwh": round(savings_kwh, 2),
            "potential_monthly_savings_inr": round(
                savings_kwh * rate, 2
            )
        })

    # Fan recommendations
    if data["fan_count"] > 0 and data["fan_hours_per_day"] > 12:
        recommendations.append({
            "category": "Usage Optimization",
            "appliance": "Ceiling Fan",
            "priority": "Medium",
            "message": "Your fans operate for long daily hours.",
            "action": (
                "Switch off fans in unoccupied rooms."
            )
        })

    # Lighting recommendations
    if data["light_count"] > 0 and data["light_hours_per_day"] > 8:
        recommendations.append({
            "category": "Lighting Optimization",
            "appliance": "LED Lights",
            "priority": "Medium",
            "message": "Your lights are used for more than 8 hours daily.",
            "action": (
                "Use natural daylight where practical and "
                "switch off unused lights."
            )
        })

    # Television recommendations
    if data["tv_count"] > 0 and data["tv_hours_per_day"] > 5:
        recommendations.append({
            "category": "Entertainment Optimization",
            "appliance": "Television",
            "priority": "Low",
            "message": "Your television usage is relatively high.",
            "action": (
                "Switch off televisions when nobody is watching."
            )
        })

    # General recommendation
    if not recommendations:
        recommendations.append({
            "category": "Energy Efficiency",
            "appliance": "Household",
            "priority": "Low",
            "message": "No major usage concerns were identified.",
            "action": (
                "Continue monitoring consumption and "
                "maintain energy-efficient habits."
            )
        })

    return {
        "recommendation_count": len(recommendations),
        "recommendations": recommendations
    }