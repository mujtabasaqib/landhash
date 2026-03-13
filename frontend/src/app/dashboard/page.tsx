"use client";
import { useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { useRouter } from "next/navigation";
import Sidebar from "../components/Sidebar";

export default function DashboardPage() {
  const { user, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (isLoading) return;
    if (!user) { router.replace("/login"); return; }
    if (user.role === "ADMIN") { router.replace("/admin"); return; }
    if (user.role === "LANDOWNER") { router.replace("/land"); return; }
  }, [user, isLoading]);

  return (
    <div className="layout">
      <Sidebar />
      <div className="main">
        <div className="topbar">
          <span className="topbar-title">Dashboard</span>
        </div>
        <div className="page-content">
          <div className="stats-grid">
            {["Assigned Parcels", "Pending Mutations", "Pending Transfers", "Approved Today"].map((label) => (
              <div className="stat-card" key={label}>
                <div className="stat-label">{label}</div>
                <div className="stat-value">—</div>
              </div>
            ))}
          </div>
          <div className="card">
            <div className="card-header"><span className="card-title">Recent Activity</span></div>
            <div className="skeleton-page" style={{ minHeight: "200px" }}>
              <div className="skeleton-icon">📋</div>
              <div className="skeleton-text">Activity feed coming soon</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}