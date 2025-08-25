# Voter Project (PDF → MongoDB → Search by Name)

A minimal full-stack project:
- **extract.js**: OCR your scanned voter register PDF to structured JSON (optional).
- **server.js**: Express + MongoDB API (search voters by name).
- **frontend/index.html**: Simple UI to search by name.

## Prerequisites
- Node.js 18+
- MongoDB (local) or MongoDB Atlas
- (Optional for OCR) Poppler utils (for `pdf-poppler`) and Tesseract OCR installed on your OS.

## Quick Start (without OCR)
1. **MongoDB**: start your DB locally or get an Atlas URI.
2. **Backend**
   ```bash
   cd backend
   npm install
   # If using local MongoDB, nothing to change.
   # If using Atlas, set MONGODB_URI below or in your shell.
   npm start
   ```
   The API runs at `http://localhost:5000`.

3. **Frontend**
   Open `frontend/index.html` in your browser (or use VS Code Live Server).
   - If accessing from another device in your LAN, replace `localhost` in `index.html` with your machine IP.

## API
- `GET /api/voters/:name` → returns an array of voter objects where `name` matches (case-insensitive).

## Optional: OCR your PDF (scanned register → JSON)
1. Put your PDF at the project root and name it `Sodepur.pdf` (or adjust the path in `extract.js`).
2. Install deps and run:
   ```bash
   cd backend
   npm install
   npm run extract
   ```
   - This will produce `raw.txt` and `voters.json` in `backend/`.
   - Review `raw.txt` and tweak the regex in `extract.js` if your layout differs.
   - To load JSON into MongoDB, you can add a small importer or POST them to `/api/voters` (left basic on purpose).

## Deploy (Netlify + Render + MongoDB Atlas)
- **Frontend**: drag `frontend` folder into Netlify → get a public URL.
- **Backend**: push `backend` to GitHub, then create a new **Render** Web Service → build: `npm install`, start: `node server.js`.
- **DB**: create a free cluster on MongoDB Atlas and update `MONGODB_URI` in `server.js` or via environment variables on Render.

## GitHub: Create and Push
```bash
# from the project root (voter-project/)
git init
git add .
git commit -m "Initial commit: voter search + OCR"
git branch -M main
# Create a GitHub repo first (empty). Then:
git remote add origin https://github.com/<your-username>/<your-repo>.git
git push -u origin main
```

