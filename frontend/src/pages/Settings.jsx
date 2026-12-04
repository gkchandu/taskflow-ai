
import { useEffect, useState } from "react";
import {
  Sun,
  Moon,
  Bell,
  Info,
  Settings as SettingsIcon,
} from "lucide-react";

function Settings({ theme, setTheme }) {
  const [notifications, setNotifications] = useState(() => {
    const saved = localStorage.getItem("taskflow-notifications");

    return saved
      ? JSON.parse(saved)
      : {
          taskCompleted: true,
          taskFailed: true,
        };
  });

  useEffect(() => {
    localStorage.setItem(
      "taskflow-notifications",
      JSON.stringify(notifications)
    );
  }, [notifications]);

  const updateNotification = (key) => {
    setNotifications((current) => ({
      ...current,
      [key]: !current[key],
    }));
  };

  const applicationDetails = [
    { label: "Application", value: "TaskFlow AI" },
    { label: "Version", value: "1.0.0" },
    { label: "Frontend", value: "React + Vite" },
    { label: "Backend", value: "FastAPI" },
    { label: "AI Integration", value: "Google Gemini" },
    { label: "Orchestration", value: "LangGraph" },
    { label: "Task Queue", value: "Redis + RQ" },
    { label: "Persistence", value: "SQLAlchemy ORM" },
    { label: "Worker Architecture", value: "Distributed Workers" },
    { label: "UI Updates", value: "Automatic Polling" },
  ];

  return (
    <div className="settings-page">
      <div className="settings-header">
        <div>
          <h1>Settings</h1>
          <p>Manage your TaskFlow AI preferences.</p>
        </div>
        <SettingsIcon size={27} />
      </div>

      {/* Appearance */}
      <section className="settings-section">
        <div className="settings-section-heading">
          <Sun size={21} />
          <div>
            <h3>Appearance</h3>
            <p>Customize how TaskFlow AI looks.</p>
          </div>
        </div>

        <div className="settings-option">
          <div>
            <strong>Theme</strong>
            <p>Choose your preferred application theme.</p>
          </div>

          <div className="theme-options">
            <button
              className={`theme-option ${
                theme === "light" ? "active" : ""
              }`}
              onClick={() => setTheme("light")}
            >
              <Sun size={17} />
              Light
            </button>

            <button
              className={`theme-option ${
                theme === "dark" ? "active" : ""
              }`}
              onClick={() => setTheme("dark")}
            >
              <Moon size={17} />
              Dark
            </button>
          </div>
        </div>
      </section>

      {/* Notifications */}
      <section className="settings-section">
        <div className="settings-section-heading">
          <Bell size={21} />
          <div>
            <h3>Notification Preferences</h3>
            <p>
              Choose which task events you want to receive notifications for.
            </p>
          </div>
        </div>

        <div className="settings-option">
          <div>
            <strong>Task Completed</strong>
            <p>Preference for completed task notifications.</p>
          </div>

          <label className="settings-toggle">
            <input
              type="checkbox"
              checked={notifications.taskCompleted}
              onChange={() => updateNotification("taskCompleted")}
            />
            <span className="settings-toggle-slider"></span>
          </label>
        </div>

        <div className="settings-option">
          <div>
            <strong>Task Failed</strong>
            <p>Preference for failed task notifications.</p>
          </div>

          <label className="settings-toggle">
            <input
              type="checkbox"
              checked={notifications.taskFailed}
              onChange={() => updateNotification("taskFailed")}
            />
            <span className="settings-toggle-slider"></span>
          </label>
        </div>

        <p className="settings-note">
          These preferences are saved locally. Actual notification delivery
          can be integrated separately.
        </p>
      </section>

      {/* Application Information */}
      <section className="settings-section">
        <div className="settings-section-heading">
          <Info size={21} />
          <div>
            <h3>Application Information</h3>
            <p>
              Technology stack and architecture behind TaskFlow AI.
            </p>
          </div>
        </div>

        <div className="settings-information">
          {applicationDetails.map((item) => (
            <div key={item.label}>
              <span>{item.label}</span>
              <strong>{item.value}</strong>
            </div>
          ))}
        </div>

        <div className="settings-project-description">
  <strong>Project Description</strong>
  <p>
    <br />
    An AI-powered distributed task orchestration system that
    intelligently analyzes, schedules, distributes, and monitors
    tasks across multiple workers.
  </p>
</div>
      </section>
    </div>
  );
}

export default Settings;
