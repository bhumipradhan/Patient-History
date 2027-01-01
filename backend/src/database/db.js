
const Database = require("better-sqlite3");
const path = require("path");
const fs = require("fs");

// Create the data folder if it doesn't exist
const dataDirectory = path.join(__dirname, "../../data");
fs.mkdirSync(dataDirectory, { recursive: true });

// Connect to the SQLite database
const databasePath = path.join(dataDirectory, "mayacare.db");
const db = new Database(databasePath);

// Create our tables
db.exec(`
  CREATE TABLE IF NOT EXISTS patient (
    id INTEGER PRIMARY KEY,
    name TEXT NOT NULL,
    age INTEGER,
    occupation TEXT,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS health_history (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    patient_id INTEGER NOT NULL,
    record_type TEXT NOT NULL,
    value TEXT NOT NULL,
    details TEXT,
    source_type TEXT NOT NULL
      CHECK (source_type IN ('document', 'patient')),
    source_reference TEXT,
    recorded_at TEXT DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (patient_id) REFERENCES patient(id)
  );

  CREATE TABLE IF NOT EXISTS medicines (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    patient_id INTEGER NOT NULL,
    medicine_name TEXT NOT NULL,
    dosage TEXT,
    frequency TEXT,
    status TEXT,
    recorded_date TEXT,
    source_type TEXT NOT NULL
      CHECK (source_type IN ('document', 'patient')),
    source_reference TEXT,
    notes TEXT,
    FOREIGN KEY (patient_id) REFERENCES patient(id)
  );

  CREATE TABLE IF NOT EXISTS lab_results (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    patient_id INTEGER NOT NULL,
    test_name TEXT NOT NULL,
    result_value REAL NOT NULL,
    unit TEXT,
    recorded_date TEXT,
    source_type TEXT NOT NULL
      CHECK (source_type IN ('document', 'patient')),
    source_reference TEXT,
    FOREIGN KEY (patient_id) REFERENCES patient(id)
  );

  CREATE TABLE IF NOT EXISTS documents (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    filename TEXT NOT NULL UNIQUE,
    file_path TEXT NOT NULL,
    document_type TEXT,
    document_date TEXT,
    page_count INTEGER DEFAULT 0,
    extraction_status TEXT DEFAULT 'pending',
    extracted_at TEXT,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS document_pages (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    document_id INTEGER NOT NULL,
    page_number INTEGER NOT NULL,
    extracted_text TEXT NOT NULL,
    FOREIGN KEY (document_id) REFERENCES documents(id)
      ON DELETE CASCADE,
    UNIQUE(document_id, page_number)
  );

`);

// Enable foreign key enforcement
db.pragma("foreign_keys = ON");

// Insert Maya's initial profile only if it doesn't already exist
const insertPatient = db.prepare(`
  INSERT OR IGNORE INTO patient (id, name, age, occupation)
  VALUES (1, 'Maya', 52, 'Tea shop owner')
`);

insertPatient.run();

console.log("MayaCare database initialized successfully!");

module.exports = db;
