/**
 * ============================================================
 *  ReConnect-21 — Personalized Mobile Email, Ticket QR,
 *                 .ics Calendar & A4 PDF Invitation Service
 *  Developed by Srinath
 * ============================================================
 */
const QRCode = require("qrcode");
const PDFDocument = require("pdfkit");
const crypto = require("crypto");
const path = require("path");
const fs = require("fs");

function ensurePassToken(attendee) {
  if (!attendee.passCode) {
    attendee.passCode = `RC21-${String(attendee.serial || 1).padStart(4, "0")}`;
  }
  if (!attendee.passToken) {
    attendee.passToken = crypto.randomBytes(8).toString("hex").toUpperCase();
  }
  return attendee;
}

/**
 * Generates a unique PNG buffer for this attendee's ticket QR.
 * Contains ONLY a secure server-generated verification token (no private email/phone).
 */
async function generateTicketQrBuffer(attendee) {
  ensurePassToken(attendee);
  const payload = `RECONNECT21|PASS:${attendee.passCode}|TOKEN:${attendee.passToken}`;
  return QRCode.toBuffer(payload, {
    type: "png",
    width: 240,
    margin: 1,
    color: { dark: "#064E36", light: "#FFFFFF" }
  });
}

function generateIcsBuffer(settings) {
  const ics = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//ReConnect-21//Friends Meetup//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    "UID:reconnect21-20270117@rockviewfarm.in",
    "DTSTAMP:20261228T070000Z",
    "DTSTART;VALUE=DATE:20270117",
    "DTEND;VALUE=DATE:20270118",
    `SUMMARY:${settings.eventName || "ReConnect-21 Friends Meetup"}`,
    `LOCATION:${settings.farmhouseName}, ${settings.farmhouseAddress}`,
    `DESCRIPTION:Once Classmates, Forever Connected.\\nDirections: ${settings.googleMapsUrl}\\nWebsite: ${settings.venueWebsite || "http://www.rockviewfarm.in"}`,
    `URL:${settings.googleMapsUrl}`,
    "BEGIN:VALARM",
    "TRIGGER:-PT24H",
    "ACTION:DISPLAY",
    "DESCRIPTION:Reminder: ReConnect-21 Friends Meetup tomorrow at Rock View Farm House!",
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR"
  ].join("\r\n");
  return Buffer.from(ics, "utf8");
}

function getGoogleCalendarLink(settings) {
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: settings.eventName || "ReConnect-21 Friends Meetup",
    dates: "20270117/20270118",
    details: `Once Classmates, Forever Connected.\nVenue: ${settings.farmhouseName}, ${settings.farmhouseAddress}\nDirections: ${settings.googleMapsUrl}`,
    location: `${settings.farmhouseName}, ${settings.farmhouseAddress}`,
    ctz: "Asia/Kolkata"
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

/**
 * Generates a personalized A4 PDF Invitation matching the reference design.
 */
function generateInvitationPDF(attendee, settings, ticketQrBuf, upiQrAbsPath, outputDir) {
  return new Promise((resolve, reject) => {
    ensurePassToken(attendee);
    const filename = `ReConnect-21_Invitation_${attendee.passCode}.pdf`;
    const filePath = path.join(outputDir, filename);

    const doc = new PDFDocument({ size: "A4", margin: 42 });
    const stream = fs.createWriteStream(filePath);
    doc.pipe(stream);

    // Dark Navy & Emerald Header
    doc.rect(0, 0, doc.page.width, 128).fill("#101B2C");
    doc.rect(0, 122, doc.page.width, 6).fill("#087A45");
    doc.fillColor("#94A3B8").fontSize(9.5).font("Helvetica-Bold").text("CLASS OF 2021", 42, 26, { align: "center" });
    doc.fillColor("#FFFFFF").fontSize(28).font("Helvetica-Bold").text("ReConnect-21", 42, 46, { align: "center" });
    doc.fillColor("#D9B65D").fontSize(11).font("Helvetica-Oblique").text("Once Classmates, Forever Connected.", 42, 84, { align: "center" });

    // Greeting + Farmhouse Photo
    doc.fillColor("#087A45").fontSize(20).font("Helvetica-Bold").text("You're Invited!", 42, 144, { align: "center" });
    doc.fillColor("#101B2C").fontSize(13).font("Helvetica-Bold").text("ReConnect-21 Friends Meetup", 42, 170, { align: "center" });

    const venueImgAbs = path.join(__dirname, "..", "frontend", "src", "assets", "venue-farmhouse.jpg");
    const hasVenueImg = fs.existsSync(venueImgAbs);

    doc.fillColor("#064E36").fontSize(14).font("Helvetica-Bold").text(`Dear ${attendee.name || "Friend"},`, 42, 200);
    doc.fillColor("#334155").fontSize(10).font("Helvetica").text(
      "Some memories never fade, and some friendships never end. The time has come to reconnect!\n\nWe are excited to invite you to ReConnect-21, a special get-together for our Class of 2021 friends. Let's take a break from our busy schedules, revisit our school memories, share laughter, enjoy delicious food, music, games and create new memories together.",
      42,
      222,
      { width: hasVenueImg ? 330 : doc.page.width - 84, lineGap: 2.5 }
    );
    if (hasVenueImg) {
      doc.image(venueImgAbs, 386, 202, { width: 166, height: 96, fit: [166, 96] });
    }

    // Event Details Box
    doc.roundedRect(42, 316, doc.page.width - 84, 72, 10).fill("#E8F6ED");
    doc.fillColor("#064E36").fontSize(9.5).font("Helvetica-Bold")
      .text("EVENT DATE", 58, 330)
      .text("VENUE", 220, 330)
      .text("LOCATION", 385, 330);
    doc.fillColor("#101B2C").fontSize(10.5).font("Helvetica-Bold")
      .text("Sunday, 17 January 2027", 58, 346, { width: 150 })
      .text(settings.farmhouseName || "Rock View Farm House", 220, 346, { width: 155 })
      .text(settings.farmhouseAddress || "Manoharabad, Telangana", 385, 346, { width: 155 });

    // Personalized Ticket Box (Left)
    doc.roundedRect(42, 408, 255, 176, 12).lineWidth(1.5).strokeColor("#087A45").fillAndStroke("#FFFFFF", "#087A45");
    doc.fillColor("#087A45").fontSize(9).font("Helvetica-Bold").text("YOUR REUNION PASS", 56, 422);
    doc.fillColor("#101B2C").fontSize(16).font("Helvetica-Bold").text(attendee.name || "Classmate", 56, 444, { width: 135 });
    doc.fillColor("#64748B").fontSize(9).font("Helvetica").text(`ATTENDEE ID: ${attendee.passCode}`, 56, 476);
    doc.text(`STATUS: ${(attendee.invitationStatus || "INVITED").toUpperCase()}`, 56, 492);
    doc.text("17 Jan 2027 • Rock View Farm House", 56, 512, { width: 135 });
    if (ticketQrBuf) {
      doc.image(ticketQrBuf, 198, 444, { width: 86, height: 86 });
    }
    doc.fillColor("#64748B").fontSize(7.5).text("Unique verification token QR", 192, 536, { width: 98, align: "center" });

    // Contribution Card (Right — separate from ticket!)
    doc.roundedRect(310, 408, 243, 176, 12).lineWidth(1).strokeColor("#CBD5E1").fillAndStroke("#F8FAF7", "#CBD5E1");
    doc.fillColor("#087A45").fontSize(9).font("Helvetica-Bold").text("REUNION CONTRIBUTION", 324, 422);
    doc.fillColor("#101B2C").fontSize(20).font("Helvetica-Bold").text(`INR ${Number(settings.contributionPerPerson || 1500).toLocaleString("en-IN")}`, 324, 444);
    doc.fillColor("#64748B").fontSize(9).font("Helvetica").text("per person", 324, 468);
    if (upiQrAbsPath && fs.existsSync(upiQrAbsPath)) {
      doc.image(upiQrAbsPath, 450, 434, { width: 86, height: 86 });
    } else {
      doc.rect(450, 434, 86, 86).stroke("#CBD5E1");
      doc.fontSize(7.5).text("Official UPI QR\npending upload", 454, 466, { width: 78, align: "center" });
    }
    doc.fillColor("#101B2C").fontSize(8.5).font("Helvetica-Bold").text(
      `UPI ID: ${settings.upiId || "To be shared by organizer"}`,
      324,
      534,
      { width: 215 }
    );
    doc.fillColor("#64748B").fontSize(7.5).font("Helvetica").text(
      "Payments are verified manually by the organizer.",
      324,
      550,
      { width: 215 }
    );

    // Directions & CTA Footer
    doc.roundedRect(42, 606, doc.page.width - 84, 62, 12).fill("#087A45");
    doc.fillColor("#FFFFFF").fontSize(14).font("Helvetica-Bold").text("We can't wait to see you there!", 58, 622);
    doc.fillColor("#E5F5EA").fontSize(9.5).font("Helvetica").text(
      `Google Maps: ${settings.googleMapsUrl}`,
      58,
      642,
      { link: settings.googleMapsUrl }
    );

    doc.fillColor("#334155").fontSize(9.5).font("Helvetica-Bold").text(
      `ReConnect-21 Organizing Team  •  WhatsApp: +91 ${settings.organizerPhone || "9705149936"}`,
      42,
      700,
      { align: "center", width: doc.page.width - 84 }
    );
    doc.fillColor("#64748B").fontSize(8.5).font("Helvetica").text(
      "ONCE CLASSMATES, FOREVER CONNECTED.",
      42,
      720,
      { align: "center", width: doc.page.width - 84 }
    );

    doc.end();
    stream.on("finish", () => resolve({ filename, filePath }));
    stream.on("error", reject);
  });
}

/**
 * Email-safe responsive HTML (inline CSS + tables, max-width 600px)
 * Matches the attached mobile-first emerald + navy reference design.
 */
function buildInvitationEmailHTML({
  attendee,
  settings,
  hasHeroImg = false,
  hasVenueImg = false,
  hasTicketQr = true,
  hasUpiQr = false,
  heroDataUri = "",
  venueDataUri = "",
  ticketQrDataUri = "",
  upiQrDataUri = ""
}) {
  ensurePassToken(attendee);
  const friendName = attendee.name || "Friend";
  const invStatus = (attendee.invitationStatus || "INVITED").toUpperCase();
  const calUrl = getGoogleCalendarLink(settings);
  const heroSrc = heroDataUri || "cid:hero-photo";
  const venueSrc = venueDataUri || "cid:venue-photo";
  const ticketSrc = ticketQrDataUri || "cid:ticket-qr";
  const upiSrc = upiQrDataUri || "cid:upi-qr";

  const highlights = [
    { icon: "🍽️", label: "Food & Drinks", bg: "#FFF7ED" },
    { icon: "🎵", label: "Music & Fun", bg: "#F5F3FF" },
    { icon: "🎮", label: "Games & Activities", bg: "#ECFDF5" },
    { icon: "📸", label: "Group Photos", bg: "#EFF6FF" },
    { icon: "🔥", label: "Bonfire & Hangout", bg: "#FEF3C7" },
    { icon: "🖼️", label: "Memory Wall", bg: "#FDF2F8" }
  ];

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>You're Invited! ReConnect-21 Friends Meetup</title>
</head>
<body style="margin:0;padding:0;background-color:#EEF4F0;font-family:'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#17251C;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:#EEF4F0;padding:16px 8px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background-color:#FFFFFF;border-radius:24px;overflow:hidden;border:1px solid #D5E8DA;box-shadow:0 16px 40px rgba(6,78,54,0.12);">

          <!-- DARK NAVY & EMERALD HEADER -->
          <tr>
            <td style="background:linear-gradient(135deg,#0B162C 0%,#064E36 100%);padding:30px 22px 24px;text-align:center;color:#FFFFFF;">
              <div style="font-size:11px;font-weight:700;letter-spacing:3px;color:#A7F3D0;text-transform:uppercase;">— CLASS OF 2021 —</div>
              <div style="font-size:32px;font-weight:900;margin-top:8px;letter-spacing:-0.5px;">🎓 <span style="color:#FFFFFF;">ReConnect</span><span style="color:#4ADE80;">-21</span></div>
              <div style="font-size:14px;color:#D9B65D;font-style:italic;margin-top:6px;">Once Classmates, Forever Connected. ♡</div>
              ${hasVenueImg ? `<div style="margin-top:16px;"><img src="${venueSrc}" alt="Rock View Farm House" style="width:100%;max-height:175px;object-fit:cover;border-radius:14px;border:2px solid rgba(255,255,255,0.22);display:block;" /></div>` : ""}
            </td>
          </tr>

          <!-- PERSONALIZED GREETING + FRIENDSHIP PHOTO -->
          <tr>
            <td style="padding:26px 22px 16px;">
              <div style="text-align:center;">
                <div style="font-size:28px;font-weight:800;color:#087A45;font-family:Georgia,serif;">You're Invited! ❤️</div>
                <div style="font-size:18px;font-weight:800;color:#101B2C;margin-top:4px;">ReConnect-21 Friends Meetup</div>
              </div>

              <div style="margin-top:20px;border-left:4px solid #087A45;padding-left:14px;">
                <div style="font-size:19px;font-weight:800;color:#064E36;font-style:italic;">Dear ${friendName},</div>
                <p style="margin:8px 0 0;font-size:14px;line-height:1.6;color:#334155;">
                  Some memories never fade, and some friendships never end.<br/>
                  <strong>The time has come to reconnect!</strong>
                </p>
                <p style="margin:10px 0 0;font-size:14px;line-height:1.6;color:#334155;">
                  We are excited to invite you to ReConnect-21, a special get-together for our Class of 2021 friends. Let's take a break from our busy schedules, revisit our school memories, share laughter, enjoy delicious food, music, games and create new memories together.
                </p>
              </div>
              ${hasHeroImg ? `<div style="margin-top:16px;"><img src="${heroSrc}" alt="Class of 2021 Friends Reunion" style="width:100%;max-height:210px;object-fit:cover;border-radius:16px;border:1px solid #D1E9D8;display:block;" /></div>` : ""}
            </td>
          </tr>

          <!-- EVENT DETAILS CARD -->
          <tr>
            <td style="padding:8px 22px 16px;">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:#F2FAF4;border:1px solid #D1E9D8;border-radius:16px;padding:16px;">
                <tr>
                  <td style="padding:6px 4px;font-size:13px;">
                    <div style="color:#64748B;font-size:11px;font-weight:700;text-transform:uppercase;">📅 Event Date</div>
                    <div style="font-weight:800;color:#101B2C;font-size:15px;margin-top:2px;">Sunday, 17 January 2027</div>
                  </td>
                </tr>
                <tr>
                  <td style="padding:8px 4px;border-top:1px solid #DCEEE1;font-size:13px;">
                    <div style="color:#64748B;font-size:11px;font-weight:700;text-transform:uppercase;">📍 Venue</div>
                    <div style="font-weight:800;color:#101B2C;font-size:15px;margin-top:2px;">${settings.farmhouseName || "Rock View Farm House"}</div>
                  </td>
                </tr>
                <tr>
                  <td style="padding:8px 4px 2px;border-top:1px solid #DCEEE1;font-size:13px;">
                    <div style="color:#64748B;font-size:11px;font-weight:700;text-transform:uppercase;">🗺️ Location</div>
                    <div style="font-weight:700;color:#101B2C;font-size:14px;margin-top:2px;">${settings.farmhouseAddress || "Manoharabad, Telangana, India"}</div>
                  </td>
                </tr>
              </table>

              <!-- 3 ACTION BUTTONS -->
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-top:14px;">
                <tr>
                  <td align="center" style="padding-bottom:8px;">
                    <a href="${settings.googleMapsUrl}" style="display:block;background-color:#064E36;color:#FFFFFF;text-decoration:none;font-weight:700;font-size:14px;padding:13px 18px;border-radius:999px;">📍 Get Google Maps Directions ↗</a>
                  </td>
                </tr>
                <tr>
                  <td align="center" style="padding-bottom:8px;">
                    <a href="${calUrl}" style="display:block;background-color:#FFFFFF;color:#064E36;border:1px solid #087A45;text-decoration:none;font-weight:700;font-size:13px;padding:11px 18px;border-radius:999px;">📅 Add to Calendar (.ics attached)</a>
                  </td>
                </tr>
                <tr>
                  <td align="center">
                    <a href="${settings.venueWebsite || "http://www.rockviewfarm.in"}" style="display:block;background-color:#F8FAF7;color:#101B2C;border:1px solid #CBD5E1;text-decoration:none;font-weight:700;font-size:13px;padding:11px 18px;border-radius:999px;">🌐 Visit Farmhouse Website ↗</a>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- PERSONALIZED REUNION PASS -->
          <tr>
            <td style="padding:8px 22px 14px;">
              <div style="font-size:12px;font-weight:800;color:#087A45;letter-spacing:0.8px;text-transform:uppercase;margin-bottom:8px;">🎟️ Your Reunion Pass</div>
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border:2px solid #087A45;border-radius:18px;background-color:#FFFFFF;overflow:hidden;">
                <tr>
                  <td style="background-color:#E8F6ED;padding:12px 16px;">
                    <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
                      <tr>
                        <td style="font-weight:800;font-size:15px;color:#064E36;">🎓 ReConnect-21 <span style="display:block;font-size:10px;letter-spacing:1.2px;color:#087A45;">EVENT PASS</span></td>
                        <td align="right"><span style="background-color:#087A45;color:#FFFFFF;font-size:10px;font-weight:700;padding:4px 10px;border-radius:999px;">${invStatus}</span></td>
                      </tr>
                    </table>
                  </td>
                </tr>
                <tr>
                  <td style="padding:16px;">
                    <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
                      <tr>
                        <td valign="top" style="padding-right:10px;">
                          <div style="font-size:22px;font-weight:800;color:#101B2C;">${friendName}</div>
                          <div style="font-size:11px;color:#64748B;margin-top:6px;text-transform:uppercase;">Attendee ID</div>
                          <div style="font-size:14px;font-weight:800;color:#064E36;font-family:monospace;">${attendee.passCode}</div>
                          <div style="font-size:12px;color:#334155;margin-top:10px;">📅 17 Jan 2027</div>
                          <div style="font-size:12px;color:#334155;margin-top:3px;">📍 ${settings.farmhouseName || "Rock View Farm House"}</div>
                        </td>
                        <td align="right" valign="middle" width="110">
                          ${hasTicketQr ? `<img src="${ticketSrc}" alt="Unique Pass QR" width="104" height="104" style="display:block;border-radius:8px;border:1px solid #D1E9D8;" />` : ""}
                        </td>
                      </tr>
                    </table>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- REUNION CONTRIBUTION CARD (SEPARATE FROM TICKET) -->
          <tr>
            <td style="padding:6px 22px 16px;">
              <div style="font-size:12px;font-weight:800;color:#087A45;letter-spacing:0.8px;text-transform:uppercase;margin-bottom:8px;">🪙 Reunion Contribution</div>
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:#F8FAF7;border:1px solid #D5E8DA;border-radius:18px;padding:16px;">
                <tr>
                  <td valign="middle">
                    <div style="font-size:28px;font-weight:900;color:#101B2C;">₹${Number(settings.contributionPerPerson || 1500).toLocaleString("en-IN")}</div>
                    <div style="font-size:13px;color:#475569;">per person</div>
                    ${settings.upiId ? `<div style="margin-top:10px;background-color:#FFFFFF;border:1px solid #CBD5E1;border-radius:10px;padding:8px 10px;font-size:12px;"><strong>UPI ID:</strong> ${settings.upiId}</div>` : ""}
                  </td>
                  <td align="right" valign="middle" width="115">
                    ${
                      hasUpiQr
                        ? `<div style="font-size:10px;font-weight:700;color:#064E36;margin-bottom:4px;text-align:center;">Scan & Pay (UPI)</div><img src="${upiSrc}" alt="Official UPI QR" width="104" height="104" style="display:block;border-radius:10px;border:1px solid #CBD5E1;" />`
                        : `<div style="width:100px;padding:14px 6px;border:1px dashed #94A3B8;border-radius:10px;font-size:10px;color:#64748B;text-align:center;">Official UPI QR shared by organizer</div>`
                    }
                  </td>
                </tr>
                <tr>
                  <td colspan="2" style="padding-top:10px;font-size:11.5px;color:#475569;line-height:1.5;">
                    After completing your payment, please share your payment reference with the organizer. Your payment will be manually verified.
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- WHAT TO EXPECT (6 HIGHLIGHTS) -->
          <tr>
            <td style="padding:4px 22px 18px;">
              <div style="font-size:14px;font-weight:800;color:#101B2C;margin-bottom:10px;">✦ What to Expect?</div>
              <table role="presentation" width="100%" cellpadding="0" cellspacing="4">
                <tr>
                  ${highlights.slice(0, 3).map((h) => `<td width="33%" align="center" style="background-color:${h.bg};border-radius:12px;padding:10px 6px;border:1px solid #E2E8F0;"><div style="font-size:18px;">${h.icon}</div><div style="font-size:11px;font-weight:700;color:#101B2C;margin-top:4px;">${h.label}</div></td>`).join("")}
                </tr>
                <tr>
                  ${highlights.slice(3, 6).map((h) => `<td width="33%" align="center" style="background-color:${h.bg};border-radius:12px;padding:10px 6px;border:1px solid #E2E8F0;"><div style="font-size:18px;">${h.icon}</div><div style="font-size:11px;font-weight:700;color:#101B2C;margin-top:4px;">${h.label}</div></td>`).join("")}
                </tr>
              </table>
            </td>
          </tr>

          <!-- EMERALD GRADIENT FINAL CTA -->
          <tr>
            <td style="padding:0 22px 20px;">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:linear-gradient(115deg,#064E36 0%,#087A45 100%);border-radius:18px;padding:20px 18px;text-align:center;color:#FFFFFF;">
                <tr>
                  <td>
                    <div style="font-size:22px;font-weight:800;font-style:italic;font-family:Georgia,serif;">We can't wait to see you there!</div>
                    <div style="font-size:12px;color:#D1FAE5;margin-top:6px;">Your personalized PDF Invitation &amp; Pass is attached to this email.</div>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- FOOTER -->
          <tr>
            <td style="background-color:#0B162C;padding:18px 22px;text-align:center;color:#CBD5E1;font-size:12px;">
              <div style="font-weight:700;color:#FFFFFF;">ReConnect-21 Organizing Team</div>
              <div style="margin-top:6px;">
                <a href="https://wa.me/91${settings.organizerPhone || "9705149936"}" style="color:#4ADE80;text-decoration:none;font-weight:700;">💬 WhatsApp: +91 ${settings.organizerPhone || "9705149936"}</a>
              </div>
              <div style="margin-top:10px;font-size:10px;letter-spacing:1.8px;color:#94A3B8;text-transform:uppercase;">ONCE CLASSMATES, FOREVER CONNECTED. ♡</div>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

module.exports = {
  ensurePassToken,
  generateTicketQrBuffer,
  generateIcsBuffer,
  generateInvitationPDF,
  buildInvitationEmailHTML
};
