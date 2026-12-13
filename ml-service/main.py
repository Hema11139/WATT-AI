from ai_energy_assistant import answer_energy_question
from savings_tracker import calculate_savings
from bill_forecasting import forecast_monthly_bill
from recommendation_engine import generate_recommendations
from anomaly_detection import detect_anomalies
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from datetime import datetime

from energy_model import predict_energy

from appliance_analysis import analyze_appliances

app = FastAPI(
    title="WATT AI Machine Learning Service",
    description="AI-powered household energy monitoring, prediction and optimization",
    version="1.1.0"
)


app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "https://watt-ai.onrender.com",
        "https://watt-ai-frontend.onrender.com"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class EnergyInput(BaseModel):
    household_size: int = Field(ge=1, le=20)
    ac_count: int = Field(ge=0, le=20)
    ac_hours_per_day: float = Field(ge=0, le=24)
    fan_count: int = Field(ge=0, le=30)
    fan_hours_per_day: float = Field(ge=0, le=24)
    fridge_count: int = Field(ge=0, le=10)
    tv_count: int = Field(ge=0, le=20)
    tv_hours_per_day: float = Field(ge=0, le=24)
    light_count: int = Field(ge=0, le=100)
    light_hours_per_day: float = Field(ge=0, le=24)
    washing_machine_loads_per_week: int = Field(ge=0, le=100)
    rate_per_kwh: float = Field(gt=0, le=1000)

@app.get("/")
def home():
    return {
        "success": True,
        "service": "WATT AI ML Service",
        "status": "Operational",
        "message": "Machine Learning service is running!",
        "version": "1.1.0"
    }

@app.get("/health")
def health():
    return {
        "success": True,
        "status": "healthy",
        "timestamp": datetime.now().isoformat()
    }

@app.post("/predict-energy")
def predict(data: EnergyInput):
    try:
        result = predict_energy(data.model_dump())

        return {
            "success": True,
            "prediction": result
        }

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=str(error)
        )
    
@app.post("/analyze-appliances")
def appliance_analysis(data: EnergyInput):
    try:
        result = analyze_appliances(data.model_dump())

        return {
            "success": True,
            "analysis": result
        }

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=str(error)
        )
class AnomalyInput(BaseModel):
    consumption_history: list[float] = Field(
        min_length=10,
        max_length=365
    )

@app.post("/detect-anomalies")
def detect_energy_anomalies(data: AnomalyInput):
    try:
        result = detect_anomalies(data.consumption_history)

        return {
            "success": True,
            "anomaly_analysis": result
        }

    except ValueError as error:
        raise HTTPException(
            status_code=400,
            detail=str(error)
        )

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=str(error)
        )    
@app.post("/generate-recommendations")
def energy_recommendations(data: EnergyInput):
    try:
        # Analyse appliance consumption first
        analysis = analyze_appliances(data.model_dump())

        # Generate personalized recommendations
        result = generate_recommendations(
            data.model_dump(),
            analysis
        )

        return {
            "success": True,
            "energy_recommendations": result
        }

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=str(error)
        )    
class BillForecastInput(BaseModel):
    monthly_bills: list[float] = Field(
        min_length=3,
        max_length=36
    )

@app.post("/forecast-bill")
def forecast_bill(data: BillForecastInput):
    try:
        result = forecast_monthly_bill(data.monthly_bills)

        return {
            "success": True,
            "bill_forecast": result
        }

    except ValueError as error:
        raise HTTPException(
            status_code=400,
            detail=str(error)
        )

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=str(error)
        )   
class SavingsInput(BaseModel):
    previous_consumption_kwh: float = Field(ge=0)
    current_consumption_kwh: float = Field(ge=0)
    rate_per_kwh: float = Field(gt=0, le=1000)

@app.post("/track-savings")
def track_energy_savings(data: SavingsInput):
    try:
        result = calculate_savings(data.model_dump())

        return {
            "success": True,
            "savings_report": result
        }

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=str(error)
        )   
class AssistantInput(BaseModel):
    question: str = Field(min_length=2, max_length=500)
    energy_context: dict = Field(default_factory=dict)

@app.post("/ask-energy-assistant")
def ask_energy_assistant(data: AssistantInput):
    try:
        result = answer_energy_question(
            data.question,
            data.energy_context
        )

        return {
            "success": True,
            "assistant_response": result
        }

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=str(error)
        )    