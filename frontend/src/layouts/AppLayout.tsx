import { NavLink, Outlet } from "react-router-dom";

import { useAuth } from "../context/AuthContext";

type UserRole = "ADMIN" | "SALES" | "WAREHOUSE" | "ACCOUNTS";

interface NavigationItem {
  label: string;
  path: string;
  roles: UserRole[];
}

const navigationItems: NavigationItem[] = [
  {
    label: "Dashboard",
    path: "/dashboard",
    roles: ["ADMIN", "SALES", "WAREHOUSE", "ACCOUNTS"],
  },
  {
    label: "Customers",
    path: "/customers",
    roles: ["ADMIN", "SALES", "WAREHOUSE", "ACCOUNTS"],
  },
  {
    label: "Products",
    path: "/products",
    roles: ["ADMIN", "SALES", "WAREHOUSE", "ACCOUNTS"],
  },
  {
    label: "Inventory",
    path: "/inventory",
    roles: ["ADMIN", "SALES", "WAREHOUSE", "ACCOUNTS"],
  },
  {
    label: "Challans",
    path: "/challans",
    roles: ["ADMIN", "SALES", "WAREHOUSE", "ACCOUNTS"],
  },
];

export default function AppLayout() {
  const { user, logout } = useAuth();

  const role = user?.role as UserRole | undefined;

  const visibleNavigation = navigationItems.filter(
    (item) => role && item.roles.includes(role),
  );

  return (
    <div className="app-shell">
      <header className="topbar">
        <div>
          <div className="brand">Mini-ERP</div>
          <div className="muted">
            CRM & Operations Portal
          </div>
        </div>

        <div className="topbar-user">
          <div>
            <strong>{user?.name}</strong>
            <div className="muted">{user?.role}</div>
          </div>

          <button
            type="button"
            className="secondary"
            onClick={logout}
          >
            Logout
          </button>
        </div>
      </header>

      <div className="app-body">
        <aside className="sidebar">
          <nav className="sidebar-nav">
            {visibleNavigation.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) =>
                  `sidebar-link ${
                    isActive ? "active" : ""
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
        </aside>

        <section className="main-content">
          <Outlet />
        </section>
      </div>
    </div>
  );
}