import { useState } from "react";
import { runDiscovery } from "./agent.js";

const REGIONS = ["Canada", "Nigeria", "Canada & Nigeria", "Toronto", "Vancouver", "Lagos", "Abuja"];
const CATEGORIES = ["Skincare", "Beauty", "Cosmetics", "Mixed"];
const SOURCE_OPTIONS = ["Instagram", "LinkedIn"];

const inp = {
  background: "#0d0d0f",
  border: "1px solid #2a2a2a",
  borderRadius: 8,
  padding: "8px 12px",
  color: "#fff",
  fontSize: 13,
  width: "100%",
  boxSizing: "border-box",
};

const sel = {
  ...inp,
  width: "auto",
  cursor: "pointer",
};

export default function AgentPanel({ onLeadsFound, existingUrls }) {
  const [keywords, setKeywords] = useState("indie skincare brand founder");
  const [region, setRegion] = useState("Canada");
  const [category, setCategory] = useState("Skincare");
  const [sources, setSources] = useState(["Instagram"]);
  const [maxLeads, setMaxLeads] = useState(10);
  const [running, setRunning] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [open, setOpen] = useState(false);

  const hasKey = !!localStorage.getItem("gemini_api_key");

  const toggleSource = (src) => {
    setSources(prev =>
      prev.includes(src) ? prev.filter(s => s !== src) : [...prev, src]
    );
  };

  const handleRun = async () => {
    if (!hasKey) return;
    if (sources.length === 0) {
      setError("Select at least one source (Instagram or LinkedIn).");
      return;
    }
    setRunning(true);
    setResult(null);
    setError(null);

    try {
      const discovered = await runDiscovery({ keywords, region, category, sources, maxLeads });

      // Deduplicate against existing leads
      const newLeads = discovered.filter(l => !existingUrls.has(l.company_profile_url));
      const dupes = discovered.length - newLeads.length;

      setResult({ total: discovered.length, added: newLeads.length, dupes });
      if (newLeads.length > 0) onLeadsFound(newLeads);
    } catch (e) {
      setError(e.message);
    } finally {
      setRunning(false);
    }
  };

  return (
    <div style={{ background: "#111113", border: "1px solid #1a1a2a", borderRadius: 10, marginBottom: 20, overflow: "hidden" }}>

      {/* Header */}
      <div
        onClick={() => setOpen(o => !o)}
        style={{ padding: "14px 18px", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "space-between" }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <span style={{ fontSize: 16 }}>✦</span>
          <div>
            <span style={{ color: "#a78bfa", fontWeight: 700, fontSize: 15 }}>Gemini Lead Discovery</span>
            <span style={{ color: "#444", fontSize: 12, marginLeft: 10 }}>AI-assisted · public web search</span>
          </div>
        </div>
        <span style={{ color: "#555", fontSize: 14 }}>{open ? "▲" : "▼"}</span>
      </div>

      {open && (
        <div style={{ padding: "0 18px 20px", borderTop: "1px solid #1a1a1a" }}>

          {!hasKey && (
            <div style={{ background: "#1e0a0a", border: "1px solid #3a1a1a", borderRadius: 8, padding: "10px 14px", marginTop: 14, marginBottom: 16, color: "#f87171", fontSize: 13 }}>
              Add your Gemini API key in Settings to use discovery.
            </div>
          )}

          <div style={{ display: "grid", gap: 14, marginTop: 16 }}>

            {/* Keywords */}
            <div>
              <label style={{ color: "#555", fontSize: 11, textTransform: "uppercase", letterSpacing: 1, display: "block", marginBottom: 6 }}>
                Search Keywords
              </label>
              <input
                value={keywords}
                onChange={e => setKeywords(e.target.value)}
                placeholder="e.g. indie skincare brand founder"
                style={inp}
              />
              <div style={{ color: "#444", fontSize: 11, marginTop: 4 }}>
                Be specific. Use words like "founder-led", "indie", "natural", or "clean".
              </div>
            </div>

            {/* Region + Category row */}
            <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
              <div style={{ flex: 1, minWidth: 140 }}>
                <label style={{ color: "#555", fontSize: 11, textTransform: "uppercase", letterSpacing: 1, display: "block", marginBottom: 6 }}>
                  Region
                </label>
                <select value={region} onChange={e => setRegion(e.target.value)} style={{ ...sel, width: "100%" }}>
                  {REGIONS.map(r => <option key={r}>{r}</option>)}
                </select>
              </div>
              <div style={{ flex: 1, minWidth: 140 }}>
                <label style={{ color: "#555", fontSize: 11, textTransform: "uppercase", letterSpacing: 1, display: "block", marginBottom: 6 }}>
                  Category
                </label>
                <select value={category} onChange={e => setCategory(e.target.value)} style={{ ...sel, width: "100%" }}>
                  {CATEGORIES.map(c => <option key={c}>{c}</option>)}
                </select>
              </div>
              <div style={{ flex: 1, minWidth: 100 }}>
                <label style={{ color: "#555", fontSize: 11, textTransform: "uppercase", letterSpacing: 1, display: "block", marginBottom: 6 }}>
                  Max Leads
                </label>
                <select value={maxLeads} onChange={e => setMaxLeads(Number(e.target.value))} style={{ ...sel, width: "100%" }}>
                  {[5, 10, 15, 20].map(n => <option key={n}>{n}</option>)}
                </select>
              </div>
            </div>

            {/* Sources */}
            <div>
              <label style={{ color: "#555", fontSize: 11, textTransform: "uppercase", letterSpacing: 1, display: "block", marginBottom: 8 }}>
                Search Sources
              </label>
              <div style={{ display: "flex", gap: 8 }}>
                {SOURCE_OPTIONS.map(src => (
                  <button
                    key={src}
                    onClick={() => toggleSource(src)}
                    style={{
                      padding: "6px 16px", borderRadius: 20, border: "none", cursor: "pointer",
                      fontSize: 13, fontWeight: sources.includes(src) ? 700 : 400,
                      background: sources.includes(src)
                        ? src === "Instagram" ? "#2a0f2a" : "#0f1a2a"
                        : "#1a1a1a",
                      color: sources.includes(src)
                        ? src === "Instagram" ? "#e879f9" : "#60a5fa"
                        : "#555",
                      border: `1px solid ${sources.includes(src)
                        ? src === "Instagram" ? "#4a1a4a" : "#1a2a4a"
                        : "#1a1a1a"}`,
                    }}
                  >
                    {src === "Instagram" ? "📸 Instagram" : "💼 LinkedIn"}
                  </button>
                ))}
              </div>
              <div style={{ color: "#444", fontSize: 11, marginTop: 4 }}>
                Instagram usually finds more indie brands. LinkedIn is better for founder profiles.
              </div>
            </div>

            {/* Run button */}
            <button
              onClick={handleRun}
              disabled={running || !hasKey}
              style={{
                background: running ? "#2a1a4a" : "#7c3aed",
                color: running ? "#888" : "#fff",
                border: "none", borderRadius: 8,
                padding: "11px 20px", fontWeight: 700, fontSize: 14,
                cursor: running || !hasKey ? "not-allowed" : "pointer",
                display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
              }}
            >
              {running ? (
                <>
                  <span style={{ display: "inline-block", animation: "spin 1s linear infinite" }}>◌</span>
                  Searching public web results...
                </>
              ) : (
                "✦ Run Discovery"
              )}
            </button>

            {/* Result */}
            {result && (
              <div style={{ background: "#0a1e10", border: "1px solid #1a3a1a", borderRadius: 8, padding: "12px 16px" }}>
                <div style={{ color: "#34d399", fontWeight: 700, fontSize: 14, marginBottom: 6 }}>Discovery complete</div>
                <div style={{ color: "#aaa", fontSize: 13, display: "flex", flexDirection: "column", gap: 3 }}>
                  <span>Found {result.total} profile{result.total === 1 ? "" : "s"}</span>
                  <span>New leads added: <strong style={{ color: "#4ade80" }}>{result.added}</strong></span>
                  {result.dupes > 0 && <span style={{ color: "#555" }}>Duplicates skipped: {result.dupes}</span>}
                  {result.added === 0 && result.total > 0 && (
                    <span style={{ color: "#fbbf24" }}>These leads are already in your dashboard.</span>
                  )}
                </div>
              </div>
            )}

            {/* Error */}
            {error && (
              <div style={{ background: "#1e0a0a", border: "1px solid #3a1a1a", borderRadius: 8, padding: "12px 16px", color: "#f87171", fontSize: 13 }}>
                ✕ {error}
              </div>
            )}

            {/* Tips */}
            <div style={{ borderTop: "1px solid #1a1a1a", paddingTop: 14 }}>
              <div style={{ color: "#444", fontSize: 12, lineHeight: 1.8 }}>
                <strong style={{ color: "#555" }}>Tips to improve discovery:</strong><br />
                • Try keyword combos like "clean beauty Lagos" or "natural skincare Nigeria"<br />
                • Run multiple times with different regions to build your list<br />
                • LinkedIn works best for founders with a professional profile<br />
                • Gemini can only read public results. Private accounts will not appear
              </div>
            </div>

          </div>
        </div>
      )}

      <style>{`
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
      `}</style>
    </div>
  );
}
