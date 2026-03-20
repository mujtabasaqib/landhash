import Sidebar from "../../../components/Sidebar";

export default async function LandVerifyPage({ params }: { params: { hash: string } }) {
  const { hash } = await params;
  const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/parcels/verify/${hash}/data`);
  const data = await res.json();

  return (
    <div className="layout">
      <Sidebar />
      <div className="main">
        <div className="topbar"><span className="topbar-title">Verify Land Record</span></div>
        <div className="page-content">
          <strong>{data.verified ? "✓ Verified" : "✗ Not Verified"}</strong>
          <div style={{ marginTop: "0.75rem", fontSize: "0.78rem", lineHeight: "1.8", fontFamily: "var(--font-mono)", wordBreak: "break-all" }}>
            <div><strong>Owner CNIC:</strong> {data.ownerCnic}</div>
            <div><strong>Khasra Number:</strong> {data.khasraNumber}</div>
            <div><strong>Khata Number:</strong> {data.khataNumber}</div>
            <div><strong>Khewat Number:</strong> {data.khewatNumber}</div>
            <div><strong>Mauza:</strong> {data.mauza}</div>
            <div><strong>Tehsil:</strong> {data.tehsil}</div>
            <div><strong>District:</strong> {data.district}</div>
            <div><strong>Area:</strong> {data.area} {data.areaUnit}</div>
            <div><strong>Land Use:</strong> {data.landUse}</div>
          </div>
        </div>
      </div>
    </div>
  );
}