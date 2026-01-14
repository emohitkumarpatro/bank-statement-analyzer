import OpenAI from "openai";

const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

function safeJsonParse(raw) {
  const cleaned = raw
    .replace(/```json/gi, "")
    .replace(/```/g, "")
    .trim();

  const start = cleaned.indexOf("{");
  const end = cleaned.lastIndexOf("}");

  if (start === -1 || end === -1) {
    throw new Error("GPT response does not contain JSON");
  }

  return JSON.parse(cleaned.slice(start, end + 1));
}

export async function parseTransactionsWithGPT(rawText) {
  const prompt = `
You are a financial data parser.

Return ONLY valid JSON. Do NOT include explanations or markdown.

Extract ALL bank transactions.

Rules:
- Date format: YYYY-MM-DD or null
- Amount: number (no commas)
- Type: "credit" or "debit"
- Category: one of [Income, Utilities, Food, Shopping, Insurance, Transfer, Loan, Other]

Text:
"""
${rawText}
"""

Return exactly:
{
  "transactions": [
    {
      "date": null,
      "description": "",
      "amount": 0,
      "type": "",
      "category": ""
    }
  ]
}
`;

  const response = await client.chat.completions.create({
    model: "gpt-4o-mini",
    messages: [{ role: "user", content: prompt }],
    temperature: 0,
  });

  const content = response.choices[0].message.content;

  const parsed = safeJsonParse(content);

  if (!parsed.transactions || !Array.isArray(parsed.transactions)) {
    throw new Error("GPT JSON missing transactions array");
  }

  return parsed.transactions;
}
