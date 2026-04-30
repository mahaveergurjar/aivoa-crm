import { useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { editInteraction, removeInteraction } from "../store/interactionSlice";
import {
  Edit2, Trash2, ChevronDown, ChevronUp,
  Brain, Calendar, User, Pill, Phone, Mail, Video, MapPin,
  CheckCircle, X
} from "lucide-react";

const TYPE_META = {
  visit:   { color: "#6366f1", bg: "rgba(99,102,241,0.12)",   icon: MapPin  },
  call:    { color: "#22c55e", bg: "rgba(34,197,94,0.12)",    icon: Phone   },
  email:   { color: "#f59e0b", bg: "rgba(245,158,11,0.12)",   icon: Mail    },
  virtual: { color: "#8b5cf6", bg: "rgba(139,92,246,0.12)",   icon: Video   },
};

function InteractionCard({ interaction, hcpMap }) {
  const dispatch = useDispatch();
  const [expanded, setExpanded]   = useState(false);
  const [editing, setEditing]     = useState(false);
  const [editNotes, setEditNotes] = useState(interaction.notes || "");
  const [saving, setSaving]       = useState(false);

  const typeMeta = TYPE_META[interaction.interaction_type] || TYPE_META.visit;
  const TypeIcon = typeMeta.icon;

  // Resolve HCP name from the hcpMap
  const hcpName = hcpMap[interaction.hcp_id] || "Unknown HCP";

  const handleEdit = async () => {
    if (!editing) { setEditing(true); return; }
    setSaving(true);
    await dispatch(editInteraction({ id: interaction.id, data: { notes: editNotes } }));
    setSaving(false);
    setEditing(false);
  };

  const handleDelete = () => {
    if (window.confirm(`Delete this interaction with ${hcpName}?`)) {
      dispatch(removeInteraction(interaction.id));
    }
  };

  return (
    <div className={`ih-card ${expanded ? "ih-card--open" : ""}`} id={`interaction-${interaction.id}`}>
      {/* ── Header row ── */}
      <div className="ih-card__header" onClick={() => setExpanded(!expanded)}>
        {/* Type badge */}
        <span
          className="ih-type-badge"
          style={{ background: typeMeta.bg, color: typeMeta.color, borderColor: typeMeta.color + "44" }}
        >
          <TypeIcon size={11} strokeWidth={2.5} />
          {interaction.interaction_type?.toUpperCase()}
        </span>

        {/* Doctor name — primary info */}
        <div className="ih-hcp-name">
          <User size={13} style={{ opacity: 0.5 }} />
          {hcpName}
        </div>

        {/* Product */}
        {interaction.product_discussed && (
          <div className="ih-product">
            <Pill size={12} style={{ opacity: 0.5 }} />
            {interaction.product_discussed}
          </div>
        )}

        {/* Date + Rep */}
        <div className="ih-meta-right">
          {interaction.rep_name && (
            <span className="ih-rep">{interaction.rep_name}</span>
          )}
          <span className="ih-date">
            <Calendar size={12} />
            {interaction.interaction_date || "—"}
          </span>
          <span className="ih-chevron">
            {expanded ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
          </span>
        </div>
      </div>

      {/* ── Expanded body ── */}
      {expanded && (
        <div className="ih-card__body">
          {/* Notes */}
          <div className="ih-section">
            <div className="ih-section__label">Notes</div>
            {editing ? (
              <textarea
                className="input textarea"
                value={editNotes}
                onChange={(e) => setEditNotes(e.target.value)}
                rows={3}
                id={`edit-notes-${interaction.id}`}
              />
            ) : (
              <p className="ih-section__text">{interaction.notes || "No notes recorded."}</p>
            )}
          </div>

          {/* AI Summary */}
          {interaction.ai_summary && !interaction.ai_summary.startsWith("Summary unavailable") && !interaction.ai_summary.startsWith("AI summary will") && (
            <div className="ih-section ih-section--ai">
              <div className="ih-section__label">
                <Brain size={12} style={{ color: "var(--accent)" }} />
                AI Summary
              </div>
              <p className="ih-section__text">{interaction.ai_summary}</p>
            </div>
          )}

          {/* Actions */}
          <div className="ih-actions">
            <button
              className={`btn btn--sm ${editing ? "btn--primary" : "btn--ghost"}`}
              onClick={handleEdit}
              disabled={saving}
              id={`edit-btn-${interaction.id}`}
            >
              {saving ? (
                <span className="spin" style={{ display: "inline-block", width: 14, height: 14, border: "2px solid #fff", borderTopColor: "transparent", borderRadius: "50%" }} />
              ) : editing ? (
                <><CheckCircle size={13} /> Save</>
              ) : (
                <><Edit2 size={13} /> Edit</>
              )}
            </button>
            {editing && (
              <button className="btn btn--sm btn--ghost" onClick={() => { setEditing(false); setEditNotes(interaction.notes || ""); }}>
                <X size={13} /> Cancel
              </button>
            )}
            <button
              className="btn btn--sm btn--danger"
              onClick={handleDelete}
              id={`delete-btn-${interaction.id}`}
            >
              <Trash2 size={13} /> Delete
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default function InteractionHistory() {
  const { list, hcps, loading } = useSelector((s) => s.interactions);
  const [search, setSearch] = useState("");

  // Build a quick lookup map: hcp_id → hcp_name
  const hcpMap = {};
  (hcps || []).forEach((h) => { hcpMap[h.id] = h.name; });

  const filtered = list.filter((i) => {
    const q = search.toLowerCase();
    const name = (hcpMap[i.hcp_id] || "").toLowerCase();
    return (
      name.includes(q) ||
      (i.product_discussed || "").toLowerCase().includes(q) ||
      (i.notes || "").toLowerCase().includes(q) ||
      (i.interaction_type || "").toLowerCase().includes(q) ||
      (i.rep_name || "").toLowerCase().includes(q)
    );
  });

  return (
    <div className="card">
      {/* Header */}
      <div className="card-header">
        <div>
          <h3 className="card-title">Interaction History</h3>
          <p className="card-subtitle">{list.length} interactions logged</p>
        </div>
        <span className="count-badge">{list.length}</span>
      </div>

      {/* Search */}
      <input
        className="input search-input"
        placeholder="Search by HCP name, product, type, rep..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        id="search-interactions"
      />

      {/* List */}
      <div className="ih-list">
        {loading && (
          <div className="empty-state">
            <div className="spin" style={{ width: 28, height: 28, border: "3px solid var(--border)", borderTopColor: "var(--accent)", borderRadius: "50%" }} />
            <p>Loading interactions...</p>
          </div>
        )}
        {!loading && filtered.length === 0 && (
          <div className="empty-state">
            <Brain size={32} style={{ color: "var(--text-muted)" }} />
            <p>{search ? `No results for "${search}"` : "No interactions yet. Log your first interaction!"}</p>
          </div>
        )}
        {!loading && filtered.map((i) => (
          <InteractionCard key={i.id} interaction={i} hcpMap={hcpMap} />
        ))}
      </div>
    </div>
  );
}
