"use client";
import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useRouter } from "next/navigation";
import { apiFetch } from "../lib/api";
import Sidebar from "../components/Sidebar";

interface GovtActor {
  id: number;
  name: string;
  cnic: string;
  email: string;
  phone: string;
  role: "PATWARI" | "TEHSILDAR";
  isActive: boolean;
  createdAt: string;
}

interface CreateForm {
  cnic: string; name: string; phone: string;
  email: string; address: string; role: "PATWARI" | "TEHSILDAR";
}

const emptyForm: CreateForm = {
  cnic: "", name: "", phone: "", email: "", address: "", role: "PATWARI",
};

export default function AdminPage() {
  const { user, token, isLoading } = useAuth();
  const router = useRouter();

  const [actors, setActors]       = useState<GovtActor[]>([]);
  const [fetching, setFetching]   = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm]           = useState<CreateForm>(emptyForm);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError]         = useState("");
  const [success, setSuccess]     = useState("");

  useEffect(() => {
    if (isLoading) return;
    if (!user || user.role !== "ADMIN") { router.replace("/login"); return; }
    loadActors();
  }, [user, isLoading]);

  async function loadActors() {
    setFetching(true);
    try {
      const data = await apiFetch("/users/govt-actors", {}, token);
      setActors(data);
    } catch { /* silent */ }
    finally { setFetching(false); }
  }

  function handleChange(e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setError(""); setSuccess("");
    setSubmitting(true);
    try {
      await apiFetch("/users/govt-actors", {
        method: "POST",
        body: JSON.stringify(form),
      }, token);
      setSuccess("Govt actor created. Welcome email sent.");
      setForm(emptyForm);
      setShowModal(false);
      loadActors();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleToggle(id: number) {
    try {
      const updated = await apiFetch(`/users/govt-actors/${id}/toggle-status`, { method: "PATCH" }, token);
      setActors((prev) => prev.map((a) => a.id === id ? { ...a, isActive: updated.isActive } : a));
    } catch { /* silent */ }
  }

  const patwariCount   = actors.filter((a) => a.role === "PATWARI").length;
  const tehsildarCount = actors.filter((a) => a.role === "TEHSILDAR").length;
  const activeCount    = actors.filter((a) => a.isActive).length;

  return (
    <div className="layout">
      <Sidebar />
      <div className="main">
        <div className="topbar">
          <span className="topbar-title">Admin Dashboard</span>
          <button className="btn-sm btn-outline" onClick={() => { setShowModal(true); setError(""); setSuccess(""); }}>
            + Add Govt Actor
          </button>
        </div>

        <div className="page-content">
          {success && <div className="alert alert-success" style={{ marginBottom: "1rem" }}>{success}</div>}

          <div className="stats-grid">
            <div className="stat-card">
              <div className="stat-label">Total Actors</div>
              <div className="stat-value">{actors.length}</div>
            </div>
            <div className="stat-card">
              <div className="stat-label">Patwari</div>
              <div className="stat-value">{patwariCount}</div>
            </div>
            <div className="stat-card">
              <div className="stat-label">Tehsildar</div>
              <div className="stat-value">{tehsildarCount}</div>
            </div>
            <div className="stat-card">
              <div className="stat-label">Active</div>
              <div className="stat-value">{activeCount}</div>
            </div>
          </div>

          <div className="card">
            <div className="card-header">
              <span className="card-title">Government Actors</span>
            </div>
            <div className="table-wrap">
              {fetching ? (
                <div style={{ padding: "2rem", textAlign: "center", color: "var(--gray-500)", fontSize: "0.875rem" }}>
                  Loading...
                </div>
              ) : actors.length === 0 ? (
                <div style={{ padding: "2rem", textAlign: "center", color: "var(--gray-500)", fontSize: "0.875rem" }}>
                  No govt actors yet. Add one to get started.
                </div>
              ) : (
                <table>
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>CNIC</th>
                      <th>Role</th>
                      <th>Phone</th>
                      <th>Status</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {actors.map((a) => (
                      <tr key={a.id}>
                        <td>{a.name}</td>
                        <td style={{ fontFamily: "var(--font-mono)", fontSize: "0.8rem" }}>{a.cnic}</td>
                        <td>
                          <span className={`badge ${a.role === "TEHSILDAR" ? "badge-green" : "badge-gray"}`}>
                            {a.role}
                          </span>
                        </td>
                        <td>{a.phone}</td>
                        <td>
                          <span className={`badge ${a.isActive ? "badge-green" : "badge-red"}`}>
                            {a.isActive ? "Active" : "Inactive"}
                          </span>
                        </td>
                        <td>
                          <button className="btn-sm btn-outline" onClick={() => handleToggle(a.id)}>
                            {a.isActive ? "Deactivate" : "Activate"}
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

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-title">Add Government Actor</div>
            {error && <div className="alert alert-error">{error}</div>}
            <form onSubmit={handleCreate}>
              <div className="form-group">
                <label>Full Name</label>
                <input name="name" placeholder="Muhammad Ali" value={form.name} onChange={handleChange} required />
              </div>
              <div className="form-group">
                <label>CNIC</label>
                <input name="cnic" placeholder="XXXXX-XXXXXXX-X" value={form.cnic} onChange={handleChange} required />
              </div>
              <div className="form-group">
                <label>Phone</label>
                <input name="phone" placeholder="03XX-XXXXXXX" value={form.phone} onChange={handleChange} required />
              </div>
              <div className="form-group">
                <label>Email</label>
                <input name="email" type="email" placeholder="actor@gov.pk" value={form.email} onChange={handleChange} required />
              </div>
              <div className="form-group">
                <label>Address (optional)</label>
                <input name="address" placeholder="Office address" value={form.address} onChange={handleChange} />
              </div>
              <div className="form-group">
                <label>Role</label>
                <select name="role" value={form.role} onChange={handleChange}
                  style={{ width: "100%", padding: "0.65rem 0.85rem", border: "1px solid var(--gray-300)", borderRadius: "var(--radius)", fontFamily: "var(--font-body)", fontSize: "0.9rem", background: "var(--white)", color: "var(--green-900)", outline: "none" }}>
                  <option value="PATWARI">Patwari</option>
                  <option value="TEHSILDAR">Tehsildar</option>
                </select>
              </div>
              <div className="modal-actions">
                <button type="button" className="btn-cancel" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn-submit" disabled={submitting}>
                  {submitting ? "Creating..." : "Create & Send Email"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}