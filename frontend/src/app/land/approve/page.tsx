"use client";
import { useEffect, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { useRouter } from "next/navigation";
import { apiFetch } from "../../lib/api";
import Sidebar from "../../components/Sidebar";

interface AnchoredDocument {
  id: number;
  sha256Hash: string;
  ethTxHash: string | null;
  btcTxId: string | null;
  anchorStatus: "PENDING" | "CONFIRMED" | "FAILED";
  chain: "ETH" | "BTC" | "BOTH";
}

interface LandParcel {
  id: number;
  khasraNumber: string;
  khataNumber: string;
  khewatNumber: string | null;
  mauza: string;
  tehsil: string;
  district: string;
  area: string;
  areaUnit: string;
  landUse: string | null;
  status: string;
  latitude: number | null;
  longitude: number | null;
  ownerCnic: string;
  createdAt: string;
  owner?: { name: string; cnic: string };
  digitizedBy?: { name: string };
  anchoredDocs?: AnchoredDocument[];
}

type Decision = "APPROVED" | "REJECTED";

const STATUS_BADGE: Record<string, string> = {
  DRAFT: "badge-gray",
  APPROVED: "badge-green",
  REJECTED: "badge-red",
};

const emptyStyle: React.CSSProperties = {
  padding: "2rem", textAlign: "center", color: "var(--gray-500)", fontSize: "0.875rem",
};

export default function ApprovalPage() {
  const { user, token, isLoading } = useAuth();
  const router = useRouter();

  const [parcels, setParcels] = useState<LandParcel[]>([]);
  const [fetching, setFetching] = useState(true);
  const [selected, setSelected] = useState<LandParcel | null>(null);
  const [busyId, setBusyId] = useState<number | null>(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    if (isLoading) return;
    if (!user) { router.replace("/login"); return; }
    if (user.role !== "TEHSILDAR") { router.replace("/dashboard"); return; }
    loadParcels();
  }, [user, isLoading]);

  async function loadParcels() {
    setFetching(true);
    setError("");
    try {
      const data = await apiFetch("/users/parcels/approval", {}, token);
      setParcels(data.parcels ?? data);
    } catch {
      setError("Could not load parcels. Refresh to try again.");
    } finally {
      setFetching(false);
    }
  }

  async function handleDecision(parcel: LandParcel, status: Decision) {
    const verb = status === "APPROVED" ? "Approve" : "Reject";
    if (!window.confirm(`${verb} parcel with Khasra No. ${parcel.khasraNumber}?`)) return;

    setBusyId(parcel.id);
    setError("");
    setNotice("");
    try {
      await apiFetch(
        `/parcels/approve/${parcel.id}`,
        { method: "PATCH", body: JSON.stringify({ status }) },
        token
      );
      setParcels((prev) => prev.filter((p) => p.id !== parcel.id));
      setSelected(null);
      setNotice(`Khasra No. ${parcel.khasraNumber} ${status.toLowerCase()}.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setBusyId(null);
    }
  }

  function decisionButtons(parcel: LandParcel) {
    const disabled = busyId !== null;
    return (
      <div style={{ display: "flex", gap: "0.5rem", justifyContent: "flex-end" }}>
        <button
          className="btn-sm btn-outline"
          disabled={disabled}
          onClick={() => handleDecision(parcel, "APPROVED")}
        >
          Approve
        </button>
        <button
          className="btn-sm btn-outline"
          style={{ color: "#b91c1c", borderColor: "#b91c1c" }}
          disabled={disabled}
          onClick={() => handleDecision(parcel, "REJECTED")}
        >
          Reject
        </button>
      </div>
    );
  }

  const doc = selected?.anchoredDocs?.[0];

  return (
    <div className="layout">
      <Sidebar />
      <div className="main">
        <div className="topbar">
          <span className="topbar-title">Parcel Approvals</span>
        </div>

        <div className="page-content">
          {error && <p role="alert" style={{ color: "#b91c1c" }}>{error}</p>}
          {notice && <p role="status" style={{ color: "var(--green-900)" }}>{notice}</p>}

          <div className="card">
            <div className="card-header">
              <span className="card-title">Pending Parcels</span>
              <span style={{ fontSize: "0.78rem", color: "var(--gray-500)" }}>
                {parcels.length} record{parcels.length !== 1 ? "s" : ""}
              </span>
            </div>
            <div className="table-wrap">
              {fetching ? (
                <div style={emptyStyle}>Loading...</div>
              ) : parcels.length === 0 ? (
                <div style={emptyStyle}>No parcels are waiting for approval.</div>
              ) : (
                <table>
                  <thead>
                    <tr>
                      <th>Khasra No.</th>
                      <th>Mauza</th>
                      <th>Tehsil</th>
                      <th>Area</th>
                      <th>Status</th>
                      <th>Owner CNIC</th>
                      <th></th>
                    </tr>
                  </thead>
                  <tbody>
                    {parcels.map((p) => (
                      <tr key={p.id}>
                        <td>
                          <button
                            onClick={() => setSelected(p)}
                            title="View details"
                            style={{ background: "none", border: "none", padding: 0, cursor: "pointer", textDecoration: "underline", fontFamily: "var(--font-mono)", fontSize: "0.82rem" }}
                          >
                            {p.khasraNumber}
                          </button>
                        </td>
                        <td>{p.mauza}</td>
                        <td>{p.tehsil}</td>
                        <td>{p.area} {p.areaUnit}</td>
                        <td>
                          <span className={`badge ${STATUS_BADGE[p.status] ?? "badge-gray"}`}>
                            {p.status}
                          </span>
                        </td>
                        <td style={{ fontFamily: "var(--font-mono)", fontSize: "0.8rem" }}>
                          {p.ownerCnic}
                        </td>
                        <td>{decisionButtons(p)}</td>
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
          <div
            className="modal"
            style={{ maxWidth: "520px", maxHeight: "85vh", overflowY: "auto" }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "1.25rem" }}>
              <div className="modal-title">Parcel Details</div>
              <button
                aria-label="Close"
                onClick={() => setSelected(null)}
                style={{ background: "none", border: "none", cursor: "pointer", color: "var(--gray-500)" }}
              >
                ✕
              </button>
            </div>

            <Section label="Record Numbers">
              <Row label="Khasra No." value={selected.khasraNumber} mono />
              <Row label="Khata No." value={selected.khataNumber} mono />
              <Row label="Khewat No." value={selected.khewatNumber ?? "—"} mono />
            </Section>

            <Section label="Location">
              <Row label="Mauza" value={selected.mauza} />
              <Row label="Tehsil" value={selected.tehsil} />
              <Row label="District" value={selected.district} />
              {selected.latitude != null && selected.longitude != null && (
                <Row label="Coordinates" value={`${selected.latitude}, ${selected.longitude}`} mono />
              )}
            </Section>

            <Section label="Land Details">
              <Row label="Area" value={`${selected.area} ${selected.areaUnit}`} />
              <Row label="Land Use" value={selected.landUse ?? "—"} />
            </Section>

            <Section label="Ownership">
              <Row label="Owner CNIC" value={selected.ownerCnic} mono />
              <Row label="Owner Name" value={selected.owner?.name ?? "—"} />
              <Row label="Digitized By" value={selected.digitizedBy?.name ?? "—"} />
              <Row label="Created" value={new Date(selected.createdAt).toLocaleString()} />
            </Section>

            <Section label="Blockchain Anchoring">
              {doc ? (
                <>
                  <Row label="Document Hash" value={doc.sha256Hash} mono />
                  <Row label="ETH Tx" value={doc.ethTxHash ?? "—"} mono />
                  <Row label="BTC Tx" value={doc.btcTxId ?? "—"} mono />
                  <Row label="Chain" value={doc.chain} />
                  <Row label="Anchor Status" value={doc.anchorStatus} />
                </>
              ) : (
                <Row label="Documents" value="None attached" />
              )}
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