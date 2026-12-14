
import logging
from datetime import datetime, timezone

from fastapi import FastAPI, HTTPException, Request
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from pydantic import BaseModel, Field

# Existing WATT AI modules
from ai_energy_assistant import answer_energy_question
from savings_tracker import calculate_savings
from bill_forecasting import forecast_monthly_bill
from recommendation_engine import generate_recommendations
from anomaly_detection import detect_anomalies
from energy_model import predict_energy
from appliance_analysis import analyze_appliances

# --------------------------------------------------
# LOGGING
# --------------------------------------------------

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("WATT_AI")

# --------------------------------------------------
# APPLICATION CONFIGURATION
# --------------------------------------------------

app = FastAPI(
    title="WATT AI | Enterprise Energy Intelligence API",
    description="""
    WATT AI is an AI-powered household energy intelligence platform.

    API capabilities include:

    - Energy consumption prediction
    - Appliance consumption analysis
    - Unusual energy usage detection
    - AI energy-saving recommendations
    - Electricity bill forecasting
    - Energy savings calculation
    - AI Energy Assistant

    This service supports manual and simulated energy data.
    It does not directly connect to physical electricity meters.
    """,
    version="2.0.0",
    contact={
        "name": "WATT AI Project Team",
    },
    docs_url="/docs",
    redoc_url="/redoc"
)

# --------------------------------------------------
# CORS CONFIGURATION
# --------------------------------------------------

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

# --------------------------------------------------
# STANDARD ERROR HANDLING
# --------------------------------------------------

@app.exception_handler(RequestValidationError)
async def validation_exception_handler(
    request: Request,
    exc: RequestValidationError
):
    return JSONResponse(
        status_code=422,
        content={
            "success": False,
            "error": "Invalid input",
            "message": "Please check the submitted data.",
            "details": exc.errors()
        }
    )

@app.exception_handler(Exception)
async def global_exception_handler(
    request: Request,
    exc: Exception
):
    logger.exception("Unexpected API error")

    return JSONResponse(
        status_code=500,
        content={
            "success": False,
            "error": "Internal server error",
            "message": "WATT AI could not complete this request."
        }
    )

# --------------------------------------------------
# COMMON RESPONSE HELPER
# --------------------------------------------------

def success_response(module: str, result: dict):
    return {
        "success": True,
        "service": "WATT AI",
        "module": module,
        "timestamp": datetime.now(timezone.utc).isoformat(),
        "data": result
    }

def handle_module_error(module: str, error: Exception):
    logger.exception("%s module failed", module)

    if isinstance(error, ValueError):
        raise HTTPException(
            status_code=400,
            detail="The submitted data could not be processed."
        )

    raise HTTPException(
        status_code=500,
        detail=f"{module} is temporarily unavailable."
    )

# --------------------------------------------------
# INPUT MODELS
# --------------------------------------------------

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

class AnomalyInput(BaseModel):
    consumption_history: list[float] = Field(
        min_length=10,
        max_length=365
    )

class BillForecastInput(BaseModel):
    monthly_bills: list[float] = Field(
        min_length=3,
        max_length=36
    )

class SavingsInput(BaseModel):
    previous_consumption_kwh: float = Field(ge=0)
    current_consumption_kwh: float = Field(ge=0)
    rate_per_kwh: float = Field(gt=0, le=1000)

class AssistantInput(BaseModel):
    question: str = Field(min_length=2, max_length=500)
    energy_context: dict = Field(default_factory=dict)

# --------------------------------------------------
# HOME AND HEALTH ENDPOINTS
# --------------------------------------------------

@app.get("/", tags=["System"])
def home():
    return {
        "success": True,
        "service": "WATT AI Machine Learning Service",
        "version": "2.0.0",
        "status": "Operational",
        "documentation": "/docs",
        "health_check": "/health"
    }

@app.get("/health", tags=["System"])
def health():
    return {
        "success": True,
        "service": "WATT AI ML Service",
        "status": "Healthy",
        "timestamp": datetime.now(timezone.utc).isoformat()
    }

@app.get("/api/status", tags=["System"])
def api_status():
    return {
        "success": True,
        "platform": "WATT AI",
        "service": "Machine Learning API",
        "status": "Operational",
        "version": "2.0.0",
        "available_modules": [
            "Energy Prediction",
            "Appliance Analysis",
            "Anomaly Detection",
            "Energy Recommendations",
            "Bill Forecasting",
            "Savings Tracker",
            "AI Energy Assistant"
        ]
    }

# --------------------------------------------------
# 1. AI ENERGY PREDICTION
# --------------------------------------------------

@app.post(
    "/predict-energy",
    tags=["AI Intelligence"],
    summary="Predict household energy consumption"
)
def predict(data: EnergyInput):
    try:
        result = predict_energy(data.model_dump())

        return success_response(
            "Energy Prediction",
            {"prediction": result}
        )

    except Exception as error:
        handle_module_error("Energy Prediction", error)

# --------------------------------------------------
# 2. AI APPLIANCE ANALYSIS
# --------------------------------------------------

@app.post(
    "/analyze-appliances",
    tags=["AI Intelligence"],
    summary="Analyze appliance-level electricity consumption"
)
def appliance_analysis(data: EnergyInput):
    try:
        result = analyze_appliances(data.model_dump())

        return success_response(
            "Appliance Analysis",
            {"analysis": result}
        )

    except Exception as error:
        handle_module_error("Appliance Analysis", error)

# --------------------------------------------------
# 3. AI ANOMALY DETECTION
# --------------------------------------------------

@app.post(
    "/detect-anomalies",
    tags=["AI Intelligence"],
    summary="Detect unusual household energy consumption"
)
def detect_energy_anomalies(data: AnomalyInput):
    try:
        result = detect_anomalies(data.consumption_history)

        return success_response(
            "Anomaly Detection",
            {"anomaly_analysis": result}
        )

    except Exception as error:
        handle_module_error("Anomaly Detection", error)

# --------------------------------------------------
# 4. AI ENERGY RECOMMENDATIONS
# --------------------------------------------------

@app.post(
    "/generate-recommendations",
    tags=["AI Optimization"],
    summary="Generate personalized energy-saving recommendations"
)
def energy_recommendations(data: EnergyInput):
    try:
        energy_data = data.model_dump()

        analysis = analyze_appliances(energy_data)

        result = generate_recommendations(
            energy_data,
            analysis
        )

        return success_response(
            "Energy Recommendations",
            {"energy_recommendations": result}
        )

    except Exception as error:
        handle_module_error("Energy Recommendations", error)

# --------------------------------------------------
# 5. AI ELECTRICITY BILL FORECASTING
# --------------------------------------------------

@app.post(
    "/forecast-bill",
    tags=["AI Forecasting"],
    summary="Forecast the next household electricity bill"
)
def forecast_bill(data: BillForecastInput):
    try:
        result = forecast_monthly_bill(data.monthly_bills)

        return success_response(
            "Bill Forecasting",
            {"bill_forecast": result}
        )

    except Exception as error:
        handle_module_error("Bill Forecasting", error)

# --------------------------------------------------
# 6. ENERGY SAVINGS TRACKER
# --------------------------------------------------

@app.post(
    "/track-savings",
    tags=["Energy Optimization"],
    summary="Calculate household electricity savings"
)
def track_energy_savings(data: SavingsInput):
    try:
        result = calculate_savings(data.model_dump())

        return success_response(
            "Savings Tracker",
            {"savings_report": result}
        )

    except Exception as error:
        handle_module_error("Savings Tracker", error)

# --------------------------------------------------
# 7. AI ENERGY ASSISTANT
# --------------------------------------------------

@app.post(
    "/ask-energy-assistant",
    tags=["AI Assistant"],
    summary="Ask questions about household energy usage"
)
def ask_energy_assistant(data: AssistantInput):
    try:
        result = answer_energy_question(
            data.question,
            data.energy_context
        )

        return success_response(
            "AI Energy Assistant",
            {"assistant_response": result}
        )

    except Exception as error:
        handle_module_error("AI Energy Assistant", error)

# --------------------------------------------------
# APPLICATION STARTUP
# --------------------------------------------------

@app.on_event("startup")
async def startup_event():
    logger.info("WATT AI Machine Learning Service started.")
    logger.info("API documentation available at /docs")