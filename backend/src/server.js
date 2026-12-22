require("dotenv").config();

const express = require("express");
const cors = require("cors");

const connectDB = require("./config/database");

const healthRoutes = require("./routes/healthRoutes");
const customerRoutes = require("./routes/customerRoutes");
const electricityBillRoutes = require("./routes/electricityBillRoutes");
const authRoutes = require("./routes/authRoutes");
const userRoutes = require("./routes/userRoutes");
const customerManagementRoutes = require("./routes/customerManagementRoutes");
const callActivityRoutes = require("./routes/callActivityRoutes");
const excelImportRoutes = require("./routes/excelImportRoutes");
const postgresRoutes = require("./routes/postgresRoutes");
const aiUsageRoutes = require("./routes/aiUsageRoutes");
const { apiLimiter } = require("./middlewares/rateLimitMiddleware");

const {
  notFoundMiddleware,
  errorMiddleware,
} = require("./middlewares/errorMiddleware");

const app = express();

// General middleware
app.use(cors());
app.use(express.json());

// Request logging middleware
app.use((req, res, next) => {
  console.log(
    `[${new Date().toLocaleTimeString()}] ${req.method} ${req.url}`
  );
  next();
});

// API routes
// Apply general rate limiting to API requests
app.use("/api", apiLimiter);

// API routes
app.use("/api/health", healthRoutes);
app.use("/api/customers", customerRoutes);
app.use("/api/electricity-bills", electricityBillRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/customer-management", customerManagementRoutes);
app.use("/api/call-activities", callActivityRoutes);
app.use("/api/customer-imports", excelImportRoutes);
app.use("/api/postgres", postgresRoutes);
app.use("/api/ai-usage", aiUsageRoutes);


// Root route
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Welcome to SRK Solar API!",
  });
});

// Handle unknown routes
app.use(notFoundMiddleware);

// Centralized error handler
app.use(errorMiddleware);

// Start server only when this file is executed directly
const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    await connectDB();

    app.listen(PORT, () => {
      console.log(`SRK Solar server running at http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  }
};

if (require.main === module) {
  startServer();
}

// Export Express app for automated testing
module.exports = app;