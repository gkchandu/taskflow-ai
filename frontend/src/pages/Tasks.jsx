
import { useState, useEffect, useCallback } from "react";
import { Search, ChevronDown, ChevronUp } from "lucide-react";
import { getTasks } from "../services/taskService";

function Tasks() {
  const [tasks, setTasks] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [activeFilter, setActiveFilter] = useState("All");
  const [expandedTask, setExpandedTask] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch tasks
  const fetchTasks = useCallback(async () => {
    try {
      setError("");
      const data = await getTasks();
      setTasks(data);
    } catch (err) {
      setError(err.message || "Unable to load tasks.");
    } finally {
      setLoading(false);
    }
  }, []);

  // Initial fetch and automatic refresh
  useEffect(() => {
    const initialFetch = setTimeout(fetchTasks, 0);

    const interval = setInterval(fetchTasks, 2000);

    return () => {
      clearTimeout(initialFetch);
      clearInterval(interval);
    };
  }, [fetchTasks]);

  const formatDate = (date) => {
    if (!date) return "Not available";
    return new Date(date).toLocaleString();
  };

  const formatExecutionTime = (time) => {
    if (time === null || time === undefined) return "Not completed";
    return `${Number(time).toFixed(2)} seconds`;
  };

  const filteredTasks = tasks.filter((task) => {
    const search = searchTerm.toLowerCase();

    const matchesSearch =
      task.description?.toLowerCase().includes(search) ||
      task.task_id?.toLowerCase().includes(search);

    const matchesStatus =
      activeFilter === "All" ||
      task.status?.toLowerCase() === activeFilter.toLowerCase();

    return matchesSearch && matchesStatus;
  });

  const filters = ["All", "Pending", "Running", "Completed", "Failed"];

  return (
    <div className="tasks-page">
      <div className="dashboard-header">
        <div>
          <h2>Task Monitoring</h2>
          <p>
            View and monitor all tasks processed by your orchestration system.
          </p>
        </div>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-info">
            <p>Total Tasks</p>
            <h3>{tasks.length}</h3>
          </div>
        </div>
      </div>

      <div className="recent-tasks-section">
        <div className="section-header">
          <div>
            <h3>All Tasks</h3>
            <p>Monitor task execution and worker assignments.</p>
          </div>
        </div>

        <div className="task-search">
          <Search size={19} />
          <input
            type="text"
            placeholder="Search by task description or ID..."
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
          />
        </div>

        <div className="task-filters">
          {filters.map((filter) => (
            <button
              key={filter}
              className={`task-filter-btn ${
                activeFilter === filter ? "active" : ""
              }`}
              onClick={() => setActiveFilter(filter)}
            >
              {filter}
            </button>
          ))}
        </div>

        {loading ? (
          <p>Loading tasks...</p>
        ) : error ? (
          <p className="error-message">{error}</p>
        ) : filteredTasks.length === 0 ? (
          <p>
            {searchTerm || activeFilter !== "All"
              ? "No matching tasks found."
              : "No tasks found. Create your first task!"}
          </p>
        ) : (
          <div className="recent-tasks-list">
            {filteredTasks.map((task) => (
              <div className="recent-task-card" key={task.task_id}>
                <div className="task-main-info">
                  <h4>{task.description}</h4>
                  <p>Task ID: {task.task_id}</p>
                </div>

                <div className="task-details">
                  <span>
                    <strong>Priority: </strong>{task.priority}
                  </span>
                  <span>
                    <strong>Type: </strong>{task.task_type || "N/A"}
                  </span>
                  <span>
                    <strong>Worker: </strong>{task.worker_name || "Unassigned"}
                  </span>
                  <span className={`task-status ${task.status}`}>
                    {task.status}
                  </span>
                </div>

                <div className="task-progress">
                  <div className="progress-bar">
                    <div
                      className="progress-fill"
                      style={{ width: `${task.progress || 0}%` }}
                    />
                  </div>
                  <span>{task.progress || 0}%</span>
                </div>

                <button
                  className="task-details-toggle"
                  onClick={() =>
                    setExpandedTask(
                      expandedTask === task.task_id ? null : task.task_id
                    )
                  }
                >
                  {expandedTask === task.task_id ? (
                    <>
                      Hide Details <ChevronUp size={16} />
                    </>
                  ) : (
                    <>
                      View Details <ChevronDown size={16} />
                    </>
                  )}
                </button>

                {expandedTask === task.task_id && (
                  <div className="task-execution-details">
                    <h4>Execution Details</h4>

                    <div className="execution-details-grid">
                      <div>
                        <span>Worker Type</span>
                        <strong>{task.worker_type || "Not assigned"}</strong>
                      </div>

                      <div>
                        <span>Execution Time</span>
                        <strong>
                          {formatExecutionTime(task.execution_time)}
                        </strong>
                      </div>

                      <div>
                        <span>Created At</span>
                        <strong>{formatDate(task.created_at)}</strong>
                      </div>

                      <div>
                        <span>Started At</span>
                        <strong>{formatDate(task.started_at)}</strong>
                      </div>

                      <div>
                        <span>Completed At</span>
                        <strong>{formatDate(task.completed_at)}</strong>
                      </div>

                      <div>
                        <span>Last Heartbeat</span>
                        <strong>{formatDate(task.last_heartbeat)}</strong>
                      </div>
                    </div>

                    <div className="scheduling-reason">
                      <span>AI Scheduling Reason</span>
                      <p>
                        {task.scheduling_reason ||
                          "No scheduling reason available."}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default Tasks;
