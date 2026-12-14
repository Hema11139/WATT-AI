
const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Security configuration

app.use(helmet());

const allowedOrigins = [
  "http://localhost:5173",
  "https://watt-ai-frontend.onrender.com"
];

app.use(cors({
  origin: allowedOrigins,
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"]
}));

app.use(express.json({ limit: "1mb" }));

// API rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 100,
  standardHeaders: "draft-7",
  legacyHeaders: false
});
app.use(express.json({ limit: "1mb" }));
app.use("/api", limiter);
app.use((req, res, next) => {
  console.log("INCOMING REQUEST:", req.method, req.originalUrl);
  next();
});

// Main API route
app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "WATT AI API is running",
    version: "1.0.0"
  });
});

// API status
app.get("/api/status", (req, res) => {
  res.json({
    success: true,
    service: "WATT AI Backend",
    status: "Operational"
  });
});

// Authentication routes
const authRoutes = require("./routes/auth");
app.use("/api/auth", authRoutes);

const applianceRoutes = require("./routes/appliances");
app.use("/api/appliances", applianceRoutes);
const meterReadingRoutes = require("./routes/meterReadings");
app.use("/api/meter-readings", meterReadingRoutes);
const billRoutes = require("./routes/bills");
app.use("/api/bills", billRoutes);
const savingsRoutes = require("./routes/savings");
app.use("/api/savings", savingsRoutes);
console.log(
  "BILLS ROUTE STACK:",
  billRoutes.stack.map(route => ({
    path: route.route.path,
    methods: route.route.methods
  }))
);
console.log("WATT AI BILLS ROUTE REGISTERED");
app.use((req, res, next) => {
  console.log("INCOMING REQUEST:", req.method, req.originalUrl);
  next();
});
// Handle unknown routes
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "API endpoint not found."
  });
});

// Start backend server
app.listen(PORT, () => {
  console.log("-----------------------------------");
  console.log("       WATT AI BACKEND SERVER");
  console.log("-----------------------------------");
  console.log(`Server: http://localhost:${PORT}`);
  console.log("Authentication API: /api/auth");
  console.log("Status: Operational");
  console.log("-----------------------------------");
});
