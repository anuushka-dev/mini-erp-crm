import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import { api } from "../services/api";
import { useAuth } from "../context/AuthContext";

type UserRole =
  | "ADMIN"
  | "SALES"
  | "WAREHOUSE"
  | "ACCOUNTS";

interface Customer {
  id: string;
}

interface Product {
  id: string;
  name?: string;
  sku?: string;
  currentStock: number;
  minimumStock: number;
}

interface Challan {
  id: string;
  status: string;
}

interface ListResponse<T> {
  success: boolean;
  data: T[];
  pagination?: {
    total: number;
  };
}

export default function Dashboard() {
  const { user } = useAuth();

  const role = user?.role as UserRole | undefined;

  const [customers, setCustomers] = useState(0);
  const [products, setProducts] = useState(0);
  const [lowStock, setLowStock] = useState(0);
  const [challans, setChallans] = useState(0);

  const [lowStockProducts, setLowStockProducts] =
    useState<Product[]>([]);

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadDashboard() {
      try {
        setIsLoading(true);
        setError("");

        const [
          customerResponse,
          productResponse,
          inventoryResponse,
          challanResponse,
        ] = await Promise.all([
          api.get<ListResponse<Customer>>(
            "/customers?limit=100",
          ),
          api.get<ListResponse<Product>>(
            "/products?limit=100",
          ),
          api.get<ListResponse<Product>>(
            "/inventory?limit=100",
          ),
          api.get<ListResponse<Challan>>(
            "/challans?limit=100",
          ),
        ]);

        setCustomers(
          customerResponse.data.pagination?.total ??
            customerResponse.data.data.length,
        );

        setProducts(
          productResponse.data.pagination?.total ??
            productResponse.data.data.length,
        );

        const lowStockItems =
          inventoryResponse.data.data.filter(
            (product) =>
              product.currentStock <=
              product.minimumStock,
          );

        setLowStock(lowStockItems.length);
        setLowStockProducts(lowStockItems);

        setChallans(
          challanResponse.data.pagination?.total ??
            challanResponse.data.data.length,
        );
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Unable to load dashboard",
        );
      } finally {
        setIsLoading(false);
      }
    }

    loadDashboard();
  }, []);

  const roleTitle: Record<UserRole, string> = {
    ADMIN: "Administration Overview",
    SALES: "Sales & CRM Overview",
    WAREHOUSE: "Warehouse Operations",
    ACCOUNTS: "Accounts Overview",
  };

  const roleDescription: Record<UserRole, string> = {
    ADMIN:
      "Monitor customers, products, inventory and sales activity.",
    SALES:
      "Manage customer relationships and sales challan activity.",
    WAREHOUSE:
      "Monitor stock levels and inventory operations.",
    ACCOUNTS:
      "Review customers, products, stock and sales documents.",
  };

  const title =
    role && roleTitle[role]
      ? roleTitle[role]
      : "Operations Overview";

  const description =
    role && roleDescription[role]
      ? roleDescription[role]
      : "Monitor Mini-ERP operations.";

  return (
    <main className="page-container">
      <div className="page-header">
        <div>
          <p className="dashboard-eyebrow">
            {roleTitle[role ?? "ADMIN"].toUpperCase()}
          </p>

          <h1>{title}</h1>

          <p>
            Welcome back,{" "}
            <strong>{user?.name}</strong>. {description}
          </p>
        </div>

        <div className="dashboard-role">
          <span className="dashboard-role-label">
            ROLE
          </span>

          <span className="badge badge-success">
            {role}
          </span>
        </div>
      </div>

      {error && (
        <div className="error-message" role="alert">
          {error}
        </div>
      )}

      {isLoading ? (
        <section className="card dashboard-loading">
          <div className="loading-spinner" />
          <p>Loading dashboard...</p>
        </section>
      ) : (
        <>
          <section className="grid grid-4 dashboard-stats">
            {role === "ADMIN" && (
              <>
                <article className="card stat-card dashboard-stat">
                  <div className="dashboard-stat-icon">
                    C
                  </div>

                  <div>
                    <h3>Customers</h3>

                    <div className="stat-value">
                      {customers}
                    </div>

                    <Link to="/customers">
                      Manage customers →
                    </Link>
                  </div>
                </article>

                <article className="card stat-card dashboard-stat">
                  <div className="dashboard-stat-icon">
                    P
                  </div>

                  <div>
                    <h3>Products</h3>

                    <div className="stat-value">
                      {products}
                    </div>

                    <Link to="/products">
                      Manage products →
                    </Link>
                  </div>
                </article>

                <article className="card stat-card dashboard-stat dashboard-stat-warning">
                  <div className="dashboard-stat-icon">
                    !
                  </div>

                  <div>
                    <h3>Low Stock</h3>

                    <div className="stat-value">
                      {lowStock}
                    </div>

                    <Link to="/inventory">
                      Review inventory →
                    </Link>
                  </div>
                </article>

                <article className="card stat-card dashboard-stat">
                  <div className="dashboard-stat-icon">
                    S
                  </div>

                  <div>
                    <h3>Challans</h3>

                    <div className="stat-value">
                      {challans}
                    </div>

                    <Link to="/challans">
                      Manage challans →
                    </Link>
                  </div>
                </article>
              </>
            )}

            {role === "SALES" && (
              <>
                <article className="card stat-card dashboard-stat">
                  <div className="dashboard-stat-icon">
                    C
                  </div>

                  <div>
                    <h3>Customers</h3>

                    <div className="stat-value">
                      {customers}
                    </div>

                    <Link to="/customers">
                      Manage CRM →
                    </Link>
                  </div>
                </article>

                <article className="card stat-card dashboard-stat">
                  <div className="dashboard-stat-icon">
                    P
                  </div>

                  <div>
                    <h3>Products</h3>

                    <div className="stat-value">
                      {products}
                    </div>

                    <Link to="/products">
                      View products →
                    </Link>
                  </div>
                </article>

                <article className="card stat-card dashboard-stat dashboard-stat-warning">
                  <div className="dashboard-stat-icon">
                    !
                  </div>

                  <div>
                    <h3>Low Stock</h3>

                    <div className="stat-value">
                      {lowStock}
                    </div>

                    <Link to="/inventory">
                      Check stock →
                    </Link>
                  </div>
                </article>

                <article className="card stat-card dashboard-stat">
                  <div className="dashboard-stat-icon">
                    S
                  </div>

                  <div>
                    <h3>Challans</h3>

                    <div className="stat-value">
                      {challans}
                    </div>

                    <Link to="/challans">
                      Sales workflow →
                    </Link>
                  </div>
                </article>
              </>
            )}

            {role === "WAREHOUSE" && (
              <>
                <article className="card stat-card dashboard-stat">
                  <div className="dashboard-stat-icon">
                    P
                  </div>

                  <div>
                    <h3>Products</h3>

                    <div className="stat-value">
                      {products}
                    </div>

                    <Link to="/products">
                      Manage products →
                    </Link>
                  </div>
                </article>

                <article className="card stat-card dashboard-stat dashboard-stat-warning">
                  <div className="dashboard-stat-icon">
                    !
                  </div>

                  <div>
                    <h3>Low Stock</h3>

                    <div className="stat-value">
                      {lowStock}
                    </div>

                    <Link to="/inventory">
                      Review stock →
                    </Link>
                  </div>
                </article>

                <article className="card stat-card dashboard-stat">
                  <div className="dashboard-stat-icon">
                    I
                  </div>

                  <div>
                    <h3>Inventory</h3>

                    <div className="stat-value">
                      {products}
                    </div>

                    <Link to="/inventory">
                      Open inventory →
                    </Link>
                  </div>
                </article>

                <article className="card stat-card dashboard-stat">
                  <div className="dashboard-stat-icon">
                    S
                  </div>

                  <div>
                    <h3>Challans</h3>

                    <div className="stat-value">
                      {challans}
                    </div>

                    <Link to="/challans">
                      View challans →
                    </Link>
                  </div>
                </article>
              </>
            )}

            {role === "ACCOUNTS" && (
              <>
                <article className="card stat-card dashboard-stat">
                  <div className="dashboard-stat-icon">
                    C
                  </div>

                  <div>
                    <h3>Customers</h3>

                    <div className="stat-value">
                      {customers}
                    </div>

                    <Link to="/customers">
                      View customers →
                    </Link>
                  </div>
                </article>

                <article className="card stat-card dashboard-stat">
                  <div className="dashboard-stat-icon">
                    P
                  </div>

                  <div>
                    <h3>Products</h3>

                    <div className="stat-value">
                      {products}
                    </div>

                    <Link to="/products">
                      View products →
                    </Link>
                  </div>
                </article>

                <article className="card stat-card dashboard-stat">
                  <div className="dashboard-stat-icon">
                    I
                  </div>

                  <div>
                    <h3>Inventory</h3>

                    <div className="stat-value">
                      {products}
                    </div>

                    <Link to="/inventory">
                      View inventory →
                    </Link>
                  </div>
                </article>

                <article className="card stat-card dashboard-stat">
                  <div className="dashboard-stat-icon">
                    S
                  </div>

                  <div>
                    <h3>Challans</h3>

                    <div className="stat-value">
                      {challans}
                    </div>

                    <Link to="/challans">
                      View documents →
                    </Link>
                  </div>
                </article>
              </>
            )}
          </section>

          <section className="dashboard-content-grid">
            <article className="card">
              <div className="section-heading">
                <div>
                  <h2>Quick Actions</h2>

                  <p className="muted">
                    Actions available for your role.
                  </p>
                </div>
              </div>

              <div className="quick-actions">
                {(role === "ADMIN" ||
                  role === "SALES") && (
                  <Link
                    to="/customers"
                    className="quick-action"
                  >
                    <span className="quick-action-icon">
                      +
                    </span>

                    <span>
                      <strong>
                        Add Customer
                      </strong>

                      <small>
                        Create a CRM record
                      </small>
                    </span>
                  </Link>
                )}

                {(role === "ADMIN" ||
                  role === "WAREHOUSE") && (
                  <Link
                    to="/products"
                    className="quick-action"
                  >
                    <span className="quick-action-icon">
                      +
                    </span>

                    <span>
                      <strong>
                        Add Product
                      </strong>

                      <small>
                        Add product master data
                      </small>
                    </span>
                  </Link>
                )}

                {(role === "ADMIN" ||
                  role === "WAREHOUSE") && (
                  <Link
                    to="/inventory"
                    className="quick-action"
                  >
                    <span className="quick-action-icon">
                      ↕
                    </span>

                    <span>
                      <strong>
                        Stock Movement
                      </strong>

                      <small>
                        Record IN or OUT movement
                      </small>
                    </span>
                  </Link>
                )}

                {(role === "ADMIN" ||
                  role === "SALES") && (
                  <Link
                    to="/challans"
                    className="quick-action"
                  >
                    <span className="quick-action-icon">
                      →
                    </span>

                    <span>
                      <strong>
                        Create Challan
                      </strong>

                      <small>
                        Start a sales challan
                      </small>
                    </span>
                  </Link>
                )}

                {(role === "ACCOUNTS" ||
                  role === "WAREHOUSE") && (
                  <Link
                    to="/inventory"
                    className="quick-action"
                  >
                    <span className="quick-action-icon">
                      →
                    </span>

                    <span>
                      <strong>
                        View Inventory
                      </strong>

                      <small>
                        Review current stock
                      </small>
                    </span>
                  </Link>
                )}

                {role === "ACCOUNTS" && (
                  <Link
                    to="/challans"
                    className="quick-action"
                  >
                    <span className="quick-action-icon">
                      →
                    </span>

                    <span>
                      <strong>
                        View Challans
                      </strong>

                      <small>
                        Review sales documents
                      </small>
                    </span>
                  </Link>
                )}
              </div>
            </article>

            <article className="card">
              <div className="section-heading">
                <div>
                  <h2>Low Stock Alert</h2>

                  <p className="muted">
                    Products at or below minimum stock.
                  </p>
                </div>

                <Link to="/inventory">
                  View all →
                </Link>
              </div>

              {lowStockProducts.length === 0 ? (
                <div className="empty-state">
                  <div className="empty-state-icon">
                    ✓
                  </div>

                  <strong>
                    Inventory levels are healthy
                  </strong>

                  <span className="muted">
                    No products currently need attention.
                  </span>
                </div>
              ) : (
                <div className="alert-list">
                  {lowStockProducts.map(
                    (product) => (
                      <Link
                        key={product.id}
                        to="/inventory"
                        className="alert-row"
                      >
                        <div>
                          <strong>
                            {product.name ||
                              product.sku ||
                              "Product"}
                          </strong>

                          {product.sku && (
                            <span className="muted">
                              {product.sku}
                            </span>
                          )}
                        </div>

                        <div className="alert-stock">
                          <strong>
                            {product.currentStock}
                          </strong>

                          <span>
                            {" "}
                            /{" "}
                            {product.minimumStock}
                          </span>
                        </div>
                      </Link>
                    ),
                  )}
                </div>
              )}
            </article>
          </section>

          <section className="card dashboard-info">
            <div>
              <p className="dashboard-eyebrow">
                CURRENT ACCESS
              </p>

              <h2>
                {user?.name}
              </h2>

              <p className="muted">
                You are signed in as{" "}
                <strong>{role}</strong>. Available
                actions and backend permissions are
                controlled by this role.
              </p>
            </div>

            <div className="dashboard-status">
              <span className="status-dot" />
              <span>Authenticated</span>
            </div>
          </section>
        </>
      )}
    </main>
  );
}