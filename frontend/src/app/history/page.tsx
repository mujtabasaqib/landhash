"use client";
import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { apiFetch } from "../lib/api";
import Sidebar from "../components/Sidebar";

interface Party {
  address: string;
  name: string | null;
  cnic: string | null;
}

interface HistoryEvent {
  type: "REGISTERED" | "TRANSFERRED";
  from: Party | null;
  to: Party;
  txHash: string;
  timestamp: string;
}

interface ParcelHistory {
  khasraNumber: string;
  currentOwner: Party;
  ownerConsistent: boolean;
  history: HistoryEvent[];
}

const label = (p: Party) =>
  p.name
    ? `${p.name} (${p.cnic})`
    : `Unregistered wallet ${p.address.slice(0, 6)}…${p.address.slice(-4)}`;

export default function ParcelHistoryPage() {
  const { token } = useAuth();
  const [khasra, setKhasra] = useState("");
  const [result, setResult] = useState<ParcelHistory | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(""); setResult(null);
    setLoading(true);
    try {
      const data = await apiFetch(`/parcels/history?khasraNumber=${encodeURIComponent(khasra.trim())}`, {}, token);
      setResult(data);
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
          <span className="topbar-title">Parcel History</span>
        </div>
        <div className="page-content">
          <div className="card" style={{ maxWidth: "640px" }}>
            <div className="card-header">
              <span className="card-title">Search by Khasra Number</span>
            </div>
            <div className="card-body">
              {error && <div className="alert alert-error">{error}</div>}

              <form onSubmit={handleSubmit}>
                <div className="form-group">
                  <label>Khasra Number</label>
                  <input
                    placeholder="123/456"
                    value={khasra}
                    onChange={(e) => setKhasra(e.target.value)}
                    required
                  />
                </div>
                <button className="btn-primary" type="submit" disabled={loading}>
                  {loading ? "Loading..." : "View History"}
                </button>
              </form>

              {result && !result.ownerConsistent && (
                <div className="alert alert-error" style={{ marginTop: "1.25rem" }}>
                  History does not match the current owner on the blockchain: {label(result.currentOwner)}
                </div>
              )}

              {result && (
                <ol className="timeline">
                  {[...result.history].reverse().map((ev, i) => (
                    <li key={`${ev.txHash}-${ev.type}`} className="timeline-item">
                      <div className="timeline-title">
                        {ev.type === "REGISTERED" ? "Registered" : "Transferred"}
                        {i === 0 && result.ownerConsistent && (
                          <span className="timeline-badge">Current owner</span>
                        )}
                      </div>
                      {ev.from && <div>From: {label(ev.from)}</div>}
                      <div>{ev.from ? "To" : "Owner"}: {label(ev.to)}</div>
                      <div className="timeline-meta">
                        {new Date(ev.timestamp).toLocaleString()}
                        <br />
                        Tx: {ev.txHash}
                      </div>
                    </li>
                  ))}
                </ol>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}