"use client";
import { useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { apiFetch } from "../../lib/api";
import Sidebar from "../../components/Sidebar";

interface LandParcelForm {
  ownerName: string;
  fatherName: string;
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
  latitude: string;
  longitude: string;
  documentPath: string;
  chain: string;
}

const emptyForm: LandParcelForm = {
  ownerName: "",fatherName: "", cnic: "",khasraNumber: "", khataNumber: "", khewatNumber: "",
  mauza: "", tehsil: "", district: "",
  area: "", areaUnit: "Marla", landUse: "",
  latitude: "", longitude: "", documentPath: "", chain: "",
};

export default function LandRegisterPage() {
  const { token } = useAuth();
  const [form, setForm]       = useState<LandParcelForm>(emptyForm);
  const [error, setError]     = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  function handleChange(e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(""); setSuccess("");
    setLoading(true);
    try {
      await apiFetch("/parcels/register", {
        method: "POST",
        body: JSON.stringify(form),
      }, token);
      setSuccess("Land parcel registered successfully.");
      setForm(emptyForm);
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
          <span className="topbar-title">Register Land Parcel</span>
        </div>
        <div className="page-content">
          <div className="card" style={{ maxWidth: "640px" }}>
            <div className="card-header">
              <span className="card-title">New Parcel</span>
            </div>
            <div className="card-body">
              {error   && <div className="alert alert-error">{error}</div>}
              {success && <div className="alert alert-success">{success}</div>}

              <form onSubmit={handleSubmit}>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0 1rem" }}>
                  <div className="form-group">
                    <label>Owner Name</label>
                    <input name="ownerName" placeholder="Muhammad Faisal" value={form.ownerName} onChange={handleChange} required />
                  </div>
                  <div className="form-group">
                    <label>Father Name</label>
                    <input name="fatherName" placeholder="Qasim Ali" value={form.fatherName} onChange={handleChange} required />
                  </div>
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
                  <div className="form-group">
                    <label>Latitude (optional)</label>
                    <input name="latitude" type="number" step="any" placeholder="31.5204" value={form.latitude} onChange={handleChange} />
                  </div>
                  <div className="form-group">
                    <label>Longitude (optional)</label>
                    <input name="longitude" type="number" step="any" placeholder="74.3587" value={form.longitude} onChange={handleChange} />
                  </div>
                  <div className="form-group">
                    <label>Document Path</label>
                    <input name="documentPath" placeholder="fards/001.pdf" value={form.documentPath} onChange={handleChange} />
                  </div>
                  <div className="form-group">
                    <label>Chain</label>
                    <select name="chain" value={form.chain} onChange={handleChange}
                      style={{ width: "100%", padding: "0.65rem 0.85rem", border: "1px solid var(--gray-300)", borderRadius: "var(--radius)", fontFamily: "var(--font-body)", fontSize: "0.9rem", background: "var(--white)", color: "var(--green-900)", outline: "none" }}>
                      <option value="ETH">ETH</option>
                      <option value="BOTH">BTC and ETH</option>
                    </select>
                  </div>
                </div>

                <button className="btn-primary" type="submit" disabled={loading}>
                  {loading ? "Registering..." : "Register Parcel"}
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
