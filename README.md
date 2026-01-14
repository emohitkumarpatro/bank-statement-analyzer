# Bank Statement Analyzer 🏦

AI-powered bank statement analysis tool with OCR extraction, anomaly detection, and transaction comparison across multiple months.

## Features

- 📄 **OCR Processing**: Automatically extract transactions from PDF or image bank statements
- 🤖 **AI Anomaly Detection**: LLM-powered analysis to detect suspicious activities
- 📊 **Detailed Analytics**: Track income, expenses, and transaction patterns
- 🔄 **Multi-Month Comparison**: Compare statements to identify trends and recurring transactions
- 💾 **Local Storage**: All data stored securely in a local SQLite database
- 🎨 **Modern UI**: Beautiful dark-themed interface with glassmorphism effects

## Prerequisites

- Node.js (v18 or higher)
- npm
- OpenAI API key (for LLM analysis)

## Installation

### Backend Setup

1. Navigate to the backend directory:

```bash
cd backend
```

2. Install dependencies:

```bash
npm install
```

3. Create a `.env` file:

```bash
cp .env.example .env
```

4. Edit `.env` and add your OpenAI API key:

```
OPENAI_API_KEY=your_api_key_here
PORT=5000
DATABASE_PATH=.mongodb-path
```

5. Start the backend server:

```bash
npm start
```

The backend will run on `http://localhost:5000`

### Frontend Setup

1. Navigate to the frontend directory:

```bash
cd frontend
```

2. Install dependencies:

```bash
npm install
```

3. Start the development server:

```bash
npm run dev
```

The frontend will run on `http://localhost:5173`

## Usage

### Upload a Statement

1. Click "Upload" in the navigation
2. Drag and drop your bank statement (PDF or image) or click to browse
3. Click "Upload & Analyze"
4. Wait for OCR processing and AI analysis (30-60 seconds)
5. View the detailed analysis results

### View Statements

1. Click "Statements" in the navigation
2. View all uploaded statements with summary statistics
3. Click "View Details" to see full transaction breakdown
4. Suspicious transactions are highlighted with warnings

### Compare Statements

1. Upload at least 2 monthly statements
2. Click "Compare Statements" in the navigation
3. Select the statements you want to compare
4. Click "Compare" to view:
   - Month-over-month changes
   - Recurring transactions
   - Category breakdown
   - Anomaly detection across months
   - Unified transaction view

## API Documentation

### Endpoints

#### Upload Statement

```
POST /api/upload
Content-Type: multipart/form-data

Body: { statement: <file> }

Response: {
  success: true,
  statement: { id, filename, month, year, transaction_count },
  analysis: { overall_status, summary, ... },
  transactions: [...]
}
```

#### Get All Statements

```
GET /api/statements

Response: {
  statements: [...]
}
```

#### Get Statement Details

```
GET /api/statements/:id

Response: {
  statement: {...}
}
```

#### Get Transactions

```
GET /api/statements/:id/transactions

Response: {
  statement: {...},
  transactions: [...]
}
```

#### Compare Statements

```
POST /api/compare
Content-Type: application/json

Body: {
  statementIds: [1, 2, 3]
}

Response: {
  success: true,
  comparison: {
    statements: [...],
    month_over_month: [...],
    recurring_transactions: [...],
    category_breakdown: [...],
    anomalies: [...],
    all_transactions: [...]
  }
}
```

#### Delete Statement

```
DELETE /api/statements/:id

Response: {
  success: true,
  message: "Statement deleted"
}
```

## Technology Stack

### Backend

- **Node.js** + **Express.js**: Web server
- **Tesseract.js**: OCR processing
- **OpenAI GPT-4o-mini**: Anomaly detection and analysis
- **SQLite** (better-sqlite3): Local database
- **pdf-parse**: PDF text extraction
- **Multer**: File upload handling

### Frontend

- **React** + **Vite**: UI framework and build tool
- **React Router**: Client-side routing
- **Fetch API**: HTTP requests
- **Modern CSS**: Custom design system with dark theme

## Project Structure

```
bank-statement-analyzer/
├── backend/
│   ├── services/
│   │   ├── ocrService.js          # OCR and text extraction
│   │   ├── analysisService.js     # LLM analysis
│   │   └── comparisonService.js   # Statement comparison
│   ├── routes/
│   │   ├── upload.js              # Upload endpoint
│   │   ├── statements.js          # Statement CRUD
│   │   └── compare.js             # Comparison endpoint
│   ├── database.js                # SQLite setup
│   ├── server.js                  # Express server
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Upload.jsx         # File upload
│   │   │   ├── StatementList.jsx  # Statements grid
│   │   │   ├── StatementDetail.jsx # Single statement view
│   │   │   ├── TransactionTable.jsx # Transaction display
│   │   │   └── Compare.jsx         # Comparison view
│   │   ├── services/
│   │   │   └── api.js             # API client
│   │   ├── App.jsx                # Main app
│   │   └── App.css                # Styles
│   └── package.json
└── README.md
```

## Sample Bank Statement Format

The OCR parser works best with statements that have this format:

```
Date        Description              Amount
01/15/2024  SALARY DEPOSIT          +$5,000.00
01/16/2024  GROCERY STORE           -$150.25
01/17/2024  ELECTRIC COMPANY        -$125.00
01/18/2024  ATM WITHDRAWAL          -$200.00
```

For best results:

- Use clear, high-resolution scans
- Ensure text is not rotated or skewed
- PDF format is preferred over images

## Troubleshooting

### OCR Not Extracting Text

- Ensure the document is clear and readable
- Try converting image to PDF
- Check that Tesseract.js is installed correctly

### LLM Analysis Failing

- Verify your OpenAI API key is correct
- Check your API quota/billing
- The system will fall back to rule-based analysis if LLM fails

### Database Errors

- Delete `database.sqlite` to reset the database
- Ensure you have write permissions in the backend directory

## Future Enhancements

- [ ] Support for multiple bank statement formats
- [ ] Export reports to PDF
- [ ] Data visualization charts
- [ ] Budget tracking and alerts
- [ ] Multi-user support with authentication
- [ ] Cloud storage integration

## License

MIT

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.
