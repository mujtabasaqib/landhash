"use client";
import { useCallback, useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { apiFetch } from "../lib/api";
import Sidebar from "../components/Sidebar";

interface LandTransferForm {
  buyerName: string;
  buyerCnic: string;
  khasraNumber: string;
  transferPrice: string;
}

const emptyForm: LandTransferForm = {
  buyerName: "", buyerCnic: "", khasraNumber: "", transferPrice: "",
};

interface TransferRequest {
  id: number;
  status: "INITIATED" | "PENDING_APPROVAL" | "APPROVED" | "REJECTED" | "COMPLETED";
  transferPrice: string | null;
  rejectionReason: string | null;
  createdAt: string;
  buyer: { name: string; cnic: string };
  parcel: { khasraNumber: string };
}

const STATUS_BADGE: Record<TransferRequest["status"], string> = {
  INITIATED: "badge-gray",
  PENDING_APPROVAL: "badge-gray",
  APPROVED: "badge-green",
  REJECTED: "badge-red",
  COMPLETED: "badge-green",
};

const emptyStyle: React.CSSProperties = {
  padding: "2rem", textAlign: "center", color: "var(--gray-500)", fontSize: "0.875rem",
};

const formatPrice = (price: string | null) =>
  price === null ? "—" : `Rs. ${Number(price).toLocaleString()}`;

export default function LandTransferPage() {
  const { token } = useAuth();
  const [form, setForm]       = useState<LandTransferForm>(emptyForm);
  const [error, setError]     = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const [requests, setRequests]       = useState<TransferRequest[]>([]);
  const [listLoading, setListLoading] = useState(true);
  const [listError, setListError]     = useState("");

  const loadRequests = useCallback(async () => {
    if (!token) return;
    try {
      const data = await apiFetch("/users/parcels/transfer/mine", {}, token);
      setRequests(data.requests);
      setListError("");
    } catch (err) {
      setListError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setListLoading(false);
    }
  }, [token]);

  useEffect(() => {
    loadRequests();
  }, [loadRequests]);

  function handleChange(e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(""); setSuccess("");
    setLoading(true);
    try {
      await apiFetch("/parcels/transfer", {
        method: "POST",
        body: JSON.stringify(form),
      }, token);
      setSuccess("Land parcel transfer request initiated successfully.");
      setForm(emptyForm);
      await loadRequests();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="layout">
      <Sidebar />
      <div className="main">
        <div className="topbar">
          <span className="topbar-title">Transfer Land Parcel</span>
        </div>
        <div className="page-content">
          <div className="card" style={{ maxWidth: "640px" }}>
            <div className="card-header">
              <span className="card-title">Transfer Parcel</span>
            </div>
            <div className="card-body">
              {error   && <div className="alert alert-error">{error}</div>}
              {success && <div className="alert alert-success">{success}</div>}

              <form onSubmit={handleSubmit}>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0 1rem" }}>
                  <div className="form-group">
                    <label>Buyer Name</label>
                    <input name="buyerName" placeholder="Muhammad Faisal" value={form.buyerName} onChange={handleChange} required />
                  </div>
                  <div className="form-group">
                    <label>Buyer CNIC</label>
                    <input name="buyerCnic" placeholder="XXXXX-XXXXXXX-X" value={form.buyerCnic} onChange={handleChange} required />
                  </div>
                  <div className="form-group">
                    <label>Khasra Number</label>
                    <input name="khasraNumber" placeholder="123/456" value={form.khasraNumber} onChange={handleChange} required />
                  </div>
                  <div className="form-group">
                    <label>Transfer Price (PKR)</label>
                    <input name="transferPrice" placeholder="3000000" type="number" step="1" min="0" value={form.transferPrice} onChange={handleChange} required />
                  </div>
                </div>

                <button className="btn-primary" type="submit" disabled={loading}>
                  {loading ? "Transferring..." : "Transfer Parcel"}
                </button>
              </form>
            </div>
          </div>

          <div className="card" style={{ marginTop: "1.25rem" }}>
            <div className="card-header">
              <span className="card-title">My Transfer Requests</span>
              <span style={{ fontSize: "0.78rem", color: "var(--gray-500)" }}>
                {requests.length} record{requests.length !== 1 ? "s" : ""}
              </span>
            </div>
            {listError && <p role="alert" style={{ color: "#b91c1c", padding: "0 1rem" }}>{listError}</p>}
            <div className="table-wrap">
              {listLoading ? (
                <div style={emptyStyle}>Loading...</div>
              ) : requests.length === 0 ? (
                !listError && <div style={emptyStyle}>No transfer requests yet.</div>
              ) : (
                <table>
                  <thead>
                    <tr>
                      <th>Khasra No.</th>
                      <th>Buyer</th>
                      <th>Price</th>
                      <th>Requested</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {requests.map((r) => (
                      <tr key={r.id}>
                        <td style={{ fontFamily: "var(--font-mono)", fontSize: "0.82rem" }}>{r.parcel.khasraNumber}</td>
                        <td>{r.buyer.name}</td>
                        <td>{formatPrice(r.transferPrice)}</td>
                        <td>{new Date(r.createdAt).toLocaleDateString()}</td>
                        <td>
                          <span className={`badge ${STATUS_BADGE[r.status]}`}>{r.status.replace("_", " ")}</span>
                          {r.status === "REJECTED" && r.rejectionReason && (
                            <div style={{ fontSize: "0.75rem", color: "var(--gray-500)", marginTop: "0.25rem" }}>
                              {r.rejectionReason}
                            </div>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}