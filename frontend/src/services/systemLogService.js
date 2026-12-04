
const API_BASE_URL =
  import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";

// Fetch system logs with optional filters
export async function getSystemLogs(filters = {}) {
  const params = new URLSearchParams();

  Object.entries(filters).forEach(([key, value]) => {
    if (value !== "" && value !== null && value !== undefined) {
      params.append(key, value);
    }
  });

  const response = await fetch(
    `${API_BASE_URL}/system-logs/?${params.toString()}`
  );

  if (!response.ok) {
    throw new Error("Failed to fetch system logs");
  }

  return response.json();
}

// Fetch system log statistics
export async function getSystemLogStats() {
  const response = await fetch(
    `${API_BASE_URL}/system-logs/stats`
  );

  if (!response.ok) {
    throw new Error("Failed to fetch system log statistics");
  }

  return response.json();
}
