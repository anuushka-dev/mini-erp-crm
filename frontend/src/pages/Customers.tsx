import { useEffect, useState, type FormEvent } from "react";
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
  mobile: string;
  email: string;
  businessName: string;
  gstNumber?: string | null;
  customerType: "RETAIL" | "WHOLESALE" | "DISTRIBUTOR";
  address: string;
  status: "LEAD" | "ACTIVE" | "INACTIVE";
  followUpDate?: string | null;
  notes?: string | null;
}

interface CustomersResponse {
  success: boolean;
  data: Customer[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export default function Customers() {
  const { user } = useAuth();

  const role = user?.role as UserRole | undefined;

  const canManageCustomers =
    role === "ADMIN" || role === "SALES";

  const [customers, setCustomers] = useState<Customer[]>([]);
  const [search, setSearch] = useState("");

  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);

  const [form, setForm] = useState({
    customerName: "",
    mobile: "",
    email: "",
    businessName: "",
    gstNumber: "",
    customerType: "RETAIL",
    address: "",
    status: "LEAD",
    followUpDate: "",
    notes: "",
  });

  async function loadCustomers(searchTerm = "") {
    try {
      setIsLoading(true);
      setError("");

      const params = new URLSearchParams({
        limit: "100",
      });

      if (searchTerm.trim()) {
        params.set("search", searchTerm.trim());
      }

      const response = await api.get<CustomersResponse>(
        `/customers?${params.toString()}`,
      );

      setCustomers(response.data.data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load customers",
      );
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    void loadCustomers();
  }, []);

  function handleChange(
    event: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >,
  ) {
    const { name, value } = event.target;

    setForm((current) => ({
      ...current,
      [name]: value,
    }));
  }

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    if (!canManageCustomers) {
      return;
    }

    try {
      setIsSaving(true);
      setError("");

      await api.post("/customers", {
        customerName: form.customerName.trim(),
        mobile: form.mobile.trim(),
        email: form.email.trim(),
        businessName: form.businessName.trim(),
        gstNumber:
          form.gstNumber.trim() || undefined,
        customerType: form.customerType,
        address: form.address.trim(),
        status: form.status,
        followUpDate: form.followUpDate
          ? new Date(
              `${form.followUpDate}T10:00:00`,
            ).toISOString()
          : undefined,
        notes: form.notes.trim() || undefined,
      });

      setForm({
        customerName: "",
        mobile: "",
        email: "",
        businessName: "",
        gstNumber: "",
        customerType: "RETAIL",
        address: "",
        status: "LEAD",
        followUpDate: "",
        notes: "",
      });

      setShowForm(false);

      await loadCustomers(search);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to create customer",
      );
    } finally {
      setIsSaving(false);
    }
  }

  async function handleSearch(
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();
    await loadCustomers(search);
  }

  function clearSearch() {
    setSearch("");
    void loadCustomers("");
  }

  const activeCustomers = customers.filter(
    (customer) => customer.status === "ACTIVE",
  ).length;

  const leads = customers.filter(
    (customer) => customer.status === "LEAD",
  ).length;

  const distributors = customers.filter(
    (customer) =>
      customer.customerType === "DISTRIBUTOR",
  ).length;

  return (
    <main className="page-container">
      <div className="page-header">
        <div>
          <p className="dashboard-eyebrow">
            CRM / CUSTOMER MANAGEMENT
          </p>

          <h1>Customers</h1>

          <p>
            Manage customer records, relationship status
            and follow-up activity.
          </p>
        </div>

        {canManageCustomers && (
          <button
            type="button"
            onClick={() =>
              setShowForm((current) => !current)
            }
          >
            {showForm
              ? "Close Form"
              : "+ Add Customer"}
          </button>
        )}
      </div>

      <div className="role-access-banner">
        <span className="role-access-label">
          ACCESS
        </span>

        <span>
          {canManageCustomers
            ? "Customer management"
            : "Read-only customer access"}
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
            TOTAL CUSTOMERS
          </span>

          <strong className="customer-stat-value">
            {customers.length}
          </strong>

          <span className="muted">
            Currently loaded
          </span>
        </article>

        <article className="card stat-card customer-stat">
          <span className="customer-stat-label">
            ACTIVE
          </span>

          <strong className="customer-stat-value">
            {activeCustomers}
          </strong>

          <span className="muted">
            Active accounts
          </span>
        </article>

        <article className="card stat-card customer-stat">
          <span className="customer-stat-label">
            LEADS
          </span>

          <strong className="customer-stat-value">
            {leads}
          </strong>

          <span className="muted">
            Potential customers
          </span>
        </article>

        <article className="card stat-card customer-stat">
          <span className="customer-stat-label">
            DISTRIBUTORS
          </span>

          <strong className="customer-stat-value">
            {distributors}
          </strong>

          <span className="muted">
            Distributor accounts
          </span>
        </article>
      </section>

      <section className="card customer-toolbar-card">
        <form
          onSubmit={handleSearch}
          className="customer-search-form"
        >
          <div className="customer-search-input">
            <label htmlFor="customer-search">
              Search customers
            </label>

            <input
              id="customer-search"
              type="search"
              value={search}
              onChange={(event) =>
                setSearch(event.target.value)
              }
              placeholder="Name, mobile, business or email"
            />
          </div>

          <button type="submit">
            Search
          </button>

          <button
            type="button"
            className="secondary"
            onClick={clearSearch}
          >
            Clear
          </button>
        </form>
      </section>

      {showForm && canManageCustomers && (
        <section className="card customer-form-card">
          <div className="section-heading">
            <div>
              <h2>Add Customer</h2>

              <p className="muted">
                Create a new CRM customer record.
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="form-grid">
              <div>
                <label htmlFor="customerName">
                  Customer Name
                </label>

                <input
                  id="customerName"
                  name="customerName"
                  value={form.customerName}
                  onChange={handleChange}
                  required
                />
              </div>

              <div>
                <label htmlFor="businessName">
                  Business Name
                </label>

                <input
                  id="businessName"
                  name="businessName"
                  value={form.businessName}
                  onChange={handleChange}
                  required
                />
              </div>

              <div>
                <label htmlFor="mobile">
                  Mobile Number
                </label>

                <input
                  id="mobile"
                  name="mobile"
                  value={form.mobile}
                  onChange={handleChange}
                  required
                />
              </div>

              <div>
                <label htmlFor="email">
                  Email
                </label>

                <input
                  id="email"
                  name="email"
                  type="email"
                  value={form.email}
                  onChange={handleChange}
                  required
                />
              </div>

              <div>
                <label htmlFor="gstNumber">
                  GST Number
                </label>

                <input
                  id="gstNumber"
                  name="gstNumber"
                  value={form.gstNumber}
                  onChange={handleChange}
                  placeholder="Optional"
                />
              </div>

              <div>
                <label htmlFor="customerType">
                  Customer Type
                </label>

                <select
                  id="customerType"
                  name="customerType"
                  value={form.customerType}
                  onChange={handleChange}
                >
                  <option value="RETAIL">
                    Retail
                  </option>

                  <option value="WHOLESALE">
                    Wholesale
                  </option>

                  <option value="DISTRIBUTOR">
                    Distributor
                  </option>
                </select>
              </div>

              <div>
                <label htmlFor="status">
                  Status
                </label>

                <select
                  id="status"
                  name="status"
                  value={form.status}
                  onChange={handleChange}
                >
                  <option value="LEAD">
                    Lead
                  </option>

                  <option value="ACTIVE">
                    Active
                  </option>

                  <option value="INACTIVE">
                    Inactive
                  </option>
                </select>
              </div>

              <div>
                <label htmlFor="followUpDate">
                  Follow-up Date
                </label>

                <input
                  id="followUpDate"
                  name="followUpDate"
                  type="date"
                  value={form.followUpDate}
                  onChange={handleChange}
                />
              </div>

              <div className="form-field-full">
                <label htmlFor="address">
                  Address
                </label>

                <textarea
                  id="address"
                  name="address"
                  value={form.address}
                  onChange={handleChange}
                  rows={3}
                  required
                />
              </div>

              <div className="form-field-full">
                <label htmlFor="notes">
                  Notes
                </label>

                <textarea
                  id="notes"
                  name="notes"
                  value={form.notes}
                  onChange={handleChange}
                  rows={3}
                  placeholder="Optional customer notes"
                />
              </div>
            </div>

            <div className="form-actions">
              <button
                type="button"
                className="secondary"
                onClick={() => setShowForm(false)}
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={isSaving}
              >
                {isSaving
                  ? "Saving..."
                  : "Create Customer"}
              </button>
            </div>
          </form>
        </section>
      )}

      <section className="card">
        <div className="section-heading">
          <div>
            <h2>Customer Directory</h2>

            <p className="muted">
              {customers.length} customer
              {customers.length === 1
                ? ""
                : "s"}
            </p>
          </div>

          <button
            type="button"
            className="secondary"
            onClick={() =>
              void loadCustomers(search)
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
              Loading customers...
            </span>
          </div>
        ) : customers.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">
              —
            </div>

            <strong>
              No customers found
            </strong>

            <span className="muted">
              Try another search or create a new
              customer.
            </span>
          </div>
        ) : (
          <div className="data-table-wrapper">
            <table className="data-table customer-table">
              <thead>
                <tr>
                  <th>Customer</th>
                  <th>Business</th>
                  <th>Type</th>
                  <th>Status</th>
                  <th>Mobile</th>
                  <th>Follow-up</th>
                  <th />
                </tr>
              </thead>

              <tbody>
                {customers.map((customer) => (
                  <tr key={customer.id}>
                    <td>
                      <div className="customer-primary">
                        <strong>
                          {customer.customerName}
                        </strong>

                        <span>
                          {customer.email}
                        </span>
                      </div>
                    </td>

                    <td>
                      {customer.businessName}
                    </td>

                    <td>
                      <span className="type-pill">
                        {customer.customerType}
                      </span>
                    </td>

                    <td>
                      <span
                        className={`badge ${
                          customer.status === "ACTIVE"
                            ? "badge-success"
                            : customer.status ===
                                "INACTIVE"
                              ? "badge-danger"
                              : "badge-warning"
                        }`}
                      >
                        {customer.status}
                      </span>
                    </td>

                    <td>{customer.mobile}</td>

                    <td>
                      {customer.followUpDate
                        ? new Date(
                            customer.followUpDate,
                          ).toLocaleDateString(
                            "en-IN",
                          )
                        : "—"}
                    </td>

                    <td>
                      <Link
                        to={`/customers/${customer.id}`}
                        className="button secondary table-action"
                      >
                        View
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
}