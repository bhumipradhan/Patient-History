
const express = require("express");
const cors = require("cors");

const app = express();

const PORT = 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Temporary patient profile
const mayaProfile = {
    id: 1,
    name: "Maya",
    age: 52,
    occupation: "Tea shop owner",

    conditions: [
        "Type 2 Diabetes",
        "High Blood Pressure"
    ],

    allergies: [
        {
            name: "Penicillin",
            reaction: "Skin rash"
        }
    ],

    nextAppointment: "2027-02-09"
};

// Test route
app.get("/", (req, res) => {
    res.send("MayaCare API is running!");
});

// Health check route
app.get("/api/health", (req, res) => {
    res.json({
        success: true,
        message: "MayaCare backend is healthy"
    });
});

// Patient profile route
app.get("/api/profile", (req, res) => {
    res.json({
        success: true,
        data: mayaProfile
    });
});

// Start server
app.listen(PORT, () => {
    console.log(`MayaCare backend running on port ${PORT}`);
});
