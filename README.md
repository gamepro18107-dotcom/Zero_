# ZERO SYSTEM 1.0 — Two-page edition

A practical MVP for a small ZERO drinks shop.

## Architecture
- `pos.html`: one page for staff and administrators (role-based navigation).
- `customer.html`: one page for members.
- `assets/`: shared styling and JavaScript.
- `backend/Code.gs`: Google Apps Script API.
- Google Sheets is the database. No Firebase.
- GitHub Pages hosts the static frontend.

## Included features
- Staff/admin login and role checks.
- Product list and cart.
- Same-SKU buy-one-get-one-free promotion (buy 1, get 1 free).
- Cash-only checkout.
- Member lookup by member barcode / member ID.
- First successful member registration gets one unique, one-time free coupon.
- Code 128 barcode generated in the browser for member ID and coupon ID.
- Points: HK$1 spent = 1 point (rounded down to whole points).
- Member point balance, coupon, and transaction history.
- Admin can add products and create staff accounts.
- Google Sheets stores members, products, staff, coupons, transactions, promotions, and sessions.

## Setup

### 1. Create Google Sheets
Create a blank Google spreadsheet. Copy its ID from the URL:
`https://docs.google.com/spreadsheets/d/SPREADSHEET_ID/edit`

### 2. Deploy Apps Script
1. Open `script.google.com` and create a project.
2. Paste `backend/Code.gs` into the script editor.
3. In **Project Settings → Script Properties**, add:
   - `SPREADSHEET_ID` = your spreadsheet ID
   - `INITIAL_ADMIN_EMAIL` = your admin email
   - `INITIAL_ADMIN_PASSWORD` = a unique password of at least 12 characters
   - `INITIAL_ADMIN_NAME` = Admin (optional)
4. Run `setup` once and approve permissions.
5. Deploy → New deployment → Web app:
   - Execute as: **Me**
   - Who has access: **Anyone**
6. Copy the Web app URL ending in `/exec`.

### 3. Configure frontend
Open `config.js` and replace `YOUR_APPS_SCRIPT_WEB_APP_URL` with the deployed `/exec` URL.
Do not put any private Google credentials in this file.

### 4. Publish with GitHub Pages
1. Upload the project contents to a GitHub repository.
2. In repository Settings → Pages, publish from the `main` branch and `/ (root)`.
3. Open `pos.html` for the store and `customer.html` for customers.

## Important deployment notes
- This is a starter MVP. Test with a separate test spreadsheet before using it for real sales.
- Apps Script web apps can redirect requests. The included frontend uses `fetch` with `text/plain` JSON requests to reduce preflight issues; if your browser or deployment blocks responses, use a small HTTPS proxy or host the frontend and API under a compatible same-origin setup.
- Passwords are salted and hashed with SHA-256 in Apps Script. This is better than storing plain text, but is not equivalent to a modern dedicated password-hashing service. Use unique passwords and do not reuse personal passwords.
- Sessions expire after 12 hours. Admin/staff authorization is checked on every protected API request.
- Do not use real customer data until you have reviewed privacy, security, and local legal requirements.
- A normal USB barcode scanner usually behaves like a keyboard: click the barcode input, scan, then press Enter.
- Code 128 is rendered using JsBarcode loaded from a public CDN. An internet connection is required to draw barcodes. The barcode text itself remains valid if you later choose another renderer.

## Default seed products
奶茶、檸檬茶、咖啡 are created only if the Products sheet is empty. Edit them in Admin after signing in.

## Promotion dates
The Christmas promotion is seeded for 2026-12-25 through 2027-01-01. The admin can update the promotion dates in the Promotions sheet. The checkout backend—not just the browser—checks whether the promotion is active.

## Sheets
`Members`, `Products`, `Staff`, `Coupons`, `Transactions`, `Promotions`, `Sessions`.

## First run
After `setup`, sign in on `pos.html` using the initial admin email and password set in Script Properties.
