
def answer_energy_question(question, energy_context=None):

    question = question.lower().strip()
    context = energy_context or {}

    monthly_usage = context.get("monthly_consumption_kwh")
    monthly_bill = context.get("estimated_monthly_bill")
    highest_appliance = context.get("highest_consuming_appliance")
    average_bill = context.get("average_monthly_bill")
    predicted_bill = context.get("predicted_next_month_bill")
    monthly_trend = context.get("monthly_trend")

    # 1. Energy saving questions
    if any(word in question for word in [
        "reduce", "save", "saving", "lower",
        "cut", "improve efficiency"
    ]):
        answer = (
            "Here are practical ways to reduce your electricity bill:\n"
            "1. Switch off unused appliances.\n"
            "2. Reduce unnecessary AC operating hours.\n"
            "3. Set your AC temperature around 24-26°C.\n"
            "4. Replace traditional bulbs with LED lights.\n"
            "5. Use energy-efficient appliances.\n"
            "6. Avoid leaving devices on standby.\n"
            "7. Monitor high-consumption appliances regularly."
        )

    # 2. Bill trend questions
    elif any(word in question for word in [
        "increase", "increasing", "decrease", "decreasing",
        "trend", "rising", "falling", "going up",
        "going down"
    ]):
        if monthly_trend:
            trend = str(monthly_trend).lower()
            answer = (
                f"Your electricity bill trend is {trend}. "
            )

            if average_bill is not None and predicted_bill is not None:
                answer += (
                    f"Your average historical monthly bill is "
                    f"₹{float(average_bill):.2f}, while your predicted "
                    f"next month's bill is ₹{float(predicted_bill):.2f}."
                )

        elif average_bill is not None and predicted_bill is not None:
            if predicted_bill > average_bill:
                trend = "increasing"
            elif predicted_bill < average_bill:
                trend = "decreasing"
            else:
                trend = "stable"

            answer = f"Your electricity bill trend is {trend}."

        else:
            answer = (
                "Please generate your AI Bill Forecast using "
                "at least 3 months of saved electricity bills."
            )

    # 3. Highest-consuming appliance
    elif any(word in question for word in [
        "highest", "most electricity", "most power",
        "consume the most"
    ]):
        if highest_appliance:
            answer = (
                f"{highest_appliance} is your highest-consuming "
                "appliance based on the available analysis."
            )
        else:
            answer = (
                "Please provide your appliance analysis data "
                "to identify the highest-consuming appliance."
            )

    # 4. Bill forecast questions
    elif any(word in question for word in [
        "forecast", "predict", "next month",
        "future bill", "upcoming bill"
    ]):
        if predicted_bill is not None:
            answer = (
                f"Your predicted next month's electricity bill "
                f"is ₹{float(predicted_bill):.2f}."
            )
        else:
            answer = (
                "Please generate an AI bill forecast using "
                "your previous electricity bills."
            )

    # 5. General electricity bill questions
    elif any(word in question for word in [
        "bill", "cost", "electricity price"
    ]):
        if monthly_bill is not None:
            answer = (
                f"Your estimated monthly electricity bill is "
                f"₹{float(monthly_bill):.2f}."
            )
        else:
            answer = (
                "Please provide your electricity usage or "
                "bill history to estimate your monthly bill."
            )

    # 6. Electricity usage questions
    elif any(word in question for word in [
        "usage", "consumption", "units", "electricity"
    ]):
        if monthly_usage is not None:
            answer = (
                f"Your estimated monthly electricity consumption "
                f"is {float(monthly_usage):.2f} kWh."
            )
        else:
            answer = (
                "Enter your household appliance details so "
                "WATT AI can analyse your electricity consumption."
            )

    # 7. General questions
    else:
        answer = (
            "Hello! I am WATT AI Energy Assistant. I can help you "
            "understand electricity usage, identify high-consuming "
            "appliances, estimate bills, analyse spending trends, "
            "and discover energy-saving tips."
        )

    return {
        "assistant": "WATT AI",
        "question": question,
        "answer": answer
    }