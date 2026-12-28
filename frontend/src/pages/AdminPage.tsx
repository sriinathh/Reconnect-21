import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  CheckCircle2,
  Download,
  Eye,
  FileText,
  Lock,
  LogOut,
  Mail,
  QrCode,
  Search,
  Trash2,
  Upload,
  UserPlus,
  X
} from "lucide-react";
import { apiUrl } from "../services/api";

interface AdminAttendee {
  id: string;
  serial: number;
  passCode?: string;
  name: string;
  email: string;
  phone: string;
  contribution: number;
  status: "UNPAID" | "PAYMENT SUBMITTED" | "PENDING VERIFICATION" | "PAID" | "REJECTED";
  invitationStatus?: string;
  pdfGenerated?: boolean;
  lastSentAt?: string;
  dateReceived?: string;
  utr?: string;
  receiptFile?: string;
}

interface AdminMediaItem {
  id: string;
  type: "photo" | "video";
  category: string;
  title: string;
  subtitle: string;
  src: string;
  approved: boolean;
}

interface AdminMemoryItem {
  id: string;
  author: string;
  tag: string;
  message: string;
  time: string;
  likes: number;
  approved?: boolean;
}

interface AdminContactItem {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  createdAt: string;
}

interface AdminOverview {
  totalFriends: number;
  listedFriends: number;
  openSlots: number;
  expectedCollection: number;
  paidCollection: number;
  pendingCollection: number;
  paidFriends: number;
  unpaidFriends: number;
  invitationsSent: number;
  invitationsFailed: number;
  receiptsGenerated: number;
  pendingMedia?: number;
  contactMessages?: number;
  smtpConfigured: boolean;
  smtpFrom?: string | null;
  cloudinaryConfigured?: boolean;
  cloudinaryCloudName?: string | null;
  settings: {
    upiId: string;
    upiQrImage: string;
    organizerEmail: string;
    organizerPhone: string;
    eventTimeDisplay: string;
    postEventMode?: boolean;
  };
}

interface EmailLog {
  id: string;
  template?: string;
  emailType?: string;
  subject: string;
  mode: string;
  total?: number;
  sentCount?: number;
  failedCount?: number;
  skippedCount?: number;
  createdAt: string;
  recipient?: string;
  deliveryStatus?: string;
}

const fmtINR = (n: number) => `₹${Number(n || 0).toLocaleString("en-IN")}`;

export default function AdminPage() {
  const [adminKey, setAdminKey] = useState(() => sessionStorage.getItem("rc21_admin_key") || "");
  const [keyInput, setKeyInput] = useState("");
  const [authError, setAuthError] = useState("");

  const [overview, setOverview] = useState<AdminOverview | null>(null);
  const [attendees, setAttendees] = useState<AdminAttendee[]>([]);
  const [logs, setLogs] = useState<EmailLog[]>([]);
  const [adminMedia, setAdminMedia] = useState<AdminMediaItem[]>([]);
  const [adminMemories, setAdminMemories] = useState<AdminMemoryItem[]>([]);
  const [contacts, setContacts] = useState<AdminContactItem[]>([]);
  const [pollQuestion, setPollQuestion] = useState("");
  const [pollOptionsText, setPollOptionsText] = useState("");
  const [search, setSearch] = useState("");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [msg, setMsg] = useState("");
  const [emailPreviewHtml, setEmailPreviewHtml] = useState<string | null>(null);
  const [emailProgress, setEmailProgress] = useState({ running: false, total: 0, sent: 0, failed: 0, remaining: 0, current: "" });

  const [newFriend, setNewFriend] = useState({ name: "", email: "", phone: "" });
  const [upiId, setUpiId] = useState("");
  const [eventTime, setEventTime] = useState("To Be Finalized");
  const [template, setTemplate] = useState("invite");
  const [customSubject, setCustomSubject] = useState("");
  const [allowDuplicate, setAllowDuplicate] = useState(false);
  const [sending, setSending] = useState(false);
  const qrInputRef = useRef<HTMLInputElement>(null);
  const excelInputRef = useRef<HTMLInputElement>(null);

  const authFetch = useCallback(
    async (url: string, opts: RequestInit = {}) => {
      const res = await fetch(apiUrl(url), {
        ...opts,
        headers: { ...(opts.headers || {}), "x-admin-key": adminKey }
      });
      if (res.status === 401) {
        sessionStorage.removeItem("rc21_admin_key");
        setAdminKey("");
        throw new Error("Invalid admin passcode.");
      }
      return res;
    },
    [adminKey]
  );

  const loadAdmin = useCallback(async () => {
    if (!adminKey) return;
    try {
      const [ovRes, atRes, lgRes, mdRes, mmRes, ctRes] = await Promise.all([
        authFetch("/api/admin/overview"),
        authFetch("/api/admin/attendees"),
        authFetch("/api/admin/emails/logs"),
        authFetch("/api/admin/media"),
        authFetch("/api/admin/memories"),
        authFetch("/api/admin/contacts")
      ]);
      const ov: AdminOverview = await ovRes.json();
      setOverview(ov);
      setUpiId(ov.settings.upiId || "");
      setEventTime(ov.settings.eventTimeDisplay || "To Be Finalized");
      setAttendees(await atRes.json());
      setLogs(await lgRes.json());
      setAdminMedia(await mdRes.json());
      setAdminMemories(await mmRes.json());
      setContacts(await ctRes.json());
      setAuthError("");
    } catch (e) {
      setAuthError(e instanceof Error ? e.message : "Could not load admin data.");
    }
  }, [adminKey, authFetch]);

  useEffect(() => {
    loadAdmin();
  }, [loadAdmin]);

  useEffect(() => {
    if (!sending || !adminKey) return;
    const timer = window.setInterval(async () => {
      try {
        const res = await authFetch("/api/admin/emails/progress");
        if (res.ok) setEmailProgress(await res.json());
      } catch {
        // Progress is supplementary; the send response remains authoritative.
      }
    }, 750);
    return () => window.clearInterval(timer);
  }, [sending, adminKey, authFetch]);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const k = keyInput.trim();
    sessionStorage.setItem("rc21_admin_key", k);
    setAdminKey(k);
    setKeyInput("");
  };

  const handleAddFriend = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await authFetch("/api/admin/attendees", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newFriend)
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) return setMsg(data.error || "Could not add friend.");
    setNewFriend({ name: "", email: "", phone: "" });
    setMsg(`Added ${data.name}!`);
    loadAdmin();
  };

  const handleStatusChange = async (att: AdminAttendee, status: AdminAttendee["status"]) => {
    const res = await authFetch(`/api/admin/attendees/${att.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status })
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) return setMsg(data.error || "Failed to update.");
    setMsg(
      status === "PAID"
        ? `Marked ${att.name} as PAID — PDF receipt generated (${data.receipt?.receiptNo})!`
        : `Updated ${att.name} to ${status}.`
    );
    loadAdmin();
  };

  const handleDelete = async (att: AdminAttendee) => {
    if (!window.confirm(`Remove ${att.name}?`)) return;
    await authFetch(`/api/admin/attendees/${att.id}`, { method: "DELETE" });
    setMsg(`Removed ${att.name}.`);
    loadAdmin();
  };

  const handlePreviewInvite = async (att: AdminAttendee) => {
    try {
      const res = await authFetch(`/api/admin/invitations/${att.id}/preview`);
      const ct = res.headers.get("content-type") || "";
      if (!ct.includes("application/json")) {
        return setMsg("Backend route not loaded yet — please restart your backend server (Ctrl+C then npm start in web/backend).");
      }
      const data = await res.json().catch(() => ({}));
      if (!res.ok) return setMsg(data.error || "Could not preview invitation.");
      setEmailPreviewHtml(data.html);
    } catch (err) {
      setMsg(err instanceof Error ? err.message : "Could not preview invitation.");
    }
  };

  const handleDownloadInvitePdf = async (att: AdminAttendee) => {
    try {
      const res = await authFetch(`/api/admin/invitations/${att.id}/pdf`);
      if (!res.ok) {
        return setMsg("Invitation PDF route not loaded yet — please restart your backend server (Ctrl+C then npm start in web/backend).");
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `ReConnect21-Invite-${att.name}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      setMsg(err instanceof Error ? err.message : "Could not download Invitation PDF.");
    }
  };

  const handleDownloadPdf = async (att: AdminAttendee) => {
    const res = await authFetch(`/api/admin/receipts/${att.id}`);
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      return setMsg(err.error || "Could not download PDF.");
    }
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `RC21-${String(att.serial).padStart(3, "0")}-${att.name}.pdf`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleResendReceipt = async (att: AdminAttendee) => {
    setSending(true);
    try {
      const res = await authFetch(`/api/admin/receipts/${att.id}/resend`, { method: "POST" });
      const data = await res.json();
      if (!res.ok) return setMsg(data.error || "Could not resend receipt.");
      setMsg(`Payment receipt resend (${data.mode}) for ${att.name}.`);
      loadAdmin();
    } finally {
      setSending(false);
    }
  };

  const handleImportExcel = async (file: File | null) => {
    if (!file) return;
    const fd = new FormData();
    fd.append("file", file);
    const res = await authFetch("/api/admin/attendees/import", { method: "POST", body: fd });
    const data = await res.json();
    if (!res.ok) return setMsg(data.error || "Excel import failed.");
    setMsg(`Imported ${data.addedCount} friend(s) (${data.skippedCount} skipped).`);
    loadAdmin();
  };

  const handleSendSingleInvite = async (att: AdminAttendee) => {
    setSending(true);
    try {
      const res = await authFetch("/api/admin/emails/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          template: "invite",
          attendeeIds: [att.id],
          allowDuplicate: att.invitationStatus === "Sent"
        })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) return setMsg(data.error || "Send failed.");
      const failure = data.results?.find((result: { status: string }) => result.status === "failed");
      setMsg(failure
        ? `Invitation failed for ${att.name}: ${failure.error || "Check backend logs."}`
        : `Invitation (${data.mode}) for ${att.name}: ${data.log.sentCount} sent, ${data.log.failedCount} failed.`);
      loadAdmin();
    } catch (err) {
      setMsg(err instanceof Error ? err.message : "Invitation request failed.");
    } finally {
      setSending(false);
    }
  };

  const handleExportExcel = async () => {
    const res = await authFetch("/api/admin/export");
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "ReConnect-21-Attendees.xlsx";
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleUploadQr = async (file: File | null) => {
    if (!file) return;
    const fd = new FormData();
    fd.append("qr", file);
    const res = await authFetch("/api/admin/qr", { method: "POST", body: fd });
    const data = await res.json();
    if (!res.ok) return setMsg(data.error || "QR upload failed.");
    setMsg("Official UPI QR uploaded!");
    loadAdmin();
  };

  const handleSaveSettings = async () => {
    await authFetch("/api/admin/settings", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ upiId, eventTimeDisplay: eventTime })
    });
    setMsg("Saved payment & event settings!");
    loadAdmin();
  };

  const handleModerateMedia = async (id: string, approved: boolean) => {
    await authFetch(`/api/admin/media/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ approved })
    });
    setMsg(approved ? "Memory approved & published!" : "Memory hidden from public gallery.");
    loadAdmin();
  };

  const handleModerateMemory = async (id: string, approved: boolean) => {
    const res = await authFetch(`/api/admin/memories/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ approved })
    });
    const data = await res.json();
    if (!res.ok) return setMsg(data.error || "Could not moderate memory.");
    setMsg(approved ? "Friendship Wall post approved." : "Friendship Wall post hidden.");
    loadAdmin();
  };

  const handleCreatePoll = async (e: React.FormEvent) => {
    e.preventDefault();
    const options = pollOptionsText.split(",").map((s) => s.trim()).filter(Boolean);
    if (!pollQuestion.trim() || options.length < 2) return setMsg("Enter a question and at least 2 comma-separated options.");
    await authFetch("/api/admin/polls", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ question: pollQuestion, options })
    });
    setPollQuestion("");
    setPollOptionsText("");
    setMsg("Poll created on the Memories page!");
  };

  const handleSendEmails = async () => {
    if (!selectedIds.length) return setMsg("Select at least one friend using checkboxes.");
    setSending(true);
    try {
      const res = await authFetch("/api/admin/emails/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          template,
          attendeeIds: selectedIds,
          subject: customSubject || undefined,
          allowDuplicate
        })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) return setMsg(data.error || "Send failed.");
      const failure = data.results?.find((result: { status: string }) => result.status === "failed");
      setMsg(failure
        ? `Campaign done (${data.mode}): ${data.log.sentCount} sent, ${data.log.failedCount} failed. First error: ${failure.error || "Check backend logs."}`
        : `Campaign done (${data.mode}): ${data.log.sentCount} sent, ${data.log.skippedCount || 0} skipped, ${data.log.failedCount} failed.`);
      loadAdmin();
    } catch (err) {
      setMsg(err instanceof Error ? err.message : "Bulk send request failed.");
    } finally {
      setSending(false);
    }
  };

  const handleSendAllPending = async () => {
    const pendingIds = attendees
      .filter((a) => a.email && a.invitationStatus !== "Sent")
      .map((a) => a.id);
    if (!pendingIds.length) return setMsg("No pending invitations found.");
    setSelectedIds(pendingIds);
    setSending(true);
    try {
      const res = await authFetch("/api/admin/emails/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ template: "invite", attendeeIds: pendingIds, allowDuplicate: false })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) return setMsg(data.error || "Bulk send failed.");
      const failure = data.results?.find((result: { status: string }) => result.status === "failed");
      setMsg(failure
        ? `All pending invitations done (${data.mode}): ${data.log.sentCount} sent, ${data.log.failedCount} failed. First error: ${failure.error || "Check backend logs."}`
        : `All pending invitations done (${data.mode}): ${data.log.sentCount} sent, ${data.log.failedCount} failed.`);
      loadAdmin();
    } catch (err) {
      setMsg(err instanceof Error ? err.message : "Bulk send request failed.");
    } finally {
      setSending(false);
    }
  };

  if (!adminKey) {
    return (
      <div className="pt-32 pb-20 px-4 max-w-md mx-auto">
        <form onSubmit={handleLogin} className="theme-surface rounded-3xl p-8 text-center space-y-4">
          <div className="h-12 w-12 rounded-2xl mx-auto flex items-center justify-center" style={{ background: "var(--primary-soft)", color: "var(--primary)" }}>
            <Lock className="h-6 w-6" />
          </div>
          <h1 className="font-editorial text-3xl font-bold">Organizer Admin</h1>
          <p className="text-xs" style={{ color: "var(--text-muted)" }}>
            Enter your admin passcode (default local dev: <code>reconnect21</code> — change via <code>ADMIN_PASSCODE</code> in <code>backend/.env</code>).
          </p>
          {authError && <div className="text-xs text-rose-600 font-semibold">{authError}</div>}
          <input
            type="password"
            required
            value={keyInput}
            onChange={(e) => setKeyInput(e.target.value)}
            placeholder="Admin passcode"
            className="w-full rounded-xl px-4 py-3 text-sm border outline-none"
            style={{ background: "var(--bg-soft)", borderColor: "var(--border)", color: "var(--text)" }}
          />
          <button type="submit" className="w-full rounded-full py-3 text-sm font-bold btn-primary-theme cursor-pointer">
            Unlock Dashboard
          </button>
        </form>
      </div>
    );
  }

  const filtered = attendees.filter((a) =>
    `${a.name} ${a.email}`.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="pt-28 pb-16 mx-auto max-w-[1260px] px-4 sm:px-6 space-y-7">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-[0.2em] text-primary-theme">
            Private Organizer Portal
          </span>
          <h1 className="font-editorial text-3xl sm:text-4xl font-bold">ReConnect-21 Admin</h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <input ref={excelInputRef} type="file" accept=".xlsx,.xls,.csv" hidden onChange={(e) => handleImportExcel(e.target.files?.[0] || null)} />
          <button onClick={() => excelInputRef.current?.click()} className="inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold btn-outline-theme cursor-pointer">
            <Upload className="h-3.5 w-3.5" /> Import Excel
          </button>
          <button onClick={handleExportExcel} className="inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold btn-outline-theme cursor-pointer">
            <Download className="h-3.5 w-3.5" /> Export Excel (.xlsx)
          </button>
          <button
            onClick={() => { sessionStorage.removeItem("rc21_admin_key"); setAdminKey(""); }}
            className="inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold btn-outline-theme cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5" /> Lock
          </button>
        </div>
      </div>

      {msg && (
        <div className="rounded-2xl px-4 py-3 text-sm font-semibold border" style={{ background: "var(--primary-soft)", borderColor: "var(--primary)", color: "var(--primary)" }}>
          {msg}
        </div>
      )}

      {/* Summary Cards */}
      {overview && (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          {[
            { label: "Total Friends", val: overview.totalFriends },
            { label: "Listed Friends", val: overview.listedFriends },
            { label: "Open Slots", val: overview.openSlots },
            { label: "Expected Collection", val: fmtINR(overview.expectedCollection) },
            { label: "Paid Collection", val: fmtINR(overview.paidCollection) },
            { label: "Pending Collection", val: fmtINR(overview.pendingCollection) },
            { label: "Paid Friends", val: overview.paidFriends },
            { label: "Unpaid Friends", val: overview.unpaidFriends },
            { label: "Invitations Sent", val: overview.invitationsSent },
            { label: "Receipts Generated", val: overview.receiptsGenerated }
          ].map((c) => (
            <div key={c.label} className="theme-surface rounded-2xl p-4">
              <div className="text-[11px] font-semibold" style={{ color: "var(--text-muted)" }}>{c.label}</div>
              <div className="text-xl font-extrabold mt-0.5 text-primary-theme">{c.val}</div>
            </div>
          ))}
        </div>
      )}

      {/* QR Upload & Event Settings */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="theme-surface rounded-3xl p-6 space-y-4">
          <div className="flex items-center gap-2 font-bold">
            <QrCode className="h-5 w-5 text-primary-theme" />
            Official UPI QR &amp; Payment Settings
          </div>
          <div className="flex items-center gap-4">
            {overview?.settings.upiQrImage ? (
              <img src={apiUrl(overview.settings.upiQrImage)} alt="UPI QR" className="h-24 w-24 rounded-xl object-cover border bg-white" />
            ) : (
              <div className="h-24 w-24 rounded-xl border-2 border-dashed flex items-center justify-center text-[10px] text-center p-2" style={{ borderColor: "var(--border-strong)", color: "var(--text-muted)" }}>
                No QR uploaded
              </div>
            )}
            <div>
              <input ref={qrInputRef} type="file" accept="image/*" hidden onChange={(e) => handleUploadQr(e.target.files?.[0] || null)} />
              <button onClick={() => qrInputRef.current?.click()} className="inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold btn-primary-theme cursor-pointer">
                <Upload className="h-3.5 w-3.5" /> Upload Official QR
              </button>
              <p className="text-[11px] mt-1.5" style={{ color: "var(--text-muted)" }}>
                Embedded automatically inside invitation &amp; reminder emails.
              </p>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input value={upiId} onChange={(e) => setUpiId(e.target.value)} placeholder="UPI ID (e.g. srinath@okicici)" className="rounded-xl px-3 py-2 text-sm border outline-none" style={{ background: "var(--bg-soft)", borderColor: "var(--border)", color: "var(--text)" }} />
            <input value={eventTime} onChange={(e) => setEventTime(e.target.value)} placeholder="Start time (To Be Finalized)" className="rounded-xl px-3 py-2 text-sm border outline-none" style={{ background: "var(--bg-soft)", borderColor: "var(--border)", color: "var(--text)" }} />
          </div>
          <button onClick={handleSaveSettings} className="rounded-full px-5 py-2 text-xs font-bold btn-outline-theme cursor-pointer">
            Save Settings
          </button>
        </div>

        {/* Add Friend Manually */}
        <form onSubmit={handleAddFriend} className="theme-surface rounded-3xl p-6 space-y-3">
          <div className="flex items-center gap-2 font-bold">
            <UserPlus className="h-5 w-5 text-primary-theme" />
            Add Friend Manually
          </div>
          <input required value={newFriend.name} onChange={(e) => setNewFriend({ ...newFriend, name: e.target.value })} placeholder="Friend full name" className="w-full rounded-xl px-3.5 py-2.5 text-sm border outline-none" style={{ background: "var(--bg-soft)", borderColor: "var(--border)", color: "var(--text)" }} />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input required type="email" value={newFriend.email} onChange={(e) => setNewFriend({ ...newFriend, email: e.target.value })} placeholder="Gmail address" className="rounded-xl px-3.5 py-2.5 text-sm border outline-none" style={{ background: "var(--bg-soft)", borderColor: "var(--border)", color: "var(--text)" }} />
            <input value={newFriend.phone} onChange={(e) => setNewFriend({ ...newFriend, phone: e.target.value })} placeholder="Phone (optional)" className="rounded-xl px-3.5 py-2.5 text-sm border outline-none" style={{ background: "var(--bg-soft)", borderColor: "var(--border)", color: "var(--text)" }} />
          </div>
          <button type="submit" className="rounded-full px-5 py-2.5 text-xs font-bold btn-primary-theme cursor-pointer">
            + Add to Reunion List
          </button>
        </form>
      </div>

      {/* Email Dispatcher */}
      <div className="theme-surface rounded-3xl p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 font-bold">
            <Mail className="h-5 w-5 text-primary-theme" />
            Email Dispatcher ({selectedIds.length} selected)
          </div>
          <span className="text-xs font-semibold px-3 py-1 rounded-full" style={{ background: "var(--primary-soft)", color: "var(--primary)" }}>
            {overview?.smtpConfigured ? `SMTP Live (${overview.smtpFrom})` : "Preview Mode (configure Gmail App Password in backend/.env)"}
          </span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <select value={template} onChange={(e) => setTemplate(e.target.value)} className="rounded-xl px-3 py-2.5 text-sm border outline-none" style={{ background: "var(--bg-soft)", borderColor: "var(--border)", color: "var(--text)" }}>
            <option value="invite">💌 Official Invitation (with QR &amp; Maps)</option>
            <option value="paid">✅ Payment Confirmed (attaches PDF Receipt)</option>
            <option value="welcome">🎉 Welcome / RSVP Received</option>
            <option value="payment_reminder">⏳ Payment Reminder</option>
            <option value="event_reminder">📅 Event Reminder</option>
            <option value="final_info">📍 Final Event Info &amp; Directions</option>
          </select>
          <input value={customSubject} onChange={(e) => setCustomSubject(e.target.value)} placeholder="Optional custom subject override" className="rounded-xl px-3.5 py-2.5 text-sm border outline-none" style={{ background: "var(--bg-soft)", borderColor: "var(--border)", color: "var(--text)" }} />
          <button onClick={handleSendEmails} disabled={sending} className="rounded-full px-5 py-2.5 text-sm font-bold btn-primary-theme cursor-pointer">
            {sending ? "Sending..." : `Send to ${selectedIds.length} Selected`}
          </button>
        </div>
        <label className="inline-flex items-center gap-2 text-xs cursor-pointer" style={{ color: "var(--text-muted)" }}>
          <input type="checkbox" checked={allowDuplicate} onChange={(e) => setAllowDuplicate(e.target.checked)} />
          Allow resending duplicate invitations
        </label>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setSelectedIds(attendees.filter((a) => a.invitationStatus !== "Sent").map((a) => a.id))}
            className="rounded-full px-4 py-2 text-xs font-bold btn-outline-theme cursor-pointer"
          >
            Select Unsent
          </button>
          <button
            onClick={handleSendAllPending}
            disabled={sending}
            className="rounded-full px-4 py-2 text-xs font-bold btn-primary-theme cursor-pointer"
          >
            Send All Pending Invitations
          </button>
        </div>
        {sending && (
          <div className="rounded-xl px-4 py-3 text-xs border" style={{ background: "var(--bg-soft)", borderColor: "var(--border)" }}>
            <strong>Bulk sending: {emailProgress.sent} sent · {emailProgress.failed} failed · {emailProgress.remaining} remaining</strong>
            {emailProgress.current ? ` · ${emailProgress.current}` : ""}
          </div>
        )}
      </div>

      {/* Private Attendee Table */}
      <div className="theme-surface rounded-3xl p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="relative flex-1 max-w-sm">
            <Search className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2" style={{ color: "var(--text-muted)" }} />
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by name or email..." className="w-full rounded-full pl-9 pr-4 py-2 text-sm border outline-none" style={{ background: "var(--bg-soft)", borderColor: "var(--border)", color: "var(--text)" }} />
          </div>
          <div className="flex gap-2">
            <button onClick={() => setSelectedIds(filtered.map((a) => a.id))} className="text-xs font-bold text-primary-theme cursor-pointer">Select All</button>
            <button onClick={() => setSelectedIds([])} className="text-xs font-semibold cursor-pointer" style={{ color: "var(--text-muted)" }}>Clear</button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm min-w-[980px]">
            <thead>
              <tr className="text-left text-xs uppercase border-b" style={{ color: "var(--text-muted)", borderColor: "var(--border)" }}>
                <th className="py-2 px-2">Sel</th>
                <th className="py-2 px-2">#</th>
                <th className="py-2 px-2">Name</th>
                <th className="py-2 px-2">Email</th>
                <th className="py-2 px-2">Ticket ID</th>
                <th className="py-2 px-2">Invite</th>
                <th className="py-2 px-2">PDF</th>
                <th className="py-2 px-2">Payment Status</th>
                <th className="py-2 px-2">Last Sent</th>
                <th className="py-2 px-2">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((a) => (
                <tr key={a.id} className="border-b" style={{ borderColor: "var(--border)" }}>
                  <td className="py-2.5 px-2">
                    <input
                      type="checkbox"
                      checked={selectedIds.includes(a.id)}
                      onChange={() =>
                        setSelectedIds((prev) =>
                          prev.includes(a.id) ? prev.filter((x) => x !== a.id) : [...prev, a.id]
                        )
                      }
                    />
                  </td>
                  <td className="py-2.5 px-2 font-bold">{a.serial}</td>
                  <td className="py-2.5 px-2 font-semibold">{a.name}</td>
                  <td className="py-2.5 px-2 text-xs" style={{ color: "var(--text-secondary)" }}>{a.email}</td>
                  <td className="py-2.5 px-2 text-xs font-mono">{a.passCode || `RC21-${String(a.serial).padStart(4, "0")}`}</td>
                  <td className="py-2.5 px-2 text-xs font-semibold">{a.invitationStatus || "Not Sent"}</td>
                  <td className="py-2.5 px-2 text-xs">{a.pdfGenerated ? "Ready" : "On Demand"}</td>
                  <td className="py-2.5 px-2">
                    <select
                      value={a.status}
                      onChange={(e) => handleStatusChange(a, e.target.value as AdminAttendee["status"])}
                      className="rounded-full px-3 py-1 text-xs font-bold border outline-none cursor-pointer"
                      style={{
                        background: a.status === "PAID" ? "var(--primary-soft)" : "var(--bg-soft)",
                        color: a.status === "PAID" ? "var(--primary)" : "var(--text)",
                        borderColor: "var(--border)"
                      }}
                    >
                      <option value="UNPAID">UNPAID</option>
                      <option value="PAYMENT SUBMITTED">PAYMENT SUBMITTED</option>
                      <option value="PENDING VERIFICATION">PENDING VERIFICATION</option>
                      <option value="PAID">PAID (Verified)</option>
                      <option value="REJECTED">REJECTED</option>
                    </select>
                  </td>
                  <td className="py-2.5 px-2 text-[11px]" style={{ color: "var(--text-muted)" }}>
                    {a.lastSentAt ? new Date(a.lastSentAt).toLocaleDateString() : "—"}
                  </td>
                  <td className="py-2.5 px-2 flex flex-wrap items-center gap-1.5">
                    <button onClick={() => handleSendSingleInvite(a)} disabled={sending} title="Send / Resend Invitation Email" className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold btn-primary-theme cursor-pointer">
                      <Mail className="h-3 w-3" /> {a.invitationStatus === "Sent" ? "Resend" : "Send"}
                    </button>
                    <button onClick={() => handlePreviewInvite(a)} title="Preview Invitation Email" className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold btn-outline-theme cursor-pointer">
                      <Eye className="h-3 w-3" /> Email
                    </button>
                    <button onClick={() => handleDownloadInvitePdf(a)} title="Download Personalized Invitation PDF" className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold btn-outline-theme cursor-pointer">
                      <FileText className="h-3 w-3" /> Invite PDF
                    </button>
                    {a.status === "PAID" && (
                      <>
                        <button onClick={() => handleDownloadPdf(a)} title="Download Paid Receipt PDF" className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold btn-outline-theme cursor-pointer">
                          <FileText className="h-3 w-3" /> Receipt
                        </button>
                        <button onClick={() => handleResendReceipt(a)} disabled={sending} title="Resend Payment Receipt Email" className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold btn-outline-theme cursor-pointer">
                          <Mail className="h-3 w-3" /> Resend Receipt
                        </button>
                      </>
                    )}
                    <button onClick={() => handleDelete(a)} title="Delete" className="text-rose-500 cursor-pointer p-1">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={10} className="py-8 text-center text-xs" style={{ color: "var(--text-muted)" }}>
                    No friends added yet. Add your first friend above or import an Excel sheet!
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Gallery Moderation, Cloudinary Status, Polls & Contact Inquiries */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="theme-surface rounded-3xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold">Gallery Moderation ({adminMedia.filter((m) => !m.approved).length} pending)</h3>
            <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full" style={{ background: "var(--primary-soft)", color: "var(--primary)" }}>
              Cloudinary: {overview?.cloudinaryConfigured ? `Ready (${overview.cloudinaryCloudName})` : "Awaiting .env"}
            </span>
          </div>
          <div className="space-y-2 max-h-64 overflow-y-auto">
            {adminMedia.length === 0 && (
              <p className="text-xs" style={{ color: "var(--text-muted)" }}>No media submissions yet.</p>
            )}
            {adminMedia.map((m) => (
              <div key={m.id} className="rounded-xl p-3 border flex items-center justify-between gap-2 text-xs" style={{ background: "var(--bg-soft)", borderColor: "var(--border)" }}>
                <div className="min-w-0">
                  <div className="font-bold truncate">{m.title}</div>
                  <div style={{ color: "var(--text-muted)" }}>{m.category} • {m.approved ? "Approved" : "Pending"}</div>
                </div>
                <div className="flex gap-1.5 shrink-0">
                  <button onClick={() => handleModerateMedia(m.id, !m.approved)} className="rounded-full px-3 py-1 font-bold btn-outline-theme cursor-pointer">
                    {m.approved ? "Hide" : "Approve"}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        <form onSubmit={handleCreatePoll} className="theme-surface rounded-3xl p-6 space-y-3">
          <h3 className="font-bold">Create Reunion Poll</h3>
          <input value={pollQuestion} onChange={(e) => setPollQuestion(e.target.value)} placeholder="Poll question (e.g. Favorite bonfire game?)" className="w-full rounded-xl px-3.5 py-2.5 text-sm border outline-none" style={{ background: "var(--bg-soft)", borderColor: "var(--border)", color: "var(--text)" }} />
          <input value={pollOptionsText} onChange={(e) => setPollOptionsText(e.target.value)} placeholder="Comma-separated options (Option 1, Option 2, Option 3)" className="w-full rounded-xl px-3.5 py-2.5 text-sm border outline-none" style={{ background: "var(--bg-soft)", borderColor: "var(--border)", color: "var(--text)" }} />
          <button type="submit" className="rounded-full px-5 py-2 text-xs font-bold btn-primary-theme cursor-pointer">
            Publish Poll
          </button>

          {contacts.length > 0 && (
            <div className="pt-4 mt-2 border-t space-y-2" style={{ borderColor: "var(--border)" }}>
              <h4 className="font-bold text-xs uppercase tracking-wider" style={{ color: "var(--text-muted)" }}>
                Contact Inquiries ({contacts.length})
              </h4>
              <div className="space-y-2 max-h-36 overflow-y-auto">
                {contacts.slice(0, 5).map((c) => (
                  <div key={c.id} className="rounded-xl p-2.5 border text-xs" style={{ background: "var(--bg-soft)", borderColor: "var(--border)" }}>
                    <strong>{c.name}</strong> ({c.email}) — {c.subject}
                    <div className="mt-0.5" style={{ color: "var(--text-secondary)" }}>{c.message}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </form>
      </div>

      <section className="theme-surface rounded-3xl p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-bold">Friendship Wall Moderation ({adminMemories.filter((memory) => memory.approved === false).length} pending)</h3>
          <span className="text-xs" style={{ color: "var(--text-muted)" }}>Public submissions need approval before appearing.</span>
        </div>
        {adminMemories.length === 0 ? (
          <p className="text-sm" style={{ color: "var(--text-muted)" }}>No Friendship Wall submissions yet.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {adminMemories.map((memory) => (
              <article key={memory.id} className="rounded-2xl p-4 border space-y-3" style={{ background: "var(--bg-soft)", borderColor: "var(--border)" }}>
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="font-bold text-sm">{memory.author}</div>
                    <div className="text-xs text-primary-theme">{memory.tag} · {memory.time}</div>
                  </div>
                  <span className="text-[11px] font-semibold shrink-0" style={{ color: memory.approved === false ? "var(--accent-orange)" : "var(--primary)" }}>
                    {memory.approved === false ? "Pending" : "Published"}
                  </span>
                </div>
                <p className="text-sm whitespace-pre-wrap break-words" style={{ color: "var(--text-secondary)" }}>{memory.message}</p>
                <button
                  type="button"
                  onClick={() => handleModerateMemory(memory.id, memory.approved === false)}
                  className="rounded-full px-3 py-1.5 text-xs font-bold btn-outline-theme cursor-pointer"
                >
                  {memory.approved === false ? "Approve" : "Hide"}
                </button>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Email History */}
      {logs.length > 0 && (
        <div className="theme-surface rounded-3xl p-6 space-y-3">
          <h3 className="font-bold flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-primary-theme" /> Email Delivery History
          </h3>
          {logs.slice(0, 8).map((l) => (
            <div key={l.id} className="rounded-xl px-4 py-2.5 border text-xs flex flex-wrap justify-between gap-2" style={{ background: "var(--bg-soft)", borderColor: "var(--border)" }}>
              <span>
                <strong>{String(l.template || l.emailType || "EMAIL").toUpperCase()}</strong>
                {l.recipient ? ` — ${l.recipient}` : ` — ${l.subject || "Email delivery"}`}
              </span>
              <span style={{ color: "var(--text-muted)" }}>
                {l.deliveryStatus || `${l.sentCount ?? 0}/${l.total ?? 0} sent`} • {l.mode || "Delivery log"}
              </span>
            </div>
          ))}
        </div>
      )}
      {/* Email Preview Modal */}
      {emailPreviewHtml && (
        <div
          onClick={() => setEmailPreviewHtml(null)}
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="theme-surface-elevated w-full max-w-2xl rounded-3xl p-4 sm:p-6 relative max-h-[90vh] flex flex-col"
          >
            <div className="flex items-center justify-between mb-3">
              <strong className="text-sm">Mobile-Safe Invitation Email Preview</strong>
              <button
                type="button"
                onClick={() => setEmailPreviewHtml(null)}
                className="h-8 w-8 rounded-full border flex items-center justify-center cursor-pointer"
                style={{ borderColor: "var(--border)" }}
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <iframe
              title="Invitation Email Preview"
              srcDoc={emailPreviewHtml}
              className="w-full flex-1 min-h-[520px] rounded-2xl border bg-white"
              style={{ borderColor: "var(--border)" }}
            />
          </div>
        </div>
      )}
    </div>
  );
}
