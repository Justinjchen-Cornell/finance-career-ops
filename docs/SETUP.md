# Setup Guide

1. Install Node.js 18+
2. `npm install` (installs Playwright)
3. `cp config/profile.example.yml config/profile.yml` — fill in your details
4. `cp config/portals.example.yml config/portals.yml` — customize companies
5. Install 猎聘 CLI: `pip install -e /path/to/liepin-cli`
6. Configure Windows Task Scheduler: `schtasks /create /tn "career-ops-weekly" ...`
7. Run: `node scripts/scan.mjs && node scripts/report.mjs`
8. Open `dashboard/index.html`
