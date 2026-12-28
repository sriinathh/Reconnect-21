import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Camera, ChevronLeft, ChevronRight, Copy, Film, Maximize, Share2, ThumbsUp, UploadCloud, X } from "lucide-react";
import { useReunion } from "../contexts/ReunionContext";
import { Reveal } from "../components/MotionPrimitives";

const API_BASE = (import.meta.env.VITE_API_URL || "").replace(/\/$/, "");
const ALBUM_CATEGORIES = [
  "all",
  "School Memories",
  "Class Photos",
  "Farewell",
  "Friendship",
  "ReConnect-21",
  "Group Photos",
  "Videos",
  "Behind the Scenes"
];

export default function GalleryPage() {
  const { media, showToast } = useReunion();
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  const [submitOpen, setSubmitOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [dragOver, setDragOver] = useState(false);
  const [previewUrls, setPreviewUrls] = useState<{ name: string; url: string; isVideo: boolean }[]>([]);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [form, setForm] = useState({
    contributor: "",
    caption: "",
    category: "ReConnect-21",
    externalUrl: ""
  });
  const fileRef = useRef<HTMLInputElement>(null);
  const lightboxRef = useRef<HTMLDivElement>(null);
  const [likedItems, setLikedItems] = useState<string[]>(() => {
    try {
      return JSON.parse(localStorage.getItem("rc21_liked_media") || "[]");
    } catch {
      return [];
    }
  });
  const [mediaLikes, setMediaLikes] = useState<Record<string, number>>({});

  useEffect(() => () => previewUrls.forEach((preview) => URL.revokeObjectURL(preview.url)), [previewUrls]);

  const handleFilePick = (fileList: FileList | null) => {
    if (!fileList || !fileList.length) return;
    const valid: File[] = [];
    const previews: { name: string; url: string; isVideo: boolean }[] = [];
    for (const file of Array.from(fileList).slice(0, 10)) {
      if (!file.type.startsWith("image/") && !file.type.startsWith("video/")) {
        showToast(`Skipped unsupported file: ${file.name}`);
        continue;
      }
      if (file.size > 50 * 1024 * 1024) {
        showToast(`File too large (max 50 MB): ${file.name}`);
        continue;
      }
      valid.push(file);
      previews.push({ name: file.name, url: URL.createObjectURL(file), isVideo: file.type.startsWith("video/") });
    }
    setSelectedFiles(valid);
    setPreviewUrls(previews);
  };

  const handleCopyLink = async (src: string) => {
    const abs = src.startsWith("http") ? src : `${window.location.origin}${src}`;
    try {
      await navigator.clipboard.writeText(abs);
      showToast("Media link copied!");
    } catch {}
  };

  const handleShare = async (item: (typeof media)[number]) => {
    const url = item.src.startsWith("http") ? item.src : `${window.location.origin}${item.src}`;
    try {
      if (navigator.share) await navigator.share({ title: item.title, url });
      else {
        await navigator.clipboard.writeText(url);
        showToast("Media link copied!");
      }
    } catch (error) {
      if (error instanceof Error && error.name !== "AbortError") showToast("Could not share this memory.");
    }
  };

  const handleLike = async (id: string) => {
    if (likedItems.includes(id)) return;
    try {
      let reactionToken = localStorage.getItem("rc21_reaction_token");
      if (!reactionToken) {
        reactionToken = crypto.randomUUID();
        localStorage.setItem("rc21_reaction_token", reactionToken);
      }
      const res = await fetch(`${API_BASE}/api/media/${id}/like`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reactionToken })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not like this memory.");
      setMediaLikes((current) => ({ ...current, [id]: Number(data.likes || 0) }));
      const next = [...likedItems, id];
      setLikedItems(next);
      localStorage.setItem("rc21_liked_media", JSON.stringify(next));
      showToast("Memory liked.");
    } catch (error) {
      showToast(error instanceof Error ? error.message : "Could not like this memory.");
    }
  };

  const sendGallerySubmission = (formData: FormData) =>
    new Promise<{ error?: string }>((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      xhr.open("POST", `${API_BASE}/api/gallery/submit`);
      xhr.upload.onprogress = (event) => {
        if (event.lengthComputable) setUploadProgress(Math.round((event.loaded / event.total) * 100));
      };
      xhr.onload = () => {
        if (!(xhr.getResponseHeader("content-type") || "").includes("application/json")) {
          reject(new Error("Upload service is offline right now. Please connect the backend server."));
          return;
        }
        try {
          const data = JSON.parse(xhr.responseText);
          if (xhr.status < 200 || xhr.status >= 300) reject(new Error(data.error || "Submission failed."));
          else resolve(data);
        } catch {
          reject(new Error("Upload service returned an invalid response."));
        }
      };
      xhr.onerror = () => reject(new Error("Network error while uploading. Please try again."));
      xhr.send(formData);
    });

  const filtered = media.filter((m) => {
    const matchCat =
      filter === "all" ||
      (filter === "Videos" ? m.type === "video" || m.category === "Videos" : m.category === filter);
    const matchQ = !search || `${m.title} ${m.subtitle}`.toLowerCase().includes(search.toLowerCase());
    return matchCat && matchQ;
  });

  const handlePublicSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const fd = new FormData();
      fd.append("contributor", form.contributor || "Classmate");
      fd.append("caption", form.caption);
      fd.append("category", form.category);
      if (form.externalUrl) {
        if (!/^https:\/\//i.test(form.externalUrl.trim())) throw new Error("External media links must use https://.");
        fd.append("externalUrl", form.externalUrl.trim());
      }
      if (selectedFiles.length) {
        selectedFiles.forEach((f) => fd.append("files", f));
      }
      if (!selectedFiles.length && !form.externalUrl.trim()) throw new Error("Attach media or provide an HTTPS link.");
      await sendGallerySubmission(fd);
      showToast("Submitted! Your memory will appear after organizer approval.");
      setSubmitOpen(false);
      setSelectedFiles([]);
      setPreviewUrls([]);
      setForm({ contributor: "", caption: "", category: "ReConnect-21", externalUrl: "" });
      setUploadProgress(0);
      if (fileRef.current) fileRef.current.value = "";
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Could not submit memory.");
    } finally {
      setSubmitting(false);
    }
  };

  const currentLb = lightboxIdx !== null ? filtered[lightboxIdx] : null;

  useEffect(() => {
    if (lightboxIdx === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxIdx(null);
      if (e.key === "ArrowLeft" && filtered.length > 1) {
        setLightboxIdx((i) => (i === null ? null : (i - 1 + filtered.length) % filtered.length));
      }
      if (e.key === "ArrowRight" && filtered.length > 1) {
        setLightboxIdx((i) => (i === null ? null : (i + 1) % filtered.length));
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightboxIdx, filtered.length]);

  return (
    <div className="pt-28 pb-12 mx-auto max-w-[1220px] px-4 sm:px-6 space-y-8">
      <Reveal>
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-primary-theme">
              Community Memories Gallery
            </span>
            <h1 className="font-editorial text-4xl sm:text-5xl font-bold mt-2">
              Photos &amp; Videos
            </h1>
            <p className="mt-2 text-sm" style={{ color: "var(--text-secondary)" }}>
              Approved Class of 2021 photographs and videos. Public submissions are moderated before going live.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setSubmitOpen(true)}
            className="inline-flex items-center gap-2 rounded-full px-5 py-3 text-sm font-bold btn-primary-theme w-fit cursor-pointer"
          >
            <Share2 className="h-4 w-4" />
            Share Your Memories
          </button>
        </div>
      </Reveal>

      {/* Filters & Search */}
      <div className="space-y-3">
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search captions or contributors..."
          className="w-full max-w-sm rounded-full px-4 py-2.5 text-sm border outline-none"
          style={{ background: "var(--surface)", borderColor: "var(--border)", color: "var(--text)" }}
        />
        <div className="flex flex-wrap gap-2">
          {ALBUM_CATEGORIES.map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setFilter(f)}
              className="rounded-full px-3.5 py-1.5 text-xs font-bold border transition-all cursor-pointer capitalize"
              style={{
                background: filter === f ? "var(--primary)" : "var(--surface)",
                color: filter === f ? "var(--primary-contrast)" : "var(--text-secondary)",
                borderColor: filter === f ? "var(--primary)" : "var(--border)"
              }}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {/* Masonry Grid */}
      {filtered.length > 0 ? (
        <div className="columns-1 sm:columns-2 lg:columns-3 gap-5 space-y-5">
          {filtered.map((item, idx) => (
            <article
              key={item.id}
              className="break-inside-avoid theme-surface rounded-2xl overflow-hidden group"
            >
              <button type="button" onClick={() => setLightboxIdx(idx)} className="w-full text-left cursor-zoom-in">
                {item.type === "video" ? (
                  <div className="relative bg-black">
                    <video src={item.src} className="w-full max-h-[380px] object-cover" muted preload="metadata" />
                    <span className="absolute inset-0 flex items-center justify-center">
                      <span className="h-12 w-12 rounded-full bg-white/85 text-[#064e36] flex items-center justify-center shadow-lg">
                        <Film className="h-5 w-5" />
                      </span>
                    </span>
                  </div>
                ) : (
                  <img
                    src={item.src}
                    alt={item.title}
                    loading="lazy"
                    className="w-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
                  />
                )}
              </button>
              <div className="p-4">
                <div className="font-bold text-sm">{item.title}</div>
                <div className="text-xs mt-0.5" style={{ color: "var(--text-muted)" }}>
                  {item.category} • {item.subtitle}
                </div>
                <div className="mt-3 flex items-center justify-between">
                  <button type="button" onClick={() => handleLike(item.id)} disabled={likedItems.includes(item.id)} aria-label={`Like ${item.title}`} className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold border disabled:cursor-default" style={{ background: "var(--bg-soft)", borderColor: "var(--border)" }}>
                    <ThumbsUp className="h-3.5 w-3.5 text-primary-theme" /> {mediaLikes[item.id] ?? item.likes ?? 0}
                  </button>
                  <button type="button" onClick={() => handleShare(item)} aria-label={`Share ${item.title}`} className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold btn-outline-theme">
                    <Share2 className="h-3.5 w-3.5" /> Share
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="theme-surface rounded-3xl p-12 text-center">
          <Camera className="h-10 w-10 mx-auto text-primary-theme opacity-75" />
          <h3 className="font-bold text-lg mt-3">No approved memories here yet</h3>
          <p className="text-sm mt-1 max-w-md mx-auto" style={{ color: "var(--text-secondary)" }}>
            Click <strong>Share Your Memories</strong> above to submit photos, videos, or a link for organizer approval.
          </p>
        </div>
      )}

      {/* Public Submission Modal */}
      <AnimatePresence>
        {submitOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => !submitting && setSubmitOpen(false)}
            className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <motion.form
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              onSubmit={handlePublicSubmit}
              className="theme-surface-elevated w-full max-w-md rounded-3xl p-6 sm:p-7 space-y-4 relative"
            >
              <button type="button" disabled={submitting} onClick={() => setSubmitOpen(false)} className="absolute top-4 right-4 h-8 w-8 rounded-full border flex items-center justify-center cursor-pointer disabled:opacity-50" style={{ borderColor: "var(--border)" }}>
                <X className="h-4 w-4" />
              </button>
              <h3 className="font-editorial text-2xl font-bold flex items-center gap-2">
                <UploadCloud className="h-5 w-5 text-primary-theme" /> Share Your Memories
              </h3>
              <p className="text-xs" style={{ color: "var(--text-muted)" }}>
                All public uploads remain pending until approved by the organizer.
              </p>
              <input required value={form.contributor} onChange={(e) => setForm({ ...form, contributor: e.target.value })} placeholder="Your name *" className="w-full rounded-xl px-3.5 py-2.5 text-sm border outline-none" style={{ background: "var(--bg-soft)", borderColor: "var(--border)", color: "var(--text)" }} />
              <input required value={form.caption} onChange={(e) => setForm({ ...form, caption: e.target.value })} placeholder="Caption / title *" className="w-full rounded-xl px-3.5 py-2.5 text-sm border outline-none" style={{ background: "var(--bg-soft)", borderColor: "var(--border)", color: "var(--text)" }} />
              <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="w-full rounded-xl px-3.5 py-2.5 text-sm border outline-none" style={{ background: "var(--bg-soft)", borderColor: "var(--border)", color: "var(--text)" }}>
                {ALBUM_CATEGORIES.filter((c) => c !== "all").map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
              <div
                onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
                onDragLeave={() => setDragOver(false)}
                onDrop={(e) => { e.preventDefault(); setDragOver(false); handleFilePick(e.dataTransfer.files); }}
                onClick={() => fileRef.current?.click()}
                className="rounded-2xl border-2 border-dashed p-5 text-center cursor-pointer transition-colors"
                style={{
                  borderColor: dragOver ? "var(--primary)" : "var(--border-strong)",
                  background: dragOver ? "var(--primary-soft)" : "var(--bg-soft)"
                }}
              >
                <UploadCloud className="h-6 w-6 mx-auto text-primary-theme mb-1" />
                <div className="text-xs font-bold">Drag &amp; drop photos/videos or click to browse</div>
                <div className="text-[11px] mt-0.5" style={{ color: "var(--text-muted)" }}>JPG, PNG, WEBP, MP4, WEBM • Max 50 MB each</div>
                <input ref={fileRef} type="file" accept="image/*,video/*" multiple hidden onChange={(e) => handleFilePick(e.target.files)} />
              </div>

              {previewUrls.length > 0 && (
                <div className="grid grid-cols-3 gap-2">
                  {previewUrls.map((p) => (
                    <div key={p.url} className="rounded-xl overflow-hidden aspect-square bg-black/10 border" style={{ borderColor: "var(--border)" }}>
                      {p.isVideo ? (
                        <video src={p.url} className="w-full h-full object-cover" muted />
                      ) : (
                        <img src={p.url} alt={p.name} className="w-full h-full object-cover" />
                      )}
                    </div>
                  ))}
                </div>
              )}
              {submitting && (
                <div className="space-y-1.5" role="status" aria-live="polite">
                  <div className="flex justify-between text-xs font-semibold"><span>Uploading</span><span>{uploadProgress}%</span></div>
                  <progress className="w-full" max="100" value={uploadProgress} aria-label="Upload progress" />
                </div>
              )}
              <input value={form.externalUrl} onChange={(e) => setForm({ ...form, externalUrl: e.target.value })} placeholder="Or paste an external https:// image/video link" className="w-full rounded-xl px-3.5 py-2.5 text-sm border outline-none" style={{ background: "var(--bg-soft)", borderColor: "var(--border)", color: "var(--text)" }} />
              <button type="submit" disabled={submitting} className="w-full rounded-full py-3 text-sm font-bold btn-primary-theme cursor-pointer">
                {submitting ? "Submitting..." : "Submit for Approval"}
              </button>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Lightbox with Next/Prev */}
      <AnimatePresence>
        {currentLb && lightboxIdx !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLightboxIdx(null)}
            className="fixed inset-0 z-50 bg-black/88 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <div ref={lightboxRef} onClick={(e) => e.stopPropagation()} className="relative max-w-4xl w-full text-center text-white">
              <button onClick={() => setLightboxIdx(null)} className="absolute -top-12 right-0 h-10 w-10 rounded-full bg-white/15 flex items-center justify-center cursor-pointer"><X className="h-5 w-5" /></button>
              {filtered.length > 1 && (
                <>
                  <button onClick={() => setLightboxIdx((lightboxIdx - 1 + filtered.length) % filtered.length)} className="absolute left-2 top-1/2 -translate-y-1/2 h-10 w-10 rounded-full bg-black/60 flex items-center justify-center cursor-pointer"><ChevronLeft /></button>
                  <button onClick={() => setLightboxIdx((lightboxIdx + 1) % filtered.length)} className="absolute right-2 top-1/2 -translate-y-1/2 h-10 w-10 rounded-full bg-black/60 flex items-center justify-center cursor-pointer"><ChevronRight /></button>
                </>
              )}
              {currentLb.type === "video" ? (
                <video src={currentLb.src} controls autoPlay className="w-full max-h-[74vh] rounded-2xl bg-black" />
              ) : (
                <img src={currentLb.src} alt={currentLb.title} className="max-h-[74vh] mx-auto rounded-2xl" />
              )}
              <div className="mt-3 font-bold">{currentLb.title}</div>
              <div className="text-xs text-white/70">{currentLb.subtitle}</div>
              <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
                <button type="button" onClick={() => handleCopyLink(currentLb.src)} className="inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold bg-white/15 hover:bg-white/25 cursor-pointer">
                  <Copy className="h-3.5 w-3.5" /> Copy Link
                </button>
                <button type="button" onClick={() => handleShare(currentLb)} className="inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold bg-white/15 hover:bg-white/25 cursor-pointer">
                  <Share2 className="h-3.5 w-3.5" /> Share
                </button>
                <button type="button" onClick={() => handleLike(currentLb.id)} disabled={likedItems.includes(currentLb.id)} className="inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold bg-white/15 hover:bg-white/25 disabled:opacity-60 cursor-pointer">
                  <ThumbsUp className="h-3.5 w-3.5" /> {mediaLikes[currentLb.id] ?? currentLb.likes ?? 0}
                </button>
                <button type="button" onClick={() => lightboxRef.current?.requestFullscreen?.()} className="inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold bg-white/15 hover:bg-white/25 cursor-pointer">
                  <Maximize className="h-3.5 w-3.5" /> Fullscreen
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
