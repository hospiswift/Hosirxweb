HOSIRX WEBSITE  (the hosirxweb GitHub repo / Vercel project)

CHANGED OR NEW in this update (6 files + assets):
  app.html        your latest app.html + video / voice / chat consultations with payment and a call room
  partners.html   your partner dashboard + Restock and Supplies tabs, call room, and the hamburger menu
  admin.html      NEW. Admin dashboard (open /admin.html). Signs in with a Supabase email and password.
  site.js         your footer script, now also shows the footer inside the partner dashboard
  web-room.js     NEW. Website call room (simulation)
  hs-restock.js   NEW. Restock layer + admin sign-in (already holds your Supabase URL and key). Also copy it to the app repo.

YOUR FILES, UNCHANGED (copies of what you sent, so this folder is complete):
  index.html  about.html  terms.html  privacy.html  policy.html  legal.css  hs-core.js

The assets folder (your images, logo and video) is included. Keep vercel.json in the repo if you have one.
There is NO signup.html. Your app.html opens partners.html, so do not add a signup.html.

RESTOCK FLOW (admin.html + partner dashboards)
  1. Partner orders from your live stock (they see quantity and earliest expiry).
  2. You tap "Confirm and send invoice": stock is deducted (earliest expiry first) and the invoice goes to their dashboard.
  3. They pay the invoice in their dashboard. You can also email, WhatsApp or print the invoice.
  4. You pack and dispatch only after payment shows as Paid.
  Import stock with the CSV columns: stock, lot, expiry (see hosirx-catalogue-starter.csv, prices and stock in it are placeholders).
  To take real card payments, put your Paystack public key in hs-core.js (HS.config.paystackKey).
