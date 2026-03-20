"use client";
import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useRouter } from "next/navigation";
import { apiFetch } from "../lib/api";
import Sidebar from "../components/Sidebar";

 interface AnchoredDocument {
  id: number;
  parcelId: number;
  fileName: string;
  filePath: string;
  documentType: string;
  sha256Hash: string;
  hashPayload: object; 
  ethTxHash: string | null;
  ethBlockNumber: string | null;
  btcTxId: string | null;
  btcBlockHeight: string | null; 
  anchorStatus: 'PENDING' | 'CONFIRMED' | 'FAILED'; 
  chain: 'ETH' | 'BTC' | 'BOTH'; 
  createdAt: string; 
  anchoredAt: string | null;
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
  approvedAt: string | null;
  owner?: { name: string; cnic: string };
  digitizedBy?: { name: string };
  approvedBy?: { name: string };
  anchoredDocs: AnchoredDocument[];
}

const STATUS_BADGE: Record<string, string> = {
  DRAFT:            "badge-gray",
  PENDING_APPROVAL: "badge-gray",
  APPROVED:         "badge-green",
  REJECTED:         "badge-red",
  ANCHORED:         "badge-green",
};

export default function LandPage() {
  const { user, token, isLoading } = useAuth();
  const router = useRouter();

  const [parcels, setParcels]       = useState<LandParcel[]>([]);
  const [fetching, setFetching]     = useState(true);
  const [selected, setSelected]     = useState<LandParcel | null>(null);

  const isLandowner = user?.role === "LANDOWNER";

  useEffect(() => {
    if (isLoading) return;
    if (!user) { router.replace("/login"); return; }
    loadParcels();
  }, [user, isLoading]);

  async function loadParcels() {
    setFetching(true);
    try {
      const endpoint = isLandowner ? "/users/my-parcels" : "/users/parcels";
      const data = await apiFetch(endpoint, {}, token);
      setParcels(data.parcels ?? data);
    } catch { /* silent */ }
    finally { setFetching(false); }
  }

  const handleGeneratePDF = (parcelId: string) => {
    window.open(`http://localhost:4000/api/users/my-parcels/${parcelId}/pdf`, "_blank");
  };

  return (
    <div className="layout">
      <Sidebar />
      <div className="main">
        <div className="topbar">
          <span className="topbar-title">Land Parcels</span>
          {!isLandowner && (
            <button
              className="btn-sm btn-outline"
              onClick={() => router.push("/land/register")}
            >
              + Register Parcel
            </button>
          )}
        </div>

        <div className="page-content">
          <div className="card">
            <div className="card-header">
              <span className="card-title">
                {isLandowner ? "My Parcels" : "Digitized Parcels"}
              </span>
              <span style={{ fontSize: "0.78rem", color: "var(--gray-500)" }}>
                {parcels.length} record{parcels.length !== 1 ? "s" : ""}
              </span>
            </div>
            <div className="table-wrap">
              {fetching ? (
                <div style={{ padding: "2rem", textAlign: "center", color: "var(--gray-500)", fontSize: "0.875rem" }}>
                  Loading...
                </div>
              ) : parcels.length === 0 ? (
                <div style={{ padding: "2rem", textAlign: "center", color: "var(--gray-500)", fontSize: "0.875rem" }}>
                  No parcels found.
                </div>
              ) : (
                <table>
                  <thead>
                    <tr>
                      <th>Khasra No.</th>
                      <th>Mauza</th>
                      <th>Tehsil</th>
                      <th>Area</th>
                      <th>Status</th>
                      {isLandowner  && <th>Registered</th>}
                      {!isLandowner && <th>Owner CNIC</th>}
        {/*              {!isLandowner && <th>Digitized By</th>}
                      {!isLandowner && <th>Approved By</th>} */} 
                      <th></th>
                    </tr>
                  </thead>
                  <tbody>
                    {parcels.map((p) => (
                      <tr key={p.id}>
                        <td style={{ fontFamily: "var(--font-mono)", fontSize: "0.82rem" }}>
                          {p.khasraNumber}
                        </td>
                        <td>{p.mauza}</td>
                        <td>{p.tehsil}</td>
                        <td>{p.area} {p.areaUnit}</td>
                        <td>
                          <span className={`badge ${STATUS_BADGE[p.status] ?? "badge-gray"}`}>
                            {p.status}
                          </span>
                        </td>
                        {isLandowner && (
                          <td style={{ fontSize: "0.82rem", color: "var(--gray-500)" }}>
                            {new Date(p.createdAt).toLocaleDateString()}
                          </td>
                        )}
                        {!isLandowner && (
                          <td style={{ fontFamily: "var(--font-mono)", fontSize: "0.8rem" }}>
                            {p.ownerCnic}
                          </td>
                        )}
                        {/* 
                        {!isLandowner && (
                          <td style={{ fontSize: "0.82rem" }}>
                            {p.digitizedBy?.name ?? "—"}
                          </td>
                        )}
                        {!isLandowner && (
                          <td style={{ fontSize: "0.82rem" }}>
                            {p.approvedBy?.name ?? "—"}
                          </td>
                        )}
                          */}
                        <td>
                          <button
                            className="btn-sm btn-outline"
                            onClick={() => setSelected(p)}
                          >
                            Details
                          </button>
                          <button
                            className="btn-sm btn-outline"
                            onClick={() => handleGeneratePDF(p.id.toString())}
                          >
                            Generated PDF
                          </button>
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

      {/* ── Detail modal ── */}
      {selected && (
        <div className="modal-overlay" onClick={() => setSelected(null)}>
          <div
            className="modal"
            style={{ maxWidth: "520px", maxHeight: "85vh", overflowY: "auto" }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "1.25rem" }}>
              <div>
                <div className="modal-title" style={{ marginBottom: "0.25rem" }}>
                  Parcel Details
                </div>
                <span className={`badge ${STATUS_BADGE[selected.status] ?? "badge-gray"}`}>
                  {selected.status}
                </span>
              </div>
              <button
                onClick={() => setSelected(null)}
                style={{ background: "none", border: "none", cursor: "pointer", fontSize: "1.1rem", color: "var(--gray-500)", padding: "0.25rem" }}
              >
                ✕
              </button>
            </div>

            <div style={{ display: "grid", gap: "0.1rem" }}>
              <Section label="Record Numbers">
                <Row label="Khasra No."  value={selected.khasraNumber} mono />
                <Row label="Khata No."   value={selected.khataNumber}  mono />
                <Row label="Khewat No."  value={selected.khewatNumber ?? "—"} mono />
              </Section>

              <Section label="Location">
                <Row label="Mauza"    value={selected.mauza} />
                <Row label="Tehsil"   value={selected.tehsil} />
                <Row label="District" value={selected.district} />
                {selected.latitude && selected.longitude && (
                  <Row
                    label="Coordinates"
                    value={`${selected.latitude}, ${selected.longitude}`}
                    mono
                  />
                )}
              </Section>

              <Section label="Land Details">
                <Row label="Area"     value={`${selected.area} ${selected.areaUnit}`} />
                <Row label="Land Use" value={selected.landUse ?? "—"} />
              </Section>

              <Section label="Ownership">
                <Row label="Owner CNIC" value={selected.ownerCnic} mono />
                {selected.owner && (
                  <Row label="Owner Name" value={selected.owner.name} />
                )}
              </Section>

{/* 
              {!isLandowner && (
                <Section label="Processing">
                  <Row label="Digitized By" value={selected.digitizedBy?.name ?? "—"} />
                  <Row label="Approved By"  value={selected.approvedBy?.name  ?? "—"} />
                  <Row label="Approved At"  value={selected.approvedAt ? new Date(selected.approvedAt).toLocaleString() : "—"} />
                </Section>
              )} */}

              {!isLandowner && (
               <Section label="Blockchain Anchoring Info">
                  <Row label="Document Hash" value={selected.anchoredDocs[0].sha256Hash} />
                  <Row label="ETH Tx"  value={selected.anchoredDocs[0].ethTxHash  ?? "—"} />
                  <Row label="BTX Tx"  value={selected.anchoredDocs[0].btcTxId ?? "-"} />
              
                  <Row label="Chain"  value={selected.anchoredDocs[0].btcTxId ? "BOTH" : "ETH"} />
                </Section> )}

              <Section label="Timestamps">
                <Row label="Created"  value={new Date(selected.createdAt).toLocaleString()} />
              </Section>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ── Small helper components ── */
function Section({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div style={{ marginBottom: "1rem" }}>
      <div style={{
        fontSize: "0.65rem", textTransform: "uppercase", letterSpacing: "0.08em",
        color: "var(--gray-500)", fontWeight: 500, marginBottom: "0.4rem",
        paddingBottom: "0.3rem", borderBottom: "1px solid var(--gray-100)"
      }}>
        {label}
      </div>
      <div style={{ display: "grid", gap: "0.3rem" }}>
        {children}
      </div>
    </div>
  );
}

function Row({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.855rem", gap: "1rem" }}>
      <span style={{ color: "var(--gray-500)", flexShrink: 0 }}>{label}</span>
      <span style={{
        color: "var(--green-900)", textAlign: "right",
        fontFamily: mono ? "var(--font-mono)" : "var(--font-body)",
        fontSize: mono ? "0.8rem" : "0.855rem",
        wordBreak: "break-all"
      }}>
        {value}
      </span>
    </div>
  );
}
