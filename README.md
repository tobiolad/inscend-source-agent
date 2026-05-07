# Inscend Lead Radar

Beauty and skincare lead discovery dashboard for Canada and Nigeria.

A clean React + Vite app. No Base44. No backend required. Deploy to Vercel in minutes.

---

## Stack

- React 18 + Vite
- Inline styles (no Tailwind dependency)
- localStorage for data persistence
- Google Gemini API for discovery and lead analysis (key stored in browser only)

---

## Run Locally

### Prerequisites
- Node.js 18+ installed ([nodejs.org](https://nodejs.org))

### Steps

```bash
# 1. Install dependencies
npm install

# 2. Start dev server
npm run dev
```

The app opens at `http://localhost:5173`

---

## Add Your Gemini API Key

1. Get a free key at [aistudio.google.com/app/apikey](https://aistudio.google.com/app/apikey)
2. Open the app and click **Gemini setup** in the top right
3. Paste your key → click **Save Key**
4. The key is saved only in your browser and sent directly to Google Gemini when you use AI features

Once connected, open any lead card → click **Analyze** to get:
- Signal strength assessment
- Initial fit guess
- Discovery note
- Outreach angle suggestion

---

## Add Your Own Leads

Leads are stored in `localStorage` under the key `inscend_leads`. The app ships with sample leads to work immediately.

To add custom leads programmatically, edit `src/data/sampleLeads.js`. It is the default seed data loaded on first visit.

Future: A lead import form or CSV import can be added to `src/Home.jsx`.

---

## Deploy to Vercel

### Option A: Vercel CLI

```bash
npm install -g vercel
vercel
```

### Option B: GitHub + Vercel Dashboard

1. Push this repo to GitHub
2. Go to [vercel.com](https://vercel.com) → **Add New Project**
3. Import your GitHub repo
4. Vercel auto-detects Vite:
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
5. Click **Deploy**

No environment variables are required. The Gemini key is entered by users inside the app and saved in their browser.

---

## Project Structure

```
inscend-lead-radar/
├── index.html                  # App entry
├── vite.config.js              # Vite config (no Base44 plugin)
├── vercel.json                 # SPA routing for Vercel
├── package.json
├── README.md
└── src/
    ├── main.jsx                # React root
    ├── App.jsx                 # Root component
    ├── Home.jsx                # Main dashboard UI
    ├── GeminiSettings.jsx      # API key settings modal
    ├── gemini.js               # Gemini API analysis logic
    └── data/
        └── sampleLeads.js      # Sample lead data
```

---

## What Was Removed (Base44 Migration)

| Removed | Replaced with |
|---|---|
| `@base44/sdk` | Nothing. No SDK needed. |
| `createClientFromRequest` | Direct Gemini API fetch |
| `Deno.serve` + `getleads.ts` | Local data in `sampleLeads.js` |
| Base44 function URL | Removed |
| Base44 entity calls | localStorage |
| `config.json`, `miniapps.json` | Removed |
| `.agents/.env` | Removed |

---

## Lead Schema

| Field | Type | Values |
|---|---|---|
| brand_name | string | required |
| company_profile_url | string | |
| founder_name | string | |
| founder_instagram_url | string | |
| founder_linkedin_url | string | |
| company_website | string | |
| location | string | |
| source | enum | Instagram search, LinkedIn, Referral, Event, HubSpot import, Other |
| category | enum | Skincare, Beauty, Cosmetics, Mixed |
| discovery_date | string | YYYY-MM-DD |
| notes | string | |
| signal_strength | enum | High, Medium, Low |
| founder_presence | enum | Yes, No, Unclear |
| initial_fit_guess | enum | Likely, Possible, Unlikely |
| discovery_note | string | |
| status | enum | New, Reviewed, Contacted, Qualified, Rejected |
