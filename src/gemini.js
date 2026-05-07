function cleanGeminiJson(text) {
  return String(text || "")
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/```\s*$/i, "")
    .trim();
}

function parseJsonObject(text) {
  const cleaned = cleanGeminiJson(text);

  try {
    const parsed = JSON.parse(cleaned);
    if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) return parsed;
  } catch (_) {
    // Fall through and try extracting an object from surrounding text.
  }

  const objectStart = cleaned.indexOf("{");
  const objectEnd = cleaned.lastIndexOf("}");
  if (objectStart === -1 || objectEnd === -1 || objectEnd <= objectStart) return null;

  const jsonStr = cleaned
    .slice(objectStart, objectEnd + 1)
    .replace(/,\s*([}\]])/g, "$1");

  try {
    const parsed = JSON.parse(jsonStr);
    return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : null;
  } catch (_) {
    return null;
  }
}

export async function analyzeLead(lead) {
  const apiKey = localStorage.getItem("gemini_api_key");
  if (!apiKey) throw new Error("No Gemini API key found. Open Settings and add one.");

  const prompt = `You are a lead qualification assistant for a beauty & skincare brand discovery tool.

Analyze this lead and return ONLY a JSON object (no markdown, no extra text):

Lead:
- Brand: ${lead.brand_name}
- Location: ${lead.location || "Unknown"}
- Category: ${lead.category || "Unknown"}
- Source: ${lead.source || "Unknown"}
- Founder: ${lead.founder_name || "Unknown"}
- Founder visible on social: ${lead.founder_presence || "Unknown"}
- Notes: ${lead.notes || "None"}
- Existing signal strength: ${lead.signal_strength || "Unknown"}

Return exactly this JSON shape:
{
  "signal_strength": "High" | "Medium" | "Low",
  "initial_fit_guess": "Likely" | "Possible" | "Unlikely",
  "discovery_note": "One sentence about why this brand is interesting",
  "outreach_angle": "One sentence suggestion for how to approach this founder"
}`;

  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0.2,
          maxOutputTokens: 500,
          responseMimeType: "application/json",
        },
      }),
    }
  );

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err?.error?.message || `Gemini API error ${res.status}`);
  }

  const data = await res.json();
  const raw = data.candidates?.[0]?.content?.parts
    ?.map(part => part.text || "")
    .join("\n")
    .trim();

  if (!raw) throw new Error("Gemini returned an empty analysis. Try again.");

  const parsed = parseJsonObject(raw);
  if (!parsed) throw new Error("Gemini could not format the analysis. Try again.");

  return {
    signal_strength: parsed.signal_strength || lead.signal_strength || "Medium",
    initial_fit_guess: parsed.initial_fit_guess || lead.initial_fit_guess || "Possible",
    discovery_note: parsed.discovery_note || lead.discovery_note || "",
    outreach_angle: parsed.outreach_angle || "",
  };
}
