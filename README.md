# KaamConnect: Your Complete House Shifting Partner

Frontend-only build (React + Vite + Tailwind CSS v4 + React Router + Lucide + Recharts + qrcode.react).
No backend. All data is stored in the browser (LocalStorage) and starts from sample data.

## Run
```bash
npm install
npm run dev      # http://localhost:5173
npm test         # 59 tests: route smoke tests, lifecycle and click-through journeys
npm run build
```

## Starting state
The site starts completely empty: no sample users, bookings or reviews. Customers, crew members and drivers create their own accounts at /signup.

## Private staff (admin) access
The admin area is NOT linked anywhere on the public site. Founders open it at `/staff` with their Staff ID and password.
Accounts live in `src/data/admins.js` as hashes only (no plain passwords). To change a password:
```bash
node scripts/make-staff-hash.mjs kc-founder-1 "your new password"
```
Paste the printed hash into `src/data/admins.js`. To add a co-founder, add another entry. Rebuild and redeploy after changing it.
Limit: this is a frontend-only build, so anyone can read that file in the browser. A real server login must replace it before real users arrive.

## What is real and what is not
- Real in the browser: booking flow with validation, QR codes per item, stage updates, damage reports with photo previews, role-based routes, admin verification, assignment, notifications, ratings, charts.
- Simulated: CNIC/licence checks, payments, SMS/push, AI. The Inventory Planner is a rule-based estimate, not AI.
- Prices and the platform fee are starting estimates. The admin edits them in Services & Pricing.
- Contact phone/email shown on the site come from `src/data/site.js`. Leave them empty to hide them.
- Role names shown to users are set in `ROLE_LABEL` in `src/utils/format.js` (Customer, Crew Member, Driver).

## Folder map
src/pages/{public,customer,worker,driver,admin,shared}, src/components, src/layouts, src/context (app state + toasts),
src/services (pricing and planner rules), src/data (seed), src/hooks, src/utils.

## Connecting a backend later
See API_CONTRACT.md. All data access goes through src/context/AppContext.jsx, so a backend developer only changes that file.
