
const express = require("express");
const db = require("../database/db");

const router = express.Router();

// GET: Retrieve patient's health history
router.get("/", (req, res) => {
  try {
    const records = db.prepare(`
      SELECT *
      FROM health_history
      WHERE patient_id = ?
      ORDER BY recorded_at DESC
    `).all(1);

    res.json({
      success: true,
      data: records,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: "Unable to retrieve health history",
    });
  }
});

// POST: Add a new health history record
router.post("/", (req, res) => {
  try {
    const { record_type, value, details } = req.body;

    if (!record_type || !value || !value.trim()) {
      return res.status(400).json({
        success: false,
        message: "Record type and value are required",
      });
    }

    const allowedTypes = [
      "condition",
      "allergy",
      "family_history",
      "symptom",
      "lifestyle",
      "other",
    ];

    if (!allowedTypes.includes(record_type)) {
      return res.status(400).json({
        success: false,
        message: "Invalid health history category",
      });
    }

    const result = db.prepare(`
      INSERT INTO health_history
      (patient_id, record_type, value, details, source_type)
      VALUES (?, ?, ?, ?, 'patient')
    `).run(1, record_type, value.trim(), details || null);

    const newRecord = db.prepare(`
      SELECT * FROM health_history WHERE id = ?
    `).get(result.lastInsertRowid);

    res.status(201).json({
      success: true,
      message: "Health history added successfully",
      data: newRecord,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: "Unable to add health history",
    });
  }
});

// PUT: Update a patient-entered record
router.put("/:id", (req, res) => {
  try {
    const { record_type, value, details } = req.body;
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid record ID",
      });
    }

    if (
      !record_type ||
      !value ||
      typeof value !== "string" ||
      !value.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Record type and value are required",
      });
    }

    const allowedTypes = [
      "condition",
      "allergy",
      "family_history",
      "symptom",
      "lifestyle",
      "other",
    ];

    if (!allowedTypes.includes(record_type)) {
      return res.status(400).json({
        success: false,
        message: "Invalid health history category",
      });
    }

    const result = db.prepare(`
      UPDATE health_history
      SET record_type = ?, value = ?, details = ?
      WHERE id = ? AND patient_id = ? AND source_type = 'patient'
    `).run(record_type, value.trim(), details || null, id, 1);

    if (result.changes === 0) {
      return res.status(404).json({
        success: false,
        message: "Patient-entered record not found",
      });
    }

    res.json({
      success: true,
      message: "Health history updated successfully",
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: "Unable to update health history",
    });
  }
});

// DELETE: Delete a patient-entered record
router.delete("/:id", (req, res) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid record ID",
      });
    }

    const result = db.prepare(`
      DELETE FROM health_history
      WHERE id = ? AND patient_id = ? AND source_type = 'patient'
    `).run(id, 1);

    if (result.changes === 0) {
      return res.status(404).json({
        success: false,
        message: "Patient-entered record not found",
      });
    }

    res.json({
      success: true,
      message: "Health history deleted successfully",
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: "Unable to delete health history",
    });
  }
});

module.exports = router;
