"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { apiFetch } from "../../lib/api";
import { formatCnic } from "../../lib/formatCnic";

export default function RegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState({
    cnic: "", name: "", phone: "", email: "", password: "", address: "",
  });
  const [error, setError]     = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: name === "cnic" ? formatCnic(value) : value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(""); setSuccess("");
    setLoading(true);
    try {
      await apiFetch("/users/register", {
        method: "POST",
        body: JSON.stringify(form),
      });
      setSuccess("Account created. You can now sign in.");
      setTimeout(() => router.push("/login"), 1500);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-wrapper">
      <div className="auth-card">
        <div className="auth-logo">
          <div className="auth-logo-icon">⚖</div>
          <div className="auth-logo-text">
            Land Record System
            <span>Government Portal</span>
          </div>
        </div>

        <h1 className="auth-title">Create account</h1>
        <p className="auth-subtitle">Register as a landowner</p>

        {error   && <div className="alert alert-error">{error}</div>}
        {success && <div className="alert alert-success">{success}</div>}

        <form onSubmit={handleSubmit}>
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
            <label>Email (optional)</label>
            <input name="email" type="email" placeholder="you@example.com" value={form.email} onChange={handleChange} />
          </div>
          <div className="form-group">
            <label>Address (optional)</label>
            <input name="address" placeholder="House, Street, City" value={form.address} onChange={handleChange} />
          </div>
          <div className="form-group">
            <label>Password</label>
            <input name="password" type="password" placeholder="Min 8 characters" value={form.password} onChange={handleChange} required />
          </div>
          <button className="btn-primary" type="submit" disabled={loading}>
            {loading ? "Creating account..." : "Create account"}
          </button>
        </form>

        <p className="form-footer">
          Already have an account? <Link href="/login">Sign in</Link>
        </p>
      </div>
    </div>
  );
}
