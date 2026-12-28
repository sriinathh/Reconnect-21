# ReConnect 2021 — Full-Stack React + Node.js Web App

**Designed & Developed by Srinath**

## Folder Structure
- `web/backend/` — **Node.js + Express** server:
  - Permanent **Photo & Video uploads** saved to `web/backend/uploads/`
  - **Attendee & Finance DB** saved to `web/backend/data/db.json` (20 slots matching `ReConnect_2021.xlsx`)
  - **Bulk Email Dispatcher** (`nodemailer`) for **Paid List**, **Invite (Pending) List**, **All Contacts**, or **Custom Emails**
- `web/frontend/` — **React 18 + Vite** frontend with 6 animated color themes, 4 UI styles, particle background, photo/video lightbox, Mail Center, live tracker, and Memory Wall.
- `web/index.html` — Original zero-setup static preview (still works anytime by double-clicking!).

## Quick Start (Run Full-Stack)
Open **two terminals**:

### 1. Start Backend (port 5000)
```powershell
cd web/backend
npm install
npm start
```

### 2. Start React Frontend (port 5173)
```powershell
cd web/frontend
npm install
npm run dev
```
Then open **http://localhost:5173**!

## Enable Real Email Sending (Gmail SMTP)
1. Copy `web/backend/.env.example` to `web/backend/.env`.
2. Fill in `SMTP_USER` and a Gmail **App Password** in `SMTP_PASS`.
3. Restart the backend — the Mail Center status badge will turn green (**SMTP Live Connected**)!

Without `.env`, the Mail Center safely runs in **Preview Mode** and logs every campaign in `Sent Mail History`.
