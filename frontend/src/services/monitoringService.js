
const API_BASE_URL =
  import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";

// Fetch system monitoring information
export async function getSystemMonitoring() {
  const response = await fetch(`${API_BASE_URL}/monitoring/`);

  if (!response.ok) {
    throw new Error("Failed to fetch system monitoring data");
  }

  return response.json();
}
