
const API_BASE_URL =
  import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";

export async function getTaskStats() {
  const response = await fetch(`${API_BASE_URL}/tasks/stats`);

  if (!response.ok) {
    throw new Error("Failed to fetch task statistics");
  }

  return response.json();
}

export async function createTask(description) {
  const response = await fetch(`${API_BASE_URL}/tasks/`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      description: description,
    }),
  });

  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(
      errorData.detail || "Failed to create task"
    );
  }

  return response.json();
}

export async function getTasks() {
  const response = await fetch(`${API_BASE_URL}/tasks/`);

  if (!response.ok) {
    throw new Error("Failed to fetch tasks");
  }

  return response.json();
}
