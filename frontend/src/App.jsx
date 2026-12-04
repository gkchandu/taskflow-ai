
import { useState, useEffect } from "react";

import Sidebar from "./components/Sidebar";
import Navbar from "./components/Navbar";

import Dashboard from "./pages/Dashboard";
import Tasks from "./pages/Tasks";
import Workers from "./pages/Workers";
import Analytics from "./pages/Analytics";
import Settings from "./pages/Settings";
import SystemMonitoring from "./pages/SystemMonitoring";
import SystemLogs from "./pages/SystemLogs";

import "./App.css";

function App() {
  const [theme, setTheme] = useState(
    () => localStorage.getItem("theme") || "light"
  );

  const [activePage, setActivePage] = useState("Dashboard");

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("theme", theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((currentTheme) =>
      currentTheme === "light" ? "dark" : "light"
    );
  };

  const renderPage = () => {
    switch (activePage) {
      case "Tasks":
        return <Tasks />;

      case "Workers":
        return <Workers />;

      case "Analytics":
        return <Analytics />;

      case "Settings":
        return <Settings theme={theme} setTheme={setTheme} />;

      case "System Monitoring":
        return <SystemMonitoring />;

      case "System Logs":
        return <SystemLogs />;

      case "Dashboard":
      default:
        return <Dashboard onNavigate={setActivePage} />;
    }
  };

  return (
    <div className="app-layout">
      <Sidebar
        activePage={activePage}
        setActivePage={setActivePage}
      />

      <div className="main-area">
        <Navbar
          theme={theme}
          toggleTheme={toggleTheme}
        />

        <main className="main-content">
          {renderPage()}
        </main>
      </div>
    </div>
  );
}

export default App;
