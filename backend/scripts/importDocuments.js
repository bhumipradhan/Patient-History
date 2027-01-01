
const fs = require("fs");
const path = require("path");
const { PDFParse } = require("pdf-parse");
const db = require("../src/database/db");

const documentsDirectory = path.join(__dirname, "../documents");

const insertDocument = db.prepare(`
  INSERT INTO documents (
    filename,
    file_path,
    document_type,
    document_date,
    page_count,
    extraction_status,
    extracted_at
  )
  VALUES (?, ?, ?, ?, ?, 'completed', CURRENT_TIMESTAMP)
  ON CONFLICT(filename) DO UPDATE SET
    file_path = excluded.file_path,
    document_type = excluded.document_type,
    document_date = excluded.document_date,
    page_count = excluded.page_count,
    extraction_status = 'completed',
    extracted_at = CURRENT_TIMESTAMP
`);

const deleteOldPages = db.prepare(`
  DELETE FROM document_pages WHERE document_id = ?
`);

const insertPage = db.prepare(`
  INSERT INTO document_pages (
    document_id,
    page_number,
    extracted_text
  )
  VALUES (?, ?, ?)
`);

function getDocumentType(filename) {
  if (filename.includes("visit_note")) return "Visit Note";
  if (filename.includes("lab_report")) return "Lab Report";
  if (filename.includes("prescription")) return "Prescription";
  if (filename.includes("leaflet")) return "Educational Leaflet";
  if (filename.includes("discharge_summary")) return "Discharge Summary";
  if (filename.includes("eye_screening")) return "Eye Screening";
  if (filename.includes("vaccination_record")) return "Vaccination Record";

  return "Other";
}

function getDocumentDate(filename) {
  const match = filename.match(/\d{4}-\d{2}-\d{2}/);
  return match ? match[0] : null;
}

async function extractPages(filePath) {
  const buffer = fs.readFileSync(filePath);

  const parser = new PDFParse({
    data: new Uint8Array(buffer),
  });

  try {
    const result = await parser.getText();

    const pages = result.pages.map((page) => page.text);

    if (pages.length === 0) {
      throw new Error("No pages or text extracted from PDF.");
    }

    return pages;
  } finally {
    await parser.destroy();
  }
}

async function importDocuments() {
  const files = fs
    .readdirSync(documentsDirectory)
    .filter((file) => file.toLowerCase().endsWith(".pdf"))
    .sort();

  if (files.length === 0) {
    console.log("No PDF documents found.");
    return;
  }

  console.log(`Found ${files.length} PDF documents.\n`);

  let successful = 0;
  let failed = 0;

  for (const filename of files) {
    const fullPath = path.join(documentsDirectory, filename);

    try {
      console.log(`Importing: ${filename}`);

      const pages = await extractPages(fullPath);

      const saveDocument = db.transaction(() => {
        insertDocument.run(
          filename,
          path.relative(path.join(__dirname, ".."), fullPath),
          getDocumentType(filename),
          getDocumentDate(filename),
          pages.length
        );

        const document = db
          .prepare("SELECT id FROM documents WHERE filename = ?")
          .get(filename);

        deleteOldPages.run(document.id);

        pages.forEach((text, index) => {
          insertPage.run(document.id, index + 1, text);
        });
      });

      saveDocument();

      console.log(`  Imported ${pages.length} page(s).`);
      successful++;
    } catch (error) {
      console.error(`  Failed: ${error.message}`);
      failed++;
    }
  }

  console.log("\nImport summary");
  console.log("----------------");
  console.log(`Successful: ${successful}`);
  console.log(`Failed: ${failed}`);

  const totalDocuments = db
    .prepare("SELECT COUNT(*) AS total FROM documents")
    .get();

  const totalPages = db
    .prepare("SELECT COUNT(*) AS total FROM document_pages")
    .get();

  console.log(`Documents in database: ${totalDocuments.total}`);
  console.log(`Pages in database: ${totalPages.total}`);
}

importDocuments()
  .catch((error) => {
    console.error("Import process failed:", error);
    process.exitCode = 1;
  })
  .finally(() => {
    db.close();
  });
