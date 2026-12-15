
const API_BASE_URL = (
  import.meta.env.VITE_AI_API_URL ||
  "https://watt-ai-ml-api.onrender.com"
).replace(/\/$/, "");

async function callAI(endpoint, data) {
  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(
        result.detail || result.message || "AI service request failed"
      );
    }

    // Preserve success while extracting the actual AI result.
    if (result.data && typeof result.data === "object") {
      return {
        ...result.data,
        success: result.success,
        service: result.service,
        module: result.module,
        timestamp: result.timestamp,
      };
    }

    // Backward compatibility with the older API.
    return result;

  } catch (error) {
    console.error("WATT AI Service Error:", error);
    throw error;
  }
}

export const predictEnergy = (data) =>
  callAI("/predict-energy", data);

export const analyzeAppliances = (data) =>
  callAI("/analyze-appliances", data);

export const detectAnomalies = (data) =>
  callAI("/detect-anomalies", data);

export const getRecommendations = (data) =>
  callAI("/generate-recommendations", data);

export const forecastBill = (data) =>
  callAI("/forecast-bill", data);

export const trackSavings = (data) =>
  callAI("/track-savings", data);

export const askEnergyAssistant = (data) =>
  callAI("/ask-energy-assistant", data);