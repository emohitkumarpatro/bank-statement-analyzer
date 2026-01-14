const API_BASE_URL = "http://localhost:5001/api";

// Upload bank statement
export async function uploadStatement(file, onProgress) {
  const formData = new FormData();
  formData.append("statement", file);

  const response = await fetch(`${API_BASE_URL}/upload`, {
    method: "POST",
    body: formData,
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || "Upload failed");
  }

  return response.json();
}

// Get all statements
export async function getStatements() {
  const response = await fetch(`${API_BASE_URL}/statements`);

  if (!response.ok) {
    throw new Error("Failed to fetch statements");
  }

  return response.json();
}

// Get statement details
export async function getStatement(id) {
  const response = await fetch(`${API_BASE_URL}/statements/${id}`);

  if (!response.ok) {
    throw new Error("Failed to fetch statement");
  }

  return response.json();
}

// Get transactions for a statement
export async function getTransactions(id) {
  const response = await fetch(`${API_BASE_URL}/statements/${id}/transactions`);

  if (!response.ok) {
    throw new Error("Failed to fetch transactions");
  }

  return response.json();
}

// Compare multiple statements
export async function compareStatements(statementIds) {
  const response = await fetch(`${API_BASE_URL}/compare`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ statementIds }),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || "Comparison failed");
  }

  return response.json();
}

// Delete statement
export async function deleteStatement(id) {
  const response = await fetch(`${API_BASE_URL}/statements/${id}`, {
    method: "DELETE",
  });

  if (!response.ok) {
    throw new Error("Failed to delete statement");
  }

  return response.json();
}
