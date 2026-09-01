import {
  useEffect,
  useState,
  type FormEvent,
} from "react";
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
  customerName: string;
  businessName: string;
}

interface Product {
  id: string;
  name: string;
  sku: string;
  unitPrice: number | string;
  currentStock: number;
}

interface Challan {
  id: string;
  challanNumber: string;
  customerId: string;
  status: "DRAFT" | "CONFIRMED" | "CANCELLED";
  totalQuantity: number;
  createdAt: string;
  customer: Customer;
}

interface CustomersResponse {
  success: boolean;
  data: Customer[];
}

interface ProductsResponse {
  success: boolean;
  data: Product[];
}

interface ChallansResponse {
  success: boolean;
  data: Challan[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

interface CreateChallanResponse {
  success: boolean;
  data: Challan;
}

interface ChallanItemInput {
  productId: string;
  quantity: number;
}

export default function Challans() {
  const { user } = useAuth();

  const role = user?.role as UserRole | undefined;

  const canManageChallans =
    role === "ADMIN" || role === "SALES";

  const [challans, setChallans] = useState<Challan[]>(
    [],
  );

  const [customers, setCustomers] = useState<Customer[]>(
    [],
  );

  const [products, setProducts] = useState<Product[]>(
    [],
  );

  const [customerId, setCustomerId] = useState("");
  const [selectedProductId, setSelectedProductId] =
    useState("");
  const [quantity, setQuantity] = useState("");

  const [items, setItems] = useState<ChallanItemInput[]>(
    [],
  );

  const [isLoading, setIsLoading] =
    useState(true);

  const [isSaving, setIsSaving] =
    useState(false);

  const [error, setError] = useState("");

  async function loadData() {
    try {
      setIsLoading(true);
      setError("");

      const [
        customersResponse,
        productsResponse,
        challansResponse,
      ] = await Promise.all([
        api.get<CustomersResponse>(
          "/customers?limit=100",
        ),
        api.get<ProductsResponse>(
          "/products?limit=100",
        ),
        api.get<ChallansResponse>(
          "/challans?limit=100",
        ),
      ]);

      setCustomers(
        customersResponse.data.data,
      );

      setProducts(
        productsResponse.data.data,
      );

      setChallans(
        challansResponse.data.data,
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load challan data",
      );
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    void loadData();
  }, []);

  function addItem() {
    setError("");

    if (!selectedProductId) {
      setError("Select a product");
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

    const existingItem = items.some(
      (item) =>
        item.productId === selectedProductId,
    );

    if (existingItem) {
      setError(
        "The same product cannot be added twice",
      );
      return;
    }

    const product = products.find(
      (item) => item.id === selectedProductId,
    );

    if (!product) {
      setError("Product not found");
      return;
    }

    if (
      parsedQuantity >
      product.currentStock
    ) {
      setError(
        `Quantity exceeds available stock (${product.currentStock})`,
      );
      return;
    }

    setItems((current) => [
      ...current,
      {
        productId: selectedProductId,
        quantity: parsedQuantity,
      },
    ]);

    setSelectedProductId("");
    setQuantity("");
  }

  function removeItem(productId: string) {
    setItems((current) =>
      current.filter(
        (item) =>
          item.productId !== productId,
      ),
    );
  }

  async function handleCreateChallan(
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    if (!canManageChallans) {
      return;
    }

    setError("");

    if (!customerId) {
      setError("Select a customer");
      return;
    }

    if (items.length === 0) {
      setError(
        "Add at least one product",
      );
      return;
    }

    try {
      setIsSaving(true);

      await api.post<CreateChallanResponse>(
        "/challans",
        {
          customerId,
          items,
        },
      );

      setCustomerId("");
      setSelectedProductId("");
      setQuantity("");
      setItems([]);

      await loadData();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to create challan",
      );
    } finally {
      setIsSaving(false);
    }
  }

  const totalDraftQuantity =
    items.reduce(
      (total, item) =>
        total + item.quantity,
      0,
    );

  return (
    <main className="page-container">
      <div className="page-header">
        <div>
          <p className="dashboard-eyebrow">
            SALES / CHALLANS
          </p>

          <h1>Sales Challans</h1>

          <p>
            Create, review and manage sales challans.
          </p>
        </div>

        {canManageChallans && (
          <div className="role-access-banner">
            <span className="role-access-label">
              ACCESS
            </span>

            <span>
              Sales document management
            </span>

            <span className="badge badge-success">
              {role}
            </span>
          </div>
        )}

        {!canManageChallans && (
          <div className="role-access-banner">
            <span className="role-access-label">
              ACCESS
            </span>

            <span>
              Read-only sales documents
            </span>

            <span className="badge badge-success">
              {role}
            </span>
          </div>
        )}
      </div>

      {error && (
        <div
          className="error-message"
          role="alert"
        >
          {error}
        </div>
      )}

      {canManageChallans && (
        <section className="card">
          <div className="section-heading">
            <div>
              <h2>Create Draft Challan</h2>

              <p className="muted">
                Select a customer and add one or more
                products.
              </p>
            </div>

            {items.length > 0 && (
              <span className="type-pill">
                {totalDraftQuantity} units
              </span>
            )}
          </div>

          <form
            onSubmit={handleCreateChallan}
          >
            <div className="form-grid">
              <div className="form-field-full">
                <label htmlFor="customer">
                  Customer
                </label>

                <select
                  id="customer"
                  value={customerId}
                  onChange={(event) =>
                    setCustomerId(
                      event.target.value,
                    )
                  }
                  required
                >
                  <option value="">
                    Select customer
                  </option>

                  {customers.map(
                    (customer) => (
                      <option
                        key={customer.id}
                        value={customer.id}
                      >
                        {
                          customer.customerName
                        }{" "}
                        -{" "}
                        {
                          customer.businessName
                        }
                      </option>
                    ),
                  )}
                </select>
              </div>

              <div>
                <label htmlFor="product">
                  Product
                </label>

                <select
                  id="product"
                  value={selectedProductId}
                  onChange={(event) =>
                    setSelectedProductId(
                      event.target.value,
                    )
                  }
                >
                  <option value="">
                    Select product
                  </option>

                  {products.map(
                    (product) => (
                      <option
                        key={product.id}
                        value={product.id}
                      >
                        {product.name} (
                        {product.sku}) • stock{" "}
                        {product.currentStock}
                      </option>
                    ),
                  )}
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
                  placeholder="Quantity"
                />
              </div>

              <div className="form-field-full">
                <button
                  type="button"
                  className="secondary"
                  onClick={addItem}
                >
                  + Add Product
                </button>
              </div>
            </div>

            {items.length > 0 && (
              <div className="challan-draft-items">
                <div className="section-heading">
                  <div>
                    <h3>
                      Challan Items
                    </h3>

                    <p className="muted">
                      Review quantities before
                      saving the draft.
                    </p>
                  </div>
                </div>

                <div className="data-table-wrapper">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Product</th>
                        <th>SKU</th>
                        <th>Available</th>
                        <th>Quantity</th>
                        <th />
                      </tr>
                    </thead>

                    <tbody>
                      {items.map(
                        (item) => {
                          const product =
                            products.find(
                              (current) =>
                                current.id ===
                                item.productId,
                            );

                          return (
                            <tr
                              key={
                                item.productId
                              }
                            >
                              <td>
                                {product?.name ??
                                  "-"}
                              </td>

                              <td>
                                {product?.sku ??
                                  "-"}
                              </td>

                              <td>
                                {product?.currentStock ??
                                  "-"}
                              </td>

                              <td>
                                <strong>
                                  {
                                    item.quantity
                                  }
                                </strong>
                              </td>

                              <td>
                                <button
                                  type="button"
                                  className="danger"
                                  onClick={() =>
                                    removeItem(
                                      item.productId,
                                    )
                                  }
                                >
                                  Remove
                                </button>
                              </td>
                            </tr>
                          );
                        },
                      )}
                    </tbody>
                  </table>
                </div>

                <div className="form-actions">
                  <button
                    type="submit"
                    disabled={isSaving}
                  >
                    {isSaving
                      ? "Creating..."
                      : "Save Draft"}
                  </button>
                </div>
              </div>
            )}
          </form>
        </section>
      )}

      <section className="card">
        <div className="section-heading">
          <div>
            <h2>Challan Directory</h2>

            <p className="muted">
              {challans.length} challan
              {challans.length === 1
                ? ""
                : "s"} available.
            </p>
          </div>

          <button
            type="button"
            className="secondary"
            onClick={() =>
              void loadData()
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
              Loading challans...
            </span>
          </div>
        ) : challans.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">
              —
            </div>

            <strong>
              No challans found
            </strong>

            <span className="muted">
              Created challans will appear here.
            </span>
          </div>
        ) : (
          <div className="data-table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Challan</th>
                  <th>Customer</th>
                  <th>Total Quantity</th>
                  <th>Status</th>
                  <th>Created</th>
                  <th />
                </tr>
              </thead>

              <tbody>
                {challans.map(
                  (challan) => (
                    <tr key={challan.id}>
                      <td>
                        <strong>
                          {
                            challan.challanNumber
                          }
                        </strong>
                      </td>

                      <td>
                        <div className="customer-primary">
                          <strong>
                            {
                              challan
                                .customer
                                .customerName
                            }
                          </strong>

                          <span>
                            {
                              challan
                                .customer
                                .businessName
                            }
                          </span>
                        </div>
                      </td>

                      <td>
                        {challan.totalQuantity}
                      </td>

                      <td>
                        <span
                          className={`badge ${
                            challan.status ===
                            "CONFIRMED"
                              ? "badge-success"
                              : challan.status ===
                                  "CANCELLED"
                                ? "badge-danger"
                                : "badge-warning"
                          }`}
                        >
                          {challan.status}
                        </span>
                      </td>

                      <td>
                        {new Date(
                          challan.createdAt,
                        ).toLocaleString(
                          "en-IN",
                        )}
                      </td>

                      <td>
                        <Link
                          to={`/challans/${challan.id}`}
                          className="button secondary table-action"
                        >
                          View
                        </Link>
                      </td>
                    </tr>
                  ),
                )}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
}