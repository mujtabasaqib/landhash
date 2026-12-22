"use client";
import { useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { apiFetch } from "../../lib/api";
import Sidebar from "../../components/Sidebar";

interface VerifyByKhasraResult {
  verified: boolean;
  parcel?: {
    khasraNumber: string;
    mauza: string;
    tehsil: string;
    district: string;
    status: string;
  };
  computedHash: string;
  storedHash: string;
  anchoredAt: Date;
  txHash: string;
  btcTx: string;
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

                  {khasraResult && (
                    <div
                      className={`alert ${khasraResult.verified ? "alert-success" : "alert-error"}`}
                      style={{ marginTop: "1.25rem" }}
                    >
                      <strong>{khasraResult.verified ? "✓ Verified" : "✗ Not Verified"}</strong>
                      {khasraResult.parcel && (
                        <div style={{ marginTop: "0.5rem", fontSize: "0.82rem", lineHeight: "1.6" }}>
                          <div>Mauza: {khasraResult.parcel.mauza}</div>
                          <div>Tehsil: {khasraResult.parcel.tehsil}</div>
                          <div>District: {khasraResult.parcel.district}</div>
                          <div>Status: {khasraResult.parcel.status}</div>
                        </div>
                      )}

                      <div style={{ marginTop: "0.75rem", fontSize: "0.78rem", lineHeight: "1.8", fontFamily: "var(--font-mono)", wordBreak: "break-all" }}>
      <div><strong>Computed Hash:</strong> {khasraResult.computedHash}</div>
      <div><strong>Stored Hash:</strong>   {khasraResult.storedHash}</div>
      <div><strong>ETH Tx Hash:</strong>       {khasraResult.txHash}</div>
      <div><strong>Anchored At:</strong>   {new Date(khasraResult.anchoredAt).toLocaleString()}</div>
      <div><strong>BTC TX:</strong>   {khasraResult.btcTx}</div> 
    </div>
                    </div>
                  )}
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

                  {verifyResult && (
                    <div
                      className={`alert ${verifyResult.verified ? "alert-success" : "alert-error"}`}
                      style={{ marginTop: "1.25rem" }}
                    >
                      <strong>{verifyResult.verified ? "✓ Verified" : "✗ Not Verified"}</strong>
                      <div style={{ marginTop: "0.75rem", fontSize: "0.78rem", lineHeight: "1.8", fontFamily: "var(--font-mono)", wordBreak: "break-all" }}>
      <div><strong>Computed Hash:</strong> {verifyResult.computedHash}</div>
      <div><strong>Stored Hash:</strong>   {verifyResult.storedHash}</div>
      <div><strong>ETH Tx Hash:</strong>       {verifyResult.txHash}</div>
      <div><strong>Anchored At:</strong>   {new Date(verifyResult.anchoredAt).toLocaleString()}</div>
      <div><strong>BTC TX:</strong>   {verifyResult.btcTx}</div>
    </div>  
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}