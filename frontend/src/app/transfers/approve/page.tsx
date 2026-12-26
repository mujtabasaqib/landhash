"use client";
import { useEffect, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { useRouter } from "next/navigation";
import { apiFetch } from "../../lib/api";
import Sidebar from "../../components/Sidebar";

interface Party {
  name: string;
  cnic: string;
  phone: string;
}

interface TransferRequest {
  id: number;
  status: "INITIATED" | "APPROVED" | "REJECTED";
  transferPrice: string | null;
  createdAt: string;
  seller: Party;
  buyer: Party;
  parcel: {
    khasraNumber: string;
    mauza: string;
    tehsil: string;
    district: string;
    area: string;
    areaUnit: string;
  };
}

type Decision = "APPROVED" | "REJECTED";

const STATUS_BADGE: Record<TransferRequest["status"], string> = {
  INITIATED: "badge-gray",
  APPROVED: "badge-green",
  REJECTED: "badge-red",
};

const emptyStyle: React.CSSProperties = {
  padding: "2rem", textAlign: "center", color: "var(--gray-500)", fontSize: "0.875rem",
};

const formatPrice = (price: string | null) =>
  price === null ? "—" : `Rs. ${Number(price).toLocaleString()}`;

export default function TransferApprovalPage() {
  const { user, token, isLoading } = useAuth();
  const router = useRouter();

  const [requests, setRequests] = useState<TransferRequest[]>([]);
  const [fetching, setFetching] = useState(true);
  const [selected, setSelected] = useState<TransferRequest | null>(null);
  const [busyId, setBusyId] = useState<number | null>(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    if (isLoading) return;
    if (!user) { router.replace("/login"); return; }
    if (user.role !== "TEHSILDAR") { router.replace("/dashboard"); return; }
    loadRequests();
  }, [user, isLoading]);

  async function loadRequests() {
    setFetching(true);
    setError("");
    try {
      const data = await apiFetch("/users/parcels/transfer/approval", {}, token);
      setRequests(data.requests ?? data);
    } catch {
      setError("Could not load transfer requests. Refresh to try again.");
    } finally {
      setFetching(false);
    }
  }

  async function handleDecision(request: TransferRequest, status: Decision) {
    const khasra = request.parcel.khasraNumber;
    let rejectionReason: string | undefined;

    if (status === "APPROVED") {
      if (!window.confirm(`Approve transfer of Khasra No. ${khasra} to ${request.buyer.name}?`)) return;
    } else {
      const reason = window.prompt(`Reason for rejecting Khasra No. ${khasra}:`)?.trim();
      if (!reason) return;
      rejectionReason = reason;
    }

    setBusyId(request.id);
    setError("");
    setNotice("");
    try {
      await apiFetch(
        `/parcels/transfer/approve/${request.id}`,
        { method: "PATCH", body: JSON.stringify({ status, rejectionReason }) },
        token
      );
      setRequests((prev) => prev.filter((r) => r.id !== request.id));
      setSelected(null);
      setNotice(`Transfer of Khasra No. ${khasra} ${status.toLowerCase()}.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setBusyId(null);
    }
  }

  function decisionButtons(request: TransferRequest) {
    const disabled = busyId !== null;
    return (
      <div style={{ display: "flex", gap: "0.5rem", justifyContent: "flex-end" }}>
        <button className="btn-sm btn-outline" disabled={disabled}
          onClick={() => handleDecision(request, "APPROVED")}>
          Approve
        </button>
        <button className="btn-sm btn-outline" disabled={disabled}
          style={{ color: "#b91c1c", borderColor: "#b91c1c" }}
          onClick={() => handleDecision(request, "REJECTED")}>
          Reject
        </button>
      </div>
    );
  }

  return (
    <div className="layout">
      <Sidebar />
      <div className="main">
        <div className="topbar">
          <span className="topbar-title">Transfer Approvals</span>
        </div>

        <div className="page-content">
          {error && <p role="alert" style={{ color: "#b91c1c" }}>{error}</p>}
          {notice && <p role="status" style={{ color: "var(--green-900)" }}>{notice}</p>}

          <div className="card">
            <div className="card-header">
              <span className="card-title">Pending Transfers</span>
              <span style={{ fontSize: "0.78rem", color: "var(--gray-500)" }}>
                {requests.length} record{requests.length !== 1 ? "s" : ""}
              </span>
            </div>
            <div className="table-wrap">
              {fetching ? (
                <div style={emptyStyle}>Loading...</div>
              ) : requests.length === 0 ? (
                <div style={emptyStyle}>No transfers are waiting for approval.</div>
              ) : (
                <table>
                  <thead>
                    <tr>
                      <th>Khasra No.</th>
                      <th>Seller</th>
                      <th>Buyer</th>
                      <th>Price</th>
                      <th>Status</th>
                      <th></th>
                    </tr>
                  </thead>
                  <tbody>
                    {requests.map((r) => (
                      <tr key={r.id}>
                        <td>
                          <button onClick={() => setSelected(r)} title="View details"
                            style={{ background: "none", border: "none", padding: 0, cursor: "pointer", textDecoration: "underline", fontFamily: "var(--font-mono)", fontSize: "0.82rem" }}>
                            {r.parcel.khasraNumber}
                          </button>
                        </td>
                        <td>{r.seller.name}</td>
                        <td>{r.buyer.name}</td>
                        <td>{formatPrice(r.transferPrice)}</td>
                        <td><span className={`badge ${STATUS_BADGE[r.status]}`}>{r.status}</span></td>
                        <td>{decisionButtons(r)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </div>
      </div>

      {selected && (
        <div className="modal-overlay" onClick={() => setSelected(null)}>
          <div className="modal" style={{ maxWidth: "520px", maxHeight: "85vh", overflowY: "auto" }}
            onClick={(e) => e.stopPropagation()}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "1.25rem" }}>
              <div className="modal-title">Transfer Details</div>
              <button aria-label="Close" onClick={() => setSelected(null)}
                style={{ background: "none", border: "none", cursor: "pointer", color: "var(--gray-500)" }}>
                ✕
              </button>
            </div>

            <Section label="Transfer">
              <Row label="Price" value={formatPrice(selected.transferPrice)} />
              <Row label="Requested" value={new Date(selected.createdAt).toLocaleString()} />
            </Section>

            {(["seller", "buyer"] as const).map((role) => (
              <Section key={role} label={role === "seller" ? "Seller" : "Buyer"}>
                <Row label="Name" value={selected[role].name} />
                <Row label="CNIC" value={selected[role].cnic} mono />
                <Row label="Phone" value={selected[role].phone} mono />
              </Section>
            ))}

            <Section label="Parcel">
              <Row label="Khasra No." value={selected.parcel.khasraNumber} mono />
              <Row label="Mauza" value={selected.parcel.mauza} />
              <Row label="Tehsil" value={selected.parcel.tehsil} />
              <Row label="District" value={selected.parcel.district} />
              <Row label="Area" value={`${selected.parcel.area} ${selected.parcel.areaUnit}`} />
            </Section>

            {decisionButtons(selected)}
          </div>
        </div>
      )}
    </div>
  );
}

function Section({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div style={{ marginBottom: "1rem" }}>
      <div style={{ fontSize: "0.75rem", color: "var(--gray-500)", fontWeight: 500, marginBottom: "0.4rem", paddingBottom: "0.3rem", borderBottom: "1px solid var(--gray-100)" }}>
        {label}
      </div>
      <div style={{ display: "grid", gap: "0.3rem" }}>{children}</div>
    </div>
  );
}

function Row({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.855rem", gap: "1rem" }}>
      <span style={{ color: "var(--gray-500)", flexShrink: 0 }}>{label}</span>
      <span style={{ color: "var(--green-900)", textAlign: "right", fontFamily: mono ? "var(--font-mono)" : "var(--font-body)", wordBreak: "break-all" }}>
        {value}
      </span>
    </div>
  );
}