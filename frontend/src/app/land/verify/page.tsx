"use client";
import { useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { apiFetch } from "../../lib/api";
import Sidebar from "../../components/Sidebar";

interface VerifyByKhasraResult {
  verified: boolean;
  reason?: string;
  anchorValid?: boolean;
  rowValid?: boolean;
  ownerValid?: boolean;
  detailsValid?: boolean | null;
  cnicValid?: boolean | null;
  computedHash?: string;
  storedHash?: string;
  anchoredAt?: string | null;
  txHash?: string | null;
  btcTx?: string | null;
}

interface LandownerVerifyForm {
  cnic: string;
  khasraNumber: string;
  khataNumber: string;
  khewatNumber: string;
  mauza: string;
  tehsil: string;
  district: string;
  area: string;
  areaUnit: string;
  landUse: string;
}

const emptyVerifyForm: LandownerVerifyForm = {
  cnic: "", khasraNumber: "", khataNumber: "", khewatNumber: "",
  mauza: "", tehsil: "", district: "",
  area: "", areaUnit: "Marla", landUse: "",
};

const REASONS: Record<string, string> = {
  PARCEL_NOT_IN_DB: "No parcel found with this khasra number.",
  NO_ANCHORED_DOCUMENT: "This parcel has no anchored document.",
  PARCEL_NOT_ON_CHAIN: "This parcel is not registered on the blockchain.",
};

const CHECKS = [
  ["anchorValid", "Original record matches blockchain"],
  ["rowValid", "Database land details are unchanged"],
  ["ownerValid", "Database owner matches blockchain owner"],
  ["detailsValid", "Entered land details match original record"],
  ["cnicValid", "Entered CNIC matches current owner"],
] as const;

function ResultBox({ result }: { result: VerifyByKhasraResult }) {
  return (
    <div className={`alert ${result.verified ? "alert-success" : "alert-error"}`}
      style={{ marginTop: "1.25rem" }}>
      <strong>{result.verified ? "✓ Verified" : "✗ Not Verified"}</strong>

      {result.reason ? (
        <div>{REASONS[result.reason] ?? result.reason}</div>
      ) : (
        <>
          {CHECKS.map(([key, label]) =>
            result[key] == null ? null : (
              <div key={key}>{result[key] ? "✓" : "✗"} {label}</div>
            ))}
          <div style={{ marginTop: "0.75rem", fontSize: "0.78rem", fontFamily: "var(--font-mono)", wordBreak: "break-all" }}>
            <div><strong>Computed Hash:</strong> {result.computedHash}</div>
            <div><strong>Stored Hash:</strong> {result.storedHash}</div>
            <div><strong>ETH Tx Hash:</strong> {result.txHash ?? "—"}</div>
            <div><strong>Anchored At:</strong> {result.anchoredAt ? new Date(result.anchoredAt).toLocaleString() : "—"}</div>
            <div><strong>BTC TX:</strong> {result.btcTx ?? "—"}</div>
          </div>
        </>
      )}
    </div>
  );
}

export default function LandVerifyPage() {
  const { token, user } = useAuth();
  const isLandowner = user?.role === "LANDOWNER";

  // govt actor state
  const [khasra, setKhasra]           = useState("");
  const [khasraResult, setKhasraResult] = useState<VerifyByKhasraResult | null>(null);

  // landowner state
  const [form, setForm]               = useState<LandownerVerifyForm>(emptyVerifyForm);
  const [verifyResult, setVerifyResult] = useState<VerifyByKhasraResult| null>(null);

  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState("");

  function handleChange(e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  }

  async function handleKhasraVerify(e: React.FormEvent) {
    e.preventDefault();
    setError(""); setKhasraResult(null);
    setLoading(true);
    try {
      const data = await apiFetch(`/parcels/verify?khasraNumber=${encodeURIComponent(khasra)}`, {}, token);
      setKhasraResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  async function handleLandownerVerify(e: React.FormEvent) {
    e.preventDefault();
    setError(""); setVerifyResult(null);
    setLoading(true);
    try {
      const data = await apiFetch("/parcels/verify", {
        method: "POST",
        body: JSON.stringify(form),
      }, token);
      setVerifyResult(data);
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
          <span className="topbar-title">Verify Land Record</span>
        </div>
        <div className="page-content">
          <div className="card" style={{ maxWidth: "640px" }}>
            <div className="card-header">
              <span className="card-title">
                {isLandowner ? "Verify Your Record" : "Verify by Khasra Number"}
              </span>
            </div>
            <div className="card-body">
              {error && <div className="alert alert-error">{error}</div>}

              {/* ── Govt actor view ── */}
              {!isLandowner && (
                <>
                  <form onSubmit={handleKhasraVerify}>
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
                      {loading ? "Verifying..." : "Verify"}
                    </button>
                  </form>
                 {khasraResult && <ResultBox result={khasraResult} />} 
                </>
              )}

              {/* ── Landowner view ── */}
              {isLandowner && (
                <>
                  <form onSubmit={handleLandownerVerify}>
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0 1rem" }}>
                      <div className="form-group">
                        <label>Owner CNIC</label>
                        <input name="cnic" placeholder="XXXXX-XXXXXXX-X" value={form.cnic} onChange={handleChange} required />
                      </div>
                      <div className="form-group">
                        <label>Khasra Number</label>
                        <input name="khasraNumber" placeholder="123/456" value={form.khasraNumber} onChange={handleChange} required />
                      </div>
                      <div className="form-group">
                        <label>Khata Number</label>
                        <input name="khataNumber" placeholder="KH-789" value={form.khataNumber} onChange={handleChange} required />
                      </div>
                      <div className="form-group">
                        <label>Khewat Number</label>
                        <input name="khewatNumber" placeholder="KHW-001" value={form.khewatNumber} onChange={handleChange} />
                      </div>
                      <div className="form-group">
                        <label>Mauza</label>
                        <input name="mauza" placeholder="Mauza Alipur" value={form.mauza} onChange={handleChange} required />
                      </div>
                      <div className="form-group">
                        <label>Tehsil</label>
                        <input name="tehsil" placeholder="Lahore" value={form.tehsil} onChange={handleChange} required />
                      </div>
                      <div className="form-group">
                        <label>District</label>
                        <input name="district" placeholder="Lahore" value={form.district} onChange={handleChange} required />
                      </div>
                      <div className="form-group">
                        <label>Land Use</label>
                        <input name="landUse" placeholder="AGRICULTURAL" value={form.landUse} onChange={handleChange} />
                      </div>
                      <div className="form-group">
                        <label>Area</label>
                        <input name="area" type="number" placeholder="5000" value={form.area} onChange={handleChange} required />
                      </div>
                      <div className="form-group">
                        <label>Area Unit</label>
                        <select name="areaUnit" value={form.areaUnit} onChange={handleChange}
                          style={{ width: "100%", padding: "0.65rem 0.85rem", border: "1px solid var(--gray-300)", borderRadius: "var(--radius)", fontFamily: "var(--font-body)", fontSize: "0.9rem", background: "var(--white)", color: "var(--green-900)", outline: "none" }}>
                          <option value="Marla">Marla</option>
                          <option value="Kanal">Kanal</option>
                          <option value="Acre">Acre</option>
                        </select>
                      </div>
                    </div>

                    <button className="btn-primary" type="submit" disabled={loading}>
                      {loading ? "Verifying..." : "Verify Record"}
                    </button>
                  </form>
                 {verifyResult && <ResultBox result={verifyResult} />} 
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}