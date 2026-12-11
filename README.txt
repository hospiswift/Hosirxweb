HOSIRX WEBSITE (the hosirxweb GitHub repo / Vercel project)

PAGE MAP (new)
  index.html     landing page. "Sign up" and every sign-up button now go to signup.html (the pop-up is gone)
  signup.html    NEW. The 3-way switcher: Patient | Pharmacy | Hospital. Each has Create account, Sign in, Try demo
  patient.html   NEW (this is the old app.html, patient only). Patients sign up here and get their own dashboard
  partners.html  pharmacy and hospital page: create account -> straight into a fresh dashboard, sign in, demo
  admin.html     your Hosirx admin (catalogue, photos, restock orders, receipts)
  Tapping the Hosirx logo on signup.html, patient.html and partners.html takes you back to index.html.

DELETE FROM THE REPO:  app.html   (renamed to patient.html; nothing links to it any more)

OTHER FILES: about.html terms.html privacy.html policy.html legal.css site.js hs-core.js hs-restock.js web-room.js assets/
  site.js     footer "Join as a partner" now goes to signup.html
  Keep vercel.json in the repo if you have one.

PAUSED: staff.html and the Supabase organisation migrations were moved to ../_paused-org-flow (do not upload).
Migration 002 (photos and receipts) is still valid: ../supabase/migrations/002_product_photos_and_receipts.sql
