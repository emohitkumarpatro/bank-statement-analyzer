import Tesseract from "tesseract.js";
import pdf from "pdf-parse";
import fs from "fs/promises";
import { exec } from "child_process";
import path from "path";
import { fileURLToPath } from "url";

/**
 * Extract text from PDF or image file using OCR
 */
export async function extractText(filePath) {
  try {
    const fileBuffer = await fs.readFile(filePath);
    const fileExt = filePath.toLowerCase().split(".").pop();

    // For PDF files, try pdf-parse first (fastest)
    if (fileExt === "pdf") {
      try {
        const pdfData = await pdf(fileBuffer);
        // Only accept if we got a decent amount of text (handling scanned PDFs that might return minimal garbage)
        if (pdfData.text && pdfData.text.trim().length > 50) {
          // Also check if the text looks like valid characters and not just empty lines
          const cleanText = pdfData.text.replace(/\s/g, "");
          if (cleanText.length > 20) {
            console.log("PDF text extraction successful with pdf-parse");
            return pdfData.text;
          }
        }
        console.log(
          "PDF parsed but insufficient text content. Likely scanned PDF."
        );
      } catch (error) {
        console.log("PDF parsing failed, falling back to OCR:", error.message);
      }

      // If we reach here, PDF parsing failed or meaningful text wasn't found.
      // Use Python script to convert PDF to images, then OCR the images.
      try {
        console.log("Attempting PDF to Image conversion via Python...");
        const imageFiles = await convertPdfToImages(filePath);

        let fullText = "";
        for (const imagePath of imageFiles) {
          const text = await recognizeImage(imagePath);
          fullText += text + "\n";

          // Clean up image file
          try {
            await fs.unlink(imagePath);
          } catch (e) {
            console.error("Failed to delete temp image:", e.message);
          }
        }
        return fullText;
      } catch (pythonError) {
        console.error("Python PDF conversion failed:", pythonError);
        // Fallthrough to try Tesseract on the file directly (unlikely to work for PDF but legacy fallback)
      }
    }

    // For images or if PDF parsing failed/bypassed
    return await recognizeImage(filePath);
  } catch (error) {
    throw new Error(`OCR extraction failed: ${error.message}`);
  }
}

async function recognizeImage(filePath) {
  const result = await Tesseract.recognize(filePath, "eng", {
    logger: (m) => {
      if (m.status === "recognizing text") {
        // Reduce log spam
        if (Math.random() > 0.9)
          console.log(`OCR Progress: ${Math.round(m.progress * 100)}%`);
      }
    },
  });
  return result.data.text;
}

// Get current directory
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.join(__dirname, "..");

function convertPdfToImages(filePath) {
  return new Promise((resolve, reject) => {
    const pythonScript = path.join(projectRoot, "utils", "pdf_converter.py");
    console.log(`[OCR] Python script path: ${pythonScript}`);
    console.log(`[OCR] PDF path to convert: ${filePath}`);

    // Check if python script exists
    fs.stat(pythonScript).catch((err) => {
      console.error(`[OCR] Python script NOT FOUND at: ${pythonScript}`);
    });

    const command = `python "${pythonScript}" "${filePath}"`;

    exec(command, (error, stdout, stderr) => {
      if (error) {
        console.error(`[OCR] Python exec error: ${error.message}`);
        console.error(`[OCR] Python stderr: ${stderr}`);
        reject(error);
        return;
      }
      try {
        console.log(`[OCR] Python stdout: ${stdout}`);
        const result = JSON.parse(stdout);
        if (result.error) {
          reject(new Error(result.error));
        } else {
          resolve(result.files);
        }
      } catch (e) {
        console.error(
          `[OCR] Failed to parse Python output. Raw stdout: ${stdout}`
        );
        reject(new Error(`Failed to parse Python output: ${stdout}`));
      }
    });
  });
}

/**
 * Parse transactions from extracted text
 * This is a basic parser - you may need to customize for specific bank formats
 */
import { parseTransactionsWithGPT } from "./gptParserService.js";

export function parseTransactionsRegex(text) {
  const transactions = [];
  const lines = text
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);

  for (const line of lines) {
    const match = line.match(/^([A-Za-z\s\-]+?)\s*([\d,]+\.\d{2})/);
    if (!match) continue;

    const description = match[1].trim();
    const amount = parseFloat(match[2].replace(/,/g, ""));
    if (isNaN(amount)) continue;

    const isCredit = /credit|deposit|transfer in/i.test(description);

    transactions.push({
      date: null,
      description,
      amount,
      type: isCredit ? "credit" : "debit",
      category: categorizeTransaction(description),
    });
  }

  return transactions;
}

export async function parseTransactionsHybrid(text) {
  const regexTx = parseTransactionsRegex(text);

  if (regexTx.length >= 3) {
    console.log("✅ Parsed using regex");
    return regexTx;
  }

  console.log("🤖 Falling back to GPT parsing");
  const gptTx = await parseTransactionsWithGPT(text);

  if (!Array.isArray(gptTx) || gptTx.length === 0) {
    throw new Error("GPT failed to parse transactions");
  }

  return gptTx;
}

/**
 * Alternative parsing method for different statement formats
 */
function parseTransactionsAlternative(text) {
  const transactions = [];
  const lines = text.split("\n");

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();

    // Look for date patterns
    const dateMatch = line.match(/(\d{1,2}[\/\-]\d{1,2}[\/\-]\d{2,4})/);
    if (dateMatch) {
      // Look for amount in the same line or next few lines
      const contextLines = lines.slice(i, i + 3).join(" ");
      const amountMatch = contextLines.match(/([\-\+]?\$?\s*[\d,]+\.\d{2})/);

      if (amountMatch) {
        const cleanAmount = amountMatch[1].replace(/[\$,\s]/g, "");
        const amount = Math.abs(parseFloat(cleanAmount));

        if (!isNaN(amount) && amount > 0) {
          const description = line
            .replace(dateMatch[0], "")
            .replace(amountMatch[0], "")
            .trim();

          if (description.length > 2) {
            transactions.push({
              date: normalizeDate(dateMatch[1]),
              description,
              amount,
              type: cleanAmount.startsWith("-") ? "debit" : "credit",
              category: categorizeTransaction(description),
            });
          }
        }
      }
    }
  }

  return transactions;
}

/**
 * Normalize date to YYYY-MM-DD format
 */
function normalizeDate(dateStr) {
  const parts = dateStr.split(/[\/\-]/);

  if (parts.length === 3) {
    let [month, day, year] = parts;

    // Handle 2-digit year
    if (year.length === 2) {
      year = "20" + year;
    }

    // Ensure 2-digit month and day
    month = month.padStart(2, "0");
    day = day.padStart(2, "0");

    return `${year}-${month}-${day}`;
  }

  return dateStr;
}

/**
 * Categorize transaction based on description
 */
function categorizeTransaction(description) {
  const desc = description.toLowerCase();

  if (
    desc.includes("salary") ||
    desc.includes("payroll") ||
    desc.includes("wage")
  ) {
    return "Income";
  } else if (desc.includes("rent") || desc.includes("mortgage")) {
    return "Housing";
  } else if (
    desc.includes("grocery") ||
    desc.includes("food") ||
    desc.includes("restaurant")
  ) {
    return "Food & Groceries";
  } else if (
    desc.includes("utility") ||
    desc.includes("electric") ||
    desc.includes("water") ||
    desc.includes("gas")
  ) {
    return "Utilities";
  } else if (
    desc.includes("amazon") ||
    desc.includes("shopping") ||
    desc.includes("store")
  ) {
    return "Shopping";
  } else if (
    desc.includes("transfer") ||
    desc.includes("atm") ||
    desc.includes("withdrawal")
  ) {
    return "Transfer/ATM";
  } else if (desc.includes("insurance")) {
    return "Insurance";
  } else if (desc.includes("loan") || desc.includes("payment")) {
    return "Loan/Payment";
  } else {
    return "Other";
  }
}
