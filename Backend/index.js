const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config(); // Loads environment variables from a .env file into process.env

// Import the centralized router
const rt = require("./routes/rt");

const app = express();

// --- 1. Middleware Configuration ---
// Parses incoming requests with JSON payloads
app.use(express.json());
// Parses incoming requests with urlencoded payloads (standard for form data)
app.use(express.urlencoded({ extended: true }));
// Enables Cross-Origin Resource Sharing, allowing your React frontend to communicate with this API
app.use(cors());

// --- 2. Static File Serving ---
// Makes the folders containing uploaded images (via Multer) accessible to the frontend
// Example: http://localhost:5000/dimg/image.jpg will serve the doctor's profile picture
app.use("/dimg", express.static("./doctorimg"));
app.use("/rimg", express.static("./receptionistimg"));

// --- 3. Database Connection ---
// Priority is given to the MONGODB_URI in the .env file; defaults to a local HSM database
const MONGODB_URI = process.env.MONGODB_URI || "mongodb://localhost:27017/HSM";

mongoose.connect(MONGODB_URI)
  .then(() => console.log("MongoDB Connected Successfully"))
  .catch((err) => console.error("Database connection failed:", err));

// --- 4. Route Orchestration ---
// Directs all root-level requests to the routes defined in rt.js
app.use("/", rt);

// --- 5. Global Error Handling Middleware ---
// Provides a centralized safety net to catch unhandled errors in controllers or routes
// This prevents the entire Node.js process from crashing on a single request error
app.use((err, req, res, next) => {
  console.error("Global Server Error:", err.stack);
  res.json({ err: "Something went wrong on the server!" }); 
});

// --- 6. Server Initialization ---
// The port is determined by the environment (e.g., for deployment) or defaults to 5000
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});