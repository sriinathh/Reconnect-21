/**
 * ============================================================
 *  ReConnect-21 — Complete Full-Stack Backend Server
 *  Event: Sunday, 17 January 2027 @ Rock View Farm House
 *  Coordinates: 17.732042, 78.445503 (Manoharabad, Telangana)
 *  Contact: +91 9705149936 (WhatsApp: https://wa.me/919705149936)
 *  Features: Public Privacy-Safe APIs, Moderated Media Uploads,
 *            Cloudinary Signed Upload Prep, Contact Inquiries,
 *            Polls & Quiz, Schedule/Menu Config, Digital Passes,
 *            Admin Auth, Official QR Upload, PDF Receipts (pdfkit),
 *            Excel Export (xlsx), Emerald HTML Emails (nodemailer).
 *  Developed by Srinath
 * ============================================================
 */
require("dotenv").config();
const express = require("express");
const cors = require("cors");
const crypto = require("crypto");
const multer = require("multer");
const nodemailer = require("nodemailer");
const PDFDocument = require("pdfkit");
const XLSX = require("xlsx");
const path = require("path");
const fs = require("fs");
const {
  ensurePassToken,
  generateTicketQrBuffer,
  generateIcsBuffer,
  generateInvitationPDF,
  buildInvitationEmailHTML
} = require("./invitationService");

const app = express();
const PORT = Number(process.env.PORT || 5000);
const ADMIN_PASSCODE = process.env.ADMIN_PASSCODE || "reconnect21";

const DATA_DIR = path.join(__dirname, "data");
const DB_FILE = path.join(DATA_DIR, "db.json");
const UPLOADS_DIR = path.join(__dirname, "uploads");
const PHOTOS_DIR = path.join(UPLOADS_DIR, "photos");
const VIDEOS_DIR = path.join(UPLOADS_DIR, "videos");
const QR_DIR = path.join(UPLOADS_DIR, "qr");
const RECEIPTS_DIR = path.join(__dirname, "receipts");

[DATA_DIR, UPLOADS_DIR, PHOTOS_DIR, VIDEOS_DIR, QR_DIR, RECEIPTS_DIR].forEach((dir) => {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
});

app.use(cors());
app.use(express.json({ limit: "10mb" }));
app.use("/uploads", express.static(UPLOADS_DIR));

/* ---------- Rate Limiter ---------- */
const rateBuckets = new Map();
function rateLimit(maxPerMin = 240) {
  return (req, res, next) => {
    const key = req.ip || "local";
    const now = Date.now();
    const bucket = rateBuckets.get(key) || { count: 0, resetAt: now + 60_000 };
    if (now > bucket.resetAt) {
      bucket.count = 0;
      bucket.resetAt = now + 60_000;
    }
    bucket.count += 1;
    rateBuckets.set(key, bucket);
    if (bucket.count > maxPerMin) {
      return res.status(429).json({ error: "Too many requests. Please slow down." });
    }
    next();
  };
}
app.use("/api", rateLimit(240));

/* ---------- Confirmed Event Defaults ---------- */
const CONFIRMED_EVENT = {
  communityName: "ReConnect-21",
  eventName: "ReConnect-21 Friends Meetup",
  tagline: "Once Classmates, Forever Connected.",
  subtitle: "Different journeys. Countless memories. One friendship. One reunion.",
  developerName: "Srinath",
  eventDateISO: "2027-01-17T00:00:00+05:30",
  eventDateDisplay: "Sunday, 17 January 2027",
  eventDay: "Sunday",
  eventTimeDisplay: "To Be Finalized",
  farmhouseName: "Rock View Farm House",
  farmhouseAddress: "Manoharabad, Telangana, India",
  latitude: 17.732042,
  longitude: 78.445503,
  googleMapsUrl: "https://www.google.com/maps/dir/?api=1&destination=17.732042%2C78.445503",
  bingMapsUrl: "https://www.bing.com/maps?cp=17.732042~78.445503&lvl=15",
  venueWebsite: "http://www.rockviewfarm.in",
  rsvpDeadline: "Before Event Week",
  contributionPerPerson: 1500,
  expectedAttendees: 28,
  currencySymbol: "₹",
  upiId: "",
  upiNote:
    "After completing your payment, please share your payment reference with the organizer. Your payment will be manually verified.",
  upiQrImage: "",
  organizerEmail: "reconnect2021@gmail.com",
  organizerPhone: "9705149936",
  whatsappUrl: "https://wa.me/919705149936",
  driveLink: "",
  postEventMode: false,
  facilities: ["Spacious Lawn", "Food & Dining", "Parking Available", "Outdoor Seating", "Entertainment Space"]
};

const DEFAULT_SCHEDULE = [
  { id: "t1", title: "Friends Arrival", timeLabel: "TBD", description: "Tentative schedule — times will be confirmed by the organizer.", icon: "arrival", accent: "#087a45" },
  { id: "t2", title: "Welcome & Breakfast", timeLabel: "TBD", description: "Tentative schedule — times will be confirmed by the organizer.", icon: "breakfast", accent: "#d97706" },
  { id: "t3", title: "Icebreakers", timeLabel: "TBD", description: "Tentative schedule — times will be confirmed by the organizer.", icon: "intro", accent: "#0ea5e9" },
  { id: "t4", title: "Games & Activities", timeLabel: "TBD", description: "Tentative schedule — times will be confirmed by the organizer.", icon: "games", accent: "#16a34a" },
  { id: "t5", title: "Lunch Together", timeLabel: "TBD", description: "Tentative schedule — times will be confirmed by the organizer.", icon: "lunch", accent: "#ea580c" },
  { id: "t6", title: "Music & Fun", timeLabel: "TBD", description: "Tentative schedule — times will be confirmed by the organizer.", icon: "music", accent: "#7c3aed" },
  { id: "t7", title: "Group Photos", timeLabel: "TBD", description: "Tentative schedule — times will be confirmed by the organizer.", icon: "photos", accent: "#2563eb" },
  { id: "t8", title: "Evening Snacks", timeLabel: "TBD", description: "Tentative schedule — times will be confirmed by the organizer.", icon: "snacks", accent: "#d9b65d" },
  { id: "t9", title: "Bonfire & Hangout", timeLabel: "TBD", description: "Tentative schedule — times will be confirmed by the organizer.", icon: "bonfire", accent: "#dc2626" }
];

const DEFAULT_POLLS = [
  {
    id: "poll-music",
    question: "What music vibe should kick off our Bonfire Night?",
    options: [
      { id: "o1", label: "Classic 2010s Bollywood & Tollywood", votes: 0 },
      { id: "o2", label: "Acoustic Live Sing-Along", votes: 0 },
      { id: "o3", label: "High-Energy DJ Dance Mix", votes: 0 }
    ],
    voters: []
  }
];

function createDefaultDB() {
  return {
    settings: { ...CONFIRMED_EVENT },
    media: [],
    attendees: [],
    memories: [
      {
        id: "mem-1",
        author: "Srinath",
        tag: "Organizer",
        message: "Cannot wait to see our Class of 2021 back together at Rock View Farm House on Sunday, 17 January 2027!",
        time: "Pinned",
        likes: 1,
        approved: true
      }
    ],
    contacts: [],
    polls: DEFAULT_POLLS,
    schedule: DEFAULT_SCHEDULE,
    emailLogs: [],
    auditLogs: [],
    receipts: []
  };
}

function readDB() {
  if (!fs.existsSync(DB_FILE)) {
    const initial = createDefaultDB();
    fs.writeFileSync(DB_FILE, JSON.stringify(initial, null, 2));
    return initial;
  }
  try {
    const db = JSON.parse(fs.readFileSync(DB_FILE, "utf8"));
    db.settings = {
      ...CONFIRMED_EVENT,
      ...(db.settings || {}),
      eventName: "ReConnect-21 Friends Meetup",
      communityName: "ReConnect-21",
      eventDateISO: "2027-01-17T00:00:00+05:30",
      eventDateDisplay: "Sunday, 17 January 2027",
      eventDay: "Sunday",
      farmhouseName: "Rock View Farm House",
      farmhouseAddress: "Manoharabad, Telangana, India",
      latitude: 17.732042,
      longitude: 78.445503,
      googleMapsUrl: "https://www.google.com/maps/dir/?api=1&destination=17.732042%2C78.445503",
      bingMapsUrl: "https://www.bing.com/maps?cp=17.732042~78.445503&lvl=15",
      venueWebsite: "http://www.rockviewfarm.in",
      organizerEmail:
        db.settings?.organizerEmail && db.settings.organizerEmail !== "organizer@example.com"
          ? db.settings.organizerEmail
          : "reconnect2021@gmail.com",
      organizerPhone: db.settings?.organizerPhone || "9705149936",
      whatsappUrl: "https://wa.me/919705149936"
    };
    db.media = (db.media || []).map((m) => ({ ...m, approved: m.approved !== false }));
    db.attendees = db.attendees || [];
    db.memories = db.memories || [];
    db.contacts = db.contacts || [];
    db.polls = db.polls || DEFAULT_POLLS;
    db.schedule = db.schedule || DEFAULT_SCHEDULE;
    db.emailLogs = db.emailLogs || [];
    db.auditLogs = db.auditLogs || [];
    db.receipts = db.receipts || [];
    return db;
  } catch {
    return createDefaultDB();
  }
}

function writeDB(db) {
  fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2));
}

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || "").trim());
}

function isCloudinaryConfigured() {
  return Boolean(
    process.env.CLOUDINARY_CLOUD_NAME &&
      process.env.CLOUDINARY_API_KEY &&
      process.env.CLOUDINARY_API_SECRET
  );
}

function isSmtpConfigured() {
  const user = process.env.SMTP_USER || "";
  const pass = process.env.SMTP_PASS || "";
  return Boolean(
    process.env.SMTP_HOST && user && pass && !user.includes("YOUR_GMAIL") && !pass.includes("YOUR_GMAIL")
  );
}

function requireAdmin(req, res, next) {
  const provided = req.headers["x-admin-key"] || req.query.key;
  if (!provided || String(provided) !== ADMIN_PASSCODE) {
    return res.status(401).json({ error: "Unauthorized. Please enter the valid admin passcode." });
  }
  next();
}

/* ---------- Multer Storage ---------- */
const mediaStorage = multer.diskStorage({
  destination: (_req, file, cb) => cb(null, file.mimetype.startsWith("video/") ? VIDEOS_DIR : PHOTOS_DIR),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname) || "";
    const base = path.basename(file.originalname, ext).replace(/[^a-zA-Z0-9_-]/g, "_").slice(0, 40);
    cb(null, `${Date.now()}-${Math.round(Math.random() * 1e6)}-${base}${ext}`);
  }
});

const uploadMedia = multer({
  storage: mediaStorage,
  limits: { fileSize: 200 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (file.mimetype.startsWith("image/") || file.mimetype.startsWith("video/")) return cb(null, true);
    cb(new Error("Only image and video files are allowed."));
  }
});

const qrStorage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, QR_DIR),
  filename: (_req, file, cb) => cb(null, `upi-qr${(path.extname(file.originalname) || ".png").toLowerCase()}`)
});

const uploadQr = multer({
  storage: qrStorage,
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (file.mimetype.startsWith("image/")) return cb(null, true);
    cb(new Error("QR must be an image file."));
  }
});

/* ---------- PDF Receipt Generator ---------- */
function generateReceiptPDF(attendee, settings) {
  return new Promise((resolve, reject) => {
    const receiptNo = `RC21-${String(attendee.serial).padStart(3, "0")}`;
    const filename = `${receiptNo}-${attendee.id}.pdf`;
    const filePath = path.join(RECEIPTS_DIR, filename);

    const doc = new PDFDocument({ size: "A4", margin: 50 });
    const stream = fs.createWriteStream(filePath);
    doc.pipe(stream);

    doc.rect(0, 0, doc.page.width, 130).fill("#064E36");
    doc.fillColor("#FFFFFF").fontSize(26).font("Helvetica-Bold").text("ReConnect-21", 50, 38);
    doc.fillColor("#D9B65D").fontSize(11).font("Helvetica").text("ONCE CLASSMATES, FOREVER CONNECTED.", 50, 72);
    doc.fillColor("#E5F5EA").fontSize(12).font("Helvetica-Bold").text("FRIENDSHIP MEETUP CONTRIBUTION RECEIPT", 50, 95);

    doc.rect(50, 152, doc.page.width - 100, 28).fill("#FEF3C7");
    doc.fillColor("#92400E").fontSize(9.5).font("Helvetica-Bold").text(
      "CONTRIBUTION ACKNOWLEDGEMENT ONLY  •  NOT A GST TAX INVOICE",
      50, 161, { width: doc.page.width - 100, align: "center" }
    );

    const rows = [
      ["Receipt Number", receiptNo],
      ["Friend Name", attendee.name || "Classmate"],
      ["Friend Email", attendee.email || "—"],
      ["Event Name", settings.eventName],
      ["Event Date", settings.eventDateDisplay],
      ["Venue", `${settings.farmhouseName}, ${settings.farmhouseAddress}`],
      ["Contribution Amount", `INR ${Number(attendee.contribution || settings.contributionPerPerson).toLocaleString("en-IN")}`],
      ["Payment Date", attendee.dateReceived || new Date().toISOString().slice(0, 10)],
      ["Payment Reference", attendee.utr || "Verified by organizer"],
      ["Payment Status", "PAID (Organizer Verified)"]
    ];

    let y = 210;
    rows.forEach(([label, value], i) => {
      if (i % 2 === 0) doc.rect(50, y - 6, doc.page.width - 100, 30).fill("#F4FAF6");
      doc.fillColor("#475569").fontSize(10.5).font("Helvetica").text(label, 64, y + 3);
      doc.fillColor(label === "Payment Status" ? "#087A45" : "#101B2C").fontSize(10.5).font("Helvetica-Bold").text(String(value), 240, y + 3, { width: 290, align: "right" });
      y += 32;
    });

    doc.roundedRect(50, y + 26, doc.page.width - 100, 86, 10).fill("#E5F5EA");
    doc.fillColor("#064E36").fontSize(12).font("Helvetica-Oblique").text('"Thank you for being part of ReConnect-21. Once Classmates, Forever Connected."', 70, y + 48, { width: doc.page.width - 140, align: "center" });
    doc.fillColor("#087A45").fontSize(9.5).font("Helvetica").text(`Directions: ${settings.googleMapsUrl}`, 70, y + 84, { width: doc.page.width - 140, align: "center", link: settings.googleMapsUrl });
    doc.fillColor("#64748B").fontSize(9).font("Helvetica").text("ReConnect-21 Organizing Team  •  Developed by Srinath", 50, doc.page.height - 60, { width: doc.page.width - 100, align: "center" });

    doc.end();
    stream.on("finish", () => resolve({ receiptNo, filename, filePath }));
    stream.on("error", reject);
  });
}

/* ---------- Email Builder ---------- */
function buildTemplateContent(template, attendee, settings, customSubject, customMessage) {
  const name = attendee?.name || "Classmate";
  const amt = `₹${Number(attendee?.contribution || settings.contributionPerPerson).toLocaleString("en-IN")}`;
  if (template === "paid") {
    return {
      subject: customSubject || "Payment Confirmed! Welcome to ReConnect-21 ❤️",
      body: customMessage || `Dear ${name},\n\nGreat news! Your contribution of ${amt} for ReConnect-21 has been verified.\n\nEVENT: ${settings.eventName}\nDATE: ${settings.eventDateDisplay}\nVENUE: ${settings.farmhouseName}, ${settings.farmhouseAddress}\n\nYour contribution receipt is attached. Once Classmates, Forever Connected. ❤️`,
      includeQr: false,
      attachReceipt: true
    };
  }
  return {
    subject: customSubject || "You're Invited! ❤️ ReConnect-21 Friends Meetup | 17 January 2027",
    body: customMessage || `Dear ${name},\n\nSome memories never fade, and some friendships never end. The time has come to reconnect!\n\nWe are excited to invite you to ReConnect-21 at ${settings.farmhouseName}, ${settings.farmhouseAddress} on ${settings.eventDateDisplay}.`,
    includeQr: template === "invite" || template === "welcome" || template === "payment_reminder",
    attachReceipt: false
  };
}

function buildEmeraldEmailHTML({ subject, body, settings, includeQr, hasQrCid }) {
  const qr = includeQr
    ? `<div style="margin:20px 0;padding:18px;border-radius:12px;background:#F4FAF6;border:1px solid #C6E6D0;text-align:center;">
         <div style="font-size:12px;font-weight:700;color:#087A45;">REUNION CONTRIBUTION — ₹${Number(settings.contributionPerPerson).toLocaleString("en-IN")}</div>
         ${hasQrCid ? `<div style="margin:10px 0;"><img src="cid:upi-qr" style="width:160px;height:160px;border-radius:10px;" /></div>` : ""}
         ${settings.upiId ? `<div style="font-size:13px;"><strong>UPI ID:</strong> ${settings.upiId}</div>` : ""}
         <div style="font-size:11px;color:#475569;margin-top:6px;">After completing your payment, please share your payment reference with the organizer. Payments are manually verified.</div>
       </div>`
    : "";
  return `<div style="font-family:'Segoe UI',Arial,sans-serif;max-width:600px;margin:0 auto;background:#F3F8F4;padding:20px;">
    <div style="background:#FFF;border-radius:14px;overflow:hidden;border:1px solid #DCEEE1;">
      <div style="background:linear-gradient(120deg,#064E36,#087A45);padding:26px;color:#FFF;text-align:center;">
        <div style="font-size:26px;font-weight:800;">🎓 ReConnect-21</div>
        <div style="font-size:12px;color:#D9B65D;margin-top:4px;">Once Classmates, Forever Connected.</div>
      </div>
      <div style="padding:26px;color:#17251C;line-height:1.6;">
        <h2 style="margin:0 0 12px;color:#064E36;">${subject}</h2>
        <div style="white-space:pre-line;">${body}</div>
        <div style="margin:18px 0;padding:14px;border-radius:10px;background:#E9F6EC;border-left:4px solid #087A45;font-size:13px;">
          <div><strong>Date:</strong> ${settings.eventDateDisplay}</div>
          <div><strong>Venue:</strong> ${settings.farmhouseName}, ${settings.farmhouseAddress}</div>
          <div><strong>Contact:</strong> +91 ${settings.organizerPhone}</div>
        </div>
        <div style="text-align:center;margin:18px 0;">
          <a href="${settings.googleMapsUrl}" style="display:inline-block;background:#087A45;color:#FFF;text-decoration:none;font-weight:700;padding:11px 24px;border-radius:999px;">📍 Get Google Maps Directions</a>
        </div>
        ${qr}
      </div>
    </div>
  </div>`;
}

/* ============================================================
   PUBLIC ROUTES
   ============================================================ */
app.get("/api/health", (_req, res) => {
  res.json({
    ok: true,
    service: "ReConnect-21 Backend",
    smtpConfigured: isSmtpConfigured(),
    cloudinaryConfigured: isCloudinaryConfigured(),
    eventDate: "Sunday, 17 January 2027",
    venue: "Rock View Farm House, Manoharabad, Telangana"
  });
});

app.get("/api/settings", (_req, res) => res.json(readDB().settings));
app.get("/api/schedule", (_req, res) => res.json(readDB().schedule));

// Privacy-safe public attendees (no emails, phones, or UTR!)
app.get("/api/attendees", (_req, res) => {
  const db = readDB();
  res.json(
    db.attendees
      .filter((a) => a.name && a.name.trim())
      .map((a) => ({
        id: a.id,
        serial: a.serial,
        name: a.name,
        contribution: 0,
        status: a.status === "Paid" ? "Paid" : "Pending",
        email: "",
        phone: "",
        dateReceived: ""
      }))
  );
});

app.post("/api/attendees", (req, res) => {
  const { name, email, phone, notes } = req.body || {};
  if (!name || !String(name).trim()) return res.status(400).json({ error: "Name is required." });
  if (!isValidEmail(email)) return res.status(400).json({ error: "Valid email is required." });
  const db = readDB();
  const nextSerial = db.attendees.length ? Math.max(...db.attendees.map((a) => Number(a.serial || 0))) + 1 : 1;
  const passCode = `RC21-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;
  const record = {
    id: `att-${Date.now()}`,
    serial: nextSerial,
    passCode,
    name: String(name).trim(),
    email: String(email).trim().toLowerCase(),
    phone: String(phone || "").trim(),
    contribution: Number(db.settings.contributionPerPerson || 1500),
    status: "Pending Verification",
    invitationStatus: "Registered",
    dateReceived: "",
    utr: "",
    notes: String(notes || "").trim(),
    createdAt: new Date().toISOString()
  };
  db.attendees.push(record);
  writeDB(db);
  res.status(201).json({ id: record.id, serial: record.serial, name: record.name, status: "Pending" });
});

// Public approved media only
app.get("/api/media", (_req, res) => {
  res.json(readDB().media.filter((m) => m.approved !== false));
});

// Public memory submission (moderated — pending approval!)
app.post("/api/gallery/submit", uploadMedia.array("files", 10), (req, res) => {
  const db = readDB();
  const contributor = String(req.body.contributor || "Classmate").trim();
  const caption = String(req.body.caption || "").trim();
  const category = String(req.body.category || "ReConnect-21").trim();
  const externalUrl = String(req.body.externalUrl || "").trim();

  const items = [];
  if (req.files && req.files.length) {
    req.files.forEach((file) => {
      const isVideo = file.mimetype.startsWith("video/");
      const folder = isVideo ? "videos" : "photos";
      items.push({
        id: `med-${Date.now()}-${Math.round(Math.random() * 1e5)}`,
        type: isVideo ? "video" : "photo",
        category,
        title: caption || path.basename(file.originalname, path.extname(file.originalname)),
        subtitle: `Submitted by ${contributor}`,
        date: new Date().toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }),
        src: `/uploads/${folder}/${file.filename}`,
        filename: file.filename,
        folder,
        approved: false // Requires organizer approval!
      });
    });
  } else if (externalUrl && /^https?:\/\//i.test(externalUrl)) {
    items.push({
      id: `med-${Date.now()}-${Math.round(Math.random() * 1e5)}`,
      type: externalUrl.match(/\.(mp4|webm|mov)$/i) ? "video" : "photo",
      category,
      title: caption || "Shared Reunion Memory",
      subtitle: `Submitted by ${contributor}`,
      date: new Date().toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }),
      src: externalUrl,
      external: true,
      approved: false
    });
  } else {
    return res.status(400).json({ error: "Please attach a photo/video or paste a valid https:// link." });
  }

  db.media = [...items, ...db.media];
  writeDB(db);
  res.status(201).json({ ok: true, count: items.length, message: "Submitted! It will appear publicly after organizer approval." });
});

// Direct admin/quick upload
app.post("/api/media/upload", uploadMedia.array("files", 20), (req, res) => {
  if (!req.files || !req.files.length) return res.status(400).json({ error: "No files uploaded." });
  const db = readDB();
  const category = req.body.category || "ReConnect-21";
  const customTitle = (req.body.title || "").trim();
  const added = req.files.map((file) => {
    const isVideo = file.mimetype.startsWith("video/");
    const folder = isVideo ? "videos" : "photos";
    return {
      id: `med-${Date.now()}-${Math.round(Math.random() * 1e5)}`,
      type: isVideo ? "video" : "photo",
      category,
      title: customTitle || path.basename(file.originalname, path.extname(file.originalname)),
      subtitle: "Organizer upload",
      date: new Date().toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }),
      src: `/uploads/${folder}/${file.filename}`,
      filename: file.filename,
      folder,
      approved: true
    };
  });
  db.media = [...added, ...db.media];
  writeDB(db);
  res.status(201).json({ added, total: db.media.length });
});

app.delete("/api/media/:id", (req, res) => {
  const db = readDB();
  const idx = db.media.findIndex((m) => m.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: "Media not found." });
  const [removed] = db.media.splice(idx, 1);
  if (removed.filename && removed.folder) {
    const fp = path.join(UPLOADS_DIR, removed.folder, removed.filename);
    if (fs.existsSync(fp)) fs.unlinkSync(fp);
  }
  writeDB(db);
  res.json({ deleted: removed.id });
});

// Memories / Friendship Wall
app.get("/api/memories", (_req, res) => res.json(readDB().memories));
app.post("/api/memories", (req, res) => {
  const db = readDB();
  const msg = String(req.body.message || "").trim();
  if (!msg) return res.status(400).json({ error: "Message is required." });
  const item = {
    id: `mem-${Date.now()}`,
    author: String(req.body.author || "Classmate").trim(),
    tag: String(req.body.tag || "Friendship Wish").trim(),
    message: msg,
    time: new Date().toLocaleDateString("en-IN", { day: "2-digit", month: "short" }),
    likes: 1,
    approved: true
  };
  db.memories.unshift(item);
  writeDB(db);
  res.status(201).json(item);
});
app.post("/api/memories/:id/like", (req, res) => {
  const db = readDB();
  const item = db.memories.find((m) => m.id === req.params.id);
  if (!item) return res.status(404).json({ error: "Memory not found." });
  item.likes = Number(item.likes || 0) + 1;
  writeDB(db);
  res.json(item);
});

// Contact Form
app.post("/api/contact", (req, res) => {
  const { name, email, subject, message } = req.body || {};
  if (!name || !isValidEmail(email) || !message) {
    return res.status(400).json({ error: "Name, valid email, and message are required." });
  }
  const db = readDB();
  const entry = {
    id: `cnt-${Date.now()}`,
    name: String(name).trim(),
    email: String(email).trim(),
    subject: String(subject || "General Inquiry").trim(),
    message: String(message).trim(),
    createdAt: new Date().toISOString()
  };
  db.contacts.unshift(entry);
  writeDB(db);
  res.status(201).json({ ok: true, id: entry.id });
});

// Polls (with duplicate voter protection)
app.get("/api/polls", (_req, res) => {
  const safe = readDB().polls.map(({ voters, ...rest }) => rest);
  res.json(safe);
});
app.post("/api/polls/:id/vote", (req, res) => {
  const { optionId, voterToken } = req.body || {};
  if (!optionId || !voterToken) return res.status(400).json({ error: "Option and voter token required." });
  const db = readDB();
  const poll = db.polls.find((p) => p.id === req.params.id);
  if (!poll) return res.status(404).json({ error: "Poll not found." });
  poll.voters = poll.voters || [];
  if (poll.voters.includes(voterToken)) {
    return res.status(409).json({ error: "You have already voted in this poll." });
  }
  const opt = poll.options.find((o) => o.id === optionId);
  if (!opt) return res.status(404).json({ error: "Option not found." });
  opt.votes = Number(opt.votes || 0) + 1;
  poll.voters.push(voterToken);
  writeDB(db);
  const { voters, ...safe } = poll;
  res.json(safe);
});

// Digital Pass Verification (NO private email/phone exposed!)
app.get("/api/passes/:code", (req, res) => {
  const code = String(req.params.code || "").trim().toUpperCase();
  const db = readDB();
  const att = db.attendees.find((a) => (a.passCode || "").toUpperCase() === code);
  if (!att) return res.status(404).json({ error: "Pass ID not found." });
  res.json({
    valid: att.status === "Paid",
    passCode: att.passCode,
    name: att.name,
    status: att.status === "Paid" ? "Confirmed" : "Pending Organizer Verification",
    eventName: db.settings.eventName,
    eventDate: db.settings.eventDateDisplay,
    venue: `${db.settings.farmhouseName}, ${db.settings.farmhouseAddress}`
  });
});

/* ============================================================
   PROTECTED ADMIN ROUTES
   ============================================================ */
app.get("/api/admin/overview", requireAdmin, (_req, res) => {
  const db = readDB();
  const listed = db.attendees.filter((a) => a.name && a.name.trim());
  const paid = listed.filter((a) => a.status === "Paid");
  const expectedFriends = Math.max(Number(db.settings.expectedAttendees || 28), listed.length);
  const perPerson = Number(db.settings.contributionPerPerson || 1500);
  const expectedCollection = expectedFriends * perPerson;
  const paidCollection = paid.reduce((s, a) => s + Number(a.contribution || perPerson), 0);
  const pendingMedia = db.media.filter((m) => m.approved === false).length;

  res.json({
    totalFriends: expectedFriends,
    listedFriends: listed.length,
    openSlots: Math.max(0, expectedFriends - listed.length),
    expectedCollection,
    paidCollection,
    pendingCollection: Math.max(0, expectedCollection - paidCollection),
    paidFriends: paid.length,
    unpaidFriends: Math.max(0, listed.length - paid.length),
    invitationsSent: db.emailLogs.reduce((s, l) => s + Number(l.sentCount || 0), 0),
    invitationsFailed: db.emailLogs.reduce((s, l) => s + Number(l.failedCount || 0), 0),
    receiptsGenerated: db.receipts.length,
    pendingMedia,
    contactMessages: db.contacts.length,
    smtpConfigured: isSmtpConfigured(),
    smtpFrom: process.env.MAIL_FROM || process.env.SMTP_USER || null,
    cloudinaryConfigured: isCloudinaryConfigured(),
    cloudinaryCloudName: process.env.CLOUDINARY_CLOUD_NAME || null,
    settings: db.settings
  });
});

// Cloudinary signature endpoint (API secret NEVER leaves backend!)
app.get("/api/admin/cloudinary/signature", requireAdmin, (_req, res) => {
  if (!isCloudinaryConfigured()) {
    return res.status(400).json({ error: "Cloudinary credentials not configured in backend/.env" });
  }
  const timestamp = Math.floor(Date.now() / 1000);
  const folder = "reconnect-21";
  const sigStr = `folder=${folder}&timestamp=${timestamp}${process.env.CLOUDINARY_API_SECRET}`;
  const signature = crypto.createHash("sha1").update(sigStr).digest("hex");
  res.json({
    cloudName: process.env.CLOUDINARY_CLOUD_NAME,
    apiKey: process.env.CLOUDINARY_API_KEY,
    uploadPreset: process.env.CLOUDINARY_UPLOAD_PRESET || undefined,
    timestamp,
    folder,
    signature
  });
});

app.get("/api/admin/media", requireAdmin, (_req, res) => res.json(readDB().media));
app.put("/api/admin/media/:id", requireAdmin, (req, res) => {
  const db = readDB();
  const item = db.media.find((m) => m.id === req.params.id);
  if (!item) return res.status(404).json({ error: "Media not found." });
  if (req.body.approved !== undefined) item.approved = Boolean(req.body.approved);
  if (req.body.title !== undefined) item.title = String(req.body.title);
  if (req.body.category !== undefined) item.category = String(req.body.category);
  writeDB(db);
  res.json(item);
});

app.get("/api/admin/contacts", requireAdmin, (_req, res) => res.json(readDB().contacts));

app.put("/api/admin/schedule", requireAdmin, (req, res) => {
  const db = readDB();
  if (Array.isArray(req.body.schedule)) {
    db.schedule = req.body.schedule;
    writeDB(db);
  }
  res.json(db.schedule);
});

app.post("/api/admin/polls", requireAdmin, (req, res) => {
  const { question, options } = req.body || {};
  if (!question || !Array.isArray(options) || options.length < 2) {
    return res.status(400).json({ error: "Question and at least 2 options required." });
  }
  const db = readDB();
  const poll = {
    id: `poll-${Date.now()}`,
    question: String(question).trim(),
    options: options.map((label, i) => ({ id: `o-${i + 1}`, label: String(label).trim(), votes: 0 })),
    voters: []
  };
  db.polls.unshift(poll);
  writeDB(db);
  res.status(201).json(poll);
});

app.put("/api/admin/settings", requireAdmin, (req, res) => {
  const db = readDB();
  const allowed = ["eventTimeDisplay", "upiId", "upiNote", "organizerEmail", "organizerPhone", "driveLink", "postEventMode"];
  allowed.forEach((k) => { if (req.body[k] !== undefined) db.settings[k] = req.body[k]; });
  writeDB(db);
  res.json(db.settings);
});

app.post("/api/admin/qr", requireAdmin, uploadQr.single("qr"), (req, res) => {
  if (!req.file) return res.status(400).json({ error: "No QR image uploaded." });
  const db = readDB();
  db.settings.upiQrImage = `/uploads/qr/${req.file.filename}`;
  writeDB(db);
  res.json({ upiQrImage: db.settings.upiQrImage });
});

app.get("/api/admin/attendees", requireAdmin, (_req, res) => res.json(readDB().attendees));

app.post("/api/admin/attendees", requireAdmin, (req, res) => {
  const { name, email, phone, contribution, status, notes } = req.body || {};
  if (!name || !String(name).trim()) return res.status(400).json({ error: "Friend name required." });
  const db = readDB();
  const nextSerial = db.attendees.length ? Math.max(...db.attendees.map((a) => Number(a.serial || 0))) + 1 : 1;
  const record = {
    id: `att-${Date.now()}`,
    serial: nextSerial,
    passCode: `RC21-${crypto.randomBytes(3).toString("hex").toUpperCase()}`,
    name: String(name).trim(),
    email: String(email || "").trim().toLowerCase(),
    phone: String(phone || "").trim(),
    contribution: Number(contribution ?? db.settings.contributionPerPerson ?? 1500),
    status: ["Paid", "Pending Verification", "Unpaid"].includes(status) ? status : "Unpaid",
    invitationStatus: "Not Sent",
    dateReceived: status === "Paid" ? new Date().toISOString().slice(0, 10) : "",
    utr: "",
    notes: String(notes || "").trim(),
    createdAt: new Date().toISOString()
  };
  db.attendees.push(record);
  writeDB(db);
  res.status(201).json(record);
});

app.put("/api/admin/attendees/:id", requireAdmin, async (req, res) => {
  const db = readDB();
  const idx = db.attendees.findIndex((a) => a.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: "Attendee not found." });
  db.attendees[idx] = { ...db.attendees[idx], ...req.body };
  const att = db.attendees[idx];
  if (!att.passCode) att.passCode = `RC21-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;

  let generatedReceipt = null;
  if (att.status === "Paid") {
    if (!att.dateReceived) att.dateReceived = new Date().toISOString().slice(0, 10);
    generatedReceipt = await generateReceiptPDF(att, db.settings);
    att.receiptFile = generatedReceipt.filename;
    if (!db.receipts.some((r) => r.attendeeId === att.id)) {
      db.receipts.push({ receiptNo: generatedReceipt.receiptNo, attendeeId: att.id, name: att.name, filename: generatedReceipt.filename, createdAt: new Date().toISOString() });
    }
  }
  writeDB(db);
  res.json({ attendee: att, receipt: generatedReceipt });
});

app.delete("/api/admin/attendees/:id", requireAdmin, (req, res) => {
  const db = readDB();
  db.attendees = db.attendees.filter((a) => a.id !== req.params.id);
  writeDB(db);
  res.json({ ok: true });
});

app.get("/api/admin/receipts/:attendeeId", requireAdmin, async (req, res) => {
  const db = readDB();
  const att = db.attendees.find((a) => a.id === req.params.attendeeId);
  if (!att || att.status !== "Paid") return res.status(400).json({ error: "Only verified Paid attendees have receipts." });
  const r = await generateReceiptPDF(att, db.settings);
  res.download(r.filePath, `${r.receiptNo}-${att.name.replace(/[^a-zA-Z0-9]/g, "_")}.pdf`);
});

// Preview personalized HTML invitation email in Admin
app.get("/api/admin/invitations/:attendeeId/preview", requireAdmin, async (req, res) => {
  const db = readDB();
  const att = db.attendees.find((a) => a.id === req.params.attendeeId);
  if (!att) return res.status(404).json({ error: "Attendee not found." });
  ensurePassToken(att);
  writeDB(db);

  const ticketQrBuf = await generateTicketQrBuffer(att);
  const ticketQrDataUri = `data:image/png;base64,${ticketQrBuf.toString("base64")}`;

  const qrAbs = db.settings.upiQrImage ? path.join(__dirname, db.settings.upiQrImage.replace(/^\//, "")) : "";
  const qrExists = qrAbs && fs.existsSync(qrAbs);
  const upiQrDataUri = qrExists ? `data:image/png;base64,${fs.readFileSync(qrAbs).toString("base64")}` : "";

  const html = buildInvitationEmailHTML({
    attendee: att,
    settings: db.settings,
    hasHeroImg: false,
    hasTicketQr: true,
    hasUpiQr: Boolean(qrExists),
    ticketQrDataUri,
    upiQrDataUri
  });
  res.json({ html, passCode: att.passCode });
});

// Preview / Download personalized A4 PDF Invitation
app.get("/api/admin/invitations/:attendeeId/pdf", requireAdmin, async (req, res) => {
  const db = readDB();
  const att = db.attendees.find((a) => a.id === req.params.attendeeId);
  if (!att) return res.status(404).json({ error: "Attendee not found." });
  ensurePassToken(att);
  writeDB(db);

  const ticketQrBuf = await generateTicketQrBuffer(att);
  const qrAbs = db.settings.upiQrImage ? path.join(__dirname, db.settings.upiQrImage.replace(/^\//, "")) : "";
  const pdf = await generateInvitationPDF(att, db.settings, ticketQrBuf, qrAbs, RECEIPTS_DIR);
  res.download(pdf.filePath, pdf.filename);
});

app.get("/api/admin/export", requireAdmin, (_req, res) => {
  const db = readDB();
  const rows = db.attendees.map((a) => ({
    "Serial No": a.serial,
    "Pass ID": a.passCode || "",
    Name: a.name,
    Email: a.email,
    Phone: a.phone,
    Contribution: a.contribution,
    Status: a.status,
    Invitation: a.invitationStatus || "Not Sent",
    "Date Received": a.dateReceived || ""
  }));
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(rows), "ReConnect-21");
  res.setHeader("Content-Disposition", 'attachment; filename="ReConnect-21-Attendees.xlsx"');
  res.setHeader("Content-Type", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
  res.send(XLSX.write(wb, { type: "buffer", bookType: "xlsx" }));
});

app.get("/api/admin/emails/logs", requireAdmin, (_req, res) => res.json(readDB().emailLogs));

app.post("/api/admin/emails/send", requireAdmin, async (req, res) => {
  const { template = "invite", attendeeIds = [], subject: customSubject, message: customMessage, allowDuplicate = false } = req.body || {};
  const db = readDB();
  const selected = db.attendees.filter((a) => attendeeIds.includes(a.id) && isValidEmail(a.email));
  if (!selected.length) return res.status(400).json({ error: "Select at least one attendee with a valid email." });

  const smtpLive = isSmtpConfigured();
  const transporter = smtpLive
    ? nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: Number(process.env.SMTP_PORT || 465),
        secure: String(process.env.SMTP_SECURE || "true") === "true",
        auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
      })
    : null;
  const fromAddr = process.env.MAIL_FROM || process.env.SMTP_USER || "no-reply@reconnect21.local";
  const qrAbs = db.settings.upiQrImage ? path.join(__dirname, db.settings.upiQrImage.replace(/^\//, "")) : "";
  const qrExists = qrAbs && fs.existsSync(qrAbs);
  const heroAbs = path.join(__dirname, "..", "frontend", "src", "assets", "hero-reunion.jpg");
  const heroExists = fs.existsSync(heroAbs);
  const icsBuf = generateIcsBuffer(db.settings);

  const results = [];
  for (const att of selected) {
    if (!allowDuplicate && template === "invite" && att.invitationStatus === "Sent") {
      results.push({ id: att.id, email: att.email, status: "skipped_duplicate" });
      continue;
    }
    ensurePassToken(att);
    const ticketQrBuf = await generateTicketQrBuffer(att);
    const content = buildTemplateContent(template, att, db.settings, customSubject, customMessage);

    const html =
      template === "invite"
        ? buildInvitationEmailHTML({
            attendee: att,
            settings: db.settings,
            hasHeroImg: heroExists,
            hasTicketQr: true,
            hasUpiQr: Boolean(qrExists)
          })
        : buildEmeraldEmailHTML({
            subject: content.subject,
            body: content.body,
            settings: db.settings,
            includeQr: content.includeQr,
            hasQrCid: content.includeQr && qrExists
          });

    const attachments = [];
    if (template === "invite") {
      if (heroExists) attachments.push({ filename: "hero-reunion.jpg", path: heroAbs, cid: "hero-photo" });
      attachments.push({ filename: "ticket-qr.png", content: ticketQrBuf, cid: "ticket-qr" });
      attachments.push({ filename: "ReConnect-21-Friends-Meetup.ics", content: icsBuf, contentType: "text/calendar" });
      const invPdf = await generateInvitationPDF(att, db.settings, ticketQrBuf, qrAbs, RECEIPTS_DIR);
      attachments.push({ filename: invPdf.filename, path: invPdf.filePath });
    }
    if ((template === "invite" || content.includeQr) && qrExists) {
      attachments.push({ filename: "upi-qr.png", path: qrAbs, cid: "upi-qr" });
    }
    if (content.attachReceipt && att.status === "Paid") {
      const pdf = await generateReceiptPDF(att, db.settings);
      attachments.push({ filename: `${pdf.receiptNo}-Receipt.pdf`, path: pdf.filePath });
    }
    if (smtpLive) {
      try {
        await transporter.sendMail({ from: fromAddr, to: att.email, subject: content.subject, text: content.body, html, attachments });
        att.invitationStatus = template === "invite" ? "Sent" : att.invitationStatus;
        results.push({ id: att.id, email: att.email, status: "sent" });
      } catch (err) {
        if (template === "invite") att.invitationStatus = "Failed";
        results.push({ id: att.id, email: att.email, status: "failed", error: err.message });
      }
    } else {
      att.invitationStatus = template === "invite" ? "Simulated" : att.invitationStatus;
      results.push({ id: att.id, email: att.email, status: "simulated" });
    }
  }

  const logEntry = {
    id: `mail-${Date.now()}`,
    template,
    subject: customSubject || buildTemplateContent(template, null, db.settings).subject,
    mode: smtpLive ? "SMTP Live" : "Preview Mode",
    total: results.length,
    sentCount: results.filter((r) => r.status === "sent" || r.status === "simulated").length,
    failedCount: results.filter((r) => r.status === "failed").length,
    skippedCount: results.filter((r) => r.status === "skipped_duplicate").length,
    createdAt: new Date().toISOString()
  };
  db.emailLogs.unshift(logEntry);
  writeDB(db);
  res.json({ ok: true, mode: smtpLive ? "smtp" : "preview", log: logEntry });
});

app.use((err, _req, res, _next) => res.status(400).json({ error: err.message || "Request failed." }));

app.listen(PORT, () => {
  console.log(`\n✨ ReConnect-21 Backend running on http://localhost:${PORT}`);
  console.log(`   Event: Sunday, 17 January 2027 @ Rock View Farm House (17.732042, 78.445503)`);
  console.log(`   Contact: +91 9705149936 | SMTP: ${isSmtpConfigured() ? "LIVE" : "PREVIEW"} | Cloudinary: ${isCloudinaryConfigured() ? "READY" : "AWAITING .env"}\n`);
});
