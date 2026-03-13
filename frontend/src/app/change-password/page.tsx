"use client";
import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { apiFetch } from "../lib/api";
import { useRouter } from "next/navigation";

export default function ChangePasswordPage() {
  const { token, user, logout } = useAuth();
  const router = useRouter();
  const [form, setForm] = useState({ currentPassword: "", newPassword: "" });
  const [error, setError]     = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(""); setSuccess("");
    setLoading(true);
    try {
      await apiFetch("/auth/change-password", {
        method: "POST",
        body: JSON.stringify(form),
      }, token);
      setSuccess("Password changed. Redirecting...");
      setTimeout(() => {
        if (user?.role === "ADMIN") router.push("/admin");
        else router.push("/dashboard");
      }, 1200);
    } catch (err: any) {
      setError(err.message);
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

        <h1 className="auth-title">Set new password</h1>
        <p className="auth-subtitle">
          Your account requires a password change before continuing.
        </p>

        {error   && <div className="alert alert-error">{error}</div>}
        {success && <div className="alert alert-success">{success}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Current Password</label>
            <input
              name="currentPassword"
              type="password"
              placeholder="Temporary password from email"
              value={form.currentPassword}
              onChange={handleChange}
              required
            />
          </div>
          <div className="form-group">
            <label>New Password</label>
            <input
              name="newPassword"
              type="password"
              placeholder="Min 8 characters"
              value={form.newPassword}
              onChange={handleChange}
              required
            />
          </div>
          <button className="btn-primary" type="submit" disabled={loading}>
            {loading ? "Updating..." : "Update password"}
          </button>
        </form>

        <p className="form-footer">
          <button
            onClick={logout}
            style={{ background: "none", border: "none", cursor: "pointer", color: "var(--gray-500)", fontSize: "0.85rem" }}
          >
            Sign out
          </button>
        </p>
      </div>
    </div>
  );
}