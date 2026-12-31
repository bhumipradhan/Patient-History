
const API_URL = "http://localhost:5000/api";

export async function getHistory() {
  const response = await fetch(`${API_URL}/history`);
  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.message || "Failed to load history");
  }

  return result.data;
}

export async function addHistory(record) {
  const response = await fetch(`${API_URL}/history`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(record),
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.message || "Failed to add record");
  }

  return result.data;
}

export async function updateHistory(id, record) {
  const response = await fetch(`${API_URL}/history/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(record),
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.message || "Failed to update record");
  }

  return result;
}

export async function deleteHistory(id) {
  const response = await fetch(`${API_URL}/history/${id}`, {
    method: "DELETE",
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.message || "Failed to delete record");
  }

  return result;
}
