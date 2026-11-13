# Kithara — Private Sri Lanka Journeys

Kithara is a modern, responsive, multi-page tourism website crafted for an independent destination management company offering private, chauffeur-guided itineraries across Sri Lanka.

## Architecture
- **Framework-free:** Pure semantic HTML5, CSS3, and modern vanilla JavaScript.
- **Zero build steps:** Runs directly in any web browser or static web server.
- **Hosted on:** Vercel Static Hosting with clean routing via `vercel.json`.
- **Primary Conversion Channel:** Direct WhatsApp dispatch (`https://wa.me/...`) with pre-compiled inquiry parameters.

## Directory Structure
- `/index.html`: Home portal featuring split-screen dynamic hero, mood filters, interactive horizontal reel, curated blueprints, and 12-month weather matrix.
- `/destinations/`: Filterable directory of all 8 core Sri Lankan destinations.
- `/destination/?id=...`: Dynamic field-notes detail view for specific regions and cultural sites.
- `/packages/`: 5 signature journey packages with route maps and inclusions.
- `/experiences/`: Filterable experiences grid (wildlife, adventure, cultural, culinary).
- `/trip-builder/`: 4-step bespoke itinerary planner calculating estimates and formatting WhatsApp dispatch payloads.
- `/gallery/`: Full-bleed photograph grid with modal lightbox navigation.
- `/about/`: Operator ethos, chauffeur-guide model, and core principles.
- `/contact/`: Direct WhatsApp channels and FAQ accordion.
- `/credits/`: Attribution repository for Wikimedia Commons photographs.
- `/admin/`: Client-side operations dashboard for booking WhatsApp configuration and GitHub synchronization.

## Running Locally
To test the site locally:
```bash
cd ~/Documents/kithara
npx serve .
```
Navigate to `http://localhost:3000`.

## Configuration & Placeholders to Replace
1. **WhatsApp Contact Number:**
   All inquiries route through one central parameter in `js/data.js`:
   ```javascript
   whatsapp: "94770000000"
   ```
   Replace `94770000000` with your registered WhatsApp business number (digits only, including country code).
2. **Brand Name:** "Kithara" is an invented placeholder and can be renamed anytime in `js/data.js` or via `/admin`.
3. **Default Admin Passcode:** Default access passcode is `kithara2025`.

## Limitations & Security Notice
- The `/admin` console operates entirely client-side using Web Crypto SHA-256 validation. It is intended to deter casual unauthorized edits, not to serve as an enterprise server-side firewall.
- Pricing displayed in packages and the Trip Builder represents planning estimates, not legally binding quotes.
- All photographs are sourced under Creative Commons / Public Domain licenses via Wikimedia Commons.
