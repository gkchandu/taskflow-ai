
import { useState, useEffect, useCallback, useMemo } from "react";
import {
  Activity,
  CheckCircle,
  Clock,
  ListTodo,
  RefreshCw,
  TrendingUp,
  Users,
} from "lucide-react";

import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  LineChart,
  Line,
} from "recharts";

import { getTasks } from "../services/taskService";


const STATUS_COLORS = {
  completed: "#72B98A", // Soft green
  pending: "#D9AD62",   // Muted amber
  running: "#78A9D6",   // Soft blue
  failed: "#D98282",    // Muted red
};

const DATE_FILTERS = [
  { label: "Today", value: "today" },
  { label: "7 Days", value: "7days" },
  { label: "30 Days", value: "30days" },
  { label: "All Time", value: "all" },
];

function Analytics() {
  const [tasks, setTasks] = useState([]);
  const [dateFilter, setDateFilter] = useState("7days");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const fetchAnalytics = useCallback(async (manual = false) => {
    if (manual) setRefreshing(true);

    try {
      const data = await getTasks();
      setTasks(Array.isArray(data) ? data : []);
      setError("");
    } catch {
      setError("Unable to load analytics data. Please check your backend.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
  const initialFetch = setTimeout(() => {
    fetchAnalytics();
  }, 0);

  const interval = setInterval(() => {
    fetchAnalytics();
  }, 5000);

  return () => {
    clearTimeout(initialFetch);
    clearInterval(interval);
  };
}, [fetchAnalytics]);

  const filteredTasks = useMemo(() => {
    if (dateFilter === "all") return tasks;

    const now = new Date();

    return tasks.filter((task) => {
      if (!task.created_at) return false;

      const taskDate = new Date(task.created_at);

      if (Number.isNaN(taskDate.getTime())) return false;

      if (dateFilter === "today") {
        return taskDate.toDateString() === now.toDateString();
      }

      const days = dateFilter === "7days" ? 7 : 30;
      const cutoff = new Date(now);
      cutoff.setDate(now.getDate() - days + 1);
      cutoff.setHours(0, 0, 0, 0);

      return taskDate >= cutoff && taskDate <= now;
    });
  }, [tasks, dateFilter]);

  const analytics = useMemo(() => {
    const total = filteredTasks.length;

    const completed = filteredTasks.filter(
      (task) => task.status === "completed"
    ).length;

    const pending = filteredTasks.filter(
      (task) => task.status === "pending"
    ).length;

    const running = filteredTasks.filter(
      (task) => task.status === "running"
    ).length;

    const failed = filteredTasks.filter(
      (task) => task.status === "failed"
    ).length;

    const finished = completed + failed;
    const successRate = finished
      ? Math.round((completed / finished) * 100)
      : 0;

    const executionTimes = filteredTasks
      .map((task) => Number(task.execution_time))
      .filter((time) => Number.isFinite(time) && time > 0);

    const averageExecutionTime = executionTimes.length
      ? executionTimes.reduce((sum, time) => sum + time, 0) /
        executionTimes.length
      : 0;

    return {
      total,
      completed,
      pending,
      running,
      failed,
      successRate,
      averageExecutionTime,
    };
  }, [filteredTasks]);

  const statusData = [
    { name: "Completed", value: analytics.completed, color: STATUS_COLORS.completed },
    { name: "Pending", value: analytics.pending, color: STATUS_COLORS.pending },
    { name: "Running", value: analytics.running, color: STATUS_COLORS.running },
    { name: "Failed", value: analytics.failed, color: STATUS_COLORS.failed },
  ];

  const workerData = useMemo(() => {
    const workers = {};

    filteredTasks.forEach((task) => {
      const workerName = task.worker_name || "Unassigned";

      if (!workers[workerName]) {
        workers[workerName] = {
          name: workerName,
          total: 0,
          completed: 0,
          failed: 0,
        };
      }

      workers[workerName].total += 1;

      if (task.status === "completed") {
        workers[workerName].completed += 1;
      }

      if (task.status === "failed") {
        workers[workerName].failed += 1;
      }
    });

    return Object.values(workers)
      .sort((a, b) => b.total - a.total)
      .slice(0, 8);
  }, [filteredTasks]);

  const executionTrend = useMemo(() => {
    const grouped = {};

    filteredTasks.forEach((task) => {
      if (!task.created_at) return;

      const date = new Date(task.created_at);
      if (Number.isNaN(date.getTime())) return;

      const key = date.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
      });

      if (!grouped[key]) {
        grouped[key] = {
          date,
          label: key,
          tasks: 0,
          executionTotal: 0,
          executionCount: 0,
        };
      }

      grouped[key].tasks += 1;

      const executionTime = Number(task.execution_time);

      if (Number.isFinite(executionTime) && executionTime > 0) {
        grouped[key].executionTotal += executionTime;
        grouped[key].executionCount += 1;
      }
    });

    return Object.values(grouped)
      .sort((a, b) => a.date - b.date)
      .slice(-14)
      .map((item) => ({
        ...item,
        averageExecution:
          item.executionCount > 0
            ? Number((item.executionTotal / item.executionCount).toFixed(2))
            : 0,
      }));
  }, [filteredTasks]);

  const formatExecutionTime = (seconds) => {
    if (!seconds || !Number.isFinite(seconds)) return "0s";

    if (seconds >= 60) {
      const minutes = Math.floor(seconds / 60);
      const remainingSeconds = Math.round(seconds % 60);
      return `${minutes}m ${remainingSeconds}s`;
    }

    return `${seconds.toFixed(2)}s`;
  };

  const handleRefresh = () => {
    fetchAnalytics(true);
  };

  if (loading) {
    return (
      <div className="analytics-page">
        <div className="analytics-loading">
          <RefreshCw className="analytics-loading-icon" size={24} />
          <p>Loading analytics...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="analytics-page">
      <div className="analytics-header">
        <div>
          <h2>Analytics Dashboard</h2>
          <p>Monitor task performance and system activity.</p>
        </div>

        <button
          className="analytics-refresh-btn"
          onClick={handleRefresh}
          disabled={refreshing}
        >
          <RefreshCw
            size={16}
            className={refreshing ? "analytics-spinning" : ""}
          />
          {refreshing ? "Refreshing..." : "Refresh"}
        </button>
      </div>

      {error && <div className="analytics-error">{error}</div>}

      <div className="analytics-filter-row">
        <div className="analytics-filter-label">
          <Activity size={17} />
          <span>Time Period</span>
        </div>

        <div className="analytics-filter-buttons">
          {DATE_FILTERS.map((filter) => (
            <button
              key={filter.value}
              className={`analytics-filter-btn ${
                dateFilter === filter.value ? "active" : ""
              }`}
              onClick={() => setDateFilter(filter.value)}
            >
              {filter.label}
            </button>
          ))}
        </div>
      </div>

      <div className="analytics-stats-grid">
        <div className="analytics-stat-card">
          <div className="analytics-stat-icon total">
            <ListTodo size={21} />
          </div>
          <div>
            <p>Total Tasks</p>
            <h3>{analytics.total}</h3>
          </div>
        </div>

        <div className="analytics-stat-card">
          <div className="analytics-stat-icon completed">
            <CheckCircle size={21} />
          </div>
          <div>
            <p>Completed Tasks</p>
            <h3>{analytics.completed}</h3>
          </div>
        </div>

        <div className="analytics-stat-card">
          <div className="analytics-stat-icon success">
            <TrendingUp size={21} />
          </div>
          <div>
            <p>Success Rate</p>
            <h3>{analytics.successRate}%</h3>
          </div>
        </div>

        <div className="analytics-stat-card">
          <div className="analytics-stat-icon execution">
            <Clock size={21} />
          </div>
          <div>
            <p>Average Execution</p>
            <h3>{formatExecutionTime(analytics.averageExecutionTime)}</h3>
          </div>
        </div>
      </div>

      <div className="analytics-chart-grid">
        <section className="analytics-panel">
          <div className="analytics-panel-header">
            <div>
              <h3>Task Status Distribution</h3>
              <p>Breakdown of tasks by current status</p>
            </div>
          </div>

          {analytics.total === 0 ? (
            <div className="analytics-empty">No task data for this period.</div>
          ) : (
            <div className="analytics-chart-container">
              <ResponsiveContainer width="100%" height={280}>
                <PieChart>
                  <Pie
                    data={statusData.filter((item) => item.value > 0)}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="48%"
                    innerRadius={65}
                    outerRadius={100}
                    paddingAngle={3}
                  >
                    {statusData
                      .filter((item) => item.value > 0)
                      .map((item) => (
                        <Cell key={item.name} fill={item.color} />
                      ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </section>

        <section className="analytics-panel">
          <div className="analytics-panel-header">
            <div>
              <h3>Worker Performance</h3>
              <p>Tasks handled by each worker</p>
            </div>
            <Users size={19} />
          </div>

          {workerData.length === 0 ? (
            <div className="analytics-empty">No worker activity available.</div>
          ) : (
            <div className="analytics-chart-container">
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={workerData} margin={{ top: 10, right: 10, left: -15, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" />
                  <XAxis
                    dataKey="name"
                    tick={{ fill: "var(--text-secondary)", fontSize: 11 }}
                    axisLine={{ stroke: "var(--border-color)" }}
                    tickLine={false}
                  />
                  <YAxis
                    allowDecimals={false}
                    tick={{ fill: "var(--text-secondary)", fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="completed" name="Completed" fill="#72B98A" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="failed" name="Failed" fill="#D98282" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </section>

        <section className="analytics-panel analytics-wide-panel">
          <div className="analytics-panel-header">
            <div>
              <h3>Task Activity Trend</h3>
              <p>Tasks created over time</p>
            </div>
          </div>

          {executionTrend.length === 0 ? (
            <div className="analytics-empty">No task activity available.</div>
          ) : (
            <div className="analytics-chart-container">
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={executionTrend} margin={{ top: 10, right: 20, left: -15, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" />
                  <XAxis
                    dataKey="label"
                    tick={{ fill: "var(--text-secondary)", fontSize: 11 }}
                    axisLine={{ stroke: "var(--border-color)" }}
                    tickLine={false}
                  />
                  <YAxis
                    allowDecimals={false}
                    tick={{ fill: "var(--text-secondary)", fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip />
                  <Legend />
                  <Line
                    type="monotone"
                    dataKey="tasks"
                    name="Tasks Created"
                    stroke="#78A9D6"
                    strokeWidth={3}
                    dot={{ r: 4 }}
                    activeDot={{ r: 6 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </section>

<section className="analytics-panel analytics-wide-panel">
  <div className="analytics-panel-header">
    <div>
      <h3>Average Execution Time Trend</h3>
      <p>Average task execution time over time, in seconds</p>
    </div>
  </div>

  {executionTrend.length === 0 ? (
    <div className="analytics-empty">No execution data available.</div>
  ) : (
    <div className="analytics-chart-container">
      <ResponsiveContainer width="100%" height={280}>
        <LineChart data={executionTrend}>
          <CartesianGrid
            strokeDasharray="3 3"
            stroke="var(--border-color)"
          />
          <XAxis
            dataKey="label"
            tick={{ fill: "var(--text-secondary)", fontSize: 11 }}
            axisLine={{ stroke: "var(--border-color)" }}
            tickLine={false}
          />
          <YAxis
            tick={{ fill: "var(--text-secondary)", fontSize: 11 }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip />
          <Line
            type="monotone"
            dataKey="averageExecution"
            name="Average Execution (seconds)"
            stroke="#A895D5"
            strokeWidth={3}
            dot={{ r: 4 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )}
</section>
      </div>

      <section className="analytics-panel analytics-summary-panel">
        <div className="analytics-panel-header">
          <div>
            <h3>Performance Summary</h3>
            <p>Overview for the selected time period</p>
          </div>
        </div>

        <div className="analytics-summary-grid">
          <div className="analytics-summary-item">
            <span>Pending Tasks</span>
            <strong>{analytics.pending}</strong>
          </div>

          <div className="analytics-summary-item">
            <span>Currently Running</span>
            <strong>{analytics.running}</strong>
          </div>

          <div className="analytics-summary-item">
            <span>Failed Tasks</span>
            <strong>{analytics.failed}</strong>
          </div>

          <div className="analytics-summary-item">
            <span>Workers Involved</span>
            <strong>
              {new Set(
                filteredTasks
                  .map((task) => task.worker_name)
                  .filter(Boolean)
              ).size}
            </strong>
          </div>
        </div>
      </section>
    </div>
  );
}

export default Analytics;
