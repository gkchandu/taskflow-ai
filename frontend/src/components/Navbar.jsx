
import { Sun, Moon, Bell, UserCircle } from "lucide-react";

function Navbar({ theme, toggleTheme }) {
  return (
    <header className="navbar">
      <div className="navbar-heading">
        <h1>Dashboard</h1>
        <p>Monitor and manage your AI-powered tasks.</p>
      </div>

      <div className="navbar-actions">
        <button className="icon-button" aria-label="Notifications">
          <Bell size={20} />
        </button>

        <button
          className="theme-toggle"
          onClick={toggleTheme}
          aria-label="Toggle theme"
        >
          {theme === "light" ? (
            <Moon size={20} />
          ) : (
            <Sun size={20} />
          )}
        </button>

        <div className="user-profile">
          <UserCircle size={28} />
          <div>
            <strong>Admin</strong>
            <span>Administrator</span>
          </div>
        </div>
      </div>
    </header>
  );
}

export default Navbar;
