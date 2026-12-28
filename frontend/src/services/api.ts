import type {
  Attendee,
  EmailLog,
  EmailStatus,
  MediaItem,
  MemoryPost,
  ReunionSettings,
  TimelineItem
} from "../types/reunion";

const API_BASE = (import.meta.env.VITE_API_URL || "https://reconnect21-backend.onrender.com").replace(/\/$/, "");

export const apiUrl = (path: string) => {
  if (/^(?:[a-z][a-z\d+.-]*:|\/\/)/i.test(path)) return path;
  return `${API_BASE}${path.startsWith("/") ? path : `/${path}`}`;
};

async function req<T>(url: string, options: RequestInit = {}): Promise<T> {
  const res = await fetch(apiUrl(url), options);
  const contentType = res.headers.get("content-type") || "";
  if (!contentType.includes("application/json")) {
    throw new Error(`Expected JSON from ${url} (received ${contentType || "non-JSON"})`);
  }
  const data = await res.json();
  if (!res.ok) {
    throw new Error((data as { error?: string }).error || `Request failed (${res.status})`);
  }
  return data as T;
}

export const api = {
  health: () => req<{ ok: boolean; smtpConfigured: boolean }>("/api/health"),
  getSettings: () => req<ReunionSettings>("/api/settings"),
  getSchedule: () => req<TimelineItem[]>("/api/schedule"),
  updateSettings: (body: Partial<ReunionSettings>) =>
    req<ReunionSettings>("/api/settings", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body)
    }),

  getMedia: () => req<MediaItem[]>("/api/media"),
  likeMedia: (id: string, reactionToken: string) =>
    req<MediaItem>(`/api/media/${id}/like`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ reactionToken })
    }),
  uploadMedia: (formData: FormData) =>
    req<{ added: MediaItem[]; total: number }>("/api/media/upload", {
      method: "POST",
      body: formData
    }),
  deleteMedia: (id: string) => req<{ deleted: string }>(`/api/media/${id}`, { method: "DELETE" }),

  getAttendees: () => req<Attendee[]>("/api/attendees"),
  addAttendee: (body: Partial<Attendee>) =>
    req<Attendee>("/api/attendees", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body)
    }),
  updateAttendee: (id: string, body: Partial<Attendee>) =>
    req<Attendee>(`/api/attendees/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body)
    }),

  getMemories: () => req<MemoryPost[]>("/api/memories"),
  addMemory: (body: { author: string; tag: string; message: string }) =>
    req<MemoryPost>("/api/memories", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body)
    }),
  likeMemory: (id: string, reactionToken: string) =>
    req<MemoryPost>(`/api/memories/${id}/like`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ reactionToken })
    }),

  getEmailStatus: () => req<EmailStatus>("/api/emails/status"),
  getEmailLogs: () => req<EmailLog[]>("/api/emails/logs"),
  sendEmails: (body: {
    target: string;
    subject: string;
    message: string;
    includeReceipt?: boolean;
    customEmails?: string[];
  }) =>
    req<{ ok: boolean; mode: "smtp" | "preview"; log: EmailLog }>("/api/emails/send", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body)
    })
};
