import mongoose from "mongoose";

const MONGODB_URI =
  process.env.MONGODB_URI ||
  "mongodb+srv://emohitpatro_db_user:Mohit%40123@bank-statement-analyzer.m2j605p.mongodb.net/bankdb?retryWrites=true&w=majority";

// Connect to MongoDB
export const connectDB = async () => {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log("✅ Connected to MongoDB:", MONGODB_URI);
  } catch (error) {
    console.error("❌ MongoDB connection error:", error.message);
    throw error; // Re-throw to be handled by caller
  }
};

// Export connectDB (schemas are now in models folder)
export default { connectDB };
