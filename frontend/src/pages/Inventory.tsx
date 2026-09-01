import {
  useEffect,
  useState,
  type FormEvent,
} from "react";

import { api } from "../services/api";
import { useAuth } from "../context/AuthContext";

type UserRole =
  | "ADMIN"
  | "SALES"
  | "WAREHOUSE"
  | "ACCOUNTS";

interface Warehouse {
  id: string;
  name: string;
  code: string;
}

interface Product {
  id: string;
  name: string;
  sku: string;
  category: string;
  currentStock: number;
  minimumStock: number;
  unitPrice: number | string;
  warehouse: Warehouse;
}

interface InventoryResponse {
  success: boolean;
  data: Product[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

interface StockMovement {
  id: string;
  productId: string;
  quantity: number;
  movementType: "IN" | "OUT";
  reason: string;
  createdAt: string;
  createdBy: {
    id: string;
    name: string;
    role: string;
  };
}

interface MovementResponse {
  success: boolean;
  data: StockMovement[];
}

export default function Inventory() {
  const { user } = useAuth();

  const role = user?.role as UserRole | undefined;

  const canManageInventory =
    role === "ADMIN" || role === "WAREHOUSE";

  const [products, setProducts] = useState<Product[]>(
    [],
  );

  const [selectedProduct, setSelectedProduct] =
    useState<Product | null>(null);

  const [movements, setMovements] =
    useState<StockMovement[]>([]);

  const [search, setSearch] = useState("");
  const [lowStockOnly, setLowStockOnly] =
    useState(false);

  const [movementType, setMovementType] =
    useState<"IN" | "OUT">("IN");

  const [quantity, setQuantity] = useState("");
  const [reason, setReason] = useState("");

  const [isLoading, setIsLoading] =
    useState(true);

  const [isSaving, setIsSaving] =
    useState(false);

  const [error, setError] = useState("");

  async function loadInventory(
    searchTerm = search,
    lowStock = lowStockOnly,
  ) {
    try {
      setIsLoading(true);
      setError("");

      const params = new URLSearchParams({
        limit: "100",
      });

      if (searchTerm.trim()) {
        params.set("search", searchTerm.trim());
      }

      if (lowStock) {
        params.set("lowStock", "true");
      }

      const response =
        await api.get<InventoryResponse>(
          `/inventory?${params.toString()}`,
        );

      setProducts(response.data.data);

      if (selectedProduct) {
        const updatedProduct =
          response.data.data.find(
            (product) =>
              product.id === selectedProduct.id,
          );

        setSelectedProduct(
          updatedProduct ?? null,
        );
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load inventory",
      );
    } finally {
      setIsLoading(false);
    }
  }

  async function loadMovements(
    productId: string,
  ) {
    try {
      setError("");

      const response =
        await api.get<MovementResponse>(
          `/inventory/${productId}/movements`,
        );

      setMovements(response.data.data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load movements",
      );
    }
  }

  useEffect(() => {
    void loadInventory("", false);
  }, []);

  async function handleSearch(
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    await loadInventory(
      search,
      lowStockOnly,
    );
  }

  function clearFilters() {
    setSearch("");
    setLowStockOnly(false);

    void loadInventory("", false);
  }

  async function handleSelectProduct(
    product: Product,
  ) {
    setSelectedProduct(product);

    await loadMovements(product.id);
  }

  async function handleMovementSubmit(
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    if (!canManageInventory) {
      return;
    }

    if (!selectedProduct) {
      setError("Select a product first");
      return;
    }

    const parsedQuantity = Number(quantity);

    if (
      !Number.isInteger(parsedQuantity) ||
      parsedQuantity <= 0
    ) {
      setError(
        "Quantity must be a positive whole number",
      );
      return;
    }

    if (
      movementType === "OUT" &&
      parsedQuantity >
        selectedProduct.currentStock
    ) {
      setError(
        `Insufficient stock. Available: ${selectedProduct.currentStock}`,
      );
      return;
    }

    try {
      setIsSaving(true);
      setError("");

      await api.post(
        "/inventory/movements",
        {
          productId: selectedProduct.id,
          quantity: parsedQuantity,
          movementType,
          reason: reason.trim(),
        },
      );

      setQuantity("");
      setReason("");

      await loadInventory(
        search,
        lowStockOnly,
      );

      await loadMovements(
        selectedProduct.id,
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to create stock movement",
      );
    } finally {
      setIsSaving(false);
    }
  }

  const lowStockCount = products.filter(
    (product) =>
      product.currentStock <=
      product.minimumStock,
  ).length;

  const healthyStockCount =
    products.length - lowStockCount;

  const totalUnits = products.reduce(
    (total, product) =>
      total + product.currentStock,
    0,
  );

  return (
    <main className="page-container">
      <div className="page-header">
        <div>
          <p className="dashboard-eyebrow">
            INVENTORY / STOCK CONTROL
          </p>

          <h1>Inventory</h1>

          <p>
            Monitor current stock and record controlled
            inventory movements.
          </p>
        </div>
      </div>

      <div className="role-access-banner">
        <span className="role-access-label">
          ACCESS
        </span>

        <span>
          {canManageInventory
            ? "Inventory management"
            : "Read-only inventory access"}
        </span>

        <span className="badge badge-success">
          {role}
        </span>
      </div>

      {error && (
        <div
          className="error-message"
          role="alert"
        >
          {error}
        </div>
      )}

      <section className="grid grid-4 customer-stats">
        <article className="card stat-card customer-stat">
          <span className="customer-stat-label">
            PRODUCTS
          </span>

          <strong className="customer-stat-value">
            {products.length}
          </strong>

          <span className="muted">
            Inventory items
          </span>
        </article>

        <article className="card stat-card customer-stat">
          <span className="customer-stat-label">
            TOTAL UNITS
          </span>

          <strong className="customer-stat-value">
            {totalUnits}
          </strong>

          <span className="muted">
            Current stock quantity
          </span>
        </article>

        <article className="card stat-card customer-stat">
          <span className="customer-stat-label">
            LOW STOCK
          </span>

          <strong className="customer-stat-value">
            {lowStockCount}
          </strong>

          <span className="muted">
            Need attention
          </span>
        </article>

        <article className="card stat-card customer-stat">
          <span className="customer-stat-label">
            HEALTHY
          </span>

          <strong className="customer-stat-value">
            {healthyStockCount}
          </strong>

          <span className="muted">
            Above minimum
          </span>
        </article>
      </section>

      <section className="card customer-toolbar-card">
        <form
          onSubmit={handleSearch}
          className="customer-search-form"
        >
          <div className="customer-search-input">
            <label htmlFor="inventory-search">
              Search inventory
            </label>

            <input
              id="inventory-search"
              type="search"
              value={search}
              onChange={(event) =>
                setSearch(event.target.value)
              }
              placeholder="Search by product or SKU"
            />
          </div>

          <label className="product-filter-checkbox">
            <input
              type="checkbox"
              checked={lowStockOnly}
              onChange={(event) =>
                setLowStockOnly(
                  event.target.checked,
                )
              }
            />

            <span>Low stock only</span>
          </label>

          <button type="submit">
            Search
          </button>

          <button
            type="button"
            className="secondary"
            onClick={clearFilters}
          >
            Clear
          </button>
        </form>
      </section>

      <section className="card">
        <div className="section-heading">
          <div>
            <h2>Stock Overview</h2>

            <p className="muted">
              Select a product to inspect movement
              history.
            </p>
          </div>

          <button
            type="button"
            className="secondary"
            onClick={() =>
              void loadInventory(
                search,
                lowStockOnly,
              )
            }
            disabled={isLoading}
          >
            Refresh
          </button>
        </div>

        {isLoading ? (
          <div className="table-loading">
            <div className="loading-spinner" />

            <span>
              Loading inventory...
            </span>
          </div>
        ) : products.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">
              —
            </div>

            <strong>
              No inventory found
            </strong>

            <span className="muted">
              Try another search or clear the filters.
            </span>
          </div>
        ) : (
          <div className="data-table-wrapper">
            <table className="data-table customer-table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>SKU</th>
                  <th>Warehouse</th>
                  <th>Current Stock</th>
                  <th>Minimum</th>
                  <th>Status</th>
                </tr>
              </thead>

              <tbody>
                {products.map((product) => {
                  const isLowStock =
                    product.currentStock <=
                    product.minimumStock;

                  const isSelected =
                    selectedProduct?.id ===
                    product.id;

                  return (
                    <tr
                      key={product.id}
                      onClick={() =>
                        void handleSelectProduct(
                          product,
                        )
                      }
                      className={
                        isSelected
                          ? "inventory-row-selected"
                          : ""
                      }
                    >
                      <td>
                        <div className="customer-primary">
                          <strong>
                            {product.name}
                          </strong>

                          <span>
                            {product.category}
                          </span>
                        </div>
                      </td>

                      <td>
                        <span className="type-pill">
                          {product.sku}
                        </span>
                      </td>

                      <td>
                        <div className="customer-primary">
                          <strong>
                            {product.warehouse.name}
                          </strong>

                          <span>
                            {product.warehouse.code}
                          </span>
                        </div>
                      </td>

                      <td>
                        <strong>
                          {product.currentStock}
                        </strong>
                      </td>

                      <td>
                        {product.minimumStock}
                      </td>

                      <td>
                        <span
                          className={`badge ${
                            isLowStock
                              ? "badge-danger"
                              : "badge-success"
                          }`}
                        >
                          {isLowStock
                            ? "LOW STOCK"
                            : "HEALTHY"}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {selectedProduct && (
        <section className="card inventory-detail-panel">
          <div className="page-header">
            <div>
              <p className="dashboard-eyebrow">
                SELECTED PRODUCT
              </p>

              <h2>
                {selectedProduct.name}
              </h2>

              <p>
                {selectedProduct.sku} ·{" "}
                {selectedProduct.warehouse.name}
              </p>
            </div>

            <div className="inventory-current-stock">
              <span>Current Stock</span>

              <strong>
                {selectedProduct.currentStock}
              </strong>
            </div>
          </div>

          {canManageInventory && (
            <div className="inventory-movement-box">
              <div className="section-heading">
                <div>
                  <h3>Record Stock Movement</h3>

                  <p className="muted">
                    Add or remove stock with a reason.
                  </p>
                </div>
              </div>

              <form
                onSubmit={handleMovementSubmit}
                className="form-grid"
              >
                <div>
                  <label htmlFor="movementType">
                    Movement Type
                  </label>

                  <select
                    id="movementType"
                    value={movementType}
                    onChange={(event) =>
                      setMovementType(
                        event.target.value as
                          | "IN"
                          | "OUT",
                      )
                    }
                  >
                    <option value="IN">
                      Stock IN
                    </option>

                    <option value="OUT">
                      Stock OUT
                    </option>
                  </select>
                </div>

                <div>
                  <label htmlFor="quantity">
                    Quantity
                  </label>

                  <input
                    id="quantity"
                    type="number"
                    min="1"
                    step="1"
                    value={quantity}
                    onChange={(event) =>
                      setQuantity(
                        event.target.value,
                      )
                    }
                    required
                  />
                </div>

                <div className="form-field-full">
                  <label htmlFor="reason">
                    Reason
                  </label>

                  <input
                    id="reason"
                    value={reason}
                    onChange={(event) =>
                      setReason(
                        event.target.value,
                      )
                    }
                    placeholder="Reason for stock adjustment"
                    required
                  />
                </div>

                <div className="form-field-full">
                  <button
                    type="submit"
                    disabled={isSaving}
                  >
                    {isSaving
                      ? "Saving..."
                      : "Record Movement"}
                  </button>
                </div>
              </form>
            </div>
          )}

          <div className="section-heading inventory-history-heading">
            <div>
              <h3>Movement History</h3>

              <p className="muted">
                Stock audit trail for this product.
              </p>
            </div>
          </div>

          {movements.length === 0 ? (
            <div className="empty-state">
              <strong>
                No movements found
              </strong>

              <span className="muted">
                This product has no recorded movements.
              </span>
            </div>
          ) : (
            <div className="data-table-wrapper">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Type</th>
                    <th>Quantity</th>
                    <th>Reason</th>
                    <th>Created By</th>
                  </tr>
                </thead>

                <tbody>
                  {movements.map(
                    (movement) => (
                      <tr key={movement.id}>
                        <td>
                          {new Date(
                            movement.createdAt,
                          ).toLocaleString(
                            "en-IN",
                          )}
                        </td>

                        <td>
                          <span
                            className={`badge ${
                              movement.movementType ===
                              "IN"
                                ? "badge-success"
                                : "badge-warning"
                            }`}
                          >
                            {movement.movementType}
                          </span>
                        </td>

                        <td>
                          {movement.quantity}
                        </td>

                        <td>
                          {movement.reason}
                        </td>

                        <td>
                          <div className="customer-primary">
                            <strong>
                              {
                                movement
                                  .createdBy
                                  .name
                              }
                            </strong>

                            <span>
                              {
                                movement
                                  .createdBy
                                  .role
                              }
                            </span>
                          </div>
                        </td>
                      </tr>
                    ),
                  )}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}
    </main>
  );
}