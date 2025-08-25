// backend/extract.js
// OCR scanned PDF -> text -> JSON
// Requires: 'poppler' utils installed on OS + Tesseract OCR installed
// If your PDF already has text (not scanned), consider 'pdf-parse' instead.

const fs = require("fs");
const path = require("path");
const { fromPath } = require("pdf-poppler");
const Tesseract = require("tesseract.js");

const INPUT_PDF = path.resolve(__dirname, "../Sodepur.pdf");
const OUT_DIR = path.resolve(__dirname, "./pages");

async function convertPdfToImages() {
  if (!fs.existsSync(INPUT_PDF)) {
    console.error("❌ PDF not found at", INPUT_PDF);
    process.exit(1);
  }
  fs.mkdirSync(OUT_DIR, { recursive: true });
  const opts = {
    format: "jpeg",
    out_dir: OUT_DIR,
    out_prefix: "page",
    page: null,
    // Set a higher dpi if needed for better OCR at cost of speed:
    // dpi: 200,
  };
  console.log("🖼️  Converting PDF pages to images ...");
  await fromPath(INPUT_PDF, opts);
  console.log("✅ PDF converted to images in ./backend/pages");
}

async function ocrAllPages() {
  const files = fs.readdirSync(OUT_DIR).filter(f => f.endsWith(".jpg") || f.endsWith(".jpeg") || f.endsWith(".png"));
  files.sort();
  let allText = "";

  for (const f of files) {
    const p = path.join(OUT_DIR, f);
    console.log("🔎 OCR:", f);
    const { data: { text } } = await Tesseract.recognize(p, "eng");
    allText += text + "\n";
  }

  fs.writeFileSync(path.join(__dirname, "raw.txt"), allText, "utf8");
  console.log("✅ OCR complete. raw.txt saved in backend/");
  return allText;
}

function parseVoters(text) {
  // ⚠️ Adjust this regex to match your data layout.
  // This pattern is intentionally permissive and may need tweaks after you inspect raw.txt.
  const regex = /ID:\s*([A-Z]{2}\/\d+\/\d+\/\d+)?[\s\S]*?Name:\s*([^\n]+)[\s\S]*?Age:\s*(\d{1,3})[\s\S]*?(?:Address|House No\.?):\s*([^\n]+)[\s\S]*?(?:Relative|Father|Mother|Husband|Wife|Guardian):\s*([^\n]+)?[\s\S]*?(?:Relation|Reln\.?):\s*([A-Za-z]+)?[\s\S]*?Gender:\s*(Male|Female|Other)[\s\S]*?(?:Part|Part No\.?):\s*(\d+)/g;

  const voters = [];
  let m;
  while ((m = regex.exec(text)) !== null) {
    voters.push({
      id: m[1] || undefined,
      name: (m[2] || "").trim(),
      age: m[3] ? parseInt(m[3]) : undefined,
      address: (m[4] || "").trim(),
      relative: (m[5] || "").trim() || undefined,
      relation: (m[6] || "").trim() || undefined,
      gender: m[7] || undefined,
      partNo: m[8] || undefined
    });
  }
  fs.writeFileSync(path.join(__dirname, "voters.json"), JSON.stringify(voters, null, 2), "utf8");
  console.log(`✅ Parsed ${voters.length} records -> backend/voters.json`);
  return voters;
}

(async () => {
  await convertPdfToImages();
  const text = await ocrAllPages();
  parseVoters(text);
})();
