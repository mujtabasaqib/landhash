"use client";
import Sidebar from "../../components/Sidebar";

export default function LandRegisterPage() {
  return (
    <div className="layout">
      <Sidebar />
      <div className="main">
        <div className="topbar"><span className="topbar-title">Register Land Parcel</span></div>
        <div className="page-content">
          <div className="card">
            <div className="card-header"><span className="card-title">New Parcel</span></div>
            <div className="skeleton-page" style={{ minHeight: "300px" }}>
              <div className="skeleton-icon">📝</div>
              <div className="skeleton-text">Land registration form coming soon</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}