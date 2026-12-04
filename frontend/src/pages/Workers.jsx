
import { useState, useEffect, useCallback } from "react";
import {
  Users,
  Activity,
  CheckCircle,
  Clock,
  Server,
  HeartPulse,
  RefreshCw,
} from "lucide-react";

import { getWorkers } from "../services/workerService";

function formatDate(date) {
  if (!date) return "Not available";
  return new Date(date).toLocaleString();
}

function WorkerStatus({ status }) {
  return (
    <span className={`worker-status ${status}`}>
      <span className="worker-status-dot"></span>
      {status}
    </span>
  );
}

function Workers() {
  const [data, setData] = useState({
    summary: {
      total_workers: 0,
      online_workers: 0,
      busy_workers: 0,
      idle_workers: 0,
      offline_workers: 0,
    },
    workers: [],
    activity: [],
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshing, setRefreshing] = useState(false);

  const fetchWorkers = useCallback(async () => {
    try {
      setError("");

      const result = await getWorkers();
      setData(result);
    } catch (err) {
      setError(err.message || "Unable to load workers.");
    } finally {
      setLoading(false);
    }
  }, []);

  const handleRefresh = async () => {
    setRefreshing(true);

    try {
      await fetchWorkers();
    } finally {
      setRefreshing(false);
    }
  };

  useEffect(() => {
    const initialFetch = setTimeout(fetchWorkers, 0);
    const interval = setInterval(fetchWorkers, 2000);

    return () => {
      clearTimeout(initialFetch);
      clearInterval(interval);
    };
  }, [fetchWorkers]);

  return (
    <div className="workers-page">
      {/* Page Header */}
      <div className="dashboard-header">
        <div>
          <h2>Worker Monitoring</h2>
          <p>
            Monitor worker availability, execution status,
            heartbeat and assigned tasks.
          </p>
        </div>

        <button
          className="worker-refresh-btn"
          onClick={handleRefresh}
          disabled={refreshing}
        >
          <RefreshCw
            size={16}
            className={refreshing ? "refreshing-icon" : ""}
          />
          {refreshing ? "Refreshing..." : "Refresh"}
        </button>
      </div>

      {/* Worker Statistics */}
      <div className="worker-stats-grid">
        <div className="worker-stat-card">
          <div className="worker-stat-icon">
            <Users size={21} />
          </div>
          <div>
            <p>Total Workers</p>
            <h3>{data.summary.total_workers}</h3>
          </div>
        </div>

        <div className="worker-stat-card">
          <div className="worker-stat-icon online">
            <HeartPulse size={21} />
          </div>
          <div>
            <p>Online Workers</p>
            <h3>{data.summary.online_workers}</h3>
          </div>
        </div>

        <div className="worker-stat-card">
          <div className="worker-stat-icon busy">
            <Activity size={21} />
          </div>
          <div>
            <p>Busy Workers</p>
            <h3>{data.summary.busy_workers}</h3>
          </div>
        </div>

        <div className="worker-stat-card">
          <div className="worker-stat-icon idle">
            <CheckCircle size={21} />
          </div>
          <div>
            <p>Idle Workers</p>
            <h3>{data.summary.idle_workers}</h3>
          </div>
        </div>
      </div>

      {/* Error and Loading */}
      {loading ? (
        <p className="worker-message">Loading workers...</p>
      ) : error ? (
        <p className="error-message">{error}</p>
      ) : (
        <>
          {/* Worker List */}
          <section className="workers-section">
            <div className="workers-section-header">
              <div>
                <h3>Registered Workers</h3>
                <p>
                  Live status and task assignments of your workers.
                </p>
              </div>
            </div>

            {data.workers.length === 0 ? (
              <div className="worker-empty-state">
                <Server size={35} />
                <h3>No workers found</h3>
                <p>
                  Start your RQ worker processes to see them here.
                </p>
              </div>
            ) : (
              <div className="workers-grid">
                {data.workers.map((worker) => (
                  <div className="worker-card" key={worker.name}>
                    <div className="worker-card-header">
                      <div className="worker-identity">
                        <div className="worker-avatar">
                          <Server size={22} />
                        </div>

                        <div>
                          <h4>{worker.name}</h4>
                          <p>Distributed Worker</p>
                        </div>
                      </div>

                      <WorkerStatus status={worker.status} />
                    </div>

                    <div className="worker-card-stats">
                      <div>
                        <span>Assigned Tasks</span>
                        <strong>{worker.assigned_tasks_count}</strong>
                      </div>

                      <div>
                        <span>Completed</span>
                        <strong>{worker.completed_tasks}</strong>
                      </div>

                      <div>
                        <span>Running</span>
                        <strong>{worker.running_tasks}</strong>
                      </div>
                    </div>

                    <div className="worker-information">
                      <div>
                        <span>Availability</span>
                        <strong>
                          {worker.available ? "Available" : "Unavailable"}
                        </strong>
                      </div>

                      <div>
                        <span>Queue</span>
                        <strong>
                          {worker.queues.length
                            ? worker.queues.join(", ")
                            : "No queue"}
                        </strong>
                      </div>

                      <div>
                        <span>Current Job</span>
                        <strong>
                          {worker.current_job_id || "No active job"}
                        </strong>
                      </div>

                      <div>
                        <span>Last Heartbeat</span>
                        <strong>
                          {formatDate(worker.last_heartbeat)}
                        </strong>
                      </div>
                    </div>

                    {/* Assigned Tasks */}
                    <div className="worker-assigned-tasks">
                      <h5>Recently Assigned Tasks</h5>

                      {worker.assigned_tasks.length === 0 ? (
                        <p className="worker-no-tasks">
                          No tasks assigned yet.
                        </p>
                      ) : (
                        worker.assigned_tasks.slice(0, 5).map((task) => (
                          <div
                            className="worker-task-item"
                            key={task.task_id}
                          >
                            <div className="worker-task-info">
                              <strong>{task.description}</strong>
                              <span>
                                {task.status} · {task.progress}%
                              </span>
                            </div>

                            <div className="worker-task-progress">
                              <div
                                style={{
                                  width: `${task.progress}%`,
                                }}
                              />
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Recent Worker Activity */}
          <section className="workers-section">
            <div className="workers-section-header">
              <div>
                <h3>Recent Worker Activity</h3>
                <p>
                  Latest tasks processed by registered workers.
                </p>
              </div>
            </div>

            {data.activity.length === 0 ? (
              <div className="worker-empty-state">
                <Activity size={30} />
                <p>No worker activity available yet.</p>
              </div>
            ) : (
              <div className="worker-activity-list">
                {data.activity.map((item) => (
                  <div
                    className="worker-activity-item"
                    key={item.task_id}
                  >
                    <div className="activity-icon">
                      <Activity size={18} />
                    </div>

                    <div className="activity-content">
                      <strong>{item.description}</strong>

                      <p>
                        {item.worker_name} · {item.status}
                      </p>

                      <span>
                        Created: {formatDate(item.created_at)}
                      </span>
                    </div>

                    <div className="activity-execution">
                      <Clock size={15} />
                      {item.execution_time != null
                        ? `${Number(item.execution_time).toFixed(2)}s`
                        : "In progress"}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}

export default Workers;
