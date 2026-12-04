
import {
  LayoutDashboard,
  ListTodo,
  Users,
  ChartNoAxesCombined,
  Settings,
  Workflow,
  Activity,
  FileText,
} from "lucide-react";

const menuItems = [
  { name: "Dashboard", icon: LayoutDashboard },
  { name: "Tasks", icon: ListTodo },
  { name: "Workers", icon: Users },
  { name: "Analytics", icon: ChartNoAxesCombined },
  { name: "System Monitoring", icon: Activity },
  { name: "System Logs", icon: FileText },
  { name: "Settings", icon: Settings },
];

function Sidebar({ activePage, setActivePage }) {
  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <Workflow size={27} />
        <h2>TaskFlow AI</h2>
      </div>

      <p className="sidebar-label">WORKSPACE</p>

      <nav>
        {menuItems.map((item) => {
          const Icon = item.icon;

          return (
            <button
              className={`sidebar-link ${
                activePage === item.name ? "active" : ""
              }`}
              key={item.name}
              onClick={() => setActivePage(item.name)}
            >
              <Icon size={19} />
              <span>{item.name}</span>
            </button>
          );
        })}
      </nav>
    </aside>
  );
}

export default Sidebar;
