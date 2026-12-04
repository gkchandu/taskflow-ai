
import { useState } from "react";
import { Send, Loader2 } from "lucide-react";
import { createTask } from "../services/taskService";

function CreateTask({ onTaskCreated }) {
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (event) => {
    event.preventDefault();

    setLoading(true);
    setMessage("");
    setError("");

    try {
      const newTask = await createTask(description);

      setMessage(
        `Task submitted successfully! Task ID: ${newTask.task_id}`
      );

      setDescription("");
      onTaskCreated();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="create-task-card">
      <div className="create-task-heading">
        <h3>Create New Task</h3>
        <p>Describe a task for your AI orchestration system.</p>
      </div>

      <form onSubmit={handleSubmit}>
        <label htmlFor="task-description">
          Task Description
        </label>

        <textarea
          id="task-description"
          placeholder="Example: Analyze the sales data and generate a report..."
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          minLength={5}
          maxLength={1000}
          required
          rows={4}
        />

        <div className="create-task-footer">
          <span>{description.length}/1000 characters</span>

          <button type="submit" disabled={loading}>
            {loading ? (
              <Loader2 size={17} />
            ) : (
              <Send size={17} />
            )}
            {loading ? "Submitting..." : "Submit Task"}
          </button>
        </div>
      </form>

      {message && <p className="success-message">{message}</p>}
      {error && <p className="error-message">{error}</p>}
    </div>
  );
}

export default CreateTask;
