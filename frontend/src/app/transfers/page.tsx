"use client";
import { useState } from "react";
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

export default function LandTransferPage() {
  const { token } = useAuth();
  const [form, setForm]       = useState<LandTransferForm>(emptyForm);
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
      await apiFetch("/parcels/transfer", {
        method: "POST",
        body: JSON.stringify(form),
      }, token);
      setSuccess("Land parcel transfer request initiated successfully.");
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
                    <input name="transferPrice" placeholder="3000000" type="number" step = "1" min = "0" value={form.transferPrice} onChange={handleChange} required />
                  </div>
                </div>

                <button className="btn-primary" type="submit" disabled={loading}>
                  {loading ? "Transferring..." : "Transfer Parcel"}
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
