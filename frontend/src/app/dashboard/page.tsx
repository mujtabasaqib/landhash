"use client";
import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useRouter } from "next/navigation";
import { apiFetch } from "../lib/api";
import Sidebar from "../components/Sidebar";

interface AnchoredDocument {
  id: number;
  parcelId: number;
  fileName: string;
  filePath: string;
  documentType: string;
  sha256Hash: string;
  hashPayload: object; 
  ethTxHash: string | null;
  ethBlockNumber: string | null;
  btcTxId: string | null;
  btcBlockHeight: string | null; 
  anchorStatus: 'PENDING' | 'CONFIRMED' | 'FAILED'; 
  chain: 'ETH' | 'BTC' | 'BOTH'; 
  createdAt: string; 
  anchoredAt: string | null;
}

interface LandParcel {
  id: number;
  khasraNumber: string;
  khataNumber: string;
  khewatNumber: string | null;
  mauza: string;
  tehsil: string;
  district: string;
  area: string;
  areaUnit: string;
  landUse: string | null;
  status: string;
  latitude: number | null;
  longitude: number | null;
  ownerCnic: string;
  createdAt: string;
  approvedAt: string | null;
  owner?: { name: string; cnic: string };
  digitizedBy?: { name: string };
  approvedBy?: { name: string };
  anchoredDocs: AnchoredDocument[];
}

export default function DashboardPage() {
    const { user, token, isLoading } = useAuth();
    const router = useRouter();
  
    const [parcels, setParcels]       = useState<LandParcel[]>([]);
    const [fetching, setFetching]     = useState(true);
  
    useEffect(() => {
      if (isLoading) return;
      if (!user) { router.replace("/login"); return; }
      if (user.role === "ADMIN") { router.replace("/admin"); return; }
      if (user.role === "LANDOWNER") { router.replace("/land"); return; }
      loadParcels();
    }, [user, isLoading]);
  
    async function loadParcels() {
      setFetching(true);
      try {
        const endpoint = "/users/parcels";
        const data = await apiFetch(endpoint, {}, token);
        setParcels(data.parcels ?? data);
      } catch { /* silent */ }
      finally { setFetching(false); }
    }

    const parcelsCount = parcels.length;

  return (
    <div className="layout">
      <Sidebar />
      <div className="main">
        <div className="topbar">
          <span className="topbar-title">Dashboard</span>
        </div>
        <div className="page-content">
          <div className="stats-grid">
            <div className="stat-card">
              <div className="stat-label">Digitized Parcels</div>
              <div className="stat-value">{parcelsCount}</div>
            </div>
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