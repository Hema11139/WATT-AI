
import { useEffect, useState } from "react";
import {
  Target,
  Zap,
  IndianRupee,
  TrendingUp,
  Save
} from "lucide-react";

const API_URL = "https://watt-ai-backend.onrender.com/api/savings";

export default function SavingsTracker() {
  const [unitsSaved, setUnitsSaved] = useState(10);
  const [monthlyGoal, setMonthlyGoal] = useState(30);
  const [rate, setRate] = useState(7);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  // LOAD SAVINGS FROM DATABASE
  useEffect(() => {
    const loadSavings = async () => {
      try {
        const token = localStorage.getItem("watt_ai_token");

        if (!token) {
          throw new Error("Please log in to load your savings.");
        }

        const response = await fetch(API_URL, {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });

        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(result.message || "Unable to load savings.");
        }

        setUnitsSaved(result.savings.unitsSaved);
        setMonthlyGoal(result.savings.monthlyGoal);
        setRate(result.savings.rate);

      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    loadSavings();
  }, []);

  // SAVE SAVINGS TO DATABASE
  const handleSave = async () => {
    setSaving(true);
    setError("");
    setMessage("");

    try {
      const token = localStorage.getItem("watt_ai_token");

      if (!token) {
        throw new Error("Please log in before saving.");
      }

      const response = await fetch(API_URL, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          unitsSaved: Number(unitsSaved),
          monthlyGoal: Number(monthlyGoal),
          rate: Number(rate)
        })
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to save savings.");
      }

      setUnitsSaved(result.savings.unitsSaved);
      setMonthlyGoal(result.savings.monthlyGoal);
      setRate(result.savings.rate);

      setMessage("Savings information saved successfully!");

    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const moneySaved = unitsSaved * rate;

  const progress = monthlyGoal > 0
    ? Math.min((unitsSaved / monthlyGoal) * 100, 100)
    : 0;

  if (loading) {
    return (
      <section className="panel">
        <h3>💰 WATT AI Energy Savings Tracker</h3>
        <p>Loading your saved savings information...</p>
      </section>
    );
  }

  return (
    <section className="panel">
      <div className="panel-heading">
        <div>
          <h3>💰 WATT AI Energy Savings Tracker</h3>
          <p>Track your estimated electricity and bill savings.</p>
        </div>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <Zap size={24} />
          <h4>Energy Saved</h4>
          <h2>{unitsSaved.toFixed(2)} kWh</h2>
        </div>

        <div className="stat-card">
          <IndianRupee size={24} />
          <h4>Estimated Money Saved</h4>
          <h2>₹{moneySaved.toFixed(2)}</h2>
        </div>

        <div className="stat-card">
          <Target size={24} />
          <h4>Monthly Savings Goal</h4>
          <h2>{monthlyGoal} kWh</h2>
        </div>
      </div>

      <div style={{ marginTop: 20 }}>
        <label>Energy Units Saved (kWh)</label>
        <input
          type="number"
          min="0"
          step="0.1"
          value={unitsSaved}
          onChange={(e) =>
            setUnitsSaved(Math.max(0, Number(e.target.value)))
          }
        />

        <label style={{ display: "block", marginTop: 15 }}>
          Monthly Savings Goal (kWh)
        </label>
        <input
          type="number"
          min="1"
          step="0.1"
          value={monthlyGoal}
          onChange={(e) =>
            setMonthlyGoal(Math.max(1, Number(e.target.value)))
          }
        />

        <label style={{ display: "block", marginTop: 15 }}>
          Electricity Rate (₹ per unit)
        </label>
        <input
          type="number"
          min="0"
          step="0.1"
          value={rate}
          onChange={(e) =>
            setRate(Math.max(0, Number(e.target.value)))
          }
        />
      </div>

      <button
        onClick={handleSave}
        disabled={saving}
        style={{ marginTop: 20 }}
      >
        <Save size={17} style={{ verticalAlign: "middle" }} />
        {" "}
        {saving ? "Saving..." : "Save Savings Information"}
      </button>

      {message && (
        <p style={{ color: "green", marginTop: 12 }}>
          {message}
        </p>
      )}

      {error && (
        <p style={{ color: "#dc2626", marginTop: 12 }}>
          {error}
        </p>
      )}

      <div style={{ marginTop: 25 }}>
        <h4>
          <TrendingUp size={18} style={{ verticalAlign: "middle" }} />
          {" "}Monthly Savings Progress
        </h4>

        <div style={{
          background: "#e5e7eb",
          height: 14,
          borderRadius: 20,
          overflow: "hidden"
        }}>
          <div style={{
            width: `${progress}%`,
            height: "100%",
            background: "#16a34a",
            borderRadius: 20,
            transition: "width 0.3s"
          }} />
        </div>

        <p>
          {progress.toFixed(1)}% of your monthly energy savings goal achieved.
        </p>

        <p>
          <strong>Remaining:</strong>{" "}
          {Math.max(0, monthlyGoal - unitsSaved).toFixed(2)} kWh
        </p>
      </div>

      <p style={{ marginTop: 20, color: "#64748b" }}>
        These are user-entered estimated savings stored in your WATT AI account.
      </p>
    </section>
  );
}