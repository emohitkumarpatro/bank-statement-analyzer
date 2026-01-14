# setup.md - Quick Start Guide

## Installation Commands

### Backend

```bash
cd backend
npm install --legacy-peer-deps
```

If `better-sqlite3` installation fails:

```bash
# Windows - Install build tools first
npm install --global windows-build-tools

# Then try again
npm install better-sqlite3 --build-from-source
```

### Frontend

```bash
cd frontend
npm install
```

## Environment Setup

Create `backend/.env`:

```
OPENAI_API_KEY=your-openai-api-key-here
PORT=5000
DATABASE_PATH=./database.sqlite
```

## Running the Application

### Terminal 1 - Backend

```bash
cd backend
npm start
```

### Terminal 2 - Frontend

```bash
cd frontend
npm run dev
```

Then open `http://localhost:5173` in your browser.

## Quick Test

1. Find a bank statement PDF or screenshot
2. Go to upload page
3. Drag and drop the file
4. Click "Upload & Analyze"
5. Wait for results

## Troubleshooting

**SQLite build errors?**

- Install Visual Studio Build Tools (Windows)
- Install Xcode Command Line Tools (Mac)
- Install build-essential (Linux)

**OpenAI errors?**

- Check your API key in `.env`
- Ensure you have credits/quota
- System will fallback to rule-based analysis if LLM fails

**OCR not extracting text?**

- Use clear, high-resolution scans
- Ensure PDF has text layer or use images
- Check console for detailed error messages
