
import { useEffect, useState, useCallback } from "react";
import {
  FileText,
  Search,
  RefreshCw,
  Info,
  AlertTriangle,
  XCircle,
  Activity,
} from "lucide-react";

import {
  getSystemLogs,
  getSystemLogStats,
} from "../services/systemLogService";

function SystemLogs() {
  const [logs, setLogs] = useState([]);
  const [stats, setStats] = useState({
    total_logs: 0,
    info_logs: 0,
    warning_logs: 0,
    error_logs: 0,
  });

  const [level, setLevel] = useState("");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  // Fetch logs and statistics
  const fetchLogs = useCallback(async () => {
    setRefreshing(true);

    try {
      const [logData, statsData] = await Promise.all([
        getSystemLogs({
          level,
          search,
          limit: 100,
        }),
        getSystemLogStats(),
      ]);

      setLogs(logData.logs || []);
      setStats(statsData);
      setError("");
    } catch {
      setError("Unable to load system logs.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [level, search]);

  // Initial fetch and automatic refresh
  useEffect(() => {
    const initialFetch = setTimeout(fetchLogs, 0);

    const interval = setInterval(fetchLogs, 10000);

    return () => {
      clearTimeout(initialFetch);
      clearInterval(interval);
    };
  }, [fetchLogs]);

  const getLevelIcon = (logLevel) => {
    switch (String(logLevel).toUpperCase()) {
      case "ERROR":
        return <XCircle size={17} />;

      case "WARNING":
        return <AlertTriangle size={17} />;

      default:
        return <Info size={17} />;
    }
  };

  if (loading) {
    return (
      <div className="logs-message">
        Loading system logs...
      </div>
    );
  }

  return (
    <div className="system-logs-page">
      <div className="logs-header">
        <div>
          <h1>System Logs</h1>
          <p>
            Track system events, task execution and worker activity.
          </p>
        </div>

        <button
          className="logs-refresh"
          onClick={fetchLogs}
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
        <div className="logs-error">
          {error}
          <button onClick={fetchLogs}>Retry</button>
        </div>
      )}

      {/* Log Statistics */}
      <section className="logs-stats-grid">
        <div className="logs-stat-card">
          <Activity size={22} />
          <div>
            <p>Total Logs</p>
            <h2>{stats.total_logs}</h2>
          </div>
        </div>

        <div className="logs-stat-card">
          <Info size={22} />
          <div>
            <p>Info Logs</p>
            <h2>{stats.info_logs}</h2>
          </div>
        </div>

        <div className="logs-stat-card">
          <AlertTriangle size={22} />
          <div>
            <p>Warning Logs</p>
            <h2>{stats.warning_logs}</h2>
          </div>
        </div>

        <div className="logs-stat-card">
          <XCircle size={22} />
          <div>
            <p>Error Logs</p>
            <h2>{stats.error_logs}</h2>
          </div>
        </div>
      </section>

      {/* Filters */}
      <section className="logs-section">
        <div className="logs-toolbar">
          <div className="logs-title">
            <FileText size={20} />
            <h2>Event History</h2>
          </div>

          <div className="logs-filters">
            <select
              value={level}
              onChange={(event) => setLevel(event.target.value)}
            >
              <option value="">All Levels</option>
              <option value="INFO">Info</option>
              <option value="WARNING">Warning</option>
              <option value="ERROR">Error</option>
            </select>

            <div className="logs-search">
              <Search size={17} />
              <input
                type="text"
                placeholder="Search logs..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </div>
          </div>
        </div>

        {/* Logs Table */}
        <div className="logs-table-wrapper">
          <table className="logs-table">
            <thead>
              <tr>
                <th>Timestamp</th>
                <th>Level</th>
                <th>Event</th>
                <th>Message</th>
                <th>Task ID</th>
                <th>Worker</th>
              </tr>
            </thead>

            <tbody>
              {logs.length > 0 ? (
                logs.map((log) => (
                  <tr key={log.id}>
                    <td>
                      {new Date(log.timestamp).toLocaleString()}
                    </td>

                    <td>
                      <span
                        className={`log-level ${String(
                          log.level
                        ).toLowerCase()}`}
                      >
                        {getLevelIcon(log.level)}
                        {log.level}
                      </span>
                    </td>

                    <td>{log.event}</td>
                    <td>{log.message}</td>
                    <td>{log.task_id || "—"}</td>
                    <td>{log.worker_name || "—"}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6" className="logs-empty">
                    No logs found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <p className="logs-footer">
          Showing up to 100 logs. Automatically refreshed every 10 seconds.
        </p>
      </section>
    </div>
  );
}

export default SystemLogs;
