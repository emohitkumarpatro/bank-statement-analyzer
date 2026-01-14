import "dotenv/config"; // Load env vars before anything else
import express from "express";
import cors from "cors";
import uploadRouter from "./routes/upload.js";
import statementsRouter from "./routes/statements.js";
import compareRouter from "./routes/compare.js";
import { connectDB } from "./database.js";

const app = express();
const PORT = process.env.PORT || 5001;

// Connect to MongoDB
try {
  await connectDB();
} catch (error) {
  console.log(
    "⚠️  MongoDB connection failed - Server will start but DB features will not work"
  );
  console.log("   Error:", error.message);
  console.log(
    "   Please make sure MongoDB is running or use a cloud connection string."
  );
}

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Logging middleware
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
  next();
});

// Routes
app.use("/api/upload", uploadRouter);
app.use("/api/statements", statementsRouter);
app.use("/api/compare", compareRouter);

// Health check
app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    message: "Bank Statement Analyzer API is running",
    timestamp: new Date().toISOString(),
    database: "MongoDB",
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error("Error:", err);
  res.status(500).json({
    error: err.message || "Internal server error",
    ...(process.env.NODE_ENV === "development" && { stack: err.stack }),
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: "Route not found" });
});

// Start server
app.listen(PORT, () => {
  console.log("🚀 Bank Statement Analyzer API");
  console.log(`📡 Server running on http://localhost:${PORT}`);
  console.log(`🗄️  Database: MongoDB`);
  console.log(`🏥 Health check: http://localhost:${PORT}/api/health`);
  console.log(`\n📋 Available endpoints:`);
  console.log(`   POST   /api/upload - Upload bank statement`);
  console.log(`   GET    /api/statements - List all statements`);
  console.log(`   GET    /api/statements/:id - Get statement details`);
  console.log(`   GET    /api/statements/:id/transactions - Get transactions`);
  console.log(`   POST   /api/compare - Compare statements`);
  console.log(`   DELETE /api/statements/:id - Delete statement`);
});
