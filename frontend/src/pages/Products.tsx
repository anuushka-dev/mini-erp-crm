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
  unitPrice: number | string;
  currentStock: number;
  minimumStock: number;
  warehouseId: string;
  warehouse: Warehouse;
}

interface ProductsResponse {
  success: boolean;
  data: Product[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

interface ProductResponse {
  success: boolean;
  data: Product;
}

export default function Products() {
  const { user } = useAuth();

  const role = user?.role as UserRole | undefined;

  const canManageProducts =
    role === "ADMIN" || role === "WAREHOUSE";

  const [products, setProducts] = useState<Product[]>(
    [],
  );

  const [search, setSearch] = useState("");
  const [lowStockOnly, setLowStockOnly] =
    useState(false);

  const [showForm, setShowForm] = useState(false);

  const [editingProductId, setEditingProductId] =
    useState<string | null>(null);

  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  const [error, setError] = useState("");

  const [form, setForm] = useState({
    name: "",
    sku: "",
    category: "",
    unitPrice: "",
    currentStock: "0",
    minimumStock: "0",
    warehouseId: "",
  });

  async function loadProducts(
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
        await api.get<ProductsResponse>(
          `/products?${params.toString()}`,
        );

      setProducts(response.data.data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load products",
      );
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    void loadProducts("", false);
  }, []);

  function handleChange(
    event: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement
    >,
  ) {
    const { name, value } = event.target;

    setForm((current) => ({
      ...current,
      [name]: value,
    }));
  }

  async function handleSearch(
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    await loadProducts(
      search,
      lowStockOnly,
    );
  }

  function clearFilters() {
    setSearch("");
    setLowStockOnly(false);

    void loadProducts("", false);
  }

  function resetForm() {
    setForm({
      name: "",
      sku: "",
      category: "",
      unitPrice: "",
      currentStock: "0",
      minimumStock: "0",
      warehouseId: "",
    });

    setEditingProductId(null);
  }

  async function startEditing(product: Product) {
    if (!canManageProducts) {
      return;
    }

    setError("");
    setEditingProductId(product.id);

    setForm({
      name: product.name,
      sku: product.sku,
      category: product.category,
      unitPrice: String(product.unitPrice),
      currentStock: String(product.currentStock),
      minimumStock: String(product.minimumStock),
      warehouseId: product.warehouseId,
    });

    setShowForm(true);
  }

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    if (!canManageProducts) {
      return;
    }

    try {
      setIsSaving(true);
      setError("");

      const payload = {
        name: form.name.trim(),
        sku: form.sku.trim(),
        category: form.category.trim(),
        unitPrice: Number(form.unitPrice),
        currentStock: Number(form.currentStock),
        minimumStock: Number(form.minimumStock),
        warehouseId: form.warehouseId.trim(),
      };

      if (editingProductId) {
        await api.put<ProductResponse>(
          `/products/${editingProductId}`,
          payload,
        );
      } else {
        await api.post<ProductResponse>(
          "/products",
          payload,
        );
      }

      resetForm();
      setShowForm(false);

      await loadProducts(
        search,
        lowStockOnly,
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : editingProductId
            ? "Unable to update product"
            : "Unable to create product",
      );
    } finally {
      setIsSaving(false);
    }
  }

  const lowStockCount = products.filter(
    (product) =>
      product.currentStock <= product.minimumStock,
  ).length;

  const healthyStockCount =
    products.length - lowStockCount;

  const categories = new Set(
    products.map((product) => product.category),
  ).size;

  return (
    <main className="page-container">
      <div className="page-header">
        <div>
          <p className="dashboard-eyebrow">
            INVENTORY / PRODUCT MASTER
          </p>

          <h1>Products</h1>

          <p>
            Manage product master data, pricing and stock
            thresholds.
          </p>
        </div>

        {canManageProducts && (
          <button
            type="button"
            onClick={() => {
              if (showForm) {
                resetForm();
              }

              setShowForm(
                (current) => !current,
              );
            }}
          >
            {showForm
              ? "Close Form"
              : "+ Add Product"}
          </button>
        )}
      </div>

      <div className="role-access-banner">
        <span className="role-access-label">
          ACCESS
        </span>

        <span>
          {canManageProducts
            ? "Product management"
            : "Read-only product access"}
        </span>

        <span className="badge badge-success">
          {role}
        </span>
      </div>

      {error && (
        <div className="error-message" role="alert">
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
            Products currently loaded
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
            HEALTHY STOCK
          </span>

          <strong className="customer-stat-value">
            {healthyStockCount}
          </strong>

          <span className="muted">
            Above minimum level
          </span>
        </article>

        <article className="card stat-card customer-stat">
          <span className="customer-stat-label">
            CATEGORIES
          </span>

          <strong className="customer-stat-value">
            {categories}
          </strong>

          <span className="muted">
            Product categories
          </span>
        </article>
      </section>

      <section className="card customer-toolbar-card">
        <form
          onSubmit={handleSearch}
          className="customer-search-form"
        >
          <div className="customer-search-input">
            <label htmlFor="product-search">
              Search products
            </label>

            <input
              id="product-search"
              type="search"
              value={search}
              onChange={(event) =>
                setSearch(event.target.value)
              }
              placeholder="Search by product name or SKU"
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

      {showForm && canManageProducts && (
        <section className="card customer-form-card">
          <div className="section-heading">
            <div>
              <h2>
                {editingProductId
                  ? "Edit Product"
                  : "Add Product"}
              </h2>

              <p className="muted">
                {editingProductId
                  ? "Update the product master record."
                  : "Add a new product to the product master."}
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="form-grid">
              <div>
                <label htmlFor="name">
                  Product Name
                </label>

                <input
                  id="name"
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="e.g. Toilet Cleaner 5L"
                  required
                />
              </div>

              <div>
                <label htmlFor="sku">
                  SKU / Code
                </label>

                <input
                  id="sku"
                  name="sku"
                  value={form.sku}
                  onChange={handleChange}
                  placeholder="e.g. TCL-5007"
                  required
                />
              </div>

              <div>
                <label htmlFor="category">
                  Category
                </label>

                <input
                  id="category"
                  name="category"
                  value={form.category}
                  onChange={handleChange}
                  placeholder="e.g. Cleaning"
                  required
                />
              </div>

              <div>
                <label htmlFor="unitPrice">
                  Unit Price
                </label>

                <input
                  id="unitPrice"
                  name="unitPrice"
                  type="number"
                  min="0"
                  step="0.01"
                  value={form.unitPrice}
                  onChange={handleChange}
                  placeholder="0.00"
                  required
                />
              </div>

              <div>
                <label htmlFor="currentStock">
                  Current Stock
                </label>

                <input
                  id="currentStock"
                  name="currentStock"
                  type="number"
                  min="0"
                  value={form.currentStock}
                  onChange={handleChange}
                  required
                />
              </div>

              <div>
                <label htmlFor="minimumStock">
                  Minimum Stock
                </label>

                <input
                  id="minimumStock"
                  name="minimumStock"
                  type="number"
                  min="0"
                  value={form.minimumStock}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-field-full">
                <label htmlFor="warehouseId">
                  Warehouse ID
                </label>

                <input
                  id="warehouseId"
                  name="warehouseId"
                  value={form.warehouseId}
                  onChange={handleChange}
                  placeholder="Enter warehouse ID"
                  required
                />

                <small className="field-help">
                  Warehouse management is outside the current
                  V1 scope.
                </small>
              </div>
            </div>

            <div className="form-actions">
              <button
                type="button"
                className="secondary"
                onClick={() => {
                  resetForm();
                  setShowForm(false);
                }}
                disabled={isSaving}
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={isSaving}
              >
                {isSaving
                  ? "Saving..."
                  : editingProductId
                    ? "Save Changes"
                    : "Create Product"}
              </button>
            </div>
          </form>
        </section>
      )}

      <section className="card">
        <div className="section-heading">
          <div>
            <h2>Product Directory</h2>

            <p className="muted">
              {products.length} product
              {products.length === 1
                ? ""
                : "s"}
            </p>
          </div>

          <button
            type="button"
            className="secondary"
            onClick={() =>
              void loadProducts(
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
              Loading products...
            </span>
          </div>
        ) : products.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">
              —
            </div>

            <strong>
              No products found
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
                  <th>Category</th>
                  <th>Unit Price</th>
                  <th>Stock</th>
                  <th>Minimum</th>
                  <th>Warehouse</th>
                  <th>Status</th>
                  {canManageProducts && (
                    <th>Action</th>
                  )}
                </tr>
              </thead>

              <tbody>
                {products.map((product) => {
                  const isLowStock =
                    product.currentStock <=
                    product.minimumStock;

                  return (
                    <tr key={product.id}>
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
                        {product.category}
                      </td>

                      <td>
                        ₹
                        {Number(
                          product.unitPrice,
                        ).toFixed(2)}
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

                      {canManageProducts && (
                        <td>
                          <button
                            type="button"
                            className="secondary table-action"
                            onClick={() =>
                              void startEditing(product)
                            }
                          >
                            Edit
                          </button>
                        </td>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
}