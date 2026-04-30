import { useSelector } from "react-redux";
import { Users, TrendingUp, Activity, Building2 } from "lucide-react";

export default function HCPProfile() {
  const { hcps, list } = useSelector((s) => s.interactions);

  const totalInteractions = list.length;
  const uniqueHCPs = hcps.length;
  const productsSet = new Set(list.map((i) => i.product_discussed).filter(Boolean));
  const recentHCP = hcps[hcps.length - 1];

  const typeCount = list.reduce((acc, i) => {
    acc[i.interaction_type] = (acc[i.interaction_type] || 0) + 1;
    return acc;
  }, {});

  return (
    <div className="hcp-sidebar">
      {/* Stats */}
      <div className="card stats-card">
        <h3 className="card-title" style={{ marginBottom: "1rem" }}>Overview</h3>
        <div className="stats-grid">
          <div className="stat-item">
            <div className="stat-icon stat-icon--purple"><Users size={18} /></div>
            <div className="stat-value">{uniqueHCPs}</div>
            <div className="stat-label">HCPs</div>
          </div>
          <div className="stat-item">
            <div className="stat-icon stat-icon--blue"><Activity size={18} /></div>
            <div className="stat-value">{totalInteractions}</div>
            <div className="stat-label">Interactions</div>
          </div>
          <div className="stat-item">
            <div className="stat-icon stat-icon--green"><TrendingUp size={18} /></div>
            <div className="stat-value">{productsSet.size}</div>
            <div className="stat-label">Products</div>
          </div>
        </div>
      </div>

      {/* Interaction Types Breakdown */}
      {totalInteractions > 0 && (
        <div className="card breakdown-card">
          <h3 className="card-title" style={{ marginBottom: "0.75rem" }}>By Type</h3>
          {Object.entries(typeCount).map(([type, count]) => {
            const pct = Math.round((count / totalInteractions) * 100);
            return (
              <div key={type} className="breakdown-row">
                <span className="breakdown-label">{type}</span>
                <div className="breakdown-bar-wrap">
                  <div className="breakdown-bar" style={{ width: `${pct}%` }} />
                </div>
                <span className="breakdown-count">{count}</span>
              </div>
            );
          })}
        </div>
      )}

      {/* Recent HCPs */}
      {hcps.length > 0 && (
        <div className="card hcp-list-card">
          <h3 className="card-title" style={{ marginBottom: "0.75rem" }}>HCPs</h3>
          <div className="hcp-list">
            {hcps.slice(0, 8).map((hcp) => (
              <div key={hcp.id} className="hcp-item" id={`hcp-${hcp.id}`}>
                <div className="hcp-avatar">
                  {hcp.name.charAt(0).toUpperCase()}
                </div>
                <div className="hcp-info">
                  <div className="hcp-name">{hcp.name}</div>
                  <div className="hcp-meta">
                    {hcp.specialty && <span>{hcp.specialty}</span>}
                    {hcp.hospital && (
                      <>
                        <span className="meta-sep">·</span>
                        <span><Building2 size={11} /> {hcp.hospital}</span>
                      </>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
