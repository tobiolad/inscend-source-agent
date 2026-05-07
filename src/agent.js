/**
 * Gemini-powered lead discovery agent.
 * Uses Google Search grounding to find real, public Instagram/LinkedIn
 * profiles of indie beauty & skincare brands.
 */

const TODAY = new Date().toISOString().slice(0, 10);

function buildPrompt({ keywords, region, category, sources, maxLeads }) {
  const sourceList = sources.join(" and ");
  const searchHints = buildSearchHints({ keywords, region, category, sources });

  return `You are a lead discovery agent for an indie beauty and skincare brand scout called Inscend.

Your job is to find real, publicly visible indie beauty and skincare brands on ${sourceList}.

SEARCH CRITERIA:
- Keywords: ${keywords}
- Region: ${region}
- Category: ${category}
- Sources: ${sourceList}

SEARCH STRATEGY:
Use Google Search to find profiles. Try searches like:
${searchHints}

FOR EACH BRAND YOU FIND, extract these fields:
- brand_name: the brand's name
- company_profile_url: their Instagram or LinkedIn profile URL
- founder_name: founder's name if visible
- founder_instagram_url: founder's personal Instagram URL if different from brand
- founder_linkedin_url: founder's LinkedIn URL if found
- company_website: brand website if listed in bio
- location: city and country
- source: exactly one of "Instagram search" or "LinkedIn"
- category: exactly one of "Skincare", "Beauty", "Cosmetics", "Mixed"
- discovery_date: "${TODAY}"
- signal_strength: "High" if founder is active and visible with strong brand presence, "Medium" if moderate, "Low" if unclear
- founder_presence: "Yes" if founder is clearly identified and active, "No" if not visible, "Unclear" if uncertain
- initial_fit_guess: "Likely" if indie brand with active founder in target region, "Possible" if some fit, "Unlikely" if poor fit
- discovery_note: one sentence explaining why this brand is interesting
- status: "New"

RULES:
- Only include REAL brands you can actually find via search
- Only public profiles. No login required to view
- Prefer brands where the founder is the face of the brand
- Prefer brands with active social presence
- Skip large corporations. Indie and small brands only
- Skip brands with no discoverable founder presence
- Do not invent or hallucinate brands. Only return ones you actually find
- Find up to ${maxLeads} leads

RESPONSE FORMAT:
Return ONLY a raw JSON array. No markdown. No code fences. No explanation. No preamble.
Start your response with [ and end with ]

Example shape (do not copy these values, find real ones):
[
  {
    "brand_name": "Example Skin",
    "company_profile_url": "https://instagram.com/exampleskin",
    "founder_name": "Jane Doe",
    "founder_instagram_url": "https://instagram.com/janedoe",
    "founder_linkedin_url": "",
    "company_website": "https://exampleskin.com",
    "location": "Toronto, Ontario, Canada",
    "source": "Instagram search",
    "category": "Skincare",
    "discovery_date": "${TODAY}",
    "signal_strength": "High",
    "founder_presence": "Yes",
    "initial_fit_guess": "Likely",
    "discovery_note": "Founder-led clean skincare brand based in Toronto with strong Instagram presence.",
    "status": "New"
  }
]`;
}

function buildSearchHints({ keywords, region, category, sources }) {
  const hints = [];
  if (sources.includes("Instagram")) {
    hints.push(`- site:instagram.com ${category.toLowerCase()} brand ${region} founder`);
    hints.push(`- site:instagram.com ${keywords} ${region}`);
    hints.push(`- instagram ${category.toLowerCase()} indie brand ${region} founder-led`);
  }
  if (sources.includes("LinkedIn")) {
    hints.push(`- site:linkedin.com ${category.toLowerCase()} beauty brand ${region} founder`);
    hints.push(`- linkedin ${keywords} ${category.toLowerCase()} ${region}`);
  }
  return hints.join("\n");
}

function cleanGeminiJson(text) {
  return String(text || "")
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/```\s*$/i, "")
    .trim();
}

function parseLeadArray(text) {
  const cleaned = cleanGeminiJson(text);

  try {
    const parsed = JSON.parse(cleaned);
    if (Array.isArray(parsed)) return parsed;
    if (Array.isArray(parsed?.leads)) return parsed.leads;
  } catch (_) {
    // Fall through and try to extract the array from surrounding text.
  }

  const arrayStart = cleaned.indexOf("[");
  const arrayEnd = cleaned.lastIndexOf("]");
  if (arrayStart === -1 || arrayEnd === -1 || arrayEnd <= arrayStart) return null;

  const jsonStr = cleaned
    .slice(arrayStart, arrayEnd + 1)
    .replace(/,\s*([}\]])/g, "$1");

  try {
    const parsed = JSON.parse(jsonStr);
    return Array.isArray(parsed) ? parsed : null;
  } catch (_) {
    return null;
  }
}

async function repairLeadArray({ raw, apiKey, category }) {
  const repairPrompt = `Convert the following Gemini search result into ONLY a JSON array of lead objects.

Rules:
- Return [] if there are no real leads in the text.
- Do not add markdown.
- Do not invent leads that are not in the text.
- Use this category when missing: ${category}

Required fields per lead:
brand_name, company_profile_url, founder_name, founder_instagram_url, founder_linkedin_url, company_website, location, source, category, discovery_date, notes, signal_strength, founder_presence, initial_fit_guess, discovery_note, status

Text to convert:
${raw}`;

  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: repairPrompt }] }],
        generationConfig: {
          temperature: 0,
          maxOutputTokens: 4000,
          responseMimeType: "application/json",
        },
      }),
    }
  );

  if (!res.ok) return null;

  const data = await res.json().catch(() => null);
  const repaired = data?.candidates?.[0]?.content?.parts
    ?.map(part => part.text || "")
    .join("\n");

  return parseLeadArray(repaired);
}

export async function runDiscovery({ keywords, region, category, sources, maxLeads = 10 }) {
  const apiKey = localStorage.getItem("gemini_api_key");
  if (!apiKey) throw new Error("No Gemini API key found. Open Settings and add one.");

  const prompt = buildPrompt({ keywords, region, category, sources, maxLeads });

  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        tools: [{ google_search: {} }],
        generationConfig: {
          temperature: 0.2,
          maxOutputTokens: 4000,
        },
      }),
    }
  );

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err?.error?.message || `Gemini API error ${res.status}`);
  }

  const data = await res.json();

  // Extract text from response. Gemini with search grounding can return
  // extra text, fenced JSON, or a short explanation before the array.
  const raw = data.candidates?.[0]?.content?.parts
    ?.map(part => part.text || "")
    .join("\n")
    .trim();

  if (!raw) throw new Error("Gemini returned no discovery results. Try again.");

  const leads = parseLeadArray(raw) || await repairLeadArray({ raw, apiKey, category });

  if (!Array.isArray(leads)) {
    throw new Error("Gemini could not format the lead list. Try different keywords.");
  }

  // Assign unique IDs and clean up
  return leads
    .filter(l => l.brand_name && l.company_profile_url)
    .map((l, i) => ({
      id: `disc_${Date.now()}_${i}`,
      brand_name: l.brand_name || "",
      company_profile_url: l.company_profile_url || "",
      founder_name: l.founder_name || "",
      founder_instagram_url: l.founder_instagram_url || "",
      founder_linkedin_url: l.founder_linkedin_url || "",
      company_website: l.company_website || "",
      location: l.location || "",
      source: l.source || "Instagram search",
      category: l.category || category,
      discovery_date: l.discovery_date || TODAY,
      notes: "",
      signal_strength: l.signal_strength || "Medium",
      founder_presence: l.founder_presence || "Unclear",
      initial_fit_guess: l.initial_fit_guess || "Possible",
      discovery_note: l.discovery_note || "",
      status: "New",
    }));
}
