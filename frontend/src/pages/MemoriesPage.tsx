import React, { useEffect, useState } from "react";
import { Award, BarChart3, Heart, MessageSquarePlus, Music, Share2, Sparkles, Trophy } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import heroReunionImg from "../assets/hero-reunion.jpg";
import { useReunion } from "../contexts/ReunionContext";
import { Reveal } from "../components/MotionPrimitives";
import { apiUrl } from "../services/api";

interface PollOption {
  id: string;
  label: string;
  votes: number;
}
interface Poll {
  id: string;
  question: string;
  options: PollOption[];
}

const QUIZ_QUESTIONS = [
  {
    q: "What year did our ReConnect batch finish together?",
    options: ["2019", "2020", "2021", "2022"],
    answer: 2
  },
  {
    q: "Where is ReConnect-21 Friends Meetup happening?",
    options: ["Beach Resort", "Rock View Farm House", "City Mall", "Airport Hotel"],
    answer: 1
  },
  {
    q: "What is our reunion tagline?",
    options: ["Best Batch Ever", "Once Classmates, Forever Connected.", "Back to School", "Forever Young"],
    answer: 1
  }
];

export default function MemoriesPage() {
  const { memories, media, loading, addMemory, likeMemory, showToast } = useReunion();
  const location = useLocation();
  const [form, setForm] = useState({ author: "", tag: "Friendship Wish", message: "" });
  const [submitting, setSubmitting] = useState(false);

  const [polls, setPolls] = useState<Poll[]>([]);
  const [pollError, setPollError] = useState("");
  const [votedPolls, setVotedPolls] = useState<Record<string, string>>(() => {
    try {
      return JSON.parse(localStorage.getItem("rc21_voted_polls") || "{}");
    } catch {
      return {};
    }
  });
  const [likedMemoryIds, setLikedMemoryIds] = useState<string[]>(() => {
    try {
      return JSON.parse(localStorage.getItem("rc21_liked_memories") || "[]");
    } catch {
      return [];
    }
  });
  const [quizIdx, setQuizIdx] = useState(0);
  const [quizScore, setQuizScore] = useState(0);
  const [quizDone, setQuizDone] = useState(false);

  const voterToken = (() => {
    let t = localStorage.getItem("rc21_voter_token");
    if (!t) {
      t = `v-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
      localStorage.setItem("rc21_voter_token", t);
    }
    return t;
  })();

  useEffect(() => {
    fetch(apiUrl("/api/polls"))
      .then((r) => {
        const ct = r.headers.get("content-type") || "";
        return ct.includes("application/json") ? r.json() : [];
      })
      .then((d) => {
        if (Array.isArray(d)) setPolls(d);
        else setPollError("Polls are unavailable right now.");
      })
      .catch(() => setPollError("Could not load polls. Please try again later."));
  }, []);

  useEffect(() => {
    const nomination = new URLSearchParams(location.search).get("nominate");
    const allowedAwards = ["Best Storyteller", "Always Late", "Meme Legend", "Dance Floor Star", "Most Energetic", "Best Dressed", "Friendship Forever"];
    if (!nomination || !allowedAwards.includes(nomination)) return;
    setForm((current) => ({ ...current, tag: `Award Nomination: ${nomination}` }));
    window.setTimeout(() => document.getElementById("friendship-wall-form")?.scrollIntoView({ behavior: "smooth", block: "center" }), 100);
  }, [location.search]);

  const handleVote = async (pollId: string, optionId: string) => {
    if (votedPolls[pollId]) {
      showToast("You have already voted in this poll on this browser.");
      return;
    }
    try {
      const res = await fetch(apiUrl(`/api/polls/${pollId}/vote`), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ optionId, voterToken })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not record vote.");
      const next = { ...votedPolls, [pollId]: optionId };
      setVotedPolls(next);
      localStorage.setItem("rc21_voted_polls", JSON.stringify(next));
      setPolls((prev) => prev.map((p) => (p.id === pollId ? data : p)));
      showToast("Vote recorded! Thanks for participating.");
    } catch (error) {
      showToast(error instanceof Error ? error.message : "Could not record vote.");
    }
  };

  const handleAnswer = (optIdx: number) => {
    if (optIdx === QUIZ_QUESTIONS[quizIdx].answer) setQuizScore((s) => s + 1);
    if (quizIdx + 1 >= QUIZ_QUESTIONS.length) setQuizDone(true);
    else setQuizIdx((i) => i + 1);
  };

  const handleShare = async () => {
    const text = "ReConnect-21 Friends Meetup — Sunday, 17 January 2027 at Rock View Farm House! Once Classmates, Forever Connected.";
    try {
      if (navigator.share) await navigator.share({ title: "ReConnect-21", text, url: window.location.origin });
      else {
        await navigator.clipboard.writeText(`${text} ${window.location.origin}`);
        showToast("Reunion link copied!");
      }
    } catch {}
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.author.trim() || !form.message.trim()) return;
    setSubmitting(true);
    try {
      await addMemory(form);
      setForm({ author: "", tag: "Friendship Wish", message: "" });
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Could not post memory.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleLike = async (id: string) => {
    if (likedMemoryIds.includes(id)) {
      showToast("You have already liked this post on this browser.");
      return;
    }
    try {
      await likeMemory(id);
      const next = [...likedMemoryIds, id];
      setLikedMemoryIds(next);
      localStorage.setItem("rc21_liked_memories", JSON.stringify(next));
    } catch (error) {
      showToast(error instanceof Error ? error.message : "Could not like this post.");
    }
  };

  const selectAward = (award: string) => {
    setForm((current) => ({ ...current, tag: award }));
    document.getElementById("friendship-wall-form")?.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  const approvedPhotos = media.filter((m) => m.type === "photo");
  const memoryOfDay = approvedPhotos.length ? approvedPhotos[0] : null;

  return (
    <div className="pt-28 pb-12 mx-auto max-w-[1180px] px-4 sm:px-6 space-y-10">
      <Reveal>
        <div className="text-center max-w-2xl mx-auto">
          <span className="text-xs font-bold uppercase tracking-[0.2em] text-primary-theme">
            Memories &amp; Interactive Hub
          </span>
          <h1 className="font-editorial text-4xl sm:text-5xl font-bold mt-2">
            Different Journeys.<br />One Beautiful Friendship.
          </h1>
          <div className="mt-4 flex flex-wrap justify-center gap-2.5">
            <button onClick={handleShare} className="inline-flex items-center gap-2 rounded-full px-5 py-2 text-xs font-bold btn-outline-theme cursor-pointer">
              <Share2 className="h-3.5 w-3.5 text-primary-theme" /> Share Reunion
            </button>
            <Link to="/pass" className="inline-flex items-center gap-2 rounded-full px-5 py-2 text-xs font-bold btn-primary-theme">
              <Sparkles className="h-3.5 w-3.5" /> Digital Reunion Pass
            </Link>
          </div>
        </div>
      </Reveal>

      {/* Memory of the Day + Event Polls */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Reveal>
          <div className="theme-surface rounded-3xl p-6 h-full space-y-4">
            <div className="flex items-center gap-2 text-sm font-bold text-primary-theme">
              <Sparkles className="h-4 w-4" /> Memory of the Day
            </div>
            <div className="rounded-2xl overflow-hidden aspect-[16/10] bg-black/10">
              <img src={memoryOfDay ? apiUrl(memoryOfDay.src) : heroReunionImg} alt={memoryOfDay ? memoryOfDay.title : "Class of 2021 sunset"} className="w-full h-full object-cover" />
            </div>
            <div>
              <div className="font-bold">{memoryOfDay ? memoryOfDay.title : "Class of 2021 — Back Together Soon"}</div>
              <p className="text-xs mt-0.5" style={{ color: "var(--text-muted)" }}>
                {memoryOfDay ? memoryOfDay.subtitle : "Submit your approved school memories in the Gallery page!"}
              </p>
            </div>
          </div>
        </Reveal>

        <Reveal delay={0.06}>
          <div className="theme-surface rounded-3xl p-6 h-full space-y-4">
            <div className="flex items-center gap-2 text-sm font-bold text-primary-theme">
              <BarChart3 className="h-4 w-4" /> Event Polls
            </div>
            {polls.map((poll) => {
              const totalVotes = poll.options.reduce((s, o) => s + Number(o.votes || 0), 0);
              const alreadyVoted = Boolean(votedPolls[poll.id]);
              return (
                <div key={poll.id} className="space-y-2.5">
                  <h3 className="font-bold text-base">{poll.question}</h3>
                  {alreadyVoted && <p className="text-xs text-primary-theme">Your vote has been recorded.</p>}
                  {poll.options.map((opt) => {
                    const pct = totalVotes > 0 ? Math.round((opt.votes / totalVotes) * 100) : 0;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => handleVote(poll.id, opt.id)}
                        disabled={alreadyVoted}
                        className="w-full text-left rounded-xl p-3 border relative overflow-hidden cursor-pointer transition-transform hover:scale-[1.01] disabled:cursor-default disabled:hover:scale-100"
                        style={{ background: "var(--bg-soft)", borderColor: "var(--border)" }}
                      >
                        <div className="absolute inset-y-0 left-0 opacity-20 transition-all" style={{ width: `${pct}%`, background: "var(--primary)" }} />
                        <div className="relative flex justify-between text-xs font-semibold">
                          <span>{opt.label}</span>
                          <span>{opt.votes} ({pct}%)</span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              );
            })}
            {pollError && <p role="status" className="text-sm text-rose-600">{pollError}</p>}
            {!polls.length && !pollError && <p className="text-sm" style={{ color: "var(--text-muted)" }}>No active polls yet. Check back soon.</p>}
          </div>
        </Reveal>
      </div>

      {/* Friendship Quiz + Music Corner & Awards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Reveal>
          <div className="theme-surface rounded-3xl p-6 h-full space-y-4">
            <div className="flex items-center gap-2 text-sm font-bold text-primary-theme">
              <Trophy className="h-4 w-4" /> ReConnect Friendship Quiz
            </div>
            {quizDone ? (
              <div className="text-center py-6 space-y-3">
                <div className="text-3xl font-extrabold text-primary-theme">{quizScore} / {QUIZ_QUESTIONS.length}</div>
                <p className="text-sm" style={{ color: "var(--text-secondary)" }}>Great memory! See you at Rock View Farm House.</p>
                <button onClick={() => { setQuizIdx(0); setQuizScore(0); setQuizDone(false); }} className="rounded-full px-5 py-2 text-xs font-bold btn-outline-theme cursor-pointer">
                  Play Again
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="text-xs font-semibold" style={{ color: "var(--text-muted)" }}>Question {quizIdx + 1} of {QUIZ_QUESTIONS.length}</div>
                <h3 className="font-bold text-base">{QUIZ_QUESTIONS[quizIdx].q}</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {QUIZ_QUESTIONS[quizIdx].options.map((opt, idx) => (
                    <button key={opt} onClick={() => handleAnswer(idx)} className="rounded-xl p-3 text-xs font-semibold border text-left cursor-pointer hover:border-emerald-600" style={{ background: "var(--bg-soft)", borderColor: "var(--border)" }}>
                      {opt}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </Reveal>

        <Reveal delay={0.06}>
          <div className="theme-surface rounded-3xl p-6 h-full space-y-4">
            <div className="flex items-center gap-2 text-sm font-bold text-primary-theme">
              <Music className="h-4 w-4" /> Music Corner &amp; Friendship Awards
            </div>
            <p className="text-xs leading-relaxed" style={{ color: "var(--text-secondary)" }}>
              Drop your favorite bonfire song requests on the Friendship Wall below so we can build the official reunion playlist!
            </p>
            <div className="grid grid-cols-2 gap-2.5">
              {["Best Storyteller", "Always Late", "Meme Legend", "Dance Floor Star"].map((award) => (
                <button
                  key={award}
                  type="button"
                  onClick={() => selectAward(`Award Nomination: ${award}`)}
                  className="rounded-xl p-3 border flex items-center gap-2 text-xs font-semibold cursor-pointer hover:scale-[1.02] transition-transform text-left"
                  style={{ background: "var(--bg-soft)", borderColor: "var(--border)", color: "var(--text)" }}
                >
                  <Award className="h-4 w-4 text-amber-500 shrink-0" />
                  <span>{award}</span>
                </button>
              ))}
            </div>
          </div>
        </Reveal>
      </div>

      {/* Friendship Wall Submission */}
      <Reveal>
        <form id="friendship-wall-form" onSubmit={handleSubmit} className="theme-surface rounded-3xl p-6 sm:p-7 space-y-4 max-w-2xl mx-auto">
          <div className="flex items-center gap-2 font-bold text-base">
            <MessageSquarePlus className="h-5 w-5 text-primary-theme" />
            <span>Digital Friendship Wall &amp; Guestbook</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input required value={form.author} onChange={(e) => setForm({ ...form, author: e.target.value })} placeholder="Your name" className="w-full rounded-xl px-4 py-2.5 text-sm border outline-none" style={{ background: "var(--bg-soft)", borderColor: "var(--border)", color: "var(--text)" }} />
            <select value={form.tag} onChange={(e) => setForm({ ...form, tag: e.target.value })} className="w-full rounded-xl px-4 py-2.5 text-sm border outline-none" style={{ background: "var(--bg-soft)", borderColor: "var(--border)", color: "var(--text)" }}>
              <option>Friendship Wish</option>
              <option>School Memory</option>
              <option>Funny Moment</option>
              <option>Song Request</option>
              <option>Thank You Note</option>
              {form.tag.startsWith("Award Nomination:") && <option>{form.tag}</option>}
            </select>
          </div>
          <textarea required rows={3} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} placeholder="Share a wish, school memory, or song request..." className="w-full rounded-xl px-4 py-3 text-sm border outline-none" style={{ background: "var(--bg-soft)", borderColor: "var(--border)", color: "var(--text)" }} />
          {form.tag.startsWith("Award Nomination:") && <p className="text-xs" style={{ color: "var(--text-muted)" }}>Include the classmate&apos;s name and why you are nominating them. Submissions are reviewed before publication.</p>}
          <button type="submit" disabled={submitting} className="rounded-full px-6 py-2.5 text-sm font-semibold btn-primary-theme cursor-pointer">
            {submitting ? "Posting..." : "Post to Friendship Wall"}
          </button>
        </form>
      </Reveal>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5" aria-label="Loading Friendship Wall posts">
          {[0, 1, 2].map((item) => <div key={item} className="theme-surface rounded-3xl p-6 h-44 animate-pulse" />)}
        </div>
      ) : memories.length ? (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {memories.map((m) => (
          <div key={m.id} className="theme-surface rounded-3xl p-6 flex flex-col justify-between gap-4">
            <div>
              <div className="flex items-center justify-between gap-2 mb-3">
                <strong className="text-sm">{m.author}</strong>
                <span className="text-[11px] font-bold rounded-full px-2.5 py-0.5" style={{ background: "var(--primary-soft)", color: "var(--primary)" }}>{m.tag}</span>
              </div>
              <p className="text-sm leading-relaxed" style={{ color: "var(--text-secondary)" }}>{m.message}</p>
            </div>
            <div className="flex items-center justify-between text-xs pt-3 border-t" style={{ borderColor: "var(--border)", color: "var(--text-muted)" }}>
              <span>{m.time}</span>
              <button type="button" onClick={() => handleLike(m.id)} disabled={likedMemoryIds.includes(m.id)} aria-label={`Like memory by ${m.author}`} className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 border font-semibold cursor-pointer disabled:cursor-default" style={{ background: "var(--bg-soft)", borderColor: "var(--border)", color: "var(--text)" }}>
                <Heart className={`h-3.5 w-3.5 ${likedMemoryIds.includes(m.id) ? "fill-rose-500 text-rose-500" : "text-rose-500"}`} /> {m.likes}
              </button>
            </div>
          </div>
        ))}
      </div>
      ) : (
        <div className="theme-surface rounded-3xl p-8 text-center">
          <Heart className="h-9 w-9 mx-auto text-primary-theme" />
          <h2 className="font-bold mt-3">The Friendship Wall is waiting for its first post</h2>
          <p className="text-sm mt-1" style={{ color: "var(--text-muted)" }}>Share a note above. Posts appear here after organizer approval.</p>
        </div>
      )}
    </div>
  );
}
