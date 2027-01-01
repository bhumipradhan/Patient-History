
const fs = require("fs");
const path = require("path");
const { PDFParse } = require("pdf-parse");

async function testPDF() {
  const filePath = path.join(
    __dirname,
    "documents",
    "02_lab_report_2026-02-10.pdf"
  );

  const buffer = fs.readFileSync(filePath);

  const parser = new PDFParse({
    data: new Uint8Array(buffer),
  });

  try {
    const result = await parser.getText();

    console.log("Total pages:", result.pages.length);

    result.pages.forEach((page, index) => {
      console.log(`\n--- Page ${index + 1} ---`);
      console.log(page.text);
    });
  } catch (error) {
    console.error("Extraction failed:", error);
  } finally {
    await parser.destroy();
  }
}

testPDF();
