import {
  useEffect,
  useState,
  type FormEvent,
} from "react";
import { Link, useParams } from "react-router-dom";

import { api } from "../services/api";
import { useAuth } from "../context/AuthContext";

type UserRole =
  | "ADMIN"
  | "SALES"
  | "WAREHOUSE"
  | "ACCOUNTS";

interface FollowUp {
  id: string;
  followUpDate: string;
  note: string;
  createdBy: {
    id: string;
    name: string;
    role: string;
  };
}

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
  followUps: FollowUp[];
}

interface CustomerResponse {
  success: boolean;
  data: Customer;
}

interface FollowUpsResponse {
  success: boolean;
  data: FollowUp[];
}

export default function CustomerDetails() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();

  const role = user?.role as UserRole | undefined;

  const canManageCustomer =
    role === "ADMIN" || role === "SALES";

  const [customer, setCustomer] =
    useState<Customer | null>(null);

  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isSavingFollowUp, setIsSavingFollowUp] =
    useState(false);

  const [error, setError] = useState("");

  const [isEditing, setIsEditing] = useState(false);

  const [followUpDate, setFollowUpDate] =
    useState("");
  const [followUpNote, setFollowUpNote] =
    useState("");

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

  async function loadCustomer() {
    if (!id) {
      setError("Customer ID is missing");
      setIsLoading(false);
      return;
    }

    try {
      setIsLoading(true);
      setError("");

      const response =
        await api.get<CustomerResponse>(
          `/customers/${id}`,
        );

      const loadedCustomer =
        response.data.data;

      setCustomer(loadedCustomer);

      setForm({
        customerName:
          loadedCustomer.customerName,
        mobile: loadedCustomer.mobile,
        email: loadedCustomer.email,
        businessName:
          loadedCustomer.businessName,
        gstNumber:
          loadedCustomer.gstNumber ?? "",
        customerType:
          loadedCustomer.customerType,
        address: loadedCustomer.address,
        status: loadedCustomer.status,
        followUpDate:
          loadedCustomer.followUpDate
            ? loadedCustomer.followUpDate.slice(
                0,
                10,
              )
            : "",
        notes:
          loadedCustomer.notes ?? "",
      });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load customer",
      );
    } finally {
      setIsLoading(false);
    }
  }

  async function loadFollowUps() {
    if (!id) {
      return;
    }

    try {
      const response =
        await api.get<FollowUpsResponse>(
          `/customers/${id}/follow-ups`,
        );

      setCustomer((current) =>
        current
          ? {
              ...current,
              followUps: response.data.data,
            }
          : current,
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load follow-ups",
      );
    }
  }

  useEffect(() => {
    void loadCustomer();
  }, [id]);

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

  function cancelEditing() {
    if (!customer) {
      return;
    }

    setForm({
      customerName: customer.customerName,
      mobile: customer.mobile,
      email: customer.email,
      businessName: customer.businessName,
      gstNumber: customer.gstNumber ?? "",
      customerType: customer.customerType,
      address: customer.address,
      status: customer.status,
      followUpDate: customer.followUpDate
        ? customer.followUpDate.slice(0, 10)
        : "",
      notes: customer.notes ?? "",
    });

    setIsEditing(false);
  }

  async function handleUpdate(
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    if (!id || !canManageCustomer) {
      return;
    }

    try {
      setIsSaving(true);
      setError("");

      const response =
        await api.put<CustomerResponse>(
          `/customers/${id}`,
          {
            customerName:
              form.customerName.trim(),
            mobile: form.mobile.trim(),
            email: form.email.trim(),
            businessName:
              form.businessName.trim(),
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
            notes:
              form.notes.trim() || undefined,
          },
        );

      setCustomer(response.data.data);

      setIsEditing(false);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to update customer",
      );
    } finally {
      setIsSaving(false);
    }
  }

  async function handleFollowUpSubmit(
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    if (!id || !canManageCustomer) {
      return;
    }

    try {
      setIsSavingFollowUp(true);
      setError("");

      await api.post(`/customers/${id}/follow-ups`, {
        followUpDate: new Date(
          `${followUpDate}T10:00:00`,
        ).toISOString(),
        note: followUpNote.trim(),
      });

      setFollowUpDate("");
      setFollowUpNote("");

      await loadFollowUps();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to add follow-up",
      );
    } finally {
      setIsSavingFollowUp(false);
    }
  }

  if (isLoading) {
    return (
      <main className="page-container">
        <div className="table-loading">
          <div className="loading-spinner" />
          <span>Loading customer...</span>
        </div>
      </main>
    );
  }

  if (!customer) {
    return (
      <main className="page-container">
        <div className="error-message" role="alert">
          {error || "Customer not found"}
        </div>

        <Link
          to="/customers"
          className="button secondary"
        >
          Back to Customers
        </Link>
      </main>
    );
  }

  return (
    <main className="page-container">
      <div className="page-header">
        <div>
          <p className="dashboard-eyebrow">
            CRM / CUSTOMER DETAIL
          </p>

          <h1>{customer.customerName}</h1>

          <p>
            {customer.businessName}
          </p>
        </div>

        <div className="customer-detail-actions">
          <Link
            to="/customers"
            className="button secondary"
          >
            Back to Customers
          </Link>

          {canManageCustomer &&
            !isEditing && (
              <button
                type="button"
                onClick={() =>
                  setIsEditing(true)
                }
              >
                Edit Customer
              </button>
            )}
        </div>
      </div>

      <div className="role-access-banner">
        <span className="role-access-label">
          ACCESS
        </span>

        <span>
          {canManageCustomer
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

      {isEditing ? (
        <section className="card customer-form-card">
          <div className="section-heading">
            <div>
              <h2>Edit Customer</h2>

              <p className="muted">
                Update the customer master record.
              </p>
            </div>
          </div>

          <form onSubmit={handleUpdate}>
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
                />
              </div>
            </div>

            <div className="form-actions">
              <button
                type="button"
                className="secondary"
                onClick={cancelEditing}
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
                  : "Save Changes"}
              </button>
            </div>
          </form>
        </section>
      ) : (
        <section className="card customer-detail-card">
          <div className="section-heading">
            <div>
              <h2>Customer Information</h2>

              <p className="muted">
                Master record
              </p>
            </div>

            <span
              className={`badge ${
                customer.status === "ACTIVE"
                  ? "badge-success"
                  : customer.status === "INACTIVE"
                    ? "badge-danger"
                    : "badge-warning"
              }`}
            >
              {customer.status}
            </span>
          </div>

          <div className="detail-grid">
            <div className="detail-item">
              <span>Customer Name</span>
              <strong>
                {customer.customerName}
              </strong>
            </div>

            <div className="detail-item">
              <span>Business Name</span>
              <strong>
                {customer.businessName}
              </strong>
            </div>

            <div className="detail-item">
              <span>Mobile</span>
              <strong>
                {customer.mobile}
              </strong>
            </div>

            <div className="detail-item">
              <span>Email</span>
              <strong>
                {customer.email}
              </strong>
            </div>

            <div className="detail-item">
              <span>Customer Type</span>
              <strong>
                {customer.customerType}
              </strong>
            </div>

            <div className="detail-item">
              <span>GST Number</span>
              <strong>
                {customer.gstNumber ||
                  "Not provided"}
              </strong>
            </div>

            <div className="detail-item detail-item-full">
              <span>Address</span>
              <strong>
                {customer.address}
              </strong>
            </div>

            <div className="detail-item detail-item-full">
              <span>Notes</span>
              <strong>
                {customer.notes ||
                  "No notes"}
              </strong>
            </div>

            <div className="detail-item">
              <span>Next Follow-up</span>
              <strong>
                {customer.followUpDate
                  ? new Date(
                      customer.followUpDate,
                    ).toLocaleDateString(
                      "en-IN",
                    )
                  : "Not scheduled"}
              </strong>
            </div>
          </div>
        </section>
      )}

      {canManageCustomer && (
        <section className="card">
          <div className="section-heading">
            <div>
              <h2>Add Follow-up</h2>

              <p className="muted">
                Record the next customer interaction.
              </p>
            </div>
          </div>

          <form
            onSubmit={handleFollowUpSubmit}
            className="form-grid"
          >
            <div>
              <label htmlFor="followUpDate">
                Date
              </label>

              <input
                id="followUpDate"
                type="date"
                value={followUpDate}
                onChange={(event) =>
                  setFollowUpDate(
                    event.target.value,
                  )
                }
                required
              />
            </div>

            <div className="form-field-full">
              <label htmlFor="followUpNote">
                Follow-up Note
              </label>

              <textarea
                id="followUpNote"
                value={followUpNote}
                onChange={(event) =>
                  setFollowUpNote(
                    event.target.value,
                  )
                }
                placeholder="Enter follow-up note"
                rows={3}
                required
              />
            </div>

            <div className="form-field-full">
              <button
                type="submit"
                disabled={isSavingFollowUp}
              >
                {isSavingFollowUp
                  ? "Saving..."
                  : "Add Follow-up"}
              </button>
            </div>
          </form>
        </section>
      )}

      <section className="card">
        <div className="section-heading">
          <div>
            <h2>Follow-up History</h2>

            <p className="muted">
              Customer interaction history
            </p>
          </div>
        </div>

        {customer.followUps.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">
              —
            </div>

            <strong>
              No follow-ups yet
            </strong>

            <span className="muted">
              Follow-up activity will appear here.
            </span>
          </div>
        ) : (
          <div className="follow-up-list">
            {customer.followUps.map(
              (followUp) => (
                <article
                  key={followUp.id}
                  className="follow-up-item"
                >
                  <div className="follow-up-date">
                    {new Date(
                      followUp.followUpDate,
                    ).toLocaleDateString(
                      "en-IN",
                    )}
                  </div>

                  <div className="follow-up-content">
                    <strong>
                      {followUp.note}
                    </strong>

                    <span className="muted">
                      Added by{" "}
                      {followUp.createdBy.name}
                    </span>
                  </div>
                </article>
              ),
            )}
          </div>
        )}
      </section>
    </main>
  );
}