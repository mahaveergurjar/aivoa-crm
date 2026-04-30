import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { logInteraction } from "../store/interactionSlice";
import { CheckCircle, Loader, AlertCircle } from "lucide-react";

const INTERACTION_TYPES = ["visit", "call", "email", "virtual"];
const PRODUCTS = [
  "Cardify", "NeuroPlex", "OncoClear", "DiabShield",
  "RespiroMax", "ImmunoBoost", "BoneStrong", "Other"
];

export default function LogInteractionForm() {
  const dispatch = useDispatch();
  const { loading, lastLogged } = useSelector((s) => s.interactions);

  const [form, setForm] = useState({
    hcp_name: "",
    specialty: "",
    hospital: "",
    region: "",
    interaction_type: "visit",
    product_discussed: "",
    notes: "",
    rep_name: "",
    interaction_date: new Date().toISOString().split("T")[0],
  });
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    setSuccess(false);
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.hcp_name.trim()) {
      setError("HCP name is required.");
      return;
    }
    try {
      await dispatch(logInteraction(form)).unwrap();
      setSuccess(true);
      setForm((prev) => ({
        ...prev,
        notes: "",
        hcp_name: "",
        specialty: "",
        hospital: "",
        product_discussed: "",
      }));
    } catch (err) {
      setError(err?.message || "Failed to log interaction.");
    }
  };

  return (
    <div className="card form-card">
      <div className="card-header">
        <h2 className="card-title">Log HCP Interaction</h2>
        <p className="card-subtitle">
          Fill in the details below. AI will auto-generate a summary.
        </p>
      </div>

      <form onSubmit={handleSubmit} id="log-interaction-form">
        {/* ── HCP Details ── */}
        <fieldset className="fieldset">
          <legend className="fieldset-legend">HCP Details</legend>
          <div className="form-grid">
            <div className="field">
              <label className="label" htmlFor="hcp_name">
                HCP Name <span className="required">*</span>
              </label>
              <input
                id="hcp_name"
                name="hcp_name"
                className="input"
                placeholder="Dr. Priya Sharma"
                value={form.hcp_name}
                onChange={handleChange}
                required
              />
            </div>
            <div className="field">
              <label className="label" htmlFor="specialty">Specialty</label>
              <input
                id="specialty"
                name="specialty"
                className="input"
                placeholder="Cardiologist"
                value={form.specialty}
                onChange={handleChange}
              />
            </div>
            <div className="field">
              <label className="label" htmlFor="hospital">Hospital / Clinic</label>
              <input
                id="hospital"
                name="hospital"
                className="input"
                placeholder="Apollo Hospital, Delhi"
                value={form.hospital}
                onChange={handleChange}
              />
            </div>
            <div className="field">
              <label className="label" htmlFor="region">Region</label>
              <input
                id="region"
                name="region"
                className="input"
                placeholder="North India"
                value={form.region}
                onChange={handleChange}
              />
            </div>
          </div>
        </fieldset>

        {/* ── Interaction Details ── */}
        <fieldset className="fieldset">
          <legend className="fieldset-legend">Interaction Details</legend>
          <div className="form-grid">
            <div className="field">
              <label className="label" htmlFor="interaction_type">Type</label>
              <select
                id="interaction_type"
                name="interaction_type"
                className="input select"
                value={form.interaction_type}
                onChange={handleChange}
              >
                {INTERACTION_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t.charAt(0).toUpperCase() + t.slice(1)}
                  </option>
                ))}
              </select>
            </div>
            <div className="field">
              <label className="label" htmlFor="product_discussed">Product Discussed</label>
              <select
                id="product_discussed"
                name="product_discussed"
                className="input select"
                value={form.product_discussed}
                onChange={handleChange}
              >
                <option value="">Select product...</option>
                {PRODUCTS.map((p) => (
                  <option key={p} value={p}>{p}</option>
                ))}
              </select>
            </div>
            <div className="field">
              <label className="label" htmlFor="rep_name">Rep Name</label>
              <input
                id="rep_name"
                name="rep_name"
                className="input"
                placeholder="Rahul Verma"
                value={form.rep_name}
                onChange={handleChange}
              />
            </div>
            <div className="field">
              <label className="label" htmlFor="interaction_date">Date</label>
              <input
                id="interaction_date"
                name="interaction_date"
                type="date"
                className="input"
                value={form.interaction_date}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="field field--full">
            <label className="label" htmlFor="notes">Notes</label>
            <textarea
              id="notes"
              name="notes"
              className="input textarea"
              placeholder="Discussed Q4 targets, HCP showed interest in clinical trial data for Cardify. Requested samples for 10 patients..."
              value={form.notes}
              onChange={handleChange}
              rows={4}
            />
          </div>
        </fieldset>

        {/* ── Status Messages ── */}
        {error && (
          <div className="alert alert--error">
            <AlertCircle size={16} /> {error}
          </div>
        )}
        {success && (
          <div className="alert alert--success">
            <CheckCircle size={16} />
            Interaction logged successfully! AI summary generated.
          </div>
        )}

        <button
          type="submit"
          id="submit-log-interaction"
          className="btn btn--primary btn--full"
          disabled={loading}
        >
          {loading ? (
            <>
              <Loader size={16} className="spin" /> Logging & Generating AI Summary...
            </>
          ) : (
            "Log Interaction"
          )}
        </button>
      </form>
    </div>
  );
}
