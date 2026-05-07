import { useState, useEffect } from "react";

export default function GeminiSettings({ onClose }) {
  const [key, setKey] = useState("");
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem("gemini_api_key");
    if (stored) setKey(stored);
  }, []);

  const handleSave = () => {
    const trimmed = key.trim();
    if (trimmed) {
      localStorage.setItem("gemini_api_key", trimmed);
    } else {
      localStorage.removeItem("gemini_api_key");
    }
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const handleClear = () => {
    localStorage.removeItem("gemini_api_key");
    setKey("");
  };

  return (
    <div style={{
      position: "fixed", inset: 0, background: "rgba(0,0,0,0.7)", zIndex: 100,
      display: "flex", alignItems: "center", justifyContent: "center", padding: 16,
    }}>
      <div style={{
        background: "#111113", border: "1px solid #2a2a2a", borderRadius: 14,
        padding: 28, maxWidth: 480, width: "100%",
      }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
          <h2 style={{ fontSize: 18, fontWeight: 700, color: "#fff" }}>Gemini API Settings</h2>
          <button onClick={onClose} style={{ background: "transparent", border: "none", color: "#666", fontSize: 20, cursor: "pointer" }}>✕</button>
        </div>

        <p style={{ color: "#666", fontSize: 13, marginBottom: 20, lineHeight: 1.6 }}>
          Your Gemini API key is saved only in this browser and sent directly to Google Gemini when you use AI features.
          Get a free key at{" "}
          <a href="https://aistudio.google.com/app/apikey" target="_blank" rel="noreferrer" style={{ color: "#a78bfa" }}>
            aistudio.google.com
          </a>.
        </p>

        <label style={{ color: "#888", fontSize: 12, display: "block", marginBottom: 6 }}>
          GEMINI API KEY
        </label>
        <input
          type="password"
          value={key}
          onChange={e => setKey(e.target.value)}
          placeholder="AIza..."
          style={{
            width: "100%", background: "#0d0d0f", border: "1px solid #2a2a2a",
            borderRadius: 8, padding: "10px 14px", color: "#fff", fontSize: 14,
            marginBottom: 16,
          }}
        />

        <div style={{ display: "flex", gap: 10 }}>
          <button onClick={handleSave} style={{
            background: "#7c3aed", color: "#fff", border: "none", borderRadius: 8,
            padding: "9px 20px", fontWeight: 700, fontSize: 13, cursor: "pointer", flex: 1,
          }}>
            {saved ? "✓ Saved!" : "Save key"}
          </button>
          <button onClick={handleClear} style={{
            background: "transparent", color: "#888", border: "1px solid #2a2a2a",
            borderRadius: 8, padding: "9px 16px", fontSize: 13, cursor: "pointer",
          }}>
            Clear
          </button>
        </div>
      </div>
    </div>
  );
}
