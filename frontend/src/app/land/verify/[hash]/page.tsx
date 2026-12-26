import Sidebar from "../../../components/Sidebar";

export default async function LandVerifyPage({ params }: { params: Promise<{ hash: string }> }) {
  const { hash } = await params;
  const res = await fetch(
    `${process.env.NEXT_PUBLIC_API_URL}/parcels/verify/${encodeURIComponent(hash)}/data`,
    { cache: "no-store" } // always verify live
  );
  const data = res.ok ? await res.json() : null;

  return (
    <div className="layout">
      <Sidebar />
      <div className="main">
        <div className="topbar"><span className="topbar-title">Verify Land Record</span></div>
        <div className="page-content">
          {!data ? (
            <div className="alert alert-error">Verification is unavailable, try again later.</div>
          ) : data.reason ? (
            <div className="alert alert-error">
              {data.reason === "HASH_NOT_FOUND" ? "No record found for this hash." : "Parcel record not found."}
            </div>
          ) : (
            <>
              <strong>{data.verified ? "✓ Verified" : "✗ Not Verified"}</strong>
              {!data.verified && <div>The details below failed verification, don’t rely on them.</div>}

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
            </>
          )}
        </div>
      </div>
    </div>
  );
}