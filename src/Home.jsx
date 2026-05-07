import { useState, useMemo } from "react";
import SAMPLE_LEADS from "./data/sampleLeads.js";
import GeminiSettings from "./GeminiSettings.jsx";
import AgentPanel from "./AgentPanel.jsx";
import { analyzeLead } from "./gemini.js";

const CANADA_TERMS = ["toronto","vancouver","victoria","ottawa","montreal","calgary","edmonton","halifax","canada","ontario","bc","british columbia","alberta","nova scotia","nanaimo","richmond","surrey","quebec","manitoba"];
const NIGERIA_TERMS = ["lagos","abuja","enugu","ibadan","kano","port harcourt","nigeria"];

const isCanada = (loc = "") => CANADA_TERMS.some(t => loc.toLowerCase().includes(t));
const isNigeria = (loc = "") => NIGERIA_TERMS.some(t => loc.toLowerCase().includes(t));

const SIGNAL_STYLES = {
  High:   { bg: "#0a2010", text: "#34d399", dot: "#34d399" },
  Medium: { bg: "#1e1a0a", text: "#fbbf24", dot: "#fbbf24" },
  Low:    { bg: "#1e0a0a", text: "#f87171", dot: "#f87171" },
};
const FIT_STYLES = {
  Likely:   { bg: "#0a1e10", text: "#4ade80" },
  Possible: { bg: "#1a1a0a", text: "#facc15" },
  Unlikely: { bg: "#1e0f0a", text: "#fb923c" },
};
const CAT_STYLES = {
  Skincare:  { bg: "#0f1e30", text: "#60a5fa" },
  Beauty:    { bg: "#1e1030", text: "#a78bfa" },
  Cosmetics: { bg: "#1e1218", text: "#f472b6" },
  Mixed:     { bg: "#1a1a10", text: "#fbbf24" },
};
const SRC_STYLES = {
  "Instagram search": { bg: "#1e0f1e", text: "#e879f9" },
  LinkedIn:           { bg: "#0f1520", text: "#60a5fa" },
};
const STATUS_STYLES = {
  New:       { bg: "#12122a", text: "#a78bfa" },
  Reviewed:  { bg: "#0f1e18", text: "#34d399" },
  Contacted: { bg: "#0f1520", text: "#60a5fa" },
  Qualified: { bg: "#0a2010", text: "#4ade80" },
  Rejected:  { bg: "#1e0a0a", text: "#f87171" },
};
const FOUNDER_STYLES = {
  Yes:     { bg: "#0a2010", text: "#4ade80" },
  No:      { bg: "#1e0a0a", text: "#f87171" },
  Unclear: { bg: "#1a1a1a", text: "#666" },
};

const SignalBadge = ({ value }) => {
  const s = SIGNAL_STYLES[value] || { bg: "#1a1a1a", text: "#aaa", dot: "#aaa" };
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 6, padding: "2px 10px", borderRadius: 20, fontSize: 12, fontWeight: 600, background: s.bg, color: s.text }}>
      <span style={{ width: 7, height: 7, borderRadius: "50%", background: s.dot, display: "inline-block" }} />
      {value}
    </span>
  );
};

const Pill = ({ label, style }) => (
  <span style={{ padding: "2px 10px", borderRadius: 20, fontSize: 12, fontWeight: 600, background: style?.bg || "#1a1a1a", color: style?.text || "#aaa" }}>{label}</span>
);

const LinkBtn = ({ href, label, color }) => href ? (
  <a href={href} target="_blank" rel="noreferrer" style={{ fontSize: 12, padding: "3px 10px", borderRadius: 6, background: "#1a1a2a", color: color || "#a78bfa", textDecoration: "none", border: "1px solid #2a2a3a" }}>{label}</a>
) : null;

function GeminiAnalysisPanel({ lead }) {
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const hasKey = !!localStorage.getItem("gemini_api_key");

  const run = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await analyzeLead(lead);
      setResult(data);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ marginTop: 14, background: "#0d0d12", border: "1px solid #2a1a4a", borderRadius: 8, padding: "14px 16px" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: result || error ? 12 : 0 }}>
        <span style={{ fontSize: 13, color: "#a78bfa", fontWeight: 600 }}>✦ Gemini Analysis</span>
        {!result && !loading && (
          <button onClick={run} disabled={!hasKey} style={{
            background: hasKey ? "#3b1d6e" : "#1a1a1a", color: hasKey ? "#c084fc" : "#444",
            border: "none", borderRadius: 6, padding: "3px 12px", fontSize: 12,
            cursor: hasKey ? "pointer" : "not-allowed", fontWeight: 600,
          }}>
            {hasKey ? "Analyze" : "Add API key"}
          </button>
        )}
        {loading && <span style={{ color: "#666", fontSize: 12 }}>Analyzing lead...</span>}
        {result && !loading && (
          <button onClick={run} style={{ background: "transparent", border: "none", color: "#555", fontSize: 12, cursor: "pointer" }}>Run again</button>
        )}
      </div>

      {error && <div style={{ color: "#f87171", fontSize: 12 }}>{error}</div>}

      {result && (
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <div>
              <div style={{ color: "#555", fontSize: 11, textTransform: "uppercase", letterSpacing: 1, marginBottom: 3 }}>Signal</div>
              <SignalBadge value={result.signal_strength} />
            </div>
            <div>
              <div style={{ color: "#555", fontSize: 11, textTransform: "uppercase", letterSpacing: 1, marginBottom: 3 }}>Fit</div>
              <Pill label={result.initial_fit_guess} style={FIT_STYLES[result.initial_fit_guess]} />
            </div>
          </div>
          {result.discovery_note && (
            <div>
              <div style={{ color: "#555", fontSize: 11, textTransform: "uppercase", letterSpacing: 1, marginBottom: 4 }}>Discovery Note</div>
              <div style={{ color: "#bbb", fontSize: 13, fontStyle: "italic" }}>{result.discovery_note}</div>
            </div>
          )}
          {result.outreach_angle && (
            <div>
              <div style={{ color: "#555", fontSize: 11, textTransform: "uppercase", letterSpacing: 1, marginBottom: 4 }}>Outreach Angle</div>
              <div style={{ color: "#bbb", fontSize: 13 }}>{result.outreach_angle}</div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function LeadRow({ lead }) {
  const [open, setOpen] = useState(false);
  const today = new Date().toISOString().slice(0, 10);

  return (
    <div style={{ background: "#111113", border: "1px solid #1a1a1a", borderRadius: 10, marginBottom: 8, overflow: "hidden" }}>
      <div onClick={() => setOpen(o => !o)} style={{ padding: "12px 16px", cursor: "pointer", display: "flex", flexDirection: "column", gap: 6 }}>
        <div style={{ display: "flex", alignItems: "center", flexWrap: "wrap", gap: 8 }}>
          <span style={{ color: "#fff", fontWeight: 700, fontSize: 15 }}>{lead.brand_name}</span>
          {lead.location && <span style={{ color: "#666", fontSize: 12 }}>{lead.location}</span>}
          {lead.discovery_date === today && (
            <span style={{ fontSize: 11, background: "#1e0a30", color: "#c084fc", borderRadius: 20, padding: "1px 8px", fontWeight: 700 }}>TODAY</span>
          )}
          <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 8 }}>
            {lead.discovery_date && <span style={{ color: "#444", fontSize: 12 }}>{lead.discovery_date}</span>}
            <span style={{ color: "#555", fontSize: 16 }}>{open ? "▲" : "▼"}</span>
          </div>
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 6, alignItems: "center" }}>
          {lead.signal_strength && <SignalBadge value={lead.signal_strength} />}
          {lead.initial_fit_guess && <Pill label={lead.initial_fit_guess} style={FIT_STYLES[lead.initial_fit_guess]} />}
          {lead.category && <Pill label={lead.category} style={CAT_STYLES[lead.category]} />}
          {lead.source && <Pill label={lead.source} style={SRC_STYLES[lead.source] || { bg: "#1a1a1a", text: "#aaa" }} />}
          {lead.status && <Pill label={lead.status} style={STATUS_STYLES[lead.status]} />}
          {lead.company_profile_url && (
            <a href={lead.company_profile_url} target="_blank" rel="noreferrer" onClick={e => e.stopPropagation()} style={{ fontSize: 12, padding: "2px 10px", borderRadius: 6, background: "#1e0f1e", color: "#e879f9", textDecoration: "none", border: "1px solid #2a0a2a" }}>Profile ↗</a>
          )}
          {lead.company_website && (
            <a href={lead.company_website} target="_blank" rel="noreferrer" onClick={e => e.stopPropagation()} style={{ fontSize: 12, padding: "2px 10px", borderRadius: 6, background: "#0f1520", color: "#60a5fa", textDecoration: "none", border: "1px solid #0a1530" }}>Website ↗</a>
          )}
        </div>
        {lead.discovery_note && (
          <div style={{ color: "#666", fontSize: 12, fontStyle: "italic", paddingTop: 2 }}>{lead.discovery_note}</div>
        )}
      </div>

      {open && (
        <div style={{ padding: "12px 16px 16px", borderTop: "1px solid #1a1a1a" }}>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 12, marginBottom: 12 }}>
            {[
              ["Signal", lead.signal_strength, SIGNAL_STYLES[lead.signal_strength]],
              ["Founder Visible", lead.founder_presence, FOUNDER_STYLES[lead.founder_presence]],
              ["Initial Fit", lead.initial_fit_guess, FIT_STYLES[lead.initial_fit_guess]],
              ["Status", lead.status, STATUS_STYLES[lead.status]],
            ].map(([label, val, style]) => val ? (
              <div key={label} style={{ display: "flex", flexDirection: "column", gap: 3 }}>
                <span style={{ color: "#555", fontSize: 11, textTransform: "uppercase", letterSpacing: 1 }}>{label}</span>
                {label === "Signal" ? <SignalBadge value={val} /> : <Pill label={val} style={style} />}
              </div>
            ) : null)}
          </div>
          {lead.discovery_note && (
            <div style={{ borderLeft: "3px solid #a78bfa", paddingLeft: 12, marginBottom: 12, color: "#aaa", fontSize: 13, fontStyle: "italic" }}>
              {lead.discovery_note}
            </div>
          )}
          {lead.founder_name && (
            <div style={{ color: "#ccc", fontSize: 13, marginBottom: 10 }}>
              <span style={{ color: "#555", marginRight: 8 }}>Founder:</span>{lead.founder_name}
            </div>
          )}
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 10 }}>
            {lead.founder_instagram_url && <LinkBtn href={lead.founder_instagram_url} label="Founder IG ↗" color="#e879f9" />}
            {lead.founder_linkedin_url && <LinkBtn href={lead.founder_linkedin_url} label="Founder LinkedIn ↗" color="#60a5fa" />}
          </div>
          {lead.notes && (
            <div style={{ background: "#0d0d0f", borderRadius: 6, padding: "10px 14px", color: "#888", fontSize: 13, marginBottom: 8 }}>
              {lead.notes}
            </div>
          )}
          <GeminiAnalysisPanel lead={lead} />
        </div>
      )}
    </div>
  );
}

const CITIES = ["Toronto", "Vancouver", "Lagos", "Abuja", "Other"];

function loadLeads() {
  try {
    const stored = localStorage.getItem("inscend_leads");
    if (stored) return JSON.parse(stored);
  } catch {}
  return SAMPLE_LEADS;
}

export default function Home() {
  const [leads, setLeads] = useState(loadLeads);
  const [showSettings, setShowSettings] = useState(false);
  const [geminiConnected, setGeminiConnected] = useState(!!localStorage.getItem("gemini_api_key"));
  const [search, setSearch] = useState("");
  const [region, setRegion] = useState("All");
  const [signal, setSignal] = useState("All");
  const [source, setSource] = useState("");
  const [category, setCategory] = useState("");
  const [city, setCity] = useState("");
  const [fitFilter, setFitFilter] = useState("");
  const [dateRange, setDateRange] = useState("All Time");
  const [statFilter, setStatFilter] = useState(null);

  // Refresh gemini connected status when settings close
  const handleCloseSettings = () => {
    setShowSettings(false);
    setGeminiConnected(!!localStorage.getItem("gemini_api_key"));
  };

  // Add discovered leads to top of list and persist
  const handleLeadsFound = (newLeads) => {
    setLeads(prev => {
      const updated = [...newLeads, ...prev];
      localStorage.setItem("inscend_leads", JSON.stringify(updated));
      return updated;
    });
  };

  // Set of existing profile URLs for deduplication in agent
  const existingUrls = useMemo(() => new Set(leads.map(l => l.company_profile_url)), [leads]);

  const today = new Date().toISOString().slice(0, 10);
  const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
  const weekAgo = new Date(Date.now() - 7 * 86400000).toISOString().slice(0, 10);
  const monthAgo = new Date(Date.now() - 30 * 86400000).toISOString().slice(0, 10);

  const filtered = useMemo(() => {
    return leads.filter(l => {
      const loc = l.location || "";
      if (statFilter === "High" && l.signal_strength !== "High") return false;
      if (statFilter === "Likely" && l.initial_fit_guess !== "Likely") return false;
      if (statFilter === "Canada" && !isCanada(loc)) return false;
      if (statFilter === "Nigeria" && !isNigeria(loc)) return false;
      if (search) {
        const q = search.toLowerCase();
        const fields = [l.brand_name, l.founder_name, l.location, l.notes, l.discovery_note].map(s => (s || "").toLowerCase());
        if (!fields.some(f => f.includes(q))) return false;
      }
      if (region === "Canada" && !isCanada(loc)) return false;
      if (region === "Nigeria" && !isNigeria(loc)) return false;
      if (signal !== "All" && l.signal_strength !== signal) return false;
      if (source && l.source !== source) return false;
      if (category && l.category !== category) return false;
      if (city) {
        if (city === "Other") {
          const known = ["toronto","vancouver","lagos","abuja"];
          if (known.some(c => loc.toLowerCase().includes(c))) return false;
        } else {
          if (!loc.toLowerCase().includes(city.toLowerCase())) return false;
        }
      }
      if (fitFilter && l.initial_fit_guess !== fitFilter) return false;
      if (dateRange === "Today" && l.discovery_date !== today) return false;
      if (dateRange === "Yesterday" && l.discovery_date !== yesterday) return false;
      if (dateRange === "This Week" && l.discovery_date < weekAgo) return false;
      if (dateRange === "This Month" && l.discovery_date < monthAgo) return false;
      return true;
    });
  }, [leads, search, region, signal, source, category, city, fitFilter, dateRange, statFilter]);

  const hasFilters = search || region !== "All" || signal !== "All" || source || category || city || fitFilter || dateRange !== "All Time" || statFilter;

  const clearAll = () => {
    setSearch(""); setRegion("All"); setSignal("All"); setSource(""); setCategory(""); setCity(""); setFitFilter(""); setDateRange("All Time"); setStatFilter(null);
  };

  const addedToday = leads.filter(l => l.discovery_date === today).length;
  const highSignal = leads.filter(l => l.signal_strength === "High").length;
  const likelyFit = leads.filter(l => l.initial_fit_guess === "Likely").length;
  const canadaCount = leads.filter(l => isCanada(l.location || "")).length;
  const nigeriaCount = leads.filter(l => isNigeria(l.location || "")).length;

  const exportCSV = () => {
    const cols = ["brand_name","company_profile_url","founder_name","founder_instagram_url","founder_linkedin_url","company_website","location","source","category","discovery_date","notes","signal_strength","founder_presence","initial_fit_guess","discovery_note","status"];
    const rows = [cols.join(",")];
    filtered.forEach(l => {
      rows.push(cols.map(c => `"${(l[c] || "").replace(/"/g, '""')}"`).join(","));
    });
    const blob = new Blob([rows.join("\n")], { type: "text/csv" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `inscend-leads-${today}.csv`;
    a.click();
  };

  const statCards = [
    { label: "Total Leads", value: leads.length, key: null },
    { label: "Added Today", value: addedToday, key: null },
    { label: "🟢 High Signal", value: highSignal, key: "High" },
    { label: "✅ Likely Fit", value: likelyFit, key: "Likely" },
    { label: "🍁 Canada", value: canadaCount, key: "Canada" },
    { label: "🇳🇬 Nigeria", value: nigeriaCount, key: "Nigeria" },
  ];

  const toggleBtn = (active, onClick, label) => (
    <button key={label} onClick={onClick} style={{ padding: "5px 14px", borderRadius: 20, border: "none", cursor: "pointer", fontSize: 13, fontWeight: active ? 700 : 400, background: active ? "#a78bfa" : "#1a1a1a", color: active ? "#fff" : "#888" }}>
      {label}
    </button>
  );

  const sel = { background: "#111113", color: "#aaa", border: "1px solid #1a1a1a", borderRadius: 8, padding: "6px 12px", fontSize: 13 };

  return (
    <div style={{ background: "#080809", minHeight: "100vh", color: "#fff", fontFamily: "Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif" }}>
      {showSettings && <GeminiSettings onClose={handleCloseSettings} />}
      <div style={{ maxWidth: 900, margin: "0 auto", padding: "24px 16px 60px" }}>

        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 24 }}>
          <div>
            <h1 style={{ margin: 0, fontSize: 26, fontWeight: 800 }}>
              <span style={{ color: "#a78bfa" }}>Inscend</span> Lead Radar
            </h1>
            <p style={{ margin: "4px 0 0", color: "#555", fontSize: 13 }}>Beauty and skincare lead discovery for Canada and Nigeria</p>
          </div>
          <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
            <button onClick={() => setShowSettings(true)} style={{
              background: "#111113", color: geminiConnected ? "#34d399" : "#555",
              border: `1px solid ${geminiConnected ? "#1a3a2a" : "#1a1a1a"}`,
              borderRadius: 8, padding: "7px 14px", fontSize: 12, cursor: "pointer",
              display: "flex", alignItems: "center", gap: 6,
            }}>
              <span style={{ width: 7, height: 7, borderRadius: "50%", background: geminiConnected ? "#34d399" : "#333", display: "inline-block" }} />
              {geminiConnected ? "Gemini connected" : "Gemini setup"}
            </button>
            <button onClick={exportCSV} style={{ background: "#7c3aed", color: "#fff", border: "none", borderRadius: 8, padding: "8px 18px", fontWeight: 700, fontSize: 13, cursor: "pointer" }}>
              ↓ Export CSV
            </button>
          </div>
        </div>

        <AgentPanel onLeadsFound={handleLeadsFound} existingUrls={existingUrls} />

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(135px, 1fr))", gap: 10, marginBottom: 24 }}>
          {statCards.map(({ label, value, key }) => (
            <div key={label} onClick={() => key && setStatFilter(statFilter === key ? null : key)}
              style={{ background: statFilter === key && key ? "#1e1030" : "#111113", border: `1px solid ${statFilter === key && key ? "#7c3aed" : "#1a1a1a"}`, borderRadius: 10, padding: "14px 16px", cursor: key ? "pointer" : "default" }}>
              <div style={{ fontSize: 28, fontWeight: 800 }}>{value}</div>
              <div style={{ fontSize: 12, color: "#666", marginTop: 2 }}>{label}</div>
            </div>
          ))}
        </div>

        <div style={{ background: "#111113", border: "1px solid #1a1a1a", borderRadius: 10, padding: 16, marginBottom: 20 }}>
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search brand, founder, location, notes..."
            style={{ width: "100%", background: "#0d0d0f", border: "1px solid #1a1a1a", borderRadius: 8, padding: "8px 14px", color: "#fff", fontSize: 14, marginBottom: 14, boxSizing: "border-box" }} />
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 12 }}>
            <span style={{ color: "#555", fontSize: 12, alignSelf: "center" }}>Region:</span>
            {["All Regions","Canada","Nigeria"].map(r => toggleBtn(region === (r === "All Regions" ? "All" : r), () => setRegion(r === "All Regions" ? "All" : r), r))}
          </div>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 14 }}>
            <span style={{ color: "#555", fontSize: 12, alignSelf: "center" }}>Signal:</span>
            {["All","High","Medium","Low"].map(s => toggleBtn(signal === s, () => setSignal(s), s))}
          </div>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            <select value={source} onChange={e => setSource(e.target.value)} style={sel}>
              <option value="">All Sources</option>
              {["Instagram search","LinkedIn","Referral","Event","HubSpot import","Other"].map(s => <option key={s}>{s}</option>)}
            </select>
            <select value={category} onChange={e => setCategory(e.target.value)} style={sel}>
              <option value="">All Categories</option>
              {["Skincare","Beauty","Cosmetics","Mixed"].map(c => <option key={c}>{c}</option>)}
            </select>
            <select value={city} onChange={e => setCity(e.target.value)} style={sel}>
              <option value="">All Cities</option>
              {CITIES.map(c => <option key={c}>{c}</option>)}
            </select>
            <select value={fitFilter} onChange={e => setFitFilter(e.target.value)} style={sel}>
              <option value="">All Fit</option>
              {["Likely","Possible","Unlikely"].map(f => <option key={f}>{f}</option>)}
            </select>
            <select value={dateRange} onChange={e => setDateRange(e.target.value)} style={sel}>
              {["All Time","Today","Yesterday","This Week","This Month"].map(d => <option key={d}>{d}</option>)}
            </select>
          </div>
          {hasFilters && (
            <button onClick={clearAll} style={{ marginTop: 12, background: "transparent", border: "1px solid #2a2a2a", color: "#888", borderRadius: 6, padding: "4px 14px", cursor: "pointer", fontSize: 12 }}>
              ✕ Clear all filters
            </button>
          )}
        </div>

        <div style={{ color: "#555", fontSize: 13, marginBottom: 12 }}>
          {`${filtered.length} lead${filtered.length !== 1 ? "s" : ""} ${hasFilters ? "(filtered)" : "total"}`}
        </div>

        {filtered.length === 0 && (
          <div style={{ textAlign: "center", color: "#444", padding: "60px 0", fontSize: 14 }}>No leads match the current filters.</div>
        )}

        {filtered.map(lead => <LeadRow key={lead.id} lead={lead} />)}

        <div style={{ textAlign: "center", color: "#333", fontSize: 12, marginTop: 40 }}>
          Inscend Lead Radar · Data stored locally in your browser
        </div>
      </div>
    </div>
  );
}
