
import { useCallback, useEffect, useState } from "react";
import {
  Activity,
  Server,
  Database,
  ListTodo,
  Users,
  CheckCircle,
  Clock,
  AlertCircle,
  RefreshCw,
} from "lucide-react";

import { getSystemMonitoring } from "../services/monitoringService";

// Determine status color
const statusColor = (status) => {
  if (
    ["healthy", "connected", "running", "available", "idle"].includes(
      String(status).toLowerCase()
    )
  ) {
    return "success";
  }

  if (
    ["degraded", "busy", "suspended"].includes(
      String(status).toLowerCase()
    )
  ) {
    return "warning";
  }

  return "danger";
};

// Reusable status badge
const StatusBadge = ({ status }) => (
  <span className={`monitor-status ${statusColor(status)}`}>
    <span className="status-dot"></span>
    {status}
  </span>
);

// Reusable metric card
const MetricCard = ({ title, value, icon: Icon, description }) => (
  <div className="monitor-card">
    <div className="monitor-card-top">
      <div>
        <p className="monitor-card-title">{title}</p>
        <h2>{value ?? 0}</h2>
        <span className="monitor-card-description">
          {description}
        </span>
      </div>

      <div className="monitor-card-icon">
        <Icon size={22} />
      </div>
    </div>
  </div>
);

function SystemMonitoring() {
  const [monitoring, setMonitoring] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshing, setRefreshing] = useState(false);

  // Fetch monitoring data
  const fetchMonitoring = useCallback(async () => {
    setRefreshing(true);

    try {
      const data = await getSystemMonitoring();
      setMonitoring(data);
      setError("");
    } catch {
      setError("Unable to load system monitoring data.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  // Initial fetch and automatic refresh
  useEffect(() => {
    const initialFetch = setTimeout(fetchMonitoring, 0);

    const interval = setInterval(fetchMonitoring, 5000);

    return () => {
      clearTimeout(initialFetch);
      clearInterval(interval);
    };
  }, [fetchMonitoring]);

  if (loading) {
    return (
      <div className="monitor-message">
        Loading system monitoring data...
      </div>
    );
  }

  if (error && !monitoring) {
    return (
      <div className="monitor-error">
        <AlertCircle size={20} />
        <span>{error}</span>
        <button onClick={fetchMonitoring}>
          Retry
        </button>
      </div>
    );
  }

  if (!monitoring) return null;

  const { services, queue, workers, tasks } = monitoring;

  return (
    <div className="monitoring-page">

      {/* Page Header */}
      <div className="monitoring-header">
        <div>
          <h1>System Monitoring</h1>
          <p>
            Monitor system health, services, workers and task execution.
          </p>
        </div>

        <button
          className="monitor-refresh"
          onClick={fetchMonitoring}
          disabled={refreshing}
        >
          <RefreshCw
            size={16}
            className={refreshing ? "refresh-spinning" : ""}
          />
          {refreshing ? "Refreshing..." : "Refresh"}
        </button>
      </div>

      {error && (
        <div className="monitor-error">
          {error} Showing the last available data.
        </div>
      )}

      {/* Overall System Health */}
      <div className="monitor-health-card">
        <div className="monitor-health-icon">
          <Activity size={25} />
        </div>

        <div>
          <p>Overall System Health</p>
          <h2>
            <StatusBadge status={monitoring.system_status} />
          </h2>
          <span>
            Last updated:{" "}
            {new Date(monitoring.timestamp).toLocaleString()}
          </span>
        </div>
      </div>

      {/* Service Status */}
      <section className="monitor-section">
        <h2>Service Status</h2>

        <div className="monitor-grid monitor-grid-3">
          <div className="monitor-service-card">
            <Server size={22} />
            <div>
              <h3>Backend API</h3>
              <StatusBadge status={services.backend} />
            </div>
          </div>

          <div className="monitor-service-card">
            <Database size={22} />
            <div>
              <h3>Redis</h3>
              <StatusBadge status={services.redis} />
            </div>
          </div>

          <div className="monitor-service-card">
            <ListTodo size={22} />
            <div>
              <h3>Task Queue</h3>
              <StatusBadge status={services.task_queue} />
            </div>
          </div>
        </div>
      </section>

      {/* Queue and Worker Metrics */}
      <section className="monitor-section">
        <h2>Queue & Worker Statistics</h2>

        <div className="monitor-grid monitor-grid-4">
          <MetricCard
            title="Queued Tasks"
            value={queue.queued_tasks}
            icon={Clock}
            description="Waiting for execution"
          />

          <MetricCard
            title="Total Workers"
            value={workers.total}
            icon={Users}
            description="Registered workers"
          />

          <MetricCard
            title="Online Workers"
            value={workers.online}
            icon={CheckCircle}
            description="Active workers"
          />

          <MetricCard
            title="Busy Workers"
            value={workers.busy}
            icon={Activity}
            description="Executing tasks"
          />
        </div>

        <div className="monitor-grid monitor-grid-2 monitor-worker-stats">
          <MetricCard
            title="Idle Workers"
            value={workers.idle}
            icon={CheckCircle}
            description="Available for tasks"
          />

          <MetricCard
            title="Offline Workers"
            value={workers.offline}
            icon={AlertCircle}
            description="Not responding"
          />
        </div>
      </section>

      {/* Worker Details */}
      <section className="monitor-section">
        <h2>Worker Details</h2>

        <div className="monitor-table-wrapper">
          <table className="monitor-table">
            <thead>
              <tr>
                <th>Worker Name</th>
                <th>Status</th>
                <th>Last Heartbeat</th>
              </tr>
            </thead>

            <tbody>
              {workers.details.length > 0 ? (
                workers.details.map((worker) => (
                  <tr key={worker.name}>
                    <td>{worker.name}</td>
                    <td>
                      <StatusBadge status={worker.status} />
                    </td>
                    <td>
                      {worker.last_heartbeat
                        ? new Date(
                            worker.last_heartbeat
                          ).toLocaleString()
                        : "Not available"}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="3" className="monitor-empty">
                    No workers registered.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Task Statistics */}
      <section className="monitor-section">
        <h2>Task Statistics</h2>

        <div className="monitor-grid monitor-grid-3">
          <MetricCard
            title="Total Tasks"
            value={tasks.total}
            icon={ListTodo}
            description="All submitted tasks"
          />

          <MetricCard
            title="Pending Tasks"
            value={tasks.pending}
            icon={Clock}
            description="Waiting for workers"
          />

          <MetricCard
            title="Running Tasks"
            value={tasks.running}
            icon={Activity}
            description="Currently executing"
          />

          <MetricCard
            title="Completed Tasks"
            value={tasks.completed}
            icon={CheckCircle}
            description="Successfully completed"
          />

          <MetricCard
            title="Failed Tasks"
            value={tasks.failed}
            icon={AlertCircle}
            description="Execution failures"
          />

          <MetricCard
            title="Retrying Tasks"
            value={tasks.retrying}
            icon={RefreshCw}
            description="Waiting for retry"
          />
        </div>
      </section>

    </div>
  );
}

export default SystemMonitoring;
