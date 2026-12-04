
import { useState, useEffect, useCallback } from "react";
import {
  ListTodo,
  Clock,
  CheckCircle,
  AlertCircle,
  ArrowRight,
} from "lucide-react";

import { getTaskStats, getTasks } from "../services/taskService";
import CreateTask from "../components/CreateTask";

function Dashboard({ onNavigate }) {
  const [stats, setStats] = useState({
    total_tasks: 0,
    pending_tasks: 0,
    completed_tasks: 0,
    failed_tasks: 0,
  });

  const [tasks, setTasks] = useState([]);
  const [tasksLoading, setTasksLoading] = useState(true);
  const [tasksError, setTasksError] = useState("");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch all tasks
  const fetchTasks = useCallback(async () => {
    try {
      setTasksError("");

      const data = await getTasks();
      setTasks(data);
    } catch (error) {
      setTasksError(error.message);
    } finally {
      setTasksLoading(false);
    }
  }, []);

  // Fetch dashboard statistics
  const fetchStats = useCallback(async () => {
    try {
      const data = await getTaskStats();
      setStats(data);
      setError("");
    } catch {
      setError("Unable to load dashboard statistics.");
    } finally {
      setLoading(false);
    }
  }, []);

  // Load data and refresh automatically
  useEffect(() => {
    const initialFetch = setTimeout(() => {
      fetchTasks();
      fetchStats();
    }, 0);

    const interval = setInterval(() => {
      fetchTasks();
      fetchStats();
    }, 2000);

    return () => {
      clearTimeout(initialFetch);
      clearInterval(interval);
    };
  }, [fetchTasks, fetchStats]);

  // Refresh after task creation
  const handleTaskCreated = () => {
    fetchTasks();
    fetchStats();
  };

  const statCards = [
    {
      title: "Total Tasks",
      value: stats.total_tasks,
      icon: ListTodo,
      color: "blue",
    },
    {
      title: "Pending Tasks",
      value: stats.pending_tasks,
      icon: Clock,
      color: "orange",
    },
    {
      title: "Completed Tasks",
      value: stats.completed_tasks,
      icon: CheckCircle,
      color: "green",
    },
    {
      title: "Failed Tasks",
      value: stats.failed_tasks,
      icon: AlertCircle,
      color: "red",
    },
  ];

  return (
    <div className="dashboard-page">
      {/* Dashboard Header */}
      <div className="dashboard-header">
        <div>
          <h2>Dashboard Overview</h2>
          <p>
            Monitor and manage your AI-powered task orchestration system.
          </p>
        </div>
      </div>

      {/* Statistics */}
      {error && <p className="error-message">{error}</p>}

      <div className="dashboard-stats-grid">
        {statCards.map((stat) => {
          const Icon = stat.icon;

          return (
            <div className="dashboard-stat-card" key={stat.title}>
              <div className={`dashboard-stat-icon ${stat.color}`}>
                <Icon size={21} />
              </div>

              <div className="dashboard-stat-info">
                <p>{stat.title}</p>
                <h3>{loading ? "..." : stat.value}</h3>
              </div>
            </div>
          );
        })}
      </div>

      {/* Create Task */}
      <section className="dashboard-create-section">
        <div className="dashboard-section-heading">
          <h3>Create a New Task</h3>
          <p>
            Submit a task and let the orchestration system assign it
            to the appropriate worker.
          </p>
        </div>

        <CreateTask onTaskCreated={handleTaskCreated} />
      </section>

      {/* Recent Activity */}
      <section className="dashboard-activity-section">
        <div className="dashboard-section-header">
          <div>
            <h3>Recent Activity</h3>
            <p>
              Track the latest tasks processed by your system.
            </p>
          </div>

          <button
            className="dashboard-view-all"
            onClick={() => onNavigate?.("Tasks")}
          >
            View All Tasks
            <ArrowRight size={16} />
          </button>
        </div>

        {tasksLoading ? (
          <p className="dashboard-message">Loading tasks...</p>
        ) : tasksError ? (
          <p className="error-message">{tasksError}</p>
        ) : tasks.length === 0 ? (
          <div className="dashboard-empty-state">
            <ListTodo size={30} />
            <h4>No tasks found</h4>
            <p>Create your first task to see activity here.</p>
          </div>
        ) : (
          <div className="dashboard-activity-list">
            {tasks.slice(0, 5).map((task) => (
              <div
                className="dashboard-activity-card"
                key={task.task_id}
              >
                <div className="dashboard-activity-main">
                  <h4>{task.description}</h4>
                  <p>Task ID: {task.task_id}</p>
                </div>

                <div className="dashboard-activity-details">
                  <span>
                    <strong>Priority:</strong> {task.priority}
                  </span>

                  <span>
                    <strong>Type:</strong> {task.task_type || "N/A"}
                  </span>

                  <span>
                    <strong>Worker:</strong>{" "}
                    {task.worker_name || "Unassigned"}
                  </span>

                  <span className={`task-status ${task.status}`}>
                    {task.status}
                  </span>
                </div>

                <div className="dashboard-activity-progress">
                  <div className="progress-bar">
                    <div
                      className="progress-fill"
                      style={{
                        width: `${task.progress || 0}%`,
                      }}
                    />
                  </div>

                  <span>{task.progress || 0}%</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default Dashboard;
