
import React, { useEffect, useState } from "react";
import "./Monitoring.css";

const API_URL = "https://watt-ai-backend.onrender.com/api";

function Monitoring() {
  const [mode, setMode] = useState("actual");

  // Authentication
  const [token, setToken] = useState(
    () => localStorage.getItem("watt_ai_token") || ""
  );
  const [authMode, setAuthMode] = useState("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authMessage, setAuthMessage] = useState("");
  const [authLoading, setAuthLoading] = useState(false);

  // Actual meter readings
  const [previous, setPrevious] = useState("");
  const [current, setCurrent] = useState("");
  const [rate, setRate] = useState("7");
  const [history, setHistory] = useState([]);
  const [message, setMessage] = useState("");
  const [loadingHistory, setLoadingHistory] = useState(false);

  // Latest saved reading summary
  const [savedUnits, setSavedUnits] = useState(0);
  const [savedBill, setSavedBill] = useState(0);

  // Simulation
  const [simulatedUnits, setSimulatedUnits] = useState(0);

  // Simulation timer
  useEffect(() => {
    if (mode !== "simulation") return;

    const timer = setInterval(() => {
      setSimulatedUnits((value) =>
        Number((value + 0.01 + Math.random() * 0.04).toFixed(2))
      );
    }, 2000);

    return () => clearInterval(timer);
  }, [mode]);

  // Load saved readings from database
  useEffect(() => {
    if (!token) {
      setHistory([]);
      setSavedUnits(0);
      setSavedBill(0);
      return;
    }

    async function loadHistory() {
      setLoadingHistory(true);

      try {
        const response = await fetch(`${API_URL}/meter-readings`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const data = await response.json();

        if (response.status === 401 || response.status === 403) {
          localStorage.removeItem("watt_ai_token");
          setToken("");
          setHistory([]);
          setSavedUnits(0);
          setSavedBill(0);
          setAuthMessage("Your session has expired. Please log in again.");
          return;
        }

        if (!response.ok) {
          throw new Error(data.message || "Unable to load reading history.");
        }

        const readings = data.readings || [];

        setHistory(readings);

        // Display the latest saved reading
        if (readings.length > 0) {
          setSavedUnits(Number(readings[0].units) || 0);
          setSavedBill(Number(readings[0].amount) || 0);
        } else {
          setSavedUnits(0);
          setSavedBill(0);
        }

      } catch (error) {
        setMessage(error.message || "Unable to connect to the backend.");
      } finally {
        setLoadingHistory(false);
      }
    }

    loadHistory();
  }, [token]);

  // Register or login
  async function handleAuthentication(event) {
    event.preventDefault();
    setAuthMessage("");
    setAuthLoading(true);

    const endpoint =
      authMode === "register" ? "register" : "login";

    const payload =
      authMode === "register"
        ? { name, email, password }
        : { email, password };

    try {
      const response = await fetch(`${API_URL}/auth/${endpoint}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Authentication failed.");
      }

      if (!data.token) {
        throw new Error("Authentication token was not received.");
      }

      localStorage.setItem("watt_ai_token", data.token);
      setToken(data.token);
      setPassword("");

      setAuthMessage(
        authMode === "register"
          ? "Account created successfully!"
          : "Login successful!"
      );

    } catch (error) {
      setAuthMessage(
        error.message || "Unable to connect to the backend."
      );
    } finally {
      setAuthLoading(false);
    }
  }

  // Logout
  function handleLogout() {
    localStorage.removeItem("watt_ai_token");
    setToken("");
    setHistory([]);
    setSavedUnits(0);
    setSavedBill(0);
    setMessage("");
    setAuthMessage("You have logged out successfully.");
  }

  const previousValue = Number(previous);
  const currentValue = Number(current);
  const tariff = Number(rate);

  const validReadings =
    previous !== "" &&
    current !== "" &&
    Number.isFinite(previousValue) &&
    Number.isFinite(currentValue) &&
    currentValue >= previousValue &&
    rate !== "" &&
    Number.isFinite(tariff) &&
    tariff >= 0;

  const units = validReadings
    ? currentValue - previousValue
    : 0;

  const bill = units * tariff;

  // Save reading to database
  async function saveReading(event) {
    event.preventDefault();
    setMessage("");

    if (!token) {
      setMessage("Please log in before saving meter readings.");
      return;
    }

    if (!validReadings) {
      setMessage(
        "Please enter valid readings. Current reading must not be lower than previous reading."
      );
      return;
    }

    try {
      const response = await fetch(`${API_URL}/meter-readings`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          previousReading: previousValue,
          currentReading: currentValue,
          rate: tariff,
        }),
      });

      const data = await response.json();

      if (response.status === 401 || response.status === 403) {
        handleLogout();
        setMessage("Please log in again to save your readings.");
        return;
      }

      if (!response.ok) {
        throw new Error(data.message || "Unable to save meter reading.");
      }

      // Update database history
      setHistory((oldHistory) => [
        data.reading,
        ...oldHistory,
      ]);

      // Update summary cards immediately
      setSavedUnits(Number(data.reading.units) || units);
      setSavedBill(Number(data.reading.amount) || bill);

      setMessage("Meter reading saved successfully in the database!");

      setPrevious(String(currentValue));
      setCurrent("");

    } catch (error) {
      setMessage(
        error.message || "Unable to connect to the backend."
      );
    }
  }

  return (
    <main className="monitoring-page">
      <header className="monitoring-header">
        <div>
          <p className="monitoring-label">
            WATT AI / ENERGY INTELLIGENCE
          </p>
          <h1>Real-Time Energy Monitoring</h1>
          <p>
            Track electricity consumption, calculate units,
            and understand your household energy usage.
          </p>
        </div>

        <a href="/" className="monitoring-back">
          ← Back to Energy Analysis
        </a>
      </header>

      {/* LOGIN AND REGISTRATION */}
      <section className="monitoring-panel">
        <h2>WATT AI Account</h2>

        {token ? (
          <div>
            <p className="monitoring-message">
              <strong>✓ Logged in successfully.</strong>
              <br />
              Your meter readings are connected to your account.
            </p>

            <button
              type="button"
              className="calculate-button"
              onClick={handleLogout}
            >
              Logout
            </button>
          </div>
        ) : (
          <>
            <div className="monitoring-modes">
              <button
                type="button"
                className={
                  authMode === "login"
                    ? "mode-button active"
                    : "mode-button"
                }
                onClick={() => {
                  setAuthMode("login");
                  setAuthMessage("");
                }}
              >
                Login
              </button>

              <button
                type="button"
                className={
                  authMode === "register"
                    ? "mode-button active"
                    : "mode-button"
                }
                onClick={() => {
                  setAuthMode("register");
                  setAuthMessage("");
                }}
              >
                Register
              </button>
            </div>

            <form
              onSubmit={handleAuthentication}
              className="meter-form"
            >
              {authMode === "register" && (
                <label>
                  Full Name
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Enter your name"
                    minLength="2"
                    maxLength="80"
                    required
                  />
                </label>
              )}

              <label>
                Email Address
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email"
                  required
                />
              </label>

              <label>
                Password
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 8 characters"
                  minLength={authMode === "register" ? 8 : 1}
                  maxLength="72"
                  required
                />
              </label>

              <button
                type="submit"
                className="calculate-button"
                disabled={authLoading}
              >
                {authLoading
                  ? "Please wait..."
                  : authMode === "register"
                    ? "Create Account"
                    : "Login to WATT AI"}
              </button>
            </form>
          </>
        )}

        {authMessage && (
          <p className="monitoring-message">{authMessage}</p>
        )}
      </section>

      {/* MONITORING MODES */}
      <section className="monitoring-panel">
        <h2>Select Monitoring Mode</h2>

        <div className="monitoring-modes">
          <button
            type="button"
            className={
              mode === "actual"
                ? "mode-button active"
                : "mode-button"
            }
            onClick={() => {
              setMode("actual");
              setMessage("");
            }}
          >
            Actual Meter Mode
          </button>

          <button
            type="button"
            className={
              mode === "simulation"
                ? "mode-button active"
                : "mode-button"
            }
            onClick={() => {
              setMode("simulation");
              setMessage("");
            }}
          >
            Simulation Mode
          </button>
        </div>

        {mode === "actual" ? (
          <div className="monitoring-content">
            <div className="mode-note">
              Enter the readings displayed on your household
              electricity meter. Readings are entered manually;
              this page does not connect directly to a physical meter.
            </div>

            {!token && (
              <p className="monitoring-message">
                Please log in or register above to save readings
                permanently.
              </p>
            )}

            <form onSubmit={saveReading} className="meter-form">
              <label>
                Previous Meter Reading (kWh)
                <input
                  type="number"
                  min="0"
                  step="any"
                  value={previous}
                  onChange={(e) => setPrevious(e.target.value)}
                  placeholder="Example: 1250"
                  required
                />
              </label>

              <label>
                Current Meter Reading (kWh)
                <input
                  type="number"
                  min="0"
                  step="any"
                  value={current}
                  onChange={(e) => setCurrent(e.target.value)}
                  placeholder="Example: 1280"
                  required
                />
              </label>

              <label>
                Electricity Rate (₹ per unit)
                <input
                  type="number"
                  min="0"
                  step="any"
                  value={rate}
                  onChange={(e) => setRate(e.target.value)}
                  required
                />
              </label>

              <button
                className="calculate-button"
                type="submit"
                disabled={!token}
              >
                Calculate and Save Reading
              </button>
            </form>

            {message && (
              <p className="monitoring-message">{message}</p>
            )}

            <div className="monitoring-stats">
              <div className="monitoring-stat">
                <span>Latest Units Consumed</span>
                <strong>{savedUnits.toFixed(2)} kWh</strong>
              </div>

              <div className="monitoring-stat">
                <span>Latest Estimated Bill</span>
                <strong>₹{savedBill.toFixed(2)}</strong>
              </div>
            </div>
          </div>
        ) : (
          <div className="monitoring-content">
            <div className="simulation-warning">
              SIMULATION MODE — These are generated sample readings,
              not actual electricity meter measurements.
            </div>

            <div className="simulation-display">
              <span>Simulated Energy Consumption</span>
              <strong>{simulatedUnits.toFixed(2)} kWh</strong>
              <p>Sample readings update every 2 seconds.</p>
            </div>

            <button
              type="button"
              className="calculate-button"
              onClick={() => setSimulatedUnits(0)}
            >
              Reset Simulation
            </button>
          </div>
        )}
      </section>

      {/* DATABASE HISTORY */}
      <section className="monitoring-panel">
        <h2>Meter Reading History</h2>

        {!token ? (
          <p className="empty-history">
            Please log in to view your saved meter reading history.
          </p>
        ) : loadingHistory ? (
          <p className="empty-history">
            Loading saved readings...
          </p>
        ) : history.length === 0 ? (
          <p className="empty-history">
            No readings saved yet. Enter your meter readings
            in Actual Meter Mode to create a history.
          </p>
        ) : (
          <div className="history-table-wrapper">
            <table className="history-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Previous</th>
                  <th>Current</th>
                  <th>Units</th>
                  <th>Estimated Bill</th>
                </tr>
              </thead>

              <tbody>
                {history.map((item) => (
                  <tr key={item.id}>
                    <td>
                      {new Date(item.createdAt).toLocaleString()}
                    </td>
                    <td>{item.previousReading}</td>
                    <td>{item.currentReading}</td>
                    <td>{Number(item.units).toFixed(2)} kWh</td>
                    <td>₹{Number(item.amount).toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <footer className="monitoring-footer">
        WATT AI · Smart Household Energy Intelligence
      </footer>
    </main>
  );
}

export default Monitoring;