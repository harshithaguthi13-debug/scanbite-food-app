require("dotenv").config(); // Load environment variables

const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const menuRoutes = require("./routes/menuRoutes");
const orderRoutes = require("./routes/orderRoutes");
const authRoutes = require("./routes/authRoutes");

const app = express();

// ================= MIDDLEWARE =================
app.use(cors());
app.use(express.json());

// ================= ROUTES =================
app.use("/menu", menuRoutes);
app.use("/orders", orderRoutes);
app.use("/auth", authRoutes);

// Optional test route
app.get("/", (req, res) => {
  res.send("ScanBite Backend Running 🚀");
});

// ================= DATABASE CONNECTION =================
const connectDB = async () => {
  try {
    console.log("Connecting to MongoDB Atlas...");

    // ✅ FIXED CONNECTION (Removed old options)
    await mongoose.connect(process.env.MONGO_URI);

    console.log("MongoDB Atlas Connected ✅");

    const PORT = process.env.PORT || 3001;

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT} 🚀`);
    });

  } catch (error) {
    console.error("MongoDB Connection Error ❌:", error.message);
    process.exit(1);
  }
};

connectDB();