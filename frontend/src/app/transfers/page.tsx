"use client";
import { useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { useRouter } from "next/navigation";
import Sidebar from "../components/Sidebar";

export default function TransfersPage() {
  const { user, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (isLoading) return;
    if (!user) router.replace("/login");
  }, [user, isLoading]);

  return (
    <div className="layout">
      <Sidebar />
      <div className="main">
        <div className="topbar">
          <span className="topbar-title">Transfers</span>
        </div>
        <div className="page-content">
          <div className="card">
            <div className="card-header"><span className="card-title">Transfer Requests</span></div>
            <div className="skeleton-page" style={{ minHeight: "300px" }}>
              <div className="skeleton-icon">⇄</div>
              <div className="skeleton-text">Transfer management coming soon</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}