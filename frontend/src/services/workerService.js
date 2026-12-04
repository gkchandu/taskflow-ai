
const API_BASE_URL =
  import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";

export async function getWorkers() {
  const response = await fetch(`${API_BASE_URL}/workers/`);

  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(
      errorData.detail || "Failed to fetch worker information"
    );
  }

  return response.json();
}
