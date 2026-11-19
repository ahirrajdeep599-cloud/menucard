# Dining Delight - Table Ordering, Security & Live Workflow System
**Branch**: `feature/table-ordering-security`  
**Status**: Completed & Verified Locally (No payment gateway added; Pay at Counter only; Netlify untouched)

---

## 1. Summary of Updates

### A. Badge Removal ("Rajkot's Best Various Menu Restaurant")
- **Permanently Removed**: The badge `✨ Rajkot's Best Various Menu Restaurant` has been removed from `HeroSection.jsx` and does not exist in any file or bundle in `feature/table-ordering-security` or `main`.
- **Why it was visible in live screenshots**: Your Netlify account reached its monthly build limit, which paused automatic deployments on Netlify. While git commit `510fd08` removed the badge from GitHub `main`, Netlify could not build the new version until the quota resets or a manual publish occurs. In local hosting, the badge is **100% gone**. Only `📍 Rajkot, Gujarat` remains.

---

## 2. Table Verification & Live Flow (`/t/:tableId`)

### A. Table Badge & Flow
- When a customer visits `/t/1` to `/t/15`:
  - A prominent `TABLE N` badge is shown in the hero section (`LOCKED` status until verified).
  - Anyone can browse the digital menu freely.
  - Adding dishes to the cart and placing orders is locked until the customer taps **"Order at Table N (Tap to Unlock)"**.

### B. Waiter Verification Architecture
1. **Request Order**: Customer taps "Order at Table N" ➔ creates an active session with a persistent `deviceId`.
2. **Pulsing Wait Screen**: Customer sees a 2-minute live countdown waiting for floor waiter approval, with cancel and retry options.
3. **Waiter Console (`/waiter`)**:
   - Protected by 4-digit PIN (Default: `1122`).
   - Live table floor grid colored by state:
     - ⚪ **Grey**: Free
     - 🟡 **Amber**: Requesting verification (plays alert chime via Web Audio API + vibration)
     - 🟢 **Green**: Active verified session
     - 🔵 **Blue**: Food ready for pickup
     - 🔴 **Red**: Locked out / 3 wrong code attempts
   - Waiter reviews the incoming request and clicks **ACCEPT** or **DENY**.
4. **4-Digit Ephemeral Code**:
   - On ACCEPT, a random 4-digit verification code is generated and displayed on the waiter's screen for 60 seconds with an animated countdown bar.
   - The server/service stores only a **SHA-256 hash** of this code (`codeHash`).
5. **Customer Number Pad**:
   - Customer enters the 4-digit code using the custom on-screen touch keypad.
   - On matching code, an animated **"YOU'RE IN!"** badge appears.
   - Ordering is unlocked with a device-bound session token valid for 3 hours.

---

## 3. Cart & Ordering (Local Pay-At-Counter Only)

- **Drawer Bottom Sheet**: Slide-out cart with quantity steppers (`+` / `-`), dish notes (e.g., "no onion, extra spicy"), subtotal, 5% GST, and Grand Total.
- **Pay at Counter**: In accordance with instructions, online payment gateways (Razorpay) have been omitted. Orders are placed directly to the kitchen with payment settled at the counter / table via the waiter.
- **Server-Side Price Integrity**: Dish prices are verified and recalculated against the database catalog before order placement to prevent client-side tampering.
- **Sequential Order Numbers**: Auto-incrementing `#1001`+ order numbering with live order tracking:
  - `NEW` ➔ `COOKING` ➔ `READY` ➔ `SERVED`

---

## 4. Kitchen Display System (`/kitchen`)

- Protected by 4-digit PIN (Default: `3344`).
- Designed for landscape/tablet screens in hot kitchen environments.
- 3 Kanban Columns:
  1. **NEW ORDERS**: Incoming orders with table badges, elapsed timer, and highlighted customer notes.
  2. **COOKING**: Chef moves orders here when cooking begins.
  3. **READY TO SERVE**: Audio ping + table notification when food is ready.
- **15-Minute Alert**: Order timer turns red and pulses if an order exceeds 15 minutes of preparation time.
- **Live Sold-Out Toggle**: Chefs can toggle dish availability (`In Stock` / `Sold Out`) in real-time.

---

## 5. Owner Live Dashboard (`/admin` ➔ Floor Map & Tables)

- **Header**: `🔒 DINING DELIGHT • N TABLES LIVE` with real-time occupied count, today's revenue, active orders, and average prep time.
- **Table Manager**:
  - Add and manage tables (Table 1 to N with seating capacity).
  - Live QR code generator for `/t/<tableId>`.
  - **"Download Standees (PDF)"**: Generates print-ready A4 table standees with high-resolution QR codes, table labels, and branding instructions using `jspdf`.
- **Bill Settlement & Instant Expiry**:
  - Clicking **"Mark Bill Paid"** marks the table bill complete, logs the session, instantly burns the active verification code with a red **EXPIRED** stamp animation, and resets the table for the next dining party.
- **Staff Manager**:
  - Manage floor waiters and kitchen staff accounts with custom 4-digit PINs.

---

## 6. The 5 Security Protections

1. **Shared Link Protection**: Sessions are cryptographic device-bound (`deviceId`). A link forwarded or shared to another customer requires its own waiter verification.
2. **Code Guessing Lockout**: After 3 consecutive wrong code attempts, the device is locked out for 15 minutes with a rotated red `BLOCKED` stamp badge.
3. **Photo of QR Protection**: The printed QR code contains only the base table URL (`/t/5`). The actual verification code is dynamic, one-time, generated by the waiter, and permanently expires when the bill is settled.
4. **Public Wi-Fi & Transport Security**: Added security headers to `netlify.toml` (`X-Frame-Options: DENY`, `Strict-Transport-Security`, `Content-Security-Policy`, `X-Content-Type-Options: nosniff`). No plaintext passwords or tokens are leaked into URL parameters.
5. **No Fake GPS Reliance**: Ordering relies strictly on real-world floor waiter verification and ephemeral code delivery rather than easily-spoofed browser GPS coordinates.

---

## 7. Staff Default Credentials

| Portal | URL | Default PIN / Password | Role |
| :--- | :--- | :--- | :--- |
| **Waiter Terminal** | `/waiter` | `1122` | Floor Waiter (Accept/Deny table requests, view codes) |
| **Kitchen Display (KDS)** | `/kitchen` | `3344` | Kitchen Chef (Manage order stages, toggle sold out) |
| **Admin Portal** | `/admin` | *Existing admin password* | Owner (Live Floor Map, Table QRs, PDF Download, Staff PINs) |

---

## 8. Local Testing Instructions

Run the client locally:
```bash
cd client
npm run dev
```

Test routes:
- Customer Menu (Table 5): `http://localhost:5173/t/5`
- Waiter Console: `http://localhost:5173/waiter`
- Kitchen Display: `http://localhost:5173/kitchen`
- Owner Admin Dashboard: `http://localhost:5173/admin`
