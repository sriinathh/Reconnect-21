/* ============================================================
   ReConnect 2021 — Dynamic Interactive Frontend Engine
   Designed & Developed by Srinath
   ============================================================ */
(function () {
  "use strict";

  const CFG = window.RECONNECT_CONFIG;
  const STORAGE_KEYS = {
    theme: "rc21_theme",
    style: "rc21_style",
    attendees: "rc21_attendees_v1",
    memories: "rc21_memories_v1"
  };

  const state = {
    theme: localStorage.getItem(STORAGE_KEYS.theme) || "aurora",
    style: localStorage.getItem(STORAGE_KEYS.style) || "glass",
    particlesOn: true,
    tiltOn: true,
    glowOn: true,
    filter: "all",
    layout: "grid",
    media: [...CFG.initialMedia],
    attendees: loadJSON(STORAGE_KEYS.attendees, CFG.initialAttendees),
    memories: loadJSON(STORAGE_KEYS.memories, CFG.initialMemories),
    lightboxIndex: 0
  };

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
  const fmtMoney = (n) => `${CFG.currencySymbol}${Number(n || 0).toLocaleString("en-IN")}`;

  function loadJSON(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : structuredClone(fallback);
    } catch {
      return structuredClone(fallback);
    }
  }
  function saveJSON(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch {}
  }

  let toastTimer;
  function toast(msg) {
    const el = $("#toast");
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("show"), 2600);
  }

  function escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  /* ---------- 1. HYDRATE CONFIG ---------- */
  function hydrateConfig() {
    $("#heroSubtitle").textContent = CFG.subtitle;
    $("#heroFee").textContent = fmtMoney(CFG.contributionPerPerson);
    $("#eventVenueName").textContent = CFG.farmhouseName;
    $("#eventVenueAddress").textContent = CFG.farmhouseAddress;
    $("#eventDateText").textContent = CFG.eventDateDisplay;
    $("#eventTimeText").textContent = CFG.eventTimeDisplay;
    $("#eventRsvpText").textContent = CFG.rsvpDeadline;
    $("#mapsLinkBtn").href = CFG.googleMapsUrl;
    $("#driveLinkBtn").href = CFG.driveLink;
    $("#eventContribution").textContent = fmtMoney(CFG.contributionPerPerson);
    $("#upiIdText").textContent = CFG.upiId;
    $("#upiNoteText").textContent = CFG.upiNote;
    $("#orgEmailLink").textContent = CFG.organizerEmail;
    $("#orgEmailLink").href = `mailto:${CFG.organizerEmail}`;
    $("#orgPhoneLink").textContent = CFG.organizerPhone;
    $("#orgPhoneLink").href = `tel:${CFG.organizerPhone.replace(/\s+/g, "")}`;

    // Optional hero video
    const hv = $("#heroVideo");
    if (CFG.heroVideoUrl) {
      hv.src = CFG.heroVideoUrl;
      hv.addEventListener("loadeddata", () => hv.classList.add("ready"));
      hv.addEventListener("error", () => hv.classList.remove("ready"));
    }

    // Optional QR image
    const qrImg = $("#upiQrImg");
    const qrPh = $("#qrPlaceholder");
    qrImg.src = CFG.upiQrImage;
    qrImg.addEventListener("load", () => {
      qrImg.classList.add("loaded");
      qrPh.style.display = "none";
    });
    qrImg.addEventListener("error", () => {
      qrImg.classList.remove("loaded");
      qrPh.style.display = "flex";
    });

    // Render Timeline
    $("#timelineList").innerHTML = CFG.timeline.map(item => `
      <div class="tl-item reveal">
        <span class="tl-time">${escapeHtml(item.time)}</span>
        <h4>${escapeHtml(item.title)}</h4>
        <p>${escapeHtml(item.desc)}</p>
      </div>
    `).join("");
  }

  /* ---------- 2. THEME & UI STYLE STUDIO ---------- */
  const THEMES = ["aurora", "sunset", "cyber", "emerald", "crimson", "pastel"];
  const STYLES = ["glass", "bento", "editorial", "polaroid"];

  function applyTheme(theme) {
    state.theme = theme;
    document.documentElement.dataset.theme = theme;
    localStorage.setItem(STORAGE_KEYS.theme, theme);
    $$("[data-theme-choice]").forEach(btn => {
      btn.classList.toggle("active", btn.dataset.themeChoice === theme);
    });
  }

  function applyStyle(style) {
    state.style = style;
    document.documentElement.dataset.style = style;
    localStorage.setItem(STORAGE_KEYS.style, style);
    $$("[data-style-choice]").forEach(btn => {
      btn.classList.toggle("active", btn.dataset.styleChoice === style);
    });
  }

  function bindThemeStudio() {
    const studio = $("#themeStudio");
    $("#openStudioBtn").addEventListener("click", () => studio.classList.toggle("open"));
    $("#closeStudioBtn").addEventListener("click", () => studio.classList.remove("open"));

    $$("[data-theme-choice]").forEach(btn => {
      btn.addEventListener("click", () => {
        applyTheme(btn.dataset.themeChoice);
        toast(`Theme: ${btn.dataset.themeChoice.toUpperCase()}`);
      });
    });

    $$("[data-style-choice]").forEach(btn => {
      btn.addEventListener("click", () => {
        applyStyle(btn.dataset.styleChoice);
        toast(`UI Style: ${btn.dataset.styleChoice.toUpperCase()}`);
      });
    });

    $("#toggleParticles").addEventListener("change", (e) => {
      state.particlesOn = e.target.checked;
      $("#bgCanvas").style.opacity = state.particlesOn ? "1" : "0";
    });
    $("#toggleTilt").addEventListener("change", (e) => {
      state.tiltOn = e.target.checked;
    });
    $("#toggleGlow").addEventListener("change", (e) => {
      state.glowOn = e.target.checked;
      $("#cursorGlow").style.opacity = state.glowOn ? "1" : "0";
    });

    $("#randomizeThemeBtn").addEventListener("click", () => {
      const nextTheme = THEMES[Math.floor(Math.random() * THEMES.length)];
      const nextStyle = STYLES[Math.floor(Math.random() * STYLES.length)];
      applyTheme(nextTheme);
      applyStyle(nextStyle);
      toast(`✨ ${nextTheme.toUpperCase()} × ${nextStyle.toUpperCase()}`);
    });

    applyTheme(state.theme);
    applyStyle(state.style);
  }

  /* ---------- 3. ANIMATED PARTICLE CANVAS ---------- */
  function initParticles() {
    const canvas = $("#bgCanvas");
    const ctx = canvas.getContext("2d");
    let w, h, particles;

    function resize() {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
    }
    resize();
    window.addEventListener("resize", resize);

    const count = Math.min(60, Math.floor(window.innerWidth / 22));
    particles = Array.from({ length: count }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      r: Math.random() * 2.2 + 0.6,
      vx: (Math.random() - 0.5) * 0.45,
      vy: (Math.random() - 0.5) * 0.45
    }));

    function tick() {
      ctx.clearRect(0, 0, w, h);
      if (state.particlesOn) {
        const color = getComputedStyle(document.documentElement).getPropertyValue("--particle").trim() || "#a5b4fc";
        ctx.fillStyle = color;
        ctx.strokeStyle = color;
        for (let i = 0; i < particles.length; i++) {
          const p = particles[i];
          p.x += p.vx; p.y += p.vy;
          if (p.x < 0 || p.x > w) p.vx *= -1;
          if (p.y < 0 || p.y > h) p.vy *= -1;
          ctx.globalAlpha = 0.42;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fill();
          for (let j = i + 1; j < particles.length; j++) {
            const q = particles[j];
            const dist = Math.hypot(p.x - q.x, p.y - q.y);
            if (dist < 115) {
              ctx.globalAlpha = (1 - dist / 115) * 0.14;
              ctx.lineWidth = 1;
              ctx.beginPath();
              ctx.moveTo(p.x, p.y);
              ctx.lineTo(q.x, q.y);
              ctx.stroke();
            }
          }
        }
      }
      requestAnimationFrame(tick);
    }
    tick();
  }

  /* ---------- 4. SCROLL, NAV, CURSOR GLOW, TILT ---------- */
  function initInteractions() {
    const navbar = $("#navbar");
    const progress = $("#scrollProgress");

    window.addEventListener("scroll", () => {
      navbar.classList.toggle("scrolled", window.scrollY > 30);
      const max = document.documentElement.scrollHeight - window.innerHeight;
      progress.style.width = `${max > 0 ? (window.scrollY / max) * 100 : 0}%`;
    });

    $("#hamburger").addEventListener("click", () => {
      $("#navLinks").classList.toggle("open");
    });
    $$("#navLinks a").forEach(a => {
      a.addEventListener("click", () => $("#navLinks").classList.remove("open"));
    });

    const glow = $("#cursorGlow");
    window.addEventListener("mousemove", (e) => {
      if (!state.glowOn) return;
      glow.style.left = `${e.clientX}px`;
      glow.style.top = `${e.clientY}px`;
    });

    // 3D Tilt on hover
    document.addEventListener("mousemove", (e) => {
      if (!state.tiltOn) return;
      const card = e.target.closest(".tilt-card");
      if (!card) return;
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      card.style.transform = `perspective(900px) rotateX(${(-y * 6).toFixed(2)}deg) rotateY(${(x * 6).toFixed(2)}deg) translateY(-3px)`;
    });
    document.addEventListener("mouseout", (e) => {
      const card = e.target.closest(".tilt-card");
      if (card) card.style.transform = "";
    });

    // Copy UPI
    $("#copyUpiBtn").addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(CFG.upiId);
        toast(`Copied UPI ID: ${CFG.upiId}`);
      } catch {
        toast("Select and copy the UPI ID manually.");
      }
    });

    observeReveals();
  }

  let revealObserver;
  function observeReveals() {
    if (!revealObserver) {
      revealObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) entry.target.classList.add("visible");
        });
      }, { threshold: 0.12 });
    }
    $$(".reveal:not(.visible)").forEach(el => revealObserver.observe(el));
  }

  /* ---------- 5. COUNTDOWN TIMER ---------- */
  function initCountdown() {
    const target = new Date(CFG.eventDateISO).getTime();
    function update() {
      const diff = Math.max(0, target - Date.now());
      const d = Math.floor(diff / 86400000);
      const h = Math.floor((diff % 86400000) / 3600000);
      const m = Math.floor((diff % 3600000) / 60000);
      const s = Math.floor((diff % 60000) / 1000);
      $("#cdDays").textContent = String(d).padStart(2, "0");
      $("#cdHours").textContent = String(h).padStart(2, "0");
      $("#cdMins").textContent = String(m).padStart(2, "0");
      $("#cdSecs").textContent = String(s).padStart(2, "0");
    }
    update();
    setInterval(update, 1000);
  }

  /* ---------- 6. GALLERY + LIVE UPLOAD + LIGHTBOX ---------- */
  function getFilteredMedia() {
    if (state.filter === "all") return state.media;
    if (state.filter === "photos") return state.media.filter(m => m.type === "photo");
    if (state.filter === "videos") return state.media.filter(m => m.type === "video");
    return state.media.filter(m => m.category === state.filter);
  }

  function renderGallery() {
    const grid = $("#mediaGrid");
    grid.classList.toggle("masonry", state.layout === "masonry");
    const items = getFilteredMedia();
    $("#heroMediaCount").textContent = state.media.length;

    grid.innerHTML = items.map((m, idx) => `
      <article class="media-card tilt-card" data-id="${escapeHtml(m.id)}" data-idx="${idx}">
        <span class="media-badge">${escapeHtml(m.badge || (m.type === "video" ? "Video" : "Photo"))}</span>
        ${m.removable ? `<button class="media-delete" data-del="${escapeHtml(m.id)}" title="Remove">✕</button>` : ""}
        <div class="media-thumb">
          ${m.src
            ? (m.type === "video"
                ? `<video src="${m.src}" muted loop playsinline preload="metadata"></video><span class="play-pill">▶</span>`
                : `<img src="${m.src}" alt="${escapeHtml(m.title)}" loading="lazy" />`)
            : `<div class="media-placeholder-art" style="background:${m.gradient}">
                 <span class="media-icon-big">${m.type === "video" ? "🎬" : "📸"}</span>
                 <strong>${escapeHtml(m.title)}</strong>
                 <small>${escapeHtml(m.subtitle)}</small>
               </div>
               ${m.type === "video" ? `<span class="play-pill">▶</span>` : ""}`
          }
          ${m.duration ? `<span class="media-duration">${escapeHtml(m.duration)}</span>` : ""}
        </div>
        <div class="media-info">
          <h4>${escapeHtml(m.title)}</h4>
          <p>${escapeHtml(m.date || "")}${m.subtitle ? " • " + escapeHtml(m.subtitle) : ""}</p>
        </div>
      </article>
    `).join("");

    // Hover auto-preview for real video cards
    $$(".media-card video", grid).forEach(v => {
      const card = v.closest(".media-card");
      card.addEventListener("mouseenter", () => v.play().catch(() => {}));
      card.addEventListener("mouseleave", () => { v.pause(); v.currentTime = 0; });
    });
  }

  function handleFiles(files) {
    const list = [...files];
    if (!list.length) return;
    list.forEach(file => {
      const isVideo = file.type.startsWith("video/");
      const isImage = file.type.startsWith("image/");
      if (!isVideo && !isImage) return;
      const url = URL.createObjectURL(file);
      state.media.unshift({
        id: `u-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        type: isVideo ? "video" : "photo",
        category: isVideo ? "videos" : "photos",
        title: file.name.replace(/\.[^.]+$/, ""),
        subtitle: "Added live preview",
        date: "Just now",
        src: url,
        badge: isVideo ? "Uploaded Video" : "Uploaded Photo",
        removable: true
      });
    });
    renderGallery();
    toast(`Added ${list.length} media file${list.length > 1 ? "s" : ""} to the gallery!`);
  }

  function openLightbox(idx) {
    const items = getFilteredMedia();
    if (!items.length) return;
    state.lightboxIndex = (idx + items.length) % items.length;
    const item = items[state.lightboxIndex];
    const box = $("#lightboxMedia");
    if (item.src) {
      box.innerHTML = item.type === "video"
        ? `<video src="${item.src}" controls autoplay style="width:100%;max-height:72vh;"></video>`
        : `<img src="${item.src}" alt="${escapeHtml(item.title)}" />`;
    } else {
      box.innerHTML = `
        <div class="media-placeholder-art" style="background:${item.gradient};min-height:360px;width:min(760px,88vw);">
          <span class="media-icon-big">${item.type === "video" ? "🎬" : "📸"}</span>
          <h2>${escapeHtml(item.title)}</h2>
          <p>${escapeHtml(item.subtitle)} — drop real files via the Upload box or inside <code>web/media/</code>.</p>
        </div>`;
    }
    $("#lbTitle").textContent = item.title;
    $("#lbSubtitle").textContent = item.subtitle || item.date || "";
    $("#lightboxModal").classList.add("open");
  }

  function bindGallery() {
    $$("#galleryFilters .filter-tab").forEach(btn => {
      btn.addEventListener("click", () => {
        $$("#galleryFilters .filter-tab").forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        state.filter = btn.dataset.filter;
        renderGallery();
      });
    });
    $$(".layout-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        $$(".layout-btn").forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        state.layout = btn.dataset.layout;
        renderGallery();
      });
    });

    const input = $("#mediaFileInput");
    const zone = $("#uploadZone");
    $("#browseMediaBtn").addEventListener("click", () => input.click());
    $("#heroUploadBtn").addEventListener("click", () => {
      $("#gallery").scrollIntoView({ behavior: "smooth" });
      setTimeout(() => input.click(), 450);
    });
    input.addEventListener("change", (e) => {
      handleFiles(e.target.files);
      e.target.value = "";
    });

    ["dragenter", "dragover"].forEach(ev => {
      zone.addEventListener(ev, (e) => { e.preventDefault(); zone.classList.add("dragover"); });
    });
    ["dragleave", "drop"].forEach(ev => {
      zone.addEventListener(ev, (e) => { e.preventDefault(); zone.classList.remove("dragover"); });
    });
    zone.addEventListener("drop", (e) => handleFiles(e.dataTransfer.files));

    $("#mediaGrid").addEventListener("click", (e) => {
      const del = e.target.closest("[data-del]");
      if (del) {
        e.stopPropagation();
        state.media = state.media.filter(m => m.id !== del.dataset.del);
        renderGallery();
        toast("Removed from preview.");
        return;
      }
      const card = e.target.closest(".media-card");
      if (card) openLightbox(Number(card.dataset.idx));
    });

    $("#lbPrev").addEventListener("click", () => openLightbox(state.lightboxIndex - 1));
    $("#lbNext").addEventListener("click", () => openLightbox(state.lightboxIndex + 1));

    window.addEventListener("keydown", (e) => {
      if (!$("#lightboxModal").classList.contains("open")) return;
      if (e.key === "ArrowLeft") openLightbox(state.lightboxIndex - 1);
      if (e.key === "ArrowRight") openLightbox(state.lightboxIndex + 1);
      if (e.key === "Escape") closeModal("lightboxModal");
    });

    renderGallery();
  }

  /* ---------- 7. ATTENDEE & FINANCE TRACKER ---------- */
  function updateDashboardKPIs() {
    const total = state.attendees.length;
    const paidRows = state.attendees.filter(a => a.status === "Paid");
    const pendingRows = state.attendees.filter(a => a.status !== "Paid");
    const expectedAmt = state.attendees.reduce((s, a) => s + Number(a.contribution || 0), 0);
    const receivedAmt = paidRows.reduce((s, a) => s + Number(a.contribution || 0), 0);
    const pendingAmt = Math.max(0, expectedAmt - receivedAmt);
    const pct = expectedAmt > 0 ? Math.round((receivedAmt / expectedAmt) * 100) : 0;

    $("#heroSlots").textContent = total;
    $("#heroPaidCount").textContent = paidRows.length;
    $("#kpiExpected").textContent = total;
    $("#kpiPaid").textContent = paidRows.length;
    $("#kpiPending").textContent = pendingRows.length;
    $("#kpiReceived").textContent = fmtMoney(receivedAmt);
    $("#kpiAmountPending").textContent = fmtMoney(pendingAmt);
    $("#progressPercent").textContent = `${pct}%`;
    $("#progressFill").style.width = `${pct}%`;

    syncReceiptDropdown();
  }

  function renderTracker() {
    const q = ($("#trackerSearch").value || "").toLowerCase();
    const st = $("#trackerStatusFilter").value;
    const rows = state.attendees.filter(a => {
      const matchQ = !q || `${a.name} ${a.email} ${a.phone} ${a.notes}`.toLowerCase().includes(q);
      const matchS = st === "all" || a.status === st;
      return matchQ && matchS;
    });

    $("#trackerBody").innerHTML = rows.map(a => `
      <tr data-serial="${a.serial}">
        <td><strong>${a.serial}</strong></td>
        <td><input class="cell-input" data-field="name" value="${escapeHtml(a.name)}" placeholder="Friend name" /></td>
        <td><input class="cell-input" data-field="email" value="${escapeHtml(a.email)}" placeholder="email@domain.com" /></td>
        <td><input class="cell-input" data-field="phone" value="${escapeHtml(a.phone)}" placeholder="+91..." /></td>
        <td><input class="cell-input" data-field="contribution" type="number" value="${Number(a.contribution || 0)}" style="width:92px" /></td>
        <td>
          <button class="status-btn ${a.status === "Paid" ? "paid" : "pending"}" data-toggle-status="${a.serial}">
            ${a.status === "Paid" ? "✓ Paid" : "◷ Pending"}
          </button>
        </td>
        <td><input class="cell-input" data-field="dateReceived" type="date" value="${escapeHtml(a.dateReceived)}" /></td>
        <td>
          <button class="btn btn-outline btn-sm" data-make-receipt="${a.serial}" title="Generate Receipt">Receipt</button>
        </td>
      </tr>
    `).join("");

    updateDashboardKPIs();
  }

  function bindTracker() {
    $("#trackerSearch").addEventListener("input", renderTracker);
    $("#trackerStatusFilter").addEventListener("change", renderTracker);

    $("#trackerBody").addEventListener("input", (e) => {
      const inp = e.target.closest(".cell-input");
      if (!inp) return;
      const serial = Number(inp.closest("tr").dataset.serial);
      const row = state.attendees.find(a => a.serial === serial);
      if (!row) return;
      row[inp.dataset.field] = inp.dataset.field === "contribution" ? Number(inp.value || 0) : inp.value;
      saveJSON(STORAGE_KEYS.attendees, state.attendees);
      updateDashboardKPIs();
    });

    $("#trackerBody").addEventListener("click", (e) => {
      const tog = e.target.closest("[data-toggle-status]");
      if (tog) {
        const serial = Number(tog.dataset.toggleStatus);
        const row = state.attendees.find(a => a.serial === serial);
        if (!row) return;
        row.status = row.status === "Paid" ? "Pending" : "Paid";
        if (row.status === "Paid" && !row.dateReceived) {
          row.dateReceived = new Date().toISOString().slice(0, 10);
        }
        saveJSON(STORAGE_KEYS.attendees, state.attendees);
        renderTracker();
        toast(`Slot #${serial} marked ${row.status}`);
        return;
      }
      const rcBtn = e.target.closest("[data-make-receipt]");
      if (rcBtn) {
        const serial = Number(rcBtn.dataset.makeReceipt);
        $("#rcSelect").value = String(serial);
        loadAttendeeToReceipt(serial);
        $("#receipt").scrollIntoView({ behavior: "smooth" });
      }
    });

    $("#addAttendeeBtn").addEventListener("click", () => {
      const next = state.attendees.length ? Math.max(...state.attendees.map(a => a.serial)) + 1 : 1;
      state.attendees.push({
        serial: next, name: "", email: "", phone: "",
        contribution: CFG.contributionPerPerson, status: "Pending", dateReceived: "", notes: ""
      });
      saveJSON(STORAGE_KEYS.attendees, state.attendees);
      renderTracker();
      toast(`Added Slot #${next}`);
    });

    $("#exportCsvBtn").addEventListener("click", () => {
      const header = ["Serial No.", "Friend Name", "Email", "Phone", "Contribution", "Status", "Date Received", "Notes"];
      const lines = [header.join(",")].concat(state.attendees.map(a =>
        [a.serial, a.name, a.email, a.phone, a.contribution, a.status, a.dateReceived, a.notes]
          .map(v => `"${String(v ?? "").replace(/"/g, '""')}"`).join(",")
      ));
      const blob = new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = "ReConnect_2021_Attendees.csv";
      link.click();
      URL.revokeObjectURL(url);
      toast("Exported ReConnect_2021_Attendees.csv!");
    });

    $("#resetTrackerBtn").addEventListener("click", () => {
      if (!confirm("Reset all 20 attendee slots back to default?")) return;
      state.attendees = structuredClone(CFG.initialAttendees);
      saveJSON(STORAGE_KEYS.attendees, state.attendees);
      renderTracker();
      toast("Tracker reset to default 20 slots.");
    });

    renderTracker();
  }

  /* ---------- 8. RECEIPT GENERATOR ---------- */
  function syncReceiptDropdown() {
    const sel = $("#rcSelect");
    const prev = sel.value;
    sel.innerHTML = state.attendees.map(a =>
      `<option value="${a.serial}">RC21-${String(a.serial).padStart(3, "0")} — ${escapeHtml(a.name || "Empty slot")}</option>`
    ).join("");
    if (prev) sel.value = prev;
  }

  function loadAttendeeToReceipt(serial) {
    const a = state.attendees.find(r => r.serial === Number(serial));
    if (!a) return;
    $("#prevCode").textContent = `RC21-${String(a.serial).padStart(3, "0")}`;
    $("#rcName").value = a.name || "";
    $("#rcEmail").value = a.email || "";
    $("#rcAmount").value = a.contribution || CFG.contributionPerPerson;
    $("#rcStatus").value = a.status === "Paid" ? "Verified & Paid" : "Pending verification";
    $("#rcDate").value = a.dateReceived || "";
    updateReceiptPreview();
  }

  function updateReceiptPreview() {
    const status = $("#rcStatus").value;
    $("#prevName").textContent = $("#rcName").value || "[Enter friend name]";
    $("#prevEmail").textContent = $("#rcEmail").value || "[Enter email]";
    $("#prevAmount").textContent = fmtMoney($("#rcAmount").value || 0);
    $("#prevDate").textContent = $("#rcDate").value || "[DD-MMM-YYYY]";
    $("#prevUtr").textContent = $("#rcUtr").value || "[If available]";
    const badge = $("#prevStatusBadge");
    badge.textContent = status;
    badge.classList.toggle("verified", status === "Verified & Paid");
  }

  function bindReceipt() {
    $("#rcSelect").addEventListener("change", (e) => loadAttendeeToReceipt(e.target.value));
    ["#rcName", "#rcEmail", "#rcAmount", "#rcStatus", "#rcDate", "#rcUtr"].forEach(id => {
      $(id).addEventListener("input", updateReceiptPreview);
      $(id).addEventListener("change", updateReceiptPreview);
    });
    $("#printReceiptBtn").addEventListener("click", () => window.print());
    updateReceiptPreview();
  }

  /* ---------- 9. MEMORY WALL ---------- */
  function renderMemories() {
    $("#memoryGrid").innerHTML = state.memories.map(m => `
      <article class="card mem-card tilt-card">
        <div class="mem-top">
          <strong>${escapeHtml(m.author)}</strong>
          <span class="mem-tag">${escapeHtml(m.tag)}</span>
        </div>
        <p class="mem-msg">${escapeHtml(m.message)}</p>
        <div class="mem-foot">
          <span>${escapeHtml(m.time)}</span>
          <button class="like-btn" data-like="${escapeHtml(m.id)}">❤️ ${Number(m.likes || 0)}</button>
        </div>
      </article>
    `).join("");
  }

  function bindMemories() {
    $("#memoryForm").addEventListener("submit", (e) => {
      e.preventDefault();
      state.memories.unshift({
        id: `mem-${Date.now()}`,
        author: $("#memAuthor").value.trim(),
        tag: $("#memTag").value,
        message: $("#memMessage").value.trim(),
        time: new Date().toLocaleDateString("en-IN", { day: "2-digit", month: "short" }),
        likes: 1
      });
      saveJSON(STORAGE_KEYS.memories, state.memories);
      e.target.reset();
      renderMemories();
      toast("Memory posted to the wall! ✨");
    });

    $("#memoryGrid").addEventListener("click", (e) => {
      const btn = e.target.closest("[data-like]");
      if (!btn) return;
      const item = state.memories.find(m => m.id === btn.dataset.like);
      if (!item) return;
      item.likes = (item.likes || 0) + 1;
      saveJSON(STORAGE_KEYS.memories, state.memories);
      renderMemories();
    });

    renderMemories();
  }

  /* ---------- 10. MODALS & RSVP ---------- */
  function closeModal(id) {
    $(`#${id}`).classList.remove("open");
    if (id === "lightboxModal") $("#lightboxMedia").innerHTML = "";
  }

  function bindModals() {
    document.addEventListener("click", (e) => {
      const closer = e.target.closest("[data-close]");
      if (closer) closeModal(closer.dataset.close);
    });

    $("#openRsvpBtn").addEventListener("click", () => $("#rsvpModal").classList.add("open"));

    $("#rsvpForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const name = $("#rsvpName").value.trim();
      const email = $("#rsvpEmail").value.trim();
      const phone = $("#rsvpPhone").value.trim();
      const notes = $("#rsvpNotes").value.trim();

      let slot = state.attendees.find(a => !a.name);
      if (!slot) {
        slot = {
          serial: state.attendees.length + 1,
          contribution: CFG.contributionPerPerson,
          status: "Pending",
          dateReceived: ""
        };
        state.attendees.push(slot);
      }
      slot.name = name;
      slot.email = email;
      slot.phone = phone;
      slot.notes = notes;
      saveJSON(STORAGE_KEYS.attendees, state.attendees);
      renderTracker();
      closeModal("rsvpModal");
      e.target.reset();
      toast(`Welcome ${name}! Added to Slot #${slot.serial} 🎉`);
      $("#tracker").scrollIntoView({ behavior: "smooth" });
    });
  }

  /* ---------- INIT ---------- */
  hydrateConfig();
  bindThemeStudio();
  initParticles();
  initInteractions();
  initCountdown();
  bindGallery();
  bindTracker();
  bindReceipt();
  bindMemories();
  bindModals();
})();
