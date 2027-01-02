
const express = require("express");
const cors = require("cors");
const db = require("./database/db");
const historyRoutes = require("./routes/history");

const app = express();
const PORT = 5000;

// Middleware
app.use(cors());
app.use(express.json());
app.use("/api/history", historyRoutes);
app.use("/api/ask", require("./routes/ask"));
app.get("/api/medicines", (req, res) => res.json(require("../data/medicine.json")));

// Home route
app.get("/", (req, res) => {
  res.send("MayaCare API is running!");
});

// Health check
app.get("/api/health", (req, res) => {
  res.json({
    success: true,
    message: "MayaCare backend is healthy",
  });
});

// Get patient profile from SQLite

app.get("/api/profile", (req, res) => {
  try {
    const patient = db
      .prepare("SELECT * FROM patient WHERE id = ?")
      .get(1);

    if (!patient) {
      return res.status(404).json({
        success: false,
        message: "Patient not found",
      });
    }

    const history = db
      .prepare(`
        SELECT record_type, value, details
        FROM health_history
        WHERE patient_id = ?
      `)
      .all(patient.id);

    const conditions = history
      .filter((item) => item.record_type === "condition")
      .map((item) => item.value);

    const allergies = history
      .filter((item) => item.record_type === "allergy")
      .map((item) => ({
        name: item.value,
        reaction: item.details,
      }));

    res.json({
      success: true,
      data: {
        ...patient,
        conditions,
        allergies,
      },
    });
  } catch (error) {
    console.error("Error retrieving patient:", error);

    res.status(500).json({
      success: false,
      message: "Unable to retrieve patient profile",
    });
  }
});


// Start server
app.listen(PORT, () => {
  console.log(`MayaCare backend running on port ${PORT}`);
});
