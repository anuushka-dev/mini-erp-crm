import {
  useEffect,
  useState,
} from "react";
import {
  Link,
  useParams,
} from "react-router-dom";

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
  mobile: string;
  email: string;
  gstNumber?: string | null;
  address: string;
}

interface ChallanItem {
  id: string;
  productId: string;
  productNameSnapshot: string;
  skuSnapshot: string;
  unitPriceSnapshot: number | string;
  quantity: number;
}

interface Challan {
  id: string;
  challanNumber: string;
  customerId: string;
  status:
    | "DRAFT"
    | "CONFIRMED"
    | "CANCELLED";
  totalQuantity: number;
  createdAt: string;
  updatedAt: string;
  customer: Customer;
  items: ChallanItem[];
}

interface ChallanResponse {
  success: boolean;
  data: Challan;
}

export default function ChallanDetails() {
  const { id } = useParams<{ id: string }>();

  const { user } = useAuth();

  const role = user?.role as
    | UserRole
    | undefined;

  const canManageChallan =
    role === "ADMIN" ||
    role === "SALES";

  const [challan, setChallan] =
    useState<Challan | null>(null);

  const [isLoading, setIsLoading] =
    useState(true);

  const [isActionLoading, setIsActionLoading] =
    useState(false);

  const [isPdfLoading, setIsPdfLoading] =
    useState(false);

  const [error, setError] =
    useState("");

  async function loadChallan() {
    if (!id) {
      setError(
        "Challan ID is missing",
      );
      setIsLoading(false);
      return;
    }

    try {
      setIsLoading(true);
      setError("");

      const response =
        await api.get<ChallanResponse>(
          `/challans/${id}`,
        );

      setChallan(
        response.data.data,
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load challan",
      );
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    void loadChallan();
  }, [id]);

  async function handleConfirm() {
    if (
      !challan ||
      !canManageChallan
    ) {
      return;
    }

    try {
      setIsActionLoading(true);
      setError("");

      const response =
        await api.post<ChallanResponse>(
          `/challans/${challan.id}/confirm`,
        );

      setChallan(
        response.data.data,
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to confirm challan",
      );
    } finally {
      setIsActionLoading(false);
    }
  }

  async function handleCancel() {
    if (
      !challan ||
      !canManageChallan
    ) {
      return;
    }

    try {
      setIsActionLoading(true);
      setError("");

      const response =
        await api.post<ChallanResponse>(
          `/challans/${challan.id}/cancel`,
        );

      setChallan(
        response.data.data,
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to cancel challan",
      );
    } finally {
      setIsActionLoading(false);
    }
  }

  async function handleGeneratePdf() {
    if (!challan) {
      return;
    }

    try {
      setIsPdfLoading(true);
      setError("");

      const response =
        await api.get<Blob>(
          `/challans/${challan.id}/pdf`,
          {
            responseType: "blob",
          },
        );

      const blobUrl =
        window.URL.createObjectURL(
          response.data,
        );

      const link =
        document.createElement("a");

      link.href = blobUrl;

      link.download =
        `${challan.challanNumber}.pdf`;

      document.body.appendChild(
        link,
      );

      link.click();

      link.remove();

      window.URL.revokeObjectURL(
        blobUrl,
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to generate PDF",
      );
    } finally {
      setIsPdfLoading(false);
    }
  }

  if (isLoading) {
    return (
      <main className="page-container">
        <div className="table-loading">
          <div className="loading-spinner" />

          <span>
            Loading challan...
          </span>
        </div>
      </main>
    );
  }

  if (!challan) {
    return (
      <main className="page-container">
        <div
          className="error-message"
          role="alert"
        >
          {error ||
            "Challan not found"}
        </div>

        <Link
          to="/challans"
          className="button secondary"
        >
          Back to Challans
        </Link>
      </main>
    );
  }

  const statusClass =
    challan.status === "CONFIRMED"
      ? "badge-success"
      : challan.status === "CANCELLED"
        ? "badge-danger"
        : "badge-warning";

  const totalValue =
    challan.items.reduce(
      (total, item) =>
        total +
        Number(
          item.unitPriceSnapshot,
        ) *
          item.quantity,
      0,
    );

  return (
    <main className="page-container">
      <div className="page-header">
        <div>
          <p className="dashboard-eyebrow">
            SALES / CHALLAN DETAIL
          </p>

          <h1>
            {challan.challanNumber}
          </h1>

          <p>
            Created{" "}
            {new Date(
              challan.createdAt,
            ).toLocaleString(
              "en-IN",
            )}
          </p>
        </div>

        <Link
          to="/challans"
          className="button secondary"
        >
          Back to Challans
        </Link>
      </div>

      <div className="role-access-banner">
        <span className="role-access-label">
          ACCESS
        </span>

        <span>
          {canManageChallan
            ? "Sales document management"
            : "Read-only sales document access"}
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

      <section className="grid challan-summary-grid">
        <article className="card challan-summary-card">
          <span>STATUS</span>

          <strong>
            <span
              className={`badge ${statusClass}`}
            >
              {challan.status}
            </span>
          </strong>
        </article>

        <article className="card challan-summary-card">
          <span>TOTAL QUANTITY</span>

          <strong>
            {challan.totalQuantity}
          </strong>
        </article>

        <article className="card challan-summary-card">
          <span>ITEM LINES</span>

          <strong>
            {challan.items.length}
          </strong>
        </article>

        <article className="card challan-summary-card">
          <span>DOCUMENT VALUE</span>

          <strong>
            ₹{totalValue.toFixed(2)}
          </strong>
        </article>
      </section>

      <section className="card">
        <div className="section-heading">
          <div>
            <h2>Customer</h2>

            <p className="muted">
              Customer associated with this challan.
            </p>
          </div>
        </div>

        <div className="detail-grid">
          <div className="detail-item">
            <span>Customer Name</span>

            <strong>
              {challan.customer.customerName}
            </strong>
          </div>

          <div className="detail-item">
            <span>Business Name</span>

            <strong>
              {challan.customer.businessName}
            </strong>
          </div>

          <div className="detail-item">
            <span>Mobile</span>

            <strong>
              {challan.customer.mobile}
            </strong>
          </div>

          <div className="detail-item">
            <span>Email</span>

            <strong>
              {challan.customer.email}
            </strong>
          </div>

          <div className="detail-item">
            <span>GST Number</span>

            <strong>
              {challan.customer.gstNumber ||
                "Not provided"}
            </strong>
          </div>

          <div className="detail-item detail-item-full">
            <span>Address</span>

            <strong>
              {challan.customer.address}
            </strong>
          </div>
        </div>
      </section>

      <section className="card">
        <div className="section-heading">
          <div>
            <h2>Challan Items</h2>

            <p className="muted">
              Product snapshots preserved at transaction time.
            </p>
          </div>
        </div>

        <div className="data-table-wrapper">
          <table className="data-table">
            <thead>
              <tr>
                <th>Product</th>
                <th>SKU</th>
                <th>Unit Price</th>
                <th>Quantity</th>
                <th>Line Total</th>
              </tr>
            </thead>

            <tbody>
              {challan.items.map(
                (item) => {
                  const unitPrice =
                    Number(
                      item.unitPriceSnapshot,
                    );

                  const lineTotal =
                    unitPrice *
                    item.quantity;

                  return (
                    <tr key={item.id}>
                      <td>
                        <strong>
                          {
                            item.productNameSnapshot
                          }
                        </strong>
                      </td>

                      <td>
                        <span className="type-pill">
                          {
                            item.skuSnapshot
                          }
                        </span>
                      </td>

                      <td>
                        ₹
                        {unitPrice.toFixed(
                          2,
                        )}
                      </td>

                      <td>
                        {item.quantity}
                      </td>

                      <td>
                        ₹
                        {lineTotal.toFixed(
                          2,
                        )}
                      </td>
                    </tr>
                  );
                },
              )}
            </tbody>
          </table>
        </div>

        <div className="challan-total">
          <span>
            Total Value
          </span>

          <strong>
            ₹{totalValue.toFixed(2)}
          </strong>
        </div>
      </section>

      <section className="card">
        <div className="section-heading">
          <div>
            <h2>Actions</h2>

            <p className="muted">
              Available actions for your role.
            </p>
          </div>
        </div>

        <div className="toolbar">
          {canManageChallan &&
            challan.status ===
              "DRAFT" && (
              <>
                <button
                  type="button"
                  onClick={
                    handleConfirm
                  }
                  disabled={
                    isActionLoading
                  }
                >
                  {isActionLoading
                    ? "Processing..."
                    : "Confirm Challan"}
                </button>

                <button
                  type="button"
                  className="danger"
                  onClick={
                    handleCancel
                  }
                  disabled={
                    isActionLoading
                  }
                >
                  Cancel Challan
                </button>
              </>
            )}

          <button
            type="button"
            className="secondary"
            onClick={
              handleGeneratePdf
            }
            disabled={
              isPdfLoading
            }
          >
            {isPdfLoading
              ? "Generating PDF..."
              : "Generate PDF"}
          </button>
        </div>
      </section>
    </main>
  );
}