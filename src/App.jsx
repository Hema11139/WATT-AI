
import React, { useEffect, useMemo, useState } from "react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";

import "./App.css";
import EnergyAssistant from "./EnergyAssistant";
import {
  predictEnergy,
  analyzeAppliances,
  getRecommendations,
  detectAnomalies,
  forecastBill,
} from "./aiService";
import Monitoring from "./Monitoring";
import SavingsTracker from "./SavingsTracker";

const BILLS_API_URL = "https://watt-ai-backend.onrender.com/api/bills";

function StatCard({ title, value, detail, icon }) {
  return (
    <div className="stat-card">
      <div className="stat-card-icon">{icon}</div>
      <h4>{title}</h4>
      <h2>{value}</h2>
      <p>{detail}</p>
    </div>
  );
}

function App() {
  const [showMonitoring, setShowMonitoring] = useState(false);

  const [appliances] = useState([
    {
      id: 1,
      name: "Air Conditioner",
      category: "Cooling",
      wattage: 1500,
      hoursPerDay: 8,
      quantity: 1,
    },
    {
      id: 2,
      name: "Refrigerator",
      category: "Kitchen",
      wattage: 200,
      hoursPerDay: 10,
      quantity: 1,
    },
    {
      id: 3,
      name: "Television",
      category: "Entertainment",
      wattage: 100,
      hoursPerDay: 5,
      quantity: 1,
    },
    {
      id: 4,
      name: "LED Lights",
      category: "Lighting",
      wattage: 20,
      hoursPerDay: 6,
      quantity: 5,
    },
    {
      id: 5,
      name: "Washing Machine",
      category: "Household",
      wattage: 500,
      hoursPerDay: 1,
      quantity: 1,
    },
  ]);

  const electricityRate = 7;

  const aiInput = {
    household_size: 4,
    ac_count: 1,
    ac_hours_per_day: 8,
    fan_count: 2,
    fan_hours_per_day: 8,
    fridge_count: 1,
    tv_count: 1,
    tv_hours_per_day: 5,
    light_count: 5,
    light_hours_per_day: 6,
    washing_machine_loads_per_week: 3,
    rate_per_kwh: electricityRate,
  };

  const sampleConsumptionHistory = [
    8.0, 8.2, 7.9, 8.4, 8.1,
    8.3, 7.8, 8.2, 8.1, 18.0,
  ];

  // AI feature states
  const [prediction, setPrediction] = useState(null);
  const [predictionLoading, setPredictionLoading] = useState(false);
  const [predictionError, setPredictionError] = useState("");

  const [applianceAnalysis, setApplianceAnalysis] = useState(null);
  const [analysisLoading, setAnalysisLoading] = useState(false);
  const [analysisError, setAnalysisError] = useState("");

  const [aiRecommendations, setAiRecommendations] = useState(null);
  const [recommendationLoading, setRecommendationLoading] = useState(false);
  const [recommendationError, setRecommendationError] = useState("");

  const [anomalyAnalysis, setAnomalyAnalysis] = useState(null);
  const [anomalyLoading, setAnomalyLoading] = useState(false);
  const [anomalyError, setAnomalyError] = useState("");

  const [billForecast, setBillForecast] = useState(null);
  const [forecastLoading, setForecastLoading] = useState(false);
  const [forecastError, setForecastError] = useState("");

  // Household bill states
  const [billMonth, setBillMonth] = useState("");
  const [billAmount, setBillAmount] = useState("");
  const [billEntryError, setBillEntryError] = useState("");
  const [actualBills, setActualBills] = useState([]);
  const [billsLoading, setBillsLoading] = useState(true);
  const [billSaving, setBillSaving] = useState(false);
  const [deletingBillId, setDeletingBillId] = useState(null);

  // Authentication headers
  const getAuthHeaders = () => {
    const token = localStorage.getItem("watt_ai_token");

    if (!token) {
      throw new Error("Please log in to manage your household bills.");
    }

    return {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    };
  };

  // Load saved household bills
  const loadBills = async () => {
    setBillsLoading(true);
    setBillEntryError("");

    try {
      const response = await fetch(BILLS_API_URL, {
        method: "GET",
        headers: getAuthHeaders(),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Unable to load household bills.");
      }

      setActualBills(result.bills || []);
    } catch (error) {
      setBillEntryError(
        error.message || "Unable to connect to the bills database."
      );
    } finally {
      setBillsLoading(false);
    }
  };

  useEffect(() => {
    loadBills();
  }, []);

  const sortedBills = useMemo(
    () => [...actualBills].sort((a, b) => a.month.localeCompare(b.month)),
    [actualBills]
  );

  // Save household bill
  const handleAddBill = async () => {
    setBillEntryError("");
    setForecastError("");

    if (!billMonth) {
      setBillEntryError("Please select the billing month.");
      return;
    }

    const amount = Number(billAmount);

    if (!billAmount || !Number.isFinite(amount) || amount <= 0) {
      setBillEntryError("Please enter a valid bill amount greater than zero.");
      return;
    }

    if (actualBills.some((bill) => bill.month === billMonth)) {
      setBillEntryError("A bill for this month already exists.");
      return;
    }

    setBillSaving(true);

    try {
      const response = await fetch(BILLS_API_URL, {
        method: "POST",
        headers: getAuthHeaders(),
        body: JSON.stringify({
          month: billMonth,
          amount,
          units: 0,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Unable to save household bill.");
      }

      setActualBills((previousBills) => [
        ...previousBills,
        result.bill,
      ]);

      setBillAmount("");
      setBillForecast(null);
      setForecastError("");
      setBillEntryError("");
    } catch (error) {
      setBillEntryError(error.message || "Unable to save household bill.");
    } finally {
      setBillSaving(false);
    }
  };

  // Delete household bill
  const handleDeleteBill = async (id) => {
    setBillEntryError("");
    setDeletingBillId(id);

    try {
      const response = await fetch(`${BILLS_API_URL}/${id}`, {
        method: "DELETE",
        headers: getAuthHeaders(),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Unable to delete household bill.");
      }

      setActualBills((previousBills) =>
        previousBills.filter((bill) => bill.id !== id)
      );

      setBillForecast(null);
      setForecastError("");
    } catch (error) {
      setBillEntryError(error.message || "Unable to delete household bill.");
    } finally {
      setDeletingBillId(null);
    }
  };

  // AI Energy Prediction
  const handleEnergyPrediction = async () => {
    setPredictionLoading(true);
    setPredictionError("");
    setPrediction(null);

    try {
      const result = await predictEnergy(aiInput);

      if (!result.success || !result.prediction) {
        throw new Error("Invalid AI prediction response.");
      }

      setPrediction(result.prediction);
    } catch (error) {
      setPredictionError(error.message || "Unable to connect to WATT AI.");
    } finally {
      setPredictionLoading(false);
    }
  };

  // AI Appliance Analysis
  const handleApplianceAnalysis = async () => {
    setAnalysisLoading(true);
    setAnalysisError("");
    setApplianceAnalysis(null);

    try {
      const result = await analyzeAppliances(aiInput);

      if (!result.success || !result.analysis) {
        throw new Error("Invalid appliance analysis response.");
      }

      setApplianceAnalysis(result.analysis);
    } catch (error) {
      setAnalysisError(error.message || "Unable to analyse appliances.");
    } finally {
      setAnalysisLoading(false);
    }
  };

  // AI Energy Recommendations
  const handleRecommendations = async () => {
    setRecommendationLoading(true);
    setRecommendationError("");
    setAiRecommendations(null);

    try {
      const result = await getRecommendations(aiInput);

      if (!result.success || !result.energy_recommendations) {
        throw new Error("Invalid AI recommendation response.");
      }

      setAiRecommendations(result.energy_recommendations);
    } catch (error) {
      setRecommendationError(
        error.message || "Unable to generate recommendations."
      );
    } finally {
      setRecommendationLoading(false);
    }
  };

  // AI Anomaly Detection
  const handleAnomalyDetection = async () => {
    setAnomalyLoading(true);
    setAnomalyError("");
    setAnomalyAnalysis(null);

    try {
      const result = await detectAnomalies({
        consumption_history: sampleConsumptionHistory,
      });

      if (!result.success || !result.anomaly_analysis) {
        throw new Error("Invalid anomaly detection response.");
      }

      setAnomalyAnalysis(result.anomaly_analysis);
    } catch (error) {
      setAnomalyError(
        error.message || "Unable to detect unusual energy consumption."
      );
    } finally {
      setAnomalyLoading(false);
    }
  };

  // AI Bill Forecasting
  const handleBillForecast = async () => {
    setForecastError("");
    setBillForecast(null);

    if (sortedBills.length < 3) {
      setForecastError(
        "Please enter at least 3 months of household bills before generating a forecast."
      );
      return;
    }

    setForecastLoading(true);

    try {
      const result = await forecastBill({
        monthly_bills: sortedBills.map((bill) => Number(bill.amount)),
      });

      if (!result.success || !result.bill_forecast) {
        throw new Error("Invalid AI bill forecast response.");
      }

      setBillForecast(result.bill_forecast);
    } catch (error) {
      setForecastError(
        error.message || "Unable to forecast electricity bill."
      );
    } finally {
      setForecastLoading(false);
    }
  };

  // Appliance calculations
  const ranked = useMemo(() => {
    return [...appliances].sort((a, b) => {
      const usageA = a.wattage * a.hoursPerDay * a.quantity;
      const usageB = b.wattage * b.hoursPerDay * b.quantity;
      return usageB - usageA;
    });
  }, [appliances]);

  const highest = ranked[0];

  const totalDailyUnits = appliances.reduce(
    (total, item) =>
      total +
      (item.wattage * item.hoursPerDay * item.quantity) / 1000,
    0
  );

  const estimatedBill = totalDailyUnits * 30 * electricityRate;

  const applianceChartData = ranked.map((item) => ({
    name: item.name,
    consumption: Number(
      (
        (item.wattage * item.hoursPerDay * item.quantity) /
        1000
      ).toFixed(2)
    ),
  }));

  const highestAI = applianceAnalysis?.highest_consuming_appliance;

  const highestAIName =
    typeof highestAI === "string"
      ? highestAI
      : highestAI?.appliance || highestAI?.name || "Not available";

  // Monitoring page
  if (showMonitoring) {
    return <Monitoring />;
  }

  return (
    <div className="dashboard-content">

      {/* ENTERPRISE DASHBOARD HEADER */}
      <header className="enterprise-header">
        <div>
          <span className="enterprise-eyebrow">
            WATT AI / ENERGY INTELLIGENCE PLATFORM
          </span>

          <h1>Energy Intelligence Dashboard</h1>

          <p>
            Monitor consumption, understand energy patterns
            and make smarter electricity decisions.
          </p>
        </div>

        <div className="enterprise-status">
          <span className="status-dot"></span>
          Energy Intelligence Active
        </div>
      </header>

      {/* DASHBOARD NAVIGATION */}
      <nav className="enterprise-nav">
        <a href="#analysis">Overview</a>
        <a href="#ai-prediction">AI Prediction</a>
        <a href="#appliance-analysis">Appliance Analysis</a>
        <a href="#recommendations">Recommendations</a>
        <a href="#bill-forecast">Bill Forecast</a>
        <a href="#energy-assistant">AI Assistant</a>
      </nav>

      {/* REAL-TIME ENERGY MONITORING */}
      <section className="panel">
        <div className="panel-heading">
          <div>
            <h3>⚡ Real-Time Energy Monitoring</h3>
            <p>
              Review manual meter readings or explore simulated energy usage.
            </p>
          </div>
        </div>

        <button
          onClick={() => setShowMonitoring(true)}
          style={{
            margin: "10px 0",
            padding: "14px 22px",
            background: "#2563eb",
            color: "white",
            border: "none",
            borderRadius: "10px",
            cursor: "pointer",
            fontWeight: "bold",
            fontSize: "15px",
          }}
        >
          ⚡ Open Energy Monitoring
        </button>

        <p>
          Actual Meter Mode uses manually entered readings. Simulation Mode
          displays generated demonstration values.
        </p>
      </section>

      {/* ENERGY CONSUMPTION ANALYSIS */}
      <section className="panel" id="analysis">
        <div className="panel-heading">
          <div>
            <h3>Energy Consumption Analysis</h3>
            <p>
              Monitor appliance-wise electricity consumption.
            </p>
          </div>
        </div>

        <div className="stats-grid">
          <StatCard
            title="Daily Consumption"
            value={`${totalDailyUnits.toFixed(2)} kWh`}
            detail="Estimated daily energy usage"
            icon="⚡"
          />

          <StatCard
            title="Monthly Consumption"
            value={`${(totalDailyUnits * 30).toFixed(2)} kWh`}
            detail="Estimated monthly energy usage"
            icon="📊"
          />

          <StatCard
            title="Estimated Monthly Bill"
            value={`₹${estimatedBill.toFixed(0)}`}
            detail="Based on ₹7 per unit"
            icon="₹"
          />
        </div>

        {/* APPLIANCE ENERGY ANALYTICS CHART */}
        <div className="panel-heading" style={{ marginTop: 30 }}>
          <div>
            <h3>Appliance Energy Analytics</h3>
            <p>
              Estimated daily electricity consumption by appliance.
            </p>
          </div>
        </div>

        <div style={{ width: "100%", height: 300 }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={applianceChartData}
              margin={{
                top: 10,
                right: 15,
                left: 0,
                bottom: 10,
              }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="#344861"
              />

              <XAxis
                dataKey="name"
                stroke="#91a7c0"
                tick={{ fontSize: 11 }}
              />

              <YAxis
                stroke="#91a7c0"
                tick={{ fontSize: 11 }}
              />

              <Tooltip
                contentStyle={{
                  background: "#17263c",
                  border: "1px solid #334861",
                  borderRadius: "10px",
                  color: "#ffffff",
                }}
              />

              <Bar
                dataKey="consumption"
                name="Daily Consumption (kWh)"
                fill="#38bdf8"
                radius={[6, 6, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>

      {/* AI ENERGY PREDICTION */}
      <section className="panel" id="ai-prediction">
        <div className="panel-heading">
          <div>
            <h3>🤖 AI Energy Prediction</h3>
            <p>
              Intelligent household energy prediction powered by the
              WATT AI Random Forest model.
            </p>
          </div>
        </div>

        <button
          onClick={handleEnergyPrediction}
          disabled={predictionLoading}
        >
          {predictionLoading
            ? "Analysing Energy Usage..."
            : "⚡ Generate AI Prediction"}
        </button>

        {predictionError && (
          <p style={{ color: "#dc2626", marginTop: 15 }}>
            {predictionError}
          </p>
        )}

        {prediction && (
          <>
            <div className="stats-grid" style={{ marginTop: 20 }}>
              <StatCard
                title="AI Daily Prediction"
                value={`${Number(
                  prediction.daily_consumption_kwh
                ).toFixed(2)} kWh`}
                detail="Predicted daily energy consumption"
                icon="⚡"
              />

              <StatCard
                title="AI Monthly Prediction"
                value={`${Number(
                  prediction.monthly_consumption_kwh
                ).toFixed(2)} kWh`}
                detail="Predicted monthly energy consumption"
                icon="📊"
              />

              <StatCard
                title="AI Estimated Bill"
                value={`₹${Number(
                  prediction.estimated_monthly_bill
                ).toFixed(2)}`}
                detail="AI predicted monthly electricity bill"
                icon="₹"
              />
            </div>

            <p style={{ marginTop: 15 }}>
              <strong>AI Model:</strong> Random Forest Regressor
            </p>

            <p>
              <strong>Prediction Status:</strong> Successfully generated
            </p>
          </>
        )}

        {!prediction && !predictionError && (
          <p style={{ marginTop: 15 }}>
            Click Generate AI Prediction to analyse household energy usage.
          </p>
        )}
      </section>

      {/* AI APPLIANCE ANALYSIS */}
      <section className="panel" id="appliance-analysis">
        <div className="panel-heading">
          <div>
            <h3>🔍 AI Appliance Analysis</h3>
            <p>
              Analyse appliance-wise electricity consumption using
              the WATT AI analysis engine.
            </p>
          </div>
        </div>

        <button
          onClick={handleApplianceAnalysis}
          disabled={analysisLoading}
        >
          {analysisLoading
            ? "Analysing Appliances..."
            : "🔍 Analyse Appliances with AI"}
        </button>

        {analysisError && (
          <p style={{ color: "#dc2626", marginTop: 15 }}>
            {analysisError}
          </p>
        )}

        {applianceAnalysis && (
          <div style={{ marginTop: 20 }}>
            <div className="stats-grid">
              <StatCard
                title="AI Monthly Consumption"
                value={`${Number(
                  applianceAnalysis.total_monthly_consumption_kwh
                ).toFixed(2)} kWh`}
                detail="AI calculated appliance consumption"
                icon="⚡"
              />

              <StatCard
                title="AI Monthly Electricity Cost"
                value={`₹${Number(
                  applianceAnalysis.total_monthly_cost
                ).toFixed(2)}`}
                detail="Calculated using ₹7 per unit"
                icon="₹"
              />

              <StatCard
                title="Highest Usage Appliance"
                value={highestAIName}
                detail="Highest consuming appliance"
                icon="🏆"
              />
            </div>

            <h4 style={{ marginTop: 25, marginBottom: 15 }}>
              AI Appliance Breakdown
            </h4>

            <div className="appliance-list">
              {applianceAnalysis.appliance_breakdown?.map(
                (item, index) => (
                  <div className="appliance-row" key={index}>
                    <div>
                      <strong>{item.appliance}</strong>
                      <span>
                        {Number(
                          item.consumption_percentage
                        ).toFixed(1)}% of total consumption
                      </span>
                    </div>

                    <div style={{ textAlign: "right" }}>
                      <strong>
                        {Number(
                          item.daily_consumption_kwh
                        ).toFixed(2)} kWh/day
                      </strong>

                      <span>
                        {Number(
                          item.monthly_consumption_kwh
                        ).toFixed(2)} kWh/month
                      </span>

                      <span>
                        ₹{Number(item.monthly_cost).toFixed(2)}/month
                      </span>
                    </div>
                  </div>
                )
              )}
            </div>

            <p style={{ marginTop: 15 }}>
              <strong>Analysis Status:</strong> Successfully completed
            </p>
          </div>
        )}

        {!applianceAnalysis && !analysisError && (
          <p style={{ marginTop: 15 }}>
            Click Analyse Appliances with AI to generate detailed
            appliance consumption insights.
          </p>
        )}
      </section>

      {/* APPLIANCE CONSUMPTION INSIGHTS */}
      <section className="panel">
        <h3>Appliance Consumption Insights</h3>

        {highest ? (
          <>
            <div className="insight-highlight">
              <h3>Highest consumption appliance</h3>
              <strong>{highest.name}</strong>
              <p>
                {(
                  (highest.wattage *
                    highest.hoursPerDay *
                    highest.quantity) /
                  1000
                ).toFixed(2)}{" "}
                kWh estimated per day.
              </p>
            </div>

            <div className="appliance-list">
              {ranked.map((item) => {
                const units =
                  (item.wattage *
                    item.hoursPerDay *
                    item.quantity) /
                  1000;

                return (
                  <div className="appliance-row" key={item.id}>
                    <div>
                      <strong>{item.name}</strong>
                      <span>{item.category}</span>
                    </div>

                    <strong>{units.toFixed(2)} kWh/day</strong>
                  </div>
                );
              })}
            </div>
          </>
        ) : (
          <p>No appliance data available.</p>
        )}
      </section>

      {/* AI ENERGY SAVING RECOMMENDATIONS */}
      <section className="panel" id="recommendations">
        <div className="panel-heading">
          <div>
            <h3>🤖 AI Energy Saving Recommendations</h3>
            <p>
              Personalized energy-saving suggestions generated by
              the WATT AI recommendation engine.
            </p>
          </div>
        </div>

        <button
          onClick={handleRecommendations}
          disabled={recommendationLoading}
        >
          {recommendationLoading
            ? "Generating Recommendations..."
            : "💡 Generate AI Recommendations"}
        </button>

        {recommendationError && (
          <p style={{ color: "#dc2626", marginTop: 15 }}>
            {recommendationError}
          </p>
        )}

        {aiRecommendations && (
          <div style={{ marginTop: 20 }}>
            <h4>
              Generated Recommendations:{" "}
              {aiRecommendations.recommendation_count}
            </h4>

            <div className="appliance-list">
              {aiRecommendations.recommendations?.map(
                (item, index) => (
                  <div className="appliance-row" key={index}>
                    <div>
                      <strong>{item.category}</strong>
                      <span>{item.appliance}</span>

                      <p style={{ marginTop: 8 }}>
                        {item.message}
                      </p>

                      <p>
                        <strong>Suggested Action:</strong>{" "}
                        {item.action}
                      </p>

                      {item.potential_monthly_savings_inr !==
                        undefined && (
                        <p>
                          <strong>Potential Monthly Savings:</strong>{" "}
                          ₹
                          {Number(
                            item.potential_monthly_savings_inr
                          ).toFixed(2)}
                        </p>
                      )}
                    </div>

                    <div>
                      <strong>Priority: {item.priority}</strong>
                    </div>
                  </div>
                )
              )}
            </div>

            <p style={{ marginTop: 15 }}>
              <strong>Recommendation Status:</strong> Successfully generated
            </p>
          </div>
        )}

        {!aiRecommendations && !recommendationError && (
          <p style={{ marginTop: 15 }}>
            Click the button to generate personalized AI energy-saving
            recommendations.
          </p>
        )}
      </section>

      {/* ENERGY SAVINGS TRACKER */}
      <SavingsTracker />

      {/* AI ENERGY ANOMALY DETECTION */}
      <section className="panel">
        <div className="panel-heading">
          <div>
            <h3>🚨 AI Energy Anomaly Detection</h3>
            <p>
              Identify unusual electricity consumption patterns using
              the WATT AI Isolation Forest model.
            </p>
          </div>
        </div>

        <button
          onClick={handleAnomalyDetection}
          disabled={anomalyLoading}
        >
          {anomalyLoading
            ? "Detecting Unusual Usage..."
            : "🔎 Detect Energy Anomalies"}
        </button>

        <p style={{ marginTop: 15 }}>
          <strong>Data Mode:</strong> Sample simulation data
        </p>

        <p>
          The AI analyses 10 illustrative consumption records.
          These are demo values, not actual meter readings.
        </p>

        {anomalyError && (
          <p style={{ color: "#dc2626", marginTop: 15 }}>
            {anomalyError}
          </p>
        )}

        {anomalyAnalysis && (
          <div style={{ marginTop: 20 }}>
            <div className="stats-grid">
              <StatCard
                title="Detection Status"
                value={anomalyAnalysis.status}
                detail="AI analysis of the latest sample"
                icon="🚨"
              />

              <StatCard
                title="Latest Consumption"
                value={`${Number(
                  anomalyAnalysis.latest_consumption_kwh
                ).toFixed(2)} kWh`}
                detail="Latest sample consumption"
                icon="⚡"
              />

              <StatCard
                title="Average Normal Consumption"
                value={`${Number(
                  anomalyAnalysis.average_consumption_kwh
                ).toFixed(2)} kWh`}
                detail="Average of detected normal records"
                icon="📊"
              />
            </div>

            <div
              className="insight-highlight"
              style={{ marginTop: 20 }}
            >
              <h3>AI Detection Message</h3>
              <p>{anomalyAnalysis.message}</p>

              <p style={{ marginTop: 12 }}>
                <strong>AI Recommendation:</strong>
              </p>

              <p>{anomalyAnalysis.recommendation}</p>
            </div>

            <p style={{ marginTop: 15 }}>
              <strong>AI Model:</strong> Isolation Forest
            </p>

            <p>
              <strong>Detection Status:</strong> Successfully completed
            </p>
          </div>
        )}

        {!anomalyAnalysis && !anomalyError && (
          <p style={{ marginTop: 15 }}>
            Click Detect Energy Anomalies to identify unusual
            consumption in the sample history.
          </p>
        )}
      </section>

      {/* AI ELECTRICITY BILL FORECASTING */}
      <section className="panel" id="bill-forecast">
        <div className="panel-heading">
          <div>
            <h3>📈 AI Electricity Bill Forecasting</h3>
            <p>
              Save actual household electricity bills and predict
              next month's bill using Linear Regression.
            </p>
          </div>
        </div>

        <div className="insight-highlight" style={{ marginTop: 20 }}>
          <h3>🏠 Actual Household Bill Entry</h3>

          <p>
            Enter the bill amounts from your actual electricity bills.
            Your records are saved in the WATT AI database.
          </p>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
              gap: 15,
              marginTop: 20,
            }}
          >
            <div>
              <label htmlFor="bill-month">
                <strong>Billing Month</strong>
              </label>

              <input
                id="bill-month"
                type="month"
                value={billMonth}
                onChange={(e) => setBillMonth(e.target.value)}
                style={{
                  display: "block",
                  width: "100%",
                  padding: 12,
                  marginTop: 8,
                }}
              />
            </div>

            <div>
              <label htmlFor="bill-amount">
                <strong>Actual Bill Amount (₹)</strong>
              </label>

              <input
                id="bill-amount"
                type="number"
                min="1"
                step="0.01"
                placeholder="Enter actual bill amount"
                value={billAmount}
                onChange={(e) => setBillAmount(e.target.value)}
                style={{
                  display: "block",
                  width: "100%",
                  padding: 12,
                  marginTop: 8,
                }}
              />
            </div>
          </div>

          <button
            onClick={handleAddBill}
            disabled={billSaving}
            style={{ marginTop: 18 }}
          >
            {billSaving ? "Saving Bill..." : "+ Save Household Bill"}
          </button>

          {billEntryError && (
            <p style={{ color: "#dc2626", marginTop: 12 }}>
              {billEntryError}
            </p>
          )}
        </div>

        <div style={{ marginTop: 25 }}>
          <h4>Your Actual Monthly Bill History</h4>

          <p>
            <strong>Data Mode:</strong> Bills saved in your account database
          </p>

          <p>
            <strong>Saved Records:</strong> {sortedBills.length}
          </p>

          {billsLoading ? (
            <p style={{ marginTop: 15 }}>
              Loading your saved household bills...
            </p>
          ) : sortedBills.length === 0 ? (
            <p style={{ marginTop: 15 }}>
              No household bills saved yet. Add your first bill above.
            </p>
          ) : (
            <div className="appliance-list" style={{ marginTop: 15 }}>
              {sortedBills.map((bill) => (
                <div className="appliance-row" key={bill.id}>
                  <div>
                    <strong>
                      {new Date(
                        `${bill.month}-01T00:00:00`
                      ).toLocaleDateString("en-IN", {
                        month: "long",
                        year: "numeric",
                      })}
                    </strong>

                    <span>Household electricity bill</span>
                  </div>

                  <div style={{ textAlign: "right" }}>
                    <strong>
                      ₹{Number(bill.amount).toFixed(2)}
                    </strong>

                    <button
                      onClick={() => handleDeleteBill(bill.id)}
                      disabled={deletingBillId === bill.id}
                      style={{
                        display: "block",
                        marginTop: 8,
                      }}
                    >
                      {deletingBillId === bill.id
                        ? "Removing..."
                        : "Remove"}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <button
          onClick={handleBillForecast}
          disabled={
            forecastLoading ||
            billsLoading ||
            sortedBills.length < 3
          }
          style={{ marginTop: 22 }}
        >
          {forecastLoading
            ? "Forecasting Electricity Bill..."
            : "📊 Generate AI Bill Forecast"}
        </button>

        {sortedBills.length < 3 && !billsLoading && (
          <p style={{ marginTop: 12 }}>
            Add at least {3 - sortedBills.length} more bill record(s)
            to enable AI forecasting.
          </p>
        )}

        {forecastError && (
          <p style={{ color: "#dc2626", marginTop: 15 }}>
            {forecastError}
          </p>
        )}

        {billForecast && (
          <div style={{ marginTop: 20 }}>
            <div className="stats-grid">
              <StatCard
                title="Predicted Next Month Bill"
                value={`₹${Number(
                  billForecast.predicted_next_month_bill
                ).toFixed(2)}`}
                detail="AI forecast based on your saved bills"
                icon="₹"
              />

              <StatCard
                title="Average Monthly Bill"
                value={`₹${Number(
                  billForecast.average_monthly_bill
                ).toFixed(2)}`}
                detail="Average of your saved bill entries"
                icon="📊"
              />

              <StatCard
                title="Monthly Spending Trend"
                value={billForecast.monthly_trend}
                detail="Trend detected by Linear Regression"
                icon="📈"
              />
            </div>

            <div
              className="insight-highlight"
              style={{ marginTop: 20 }}
            >
              <h3>AI Forecast Summary</h3>
              <p>{billForecast.message}</p>

              <p style={{ marginTop: 12 }}>
                <strong>Months Analysed:</strong>{" "}
                {billForecast.months_analysed}
              </p>

              <p>
                <strong>Currency:</strong> {billForecast.currency}
              </p>

              <p>
                <strong>Data Source:</strong> Saved household bill
                database records
              </p>
            </div>

            <p style={{ marginTop: 15 }}>
              <strong>AI Model:</strong> Linear Regression
            </p>

            <p>
              <strong>Forecast Status:</strong> Successfully generated
            </p>
          </div>
        )}
      </section>

      {/* AI ENERGY ASSISTANT */}
      <section className="panel" id="energy-assistant">
        <EnergyAssistant
          energyContext={{
            monthly_consumption_kwh: totalDailyUnits * 30,
            estimated_monthly_bill: estimatedBill,
            highest_consuming_appliance: highest?.name,
            average_monthly_bill:
              billForecast?.average_monthly_bill ?? null,
            monthly_trend: billForecast?.monthly_trend ?? null,
            predicted_next_month_bill:
              billForecast?.predicted_next_month_bill ?? null,
          }}
        />
      </section>

      {/* DASHBOARD FOOTER */}
      <footer className="enterprise-footer">
        <p>WATT AI — Smart Household Energy Intelligence</p>
        <span>AI-Powered Energy Monitoring, Prediction and Optimization</span>
      </footer>
    </div>
  );
}

export default App;