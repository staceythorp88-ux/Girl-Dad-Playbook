import { useState, useEffect, useCallback } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ALL_PLAYS, CATEGORIES, AGE_RANGES, getDailyPlay, ageMatch } from "@/data/plays";

type Play = typeof ALL_PLAYS[0];

const catHex = (cat: string) => CATEGORIES[cat as keyof typeof CATEGORIES]?.hex ?? "#0f1e35";
const catLabel = (cat: string) => CATEGORIES[cat as keyof typeof CATEGORIES]?.label ?? cat;
const REMINDER_TIMES = ["6:00 AM","7:00 AM","8:00 AM","9:00 AM","12:00 PM","3:00 PM","5:00 PM","6:00 PM","7:00 PM","8:00 PM","9:00 PM"];
const AVATAR_EMOJIS = ["🌸","⭐","🦋","🌈","🎀","🌙"];
const AVATAR_COLORS = ["rgba(245,192,72,.2)","rgba(91,141,217,.2)","rgba(224,108,90,.2)","rgba(139,171,142,.2)","rgba(155,107,181,.2)","rgba(232,160,32,.2)"];
const today = new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" });

function ld<T>(key: string, fb: T): T {
  try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : fb; } catch { return fb; }
}
function sv(key: string, val: unknown) {
  try { localStorage.setItem(key, JSON.stringify(val)); } catch {}
}

interface Kid { id: string; name: string; age: number; ageRange: string; streak: number; }
interface Reminders { dailyOn: boolean; time: string; Mon: boolean; Tue: boolean; Wed: boolean; Thu: boolean; Fri: boolean; Sat: boolean; Sun: boolean; }

/* ── Onboarding ── */
function Onboarding({ onFinish }: { onFinish: (age: string) => void }) {
  const [sel, setSel] = useState<string | null>(null);
  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center p-8 text-center"
      style={{ background: "#0f1e35" }}>
      <div style={{ fontSize: 56, marginBottom: 18 }}>🏈</div>
      <h1 className="font-display text-4xl font-black text-white leading-tight mb-3">
        The <em className="not-italic" style={{ color: "#f5c048" }}>GirlDad</em><br />Playbook
      </h1>
      <p className="text-sm leading-relaxed max-w-xs mb-8" style={{ color: "rgba(255,255,255,.55)" }}>
        Daily confidence-building plays for dads and daughters. How old is your daughter?
      </p>
      <div className="grid grid-cols-2 gap-3 w-full max-w-xs mb-7">
        {AGE_RANGES.filter(r => r.id !== "all").map(r => (
          <button key={r.id} data-testid={`onboard-age-${r.id}`}
            onClick={() => setSel(r.id)}
            className="py-4 rounded-2xl text-sm font-semibold border-2 transition-all"
            style={{
              borderColor: sel === r.id ? "#e8a020" : "rgba(255,255,255,.12)",
              background: sel === r.id ? "rgba(232,160,32,.15)" : "transparent",
              color: sel === r.id ? "#f5c048" : "rgba(255,255,255,.65)"
            }}>
            {r.label}
          </button>
        ))}
      </div>
      <button data-testid="onboard-cta" disabled={!sel}
        onClick={() => onFinish(sel!)}
        className="w-full max-w-xs py-4 rounded-2xl text-base font-extrabold transition-opacity disabled:opacity-40"
        style={{ background: "linear-gradient(135deg, #e8a020, #f5c048)", color: "#0f1e35" }}>
        Start Playing →
      </button>
      <button onClick={() => onFinish("all")}
        className="mt-4 text-xs border-none bg-transparent cursor-pointer py-2 px-4"
        style={{ color: "rgba(255,255,255,.3)" }}>
        Skip for now
      </button>
    </div>
  );
}

/* ── Play Mini Card ── */
function PlayMiniCard({ play, isCompleted, isLocked, onOpen, onUpgrade }: {
  play: Play; isCompleted: boolean; isLocked: boolean; onOpen: () => void; onUpgrade: () => void;
}) {
  const hex = catHex(play.cat);
  return (
    <div data-testid={`play-card-${play.id}`}
      onClick={isLocked ? onUpgrade : onOpen}
      className="relative rounded-2xl p-4 cursor-pointer transition-all"
      style={{
        background: "#fff",
        boxShadow: "0 2px 10px rgba(15,30,53,.06)",
        border: "1.5px solid transparent",
        opacity: isLocked ? 0.8 : 1
      }}
      onMouseEnter={e => !isLocked && ((e.currentTarget as HTMLElement).style.borderColor = "#f5c048")}
      onMouseLeave={e => ((e.currentTarget as HTMLElement).style.borderColor = "transparent")}>
      <div style={{ fontSize: 24, marginBottom: 7 }}>{play.emoji}</div>
      <div className="text-xs font-bold uppercase tracking-widest mb-1" style={{ color: hex, letterSpacing: "1.5px" }}>
        {catLabel(play.cat)}
      </div>
      <div className="font-display font-bold leading-snug mb-1" style={{ fontSize: 13.5, color: "#0f1e35" }}>
        {play.title}
      </div>
      <div className="text-xs leading-snug mt-1" style={{ color: "#7a8599" }}>{play.say}</div>
      {isCompleted && !isLocked && (
        <div className="absolute top-2.5 right-2.5 w-5 h-5 rounded-full flex items-center justify-center text-white" style={{ background: "#8bab8e", fontSize: 9 }}>✓</div>
      )}
      {isLocked && (
        <div className="absolute inset-0 rounded-2xl flex items-center justify-center" style={{ background: "rgba(253,246,236,.88)", backdropFilter: "blur(2px)", fontSize: 20 }}>
          🔒
        </div>
      )}
    </div>
  );
}

/* ── Today Card ── */
function TodayCard({ play, isCompleted, onOpen, onComplete }: {
  play: Play; isCompleted: boolean; onOpen: () => void; onComplete: () => void;
}) {
  return (
    <div data-testid="today-card"
      onClick={onOpen}
      className="mx-3.5 my-4 rounded-2xl overflow-hidden cursor-pointer transition-transform hover:-translate-y-0.5"
      style={{ background: "#0f1e35", boxShadow: "0 16px 48px rgba(15,30,53,.18)" }}>
      <div className="relative px-5 pt-6 pb-5 overflow-hidden">
        <div className="absolute -top-12 -right-12 w-44 h-44 rounded-full pointer-events-none"
          style={{ background: "radial-gradient(circle, rgba(232,160,32,.1) 0%, transparent 70%)" }} />
        <div className="text-xs font-bold uppercase tracking-widest mb-2" style={{ color: "#e8a020", letterSpacing: "2.5px" }}>TODAY'S PLAY</div>
        <div style={{ fontSize: 38, display: "block", marginBottom: 10 }}>{play.emoji}</div>
        <div className="font-display font-black text-white leading-tight mb-2" style={{ fontSize: 24 }}>{play.title}</div>
        <span className="text-xs font-semibold px-2.5 py-1 rounded-full inline-block mb-4" style={{ background: `${catHex(play.cat)}33`, color: catHex(play.cat) }}>
          {catLabel(play.cat)}
        </span>
        <div className="rounded-xl px-4 py-3 mb-2" style={{ background: "rgba(255,255,255,.07)" }}>
          <div className="text-xs font-bold uppercase tracking-widest mb-1" style={{ color: "#e8a020", letterSpacing: "1.5px" }}>SAY THIS</div>
          <p className="font-serif leading-relaxed text-sm text-white">"{play.say}"</p>
        </div>
        <div className="rounded-xl px-4 py-3" style={{ background: "rgba(255,255,255,.05)" }}>
          <div className="text-xs font-bold uppercase tracking-widest mb-1" style={{ color: "#e8a020", letterSpacing: "1.5px" }}>DO THIS</div>
          <p className="font-serif text-sm leading-relaxed" style={{ color: "rgba(255,255,255,.7)" }}>{play.doThis}</p>
        </div>
      </div>
      <div className="flex items-center justify-between gap-3 px-5 py-3.5" style={{ background: "rgba(255,255,255,.04)", borderTop: "1px solid rgba(255,255,255,.07)" }}>
        <div className="flex-1 min-w-0">
          <div className="text-xs font-bold uppercase tracking-widest mb-1" style={{ color: "#e8a020", letterSpacing: "1.5px" }}>WHY IT WORKS</div>
          <p className="font-serif italic text-xs leading-snug" style={{ color: "rgba(255,255,255,.5)" }}>{play.why}</p>
        </div>
        <button data-testid="today-complete-btn"
          onClick={e => { e.stopPropagation(); onComplete(); }}
          className="flex-shrink-0 px-4 py-2.5 rounded-xl text-xs font-bold transition-all hover:scale-105"
          style={{ background: isCompleted ? "#8bab8e" : "#e8a020", color: isCompleted ? "#fff" : "#0f1e35" }}>
          {isCompleted ? "✓ Done!" : "Let's Play"}
        </button>
      </div>
    </div>
  );
}

/* ── Play Detail Modal ── */
function PlayDetailModal({ play, isSaved, isCompleted, onClose, onSave, onComplete }: {
  play: Play; isSaved: boolean; isCompleted: boolean; onClose: () => void; onSave: () => void; onComplete: () => void;
}) {
  const hex = catHex(play.cat);
  return (
    <motion.div className="fixed inset-0 z-50 flex items-end justify-center"
      style={{ background: "rgba(8,14,24,.78)", backdropFilter: "blur(6px)" }}
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      onClick={e => e.target === e.currentTarget && onClose()}>
      <motion.div className="w-full max-w-[430px] overflow-y-auto rounded-t-3xl"
        style={{ background: "#fdf6ec", maxHeight: "93vh" }}
        initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }}
        transition={{ type: "spring", damping: 28, stiffness: 280 }}>
        <div className="w-9 h-1 rounded-full mx-auto mt-3" style={{ background: "rgba(0,0,0,.12)" }} />
        <div className="px-5 pt-5 pb-6" style={{ background: "#0f1e35" }}>
          <button onClick={onClose}
            className="w-9 h-9 rounded-full flex items-center justify-center text-white border-none cursor-pointer mb-4"
            style={{ background: "rgba(255,255,255,.1)", fontSize: 16 }}>←</button>
          <div style={{ fontSize: 44, display: "block", marginBottom: 10 }}>{play.emoji}</div>
          <h2 className="font-display font-black text-white leading-tight" style={{ fontSize: 26 }}>{play.title}</h2>
          <div className="flex gap-2 mt-2">
            <span className="text-xs font-semibold px-2.5 py-1 rounded-full" style={{ background: `${hex}22`, color: hex }}>{catLabel(play.cat)}</span>
          </div>
        </div>
        <div className="px-5 py-6">
          <div className="rounded-2xl p-4 mb-3 font-serif" style={{ background: "#0f1e35" }}>
            <div className="text-xs font-bold uppercase tracking-widest mb-2" style={{ color: "#e8a020", letterSpacing: "1.5px" }}>SAY THIS</div>
            <p className="text-white leading-relaxed" style={{ fontSize: 15 }}>"{play.say}"</p>
          </div>
          <div className="rounded-2xl p-4 mb-3" style={{ background: "#f0e6d3" }}>
            <div className="text-xs font-bold uppercase tracking-widest mb-2" style={{ color: "#7a8599", letterSpacing: "1.5px" }}>DO THIS</div>
            <p className="font-serif leading-relaxed" style={{ color: "#1a2f4a", fontSize: 14 }}>{play.doThis}</p>
          </div>
          <div className="rounded-xl p-4 mb-6 font-serif italic leading-relaxed"
            style={{ background: "#f0e6d3", color: "#1a2f4a", borderLeft: "3px solid #e8a020", fontSize: 13.5 }}>
            <div className="text-xs font-bold uppercase tracking-widest mb-2 not-italic" style={{ color: "#7a8599", letterSpacing: "1.5px" }}>WHY IT WORKS</div>
            {play.why}
          </div>
          <div className="flex gap-2.5">
            <button data-testid="detail-save-btn" onClick={onSave}
              className="flex-1 border-2 rounded-2xl py-3.5 text-sm font-semibold cursor-pointer transition-all"
              style={{ borderColor: isSaved ? "#8bab8e" : "#0f1e35", color: isSaved ? "#8bab8e" : "#0f1e35", background: "transparent" }}>
              {isSaved ? "✓ Saved" : "☆ Save"}
            </button>
            <button data-testid="detail-complete-btn" onClick={onComplete}
              className="flex-[2] border-none rounded-2xl py-3.5 text-sm font-bold cursor-pointer transition-all text-white"
              style={{ background: isCompleted ? "#e8a020" : "#8bab8e", color: isCompleted ? "#0f1e35" : "#fff" }}>
              {isCompleted ? "✓ Completed!" : "Mark Complete"}
            </button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

/* ── Paywall Modal ── */
function PaywallModal({ onClose, onSubscribe }: { onClose: () => void; onSubscribe: () => void }) {
  const [plan, setPlan] = useState<"annual" | "monthly">("annual");
  const features: [string, string, string][] = [
    ["⚡", "Unlimited daily plays", "No cap — run any play, any time"],
    ["🗂️", "All 30 plays", "Say This, Ask This & Do This — every age group"],
    ["👧", "Multiple kids", "Separate profiles, streaks & saves per child"],
    ["🔔", "Smart reminders", "Custom time per kid and day of week"],
    ["📅", "Play history & streaks", "See your connection-building grow over time"],
  ];
  return (
    <motion.div className="fixed inset-0 z-50 flex items-end justify-center"
      style={{ background: "rgba(8,14,24,.78)", backdropFilter: "blur(6px)" }}
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      onClick={e => e.target === e.currentTarget && onClose()}>
      <motion.div data-testid="paywall-modal"
        className="w-full max-w-[430px] overflow-y-auto rounded-t-3xl"
        style={{ background: "#fdf6ec", maxHeight: "93vh" }}
        initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }}
        transition={{ type: "spring", damping: 28, stiffness: 280 }}>
        <div className="w-9 h-1 rounded-full mx-auto mt-3" style={{ background: "rgba(0,0,0,.12)" }} />
        <div className="relative text-center overflow-hidden px-6 pt-8 pb-14 rounded-t-3xl"
          style={{ background: "linear-gradient(160deg, #0f1e35 0%, #243d5e 100%)" }}>
          <div style={{ fontSize: 32, marginBottom: 12 }}>⭐️</div>
          <h2 className="font-display font-black text-white leading-tight" style={{ fontSize: 26 }}>
            Unlock the full <em className="not-italic" style={{ color: "#f5c048" }}>Playbook</em>
          </h2>
          <p className="text-xs mt-1.5" style={{ color: "rgba(255,255,255,.55)" }}>Everything a GirlDad needs to show up every single day</p>
          <div className="absolute -bottom-10 left-1/2 -translate-x-1/2 w-52 h-20 rounded-full" style={{ background: "#fdf6ec" }} />
        </div>
        <div className="px-5 pt-10 pb-2">
          <ul className="flex flex-col gap-3 mb-6">
            {features.map(([icon, title, sub]) => (
              <li key={title} className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: "#0f1e35", fontSize: 16 }}>{icon}</div>
                <div>
                  <div className="font-semibold text-sm" style={{ color: "#0f1e35" }}>{title}</div>
                  <div className="text-xs mt-0.5 leading-snug" style={{ color: "#7a8599" }}>{sub}</div>
                </div>
              </li>
            ))}
          </ul>
          <div className="flex gap-2.5 mb-3.5">
            {(["annual", "monthly"] as const).map(p => (
              <div key={p} onClick={() => setPlan(p)}
                data-testid={`plan-${p}`}
                className="relative flex-1 rounded-2xl p-3.5 text-center cursor-pointer transition-all border-2"
                style={{ borderColor: plan === p ? "#0f1e35" : "#e4d5be", background: plan === p ? "#0f1e35" : "transparent", color: plan === p ? "#fff" : "#0f1e35" }}>
                {p === "annual" && (
                  <div className="absolute -top-2.5 left-1/2 -translate-x-1/2 text-xs font-black px-2 py-0.5 rounded-full whitespace-nowrap"
                    style={{ background: "#e8a020", color: "#0f1e35", letterSpacing: "1px", fontSize: 8.5 }}>BEST VALUE</div>
                )}
                <div className="text-xs font-bold mb-0.5 capitalize">{p}</div>
                <div className="font-display font-black" style={{ fontSize: 22 }}>
                  {p === "annual" ? "$4" : "$6.99"}
                  {p === "annual" && <small style={{ fontSize: 13 }}>/mo</small>}
                </div>
                <div className="text-xs opacity-55">{p === "annual" ? "$47.99 billed yearly" : "per month"}</div>
              </div>
            ))}
          </div>
          <button data-testid="paywall-cta" onClick={onSubscribe}
            className="w-full border-none rounded-2xl py-4 text-base font-bold cursor-pointer transition-all hover:-translate-y-0.5"
            style={{ background: "linear-gradient(135deg, #e8a020, #f5c048)", color: "#0f1e35", letterSpacing: ".3px" }}>
            Start 7-Day Free Trial →
          </button>
          <div className="text-center mt-2 text-xs" style={{ color: "#7a8599" }}>Cancel anytime · No charge during trial</div>
          <button onClick={onClose}
            className="w-full border-none bg-transparent cursor-pointer py-3 text-xs mt-1"
            style={{ color: "#7a8599" }}>Maybe later</button>
        </div>
      </motion.div>
    </motion.div>
  );
}

/* ── Home Tab ── */
function HomeTab({ isPremium, ageFilter, completed, saved, onComplete, onSave, onUpgrade }: {
  isPremium: boolean; ageFilter: string; completed: Set<string>; saved: Set<string>;
  onComplete: (id: string) => void; onSave: (id: string) => void; onUpgrade: () => void;
}) {
  const [detail, setDetail] = useState<Play | null>(null);
  const [activeCat, setActiveCat] = useState("all");
  const daily = getDailyPlay(ageFilter);

  const allCats = [{ id: "all", label: "All Plays", hex: "#0f1e35" }, ...Object.entries(CATEGORIES).map(([id, c]) => ({ id, label: c.label, hex: c.hex }))];
  const library = ALL_PLAYS.filter(p => {
    const catOk = activeCat === "all" || p.cat === activeCat;
    const ageOk = ageMatch(p, ageFilter);
    return catOk && ageOk && p.id !== daily.id;
  });

  return (
    <>
      <TodayCard play={daily} isCompleted={completed.has(daily.id)} onOpen={() => setDetail(daily)} onComplete={() => onComplete(daily.id)} />

      {!isPremium && (
        <div data-testid="upgrade-banner" onClick={onUpgrade}
          className="mx-3.5 mb-4 flex items-center gap-3.5 p-4 rounded-2xl cursor-pointer transition-all hover:-translate-y-0.5"
          style={{ background: "linear-gradient(135deg, #0f1e35 0%, #243d5e 100%)", boxShadow: "0 4px 24px rgba(15,30,53,.1)" }}>
          <div style={{ fontSize: 28 }}>⭐</div>
          <div className="flex-1">
            <div className="text-sm font-bold text-white">Unlock all {ALL_PLAYS.length} plays</div>
            <div className="text-xs mt-0.5" style={{ color: "rgba(255,255,255,.55)" }}>Categories, multi-kid profiles & smart reminders</div>
          </div>
          <div style={{ color: "#f5c048", fontSize: 20 }}>›</div>
        </div>
      )}

      <div className="flex items-center justify-between px-4 pb-2.5">
        <h2 className="font-display font-bold" style={{ fontSize: 17, color: "#0f1e35" }}>Play Library</h2>
        {isPremium && <span className="text-xs" style={{ color: "#7a8599" }}>{library.length} plays</span>}
      </div>

      {isPremium && (
        <div className="flex gap-1.5 px-3.5 pb-3.5 overflow-x-auto scrollbar-none" style={{ scrollbarWidth: "none" }}>
          {allCats.map(c => (
            <button key={c.id} onClick={() => setActiveCat(c.id)}
              className="flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap border-2 transition-all cursor-pointer"
              style={{
                borderColor: activeCat === c.id ? "#0f1e35" : "#f0e6d3",
                background: activeCat === c.id ? "#0f1e35" : "#f0e6d3",
                color: activeCat === c.id ? "#f5c048" : "#1a2f4a"
              }}>
              {c.label}
            </button>
          ))}
        </div>
      )}

      <div className="grid grid-cols-2 gap-2.5 px-3.5">
        {library.map((play, i) => {
          const isLocked = !isPremium && i >= 1;
          return (
            <PlayMiniCard key={play.id} play={play}
              isCompleted={completed.has(play.id)}
              isLocked={isLocked}
              onOpen={() => setDetail(play)}
              onUpgrade={onUpgrade} />
          );
        })}
      </div>
      <div className="h-8" />

      <AnimatePresence>
        {detail && (
          <PlayDetailModal play={detail}
            isSaved={saved.has(detail.id)}
            isCompleted={completed.has(detail.id)}
            onClose={() => setDetail(null)}
            onSave={() => onSave(detail.id)}
            onComplete={() => { onComplete(detail.id); setDetail(null); }} />
        )}
      </AnimatePresence>
    </>
  );
}

/* ── Saved Tab ── */
function SavedTab({ saved, completed, onComplete, onSave }: {
  saved: Set<string>; completed: Set<string>;
  onComplete: (id: string) => void; onSave: (id: string) => void;
}) {
  const [detail, setDetail] = useState<Play | null>(null);
  const plays = ALL_PLAYS.filter(p => saved.has(p.id));
  if (!plays.length) return (
    <div className="text-center px-6 py-16">
      <div style={{ fontSize: 48, marginBottom: 12 }}>📌</div>
      <h2 className="font-display font-bold text-xl mb-2" style={{ color: "#0f1e35" }}>No saved plays yet</h2>
      <p className="text-sm leading-relaxed" style={{ color: "#7a8599" }}>Tap Save on any play to build your personal collection.</p>
    </div>
  );
  return (
    <>
      <div className="h-4" />
      <div className="grid grid-cols-2 gap-2.5 px-3.5">
        {plays.map(play => (
          <PlayMiniCard key={play.id} play={play}
            isCompleted={completed.has(play.id)}
            isLocked={false}
            onOpen={() => setDetail(play)}
            onUpgrade={() => {}} />
        ))}
      </div>
      <div className="h-8" />
      <AnimatePresence>
        {detail && (
          <PlayDetailModal play={detail}
            isSaved={saved.has(detail.id)}
            isCompleted={completed.has(detail.id)}
            onClose={() => setDetail(null)}
            onSave={() => onSave(detail.id)}
            onComplete={() => { onComplete(detail.id); setDetail(null); }} />
        )}
      </AnimatePresence>
    </>
  );
}

/* ── Reminders Tab ── */
function RemindersTab({ isPremium, settings, onToggle, onUpgrade }: {
  isPremium: boolean; settings: Reminders;
  onToggle: (key: string, val?: string | boolean) => void; onUpgrade: () => void;
}) {
  const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"] as const;
  return (
    <div className="px-3.5 pt-4 space-y-3">
      <div className="bg-white rounded-2xl p-4" style={{ boxShadow: "0 2px 10px rgba(15,30,53,.06)" }}>
        <h3 className="font-display font-bold mb-0.5" style={{ fontSize: 15, color: "#0f1e35" }}>Daily Reminder</h3>
        <p className="text-xs mb-4" style={{ color: "#7a8599" }}>Get nudged to run today's play with your daughter.</p>
        <div className="flex items-center justify-between py-2.5 border-b" style={{ borderColor: "#f0e6d3" }}>
          <div>
            <div className="text-sm font-medium" style={{ color: "#0f1e35" }}>Enable daily reminder</div>
            <div className="text-xs mt-0.5" style={{ color: "#7a8599" }}>Push notification to your device</div>
          </div>
          <button data-testid="toggle-daily"
            onClick={() => onToggle("dailyOn")}
            className="w-11 h-6 rounded-full border-none cursor-pointer relative transition-colors flex-shrink-0"
            style={{ background: settings.dailyOn ? "#8bab8e" : "#d1d5db" }}>
            <span className="absolute top-0.5 w-5 h-5 rounded-full bg-white transition-all shadow-sm"
              style={{ left: settings.dailyOn ? "calc(100% - 22px)" : "2px" }} />
          </button>
        </div>
        <div className="flex items-center justify-between py-2.5">
          <div className="text-sm font-medium" style={{ color: "#0f1e35" }}>Reminder time</div>
          <select data-testid="reminder-time"
            value={settings.time}
            onChange={e => onToggle("time", e.target.value)}
            className="px-2.5 py-1.5 rounded-lg border text-xs cursor-pointer"
            style={{ borderColor: "#e4d5be", background: "#fdf6ec", color: "#0f1e35", fontFamily: "var(--app-font-sans)" }}>
            {REMINDER_TIMES.map(t => <option key={t}>{t}</option>)}
          </select>
        </div>
      </div>

      <div className="relative bg-white rounded-2xl p-4 overflow-hidden" style={{ boxShadow: "0 2px 10px rgba(15,30,53,.06)" }}>
        {!isPremium && (
          <div className="absolute inset-0 flex items-center justify-center z-10 cursor-pointer rounded-2xl"
            style={{ background: "rgba(253,246,236,.82)", backdropFilter: "blur(2px)" }}
            onClick={onUpgrade}>
            <div className="flex items-center gap-2 px-5 py-2 rounded-full font-bold text-sm"
              style={{ background: "#0f1e35", color: "#f5c048" }}>
              🔒 Premium Feature
            </div>
          </div>
        )}
        <h3 className="font-display font-bold mb-0.5" style={{ fontSize: 15, color: "#0f1e35" }}>Per-Day Reminders</h3>
        <p className="text-xs mb-3" style={{ color: "#7a8599" }}>Choose which days you want your reminder.</p>
        {days.map(day => (
          <div key={day} className="flex items-center justify-between py-2 border-b last:border-0" style={{ borderColor: "#f0e6d3" }}>
            <div className="text-sm font-medium" style={{ color: "#0f1e35" }}>{day}</div>
            <button onClick={() => isPremium && onToggle(day)}
              data-testid={`toggle-${day}`}
              className="w-11 h-6 rounded-full border-none cursor-pointer relative transition-colors flex-shrink-0"
              style={{ background: settings[day] ? "#8bab8e" : "#d1d5db" }}>
              <span className="absolute top-0.5 w-5 h-5 rounded-full bg-white transition-all shadow-sm"
                style={{ left: settings[day] ? "calc(100% - 22px)" : "2px" }} />
            </button>
          </div>
        ))}
      </div>
      <div className="h-6" />
    </div>
  );
}

/* ── Kids Tab ── */
function KidsTab({ isPremium, kids, activeKid, onSelectKid, onAddKid, onUpgrade, ageFilter, onAgeChange }: {
  isPremium: boolean; kids: Kid[]; activeKid: string;
  onSelectKid: (id: string) => void; onAddKid: () => void; onUpgrade: () => void;
  ageFilter: string; onAgeChange: (age: string) => void;
}) {
  return (
    <div className="px-3.5 pt-4 space-y-2.5">
      <div className="bg-white rounded-2xl p-4" style={{ boxShadow: "0 2px 10px rgba(15,30,53,.06)" }}>
        <h3 className="font-display font-bold mb-0.5" style={{ fontSize: 15, color: "#0f1e35" }}>Daughter's Age</h3>
        <p className="text-xs mb-3" style={{ color: "#7a8599" }}>Filter plays to match her age group.</p>
        <div className="grid grid-cols-2 gap-2">
          {AGE_RANGES.map(r => (
            <button key={r.id} data-testid={`age-filter-${r.id}`}
              onClick={() => onAgeChange(r.id)}
              className="py-2.5 px-3 rounded-xl text-xs font-semibold border-2 transition-all cursor-pointer text-left"
              style={{
                borderColor: ageFilter === r.id ? "#0f1e35" : "#e4d5be",
                background: ageFilter === r.id ? "#0f1e35" : "transparent",
                color: ageFilter === r.id ? "#f5c048" : "#243d5e"
              }}>
              {r.label}
            </button>
          ))}
        </div>
      </div>
      {kids.map((kid, i) => (
        <div key={kid.id} data-testid={`kid-card-${kid.id}`}
          onClick={() => onSelectKid(kid.id)}
          className="flex items-center gap-3 bg-white rounded-2xl p-3.5 cursor-pointer transition-all border-2"
          style={{
            boxShadow: "0 2px 10px rgba(15,30,53,.06)",
            borderColor: activeKid === kid.id ? "#0f1e35" : "transparent"
          }}
          onMouseEnter={e => (e.currentTarget as HTMLElement).style.borderColor = activeKid === kid.id ? "#0f1e35" : "#f5c048"}
          onMouseLeave={e => (e.currentTarget as HTMLElement).style.borderColor = activeKid === kid.id ? "#0f1e35" : "transparent"}>
          <div className="w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0" style={{ background: AVATAR_COLORS[i % AVATAR_COLORS.length], fontSize: 22 }}>
            {AVATAR_EMOJIS[i % AVATAR_EMOJIS.length]}
          </div>
          <div className="flex-1">
            <div className="font-display font-bold" style={{ fontSize: 15, color: "#0f1e35" }}>{kid.name}</div>
            <div className="text-xs mt-0.5" style={{ color: "#7a8599" }}>Age {kid.age} · {kid.ageRange}</div>
          </div>
          <div className="text-xs font-semibold px-3 py-1 rounded-full whitespace-nowrap"
            style={{ background: "rgba(232,160,32,.1)", color: "#e8a020" }}>
            🔥 {kid.streak} day streak
          </div>
        </div>
      ))}

      {isPremium ? (
        <button data-testid="add-kid-btn" onClick={onAddKid}
          className="w-full border-2 border-dashed rounded-2xl py-4 bg-transparent cursor-pointer text-sm font-semibold flex items-center justify-center gap-2 transition-all hover:border-navy"
          style={{ borderColor: "#e4d5be", color: "#243d5e" }}>
          + Add another daughter
        </button>
      ) : (
        <div className="relative">
          <button className="w-full border-2 border-dashed rounded-2xl py-4 bg-transparent text-sm font-semibold flex items-center justify-center gap-2"
            style={{ borderColor: "#e4d5be", color: "#243d5e", opacity: 0.4, pointerEvents: "none" }}>
            + Add another daughter
          </button>
          <div className="absolute inset-0 flex items-center justify-center rounded-2xl cursor-pointer z-10"
            style={{ background: "rgba(253,246,236,.82)", backdropFilter: "blur(2px)" }}
            onClick={onUpgrade}>
            <div className="flex items-center gap-2 px-5 py-2 rounded-full font-bold text-sm"
              style={{ background: "#0f1e35", color: "#f5c048" }}>
              🔒 Premium Feature
            </div>
          </div>
        </div>
      )}

      {!isPremium && (
        <div data-testid="kids-upgrade-banner" onClick={onUpgrade}
          className="flex items-center gap-3.5 p-4 rounded-2xl cursor-pointer transition-all hover:-translate-y-0.5"
          style={{ background: "linear-gradient(135deg, #0f1e35 0%, #243d5e 100%)", boxShadow: "0 4px 24px rgba(15,30,53,.1)", marginTop: 16 }}>
          <div style={{ fontSize: 28 }}>👧</div>
          <div className="flex-1">
            <div className="text-sm font-bold text-white">Multiple daughters?</div>
            <div className="text-xs mt-0.5" style={{ color: "rgba(255,255,255,.55)" }}>Add unlimited kids with separate streaks & saves</div>
          </div>
          <div style={{ color: "#f5c048", fontSize: 20 }}>›</div>
        </div>
      )}
      <div className="h-6" />
    </div>
  );
}

/* ── Toast ── */
function Toast({ msg }: { msg: string }) {
  return (
    <motion.div className="fixed left-1/2 z-50 px-5 py-3 rounded-3xl text-sm font-semibold whitespace-nowrap text-white"
      style={{ bottom: 88, x: "-50%", background: "#0f1e35", boxShadow: "0 16px 48px rgba(15,30,53,.18)" }}
      initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 10 }}>
      {msg}
    </motion.div>
  );
}

/* ── ROOT ── */
export default function Home() {
  const [onboarded, setOnboarded] = useState(() => ld("gdp_onboarded", false));
  const [isPremium, setIsPremium] = useState(() => ld("gdp_premium", false));
  const [ageFilter, setAgeFilter] = useState(() => ld("gdp_age", "all"));
  const [completed, setCompleted] = useState<Set<string>>(() => new Set(ld<string[]>("gdp_completed", [])));
  const [saved, setSaved] = useState<Set<string>>(() => new Set(ld<string[]>("gdp_saved", [])));
  const [streak, setStreak] = useState(() => ld("gdp_streak", 0));
  const [tab, setTab] = useState<"home" | "saved" | "reminders" | "kids">("home");
  const [showPW, setShowPW] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [kids, setKids] = useState<Kid[]>(() => ld("gdp_kids", [{ id: "k1", name: "My Daughter", age: 8, ageRange: "6–10", streak: 0 }]));
  const [activeKid, setActiveKid] = useState("k1");
  const [reminders, setReminders] = useState<Reminders>(() => ld("gdp_rem", {
    dailyOn: false, time: "7:00 PM", Mon: true, Tue: true, Wed: true, Thu: true, Fri: true, Sat: true, Sun: true
  }));

  useEffect(() => { sv("gdp_completed", [...completed]); }, [completed]);
  useEffect(() => { sv("gdp_saved", [...saved]); }, [saved]);
  useEffect(() => { sv("gdp_premium", isPremium); }, [isPremium]);
  useEffect(() => { sv("gdp_age", ageFilter); }, [ageFilter]);
  useEffect(() => { sv("gdp_streak", streak); }, [streak]);
  useEffect(() => { sv("gdp_kids", kids); }, [kids]);
  useEffect(() => { sv("gdp_rem", reminders); }, [reminders]);

  const showToast = (msg: string) => { setToast(msg); setTimeout(() => setToast(null), 2800); };

  const handleComplete = useCallback((id: string) => {
    setCompleted(prev => {
      const next = new Set(prev);
      if (next.has(id)) { next.delete(id); return next; }
      next.add(id);
      setStreak(s => { const ns = s + 1; showToast(`🔥 ${ns}-day streak! Keep it up, Dad.`); return ns; });
      return next;
    });
  }, []);

  const handleSave = useCallback((id: string) => {
    setSaved(prev => { const n = new Set(prev); n.has(id) ? n.delete(id) : n.add(id); return n; });
  }, []);

  const handleSubscribe = () => { setIsPremium(true); setShowPW(false); showToast("🎉 Welcome to GirlDad Premium!"); };
  const handleOnboard = (age: string) => { setAgeFilter(age); setOnboarded(true); sv("gdp_onboarded", true); };
  const toggleReminder = (key: string, val?: string | boolean) => {
    setReminders(prev => ({ ...prev, [key]: val !== undefined ? val : !prev[key as keyof Reminders] }));
  };
  const addKid = () => {
    setKids(prev => [...prev, { id: `k${Date.now()}`, name: `Daughter ${prev.length + 1}`, age: 10, ageRange: "6–10", streak: 0 }]);
  };

  if (!onboarded) return <Onboarding onFinish={handleOnboard} />;

  const NAV = [
    { id: "home" as const, icon: "🏈", label: "Today" },
    { id: "saved" as const, icon: "📌", label: "Saved" },
    { id: "reminders" as const, icon: "🔔", label: "Reminders" },
    { id: "kids" as const, icon: "⚙️", label: "Settings" },
  ];

  const tabTitle: Record<string, JSX.Element> = {
    home: <>Today's <em className="not-italic" style={{ color: "#f5c048" }}>Play</em></>,
    saved: <>Your <em className="not-italic" style={{ color: "#f5c048" }}>Saves</em></>,
    reminders: <><em className="not-italic" style={{ color: "#f5c048" }}>Reminders</em></>,
    kids: <><em className="not-italic" style={{ color: "#f5c048" }}>Settings</em></>,
  };

  return (
    <div className="max-w-[430px] mx-auto min-h-screen relative overflow-hidden" style={{ background: "#fdf6ec" }}>
      {/* Header */}
      <div className="relative overflow-hidden pt-14 pb-0 px-5" style={{ background: "#0f1e35" }}>
        <div className="absolute -top-20 -right-20 w-64 h-64 rounded-full pointer-events-none"
          style={{ background: "radial-gradient(circle, rgba(232,160,32,.15) 0%, transparent 70%)" }} />
        <div className="flex items-start justify-between">
          <div>
            <div className="text-xs font-bold uppercase tracking-widest mb-1" style={{ color: "#e8a020", letterSpacing: "2.5px" }}>GirlDad Playbook</div>
            <h1 className="font-display font-black text-white leading-tight" style={{ fontSize: 25 }}>{tabTitle[tab]}</h1>
          </div>
          <div className="pt-1">
            {isPremium
              ? <span className="text-xs font-black px-3 py-1.5 rounded-full uppercase tracking-wider"
                  style={{ background: "linear-gradient(135deg, #e8a020, #f5c048)", color: "#0f1e35", letterSpacing: "1px" }}>PRO ✓</span>
              : <button data-testid="header-upgrade-btn" onClick={() => setShowPW(true)}
                  className="w-9 h-9 rounded-full flex items-center justify-center border-none cursor-pointer text-base transition-all"
                  style={{ background: "rgba(255,255,255,.08)", color: "rgba(255,255,255,.65)", fontSize: 15 }}>⭐</button>
            }
          </div>
        </div>
        <div className="flex items-center gap-2.5 mt-2.5 pb-4">
          <span className="text-xs" style={{ color: "rgba(255,255,255,.4)" }}>{today}</span>
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold"
            style={{ background: "rgba(232,160,32,.15)", border: "1px solid rgba(232,160,32,.3)", color: "#f5c048" }}>
            🔥 <span data-testid="streak-count">{streak}</span> day streak
          </div>
        </div>
      </div>

      {/* Nav */}
      <div className="flex gap-0.5 px-0.5 py-0.5" style={{ background: "#1a2f4a" }}>
        {NAV.map(n => (
          <button key={n.id} data-testid={`tab-${n.id}`}
            onClick={() => setTab(n.id)}
            className="flex-1 py-2 border-none cursor-pointer rounded-xl flex flex-col items-center gap-0.5 transition-all text-xs font-medium"
            style={{
              background: tab === n.id ? "rgba(232,160,32,.15)" : "transparent",
              color: tab === n.id ? "#f5c048" : "rgba(255,255,255,.4)",
              fontFamily: "var(--app-font-sans)"
            }}>
            <span style={{ fontSize: 15 }}>{n.icon}</span>
            {n.label}
          </button>
        ))}
      </div>

      {/* Content scroll area */}
      <div className="overflow-y-auto pb-8" style={{ height: "calc(100vh - 136px)", WebkitOverflowScrolling: "touch" }}>
        {tab === "home" && <HomeTab isPremium={isPremium} ageFilter={ageFilter} completed={completed} saved={saved} onComplete={handleComplete} onSave={handleSave} onUpgrade={() => setShowPW(true)} />}
        {tab === "saved" && <SavedTab saved={saved} completed={completed} onComplete={handleComplete} onSave={handleSave} />}
        {tab === "reminders" && <RemindersTab isPremium={isPremium} settings={reminders} onToggle={toggleReminder} onUpgrade={() => setShowPW(true)} />}
        {tab === "kids" && <KidsTab isPremium={isPremium} kids={kids} activeKid={activeKid} onSelectKid={setActiveKid} onAddKid={addKid} onUpgrade={() => setShowPW(true)} ageFilter={ageFilter} onAgeChange={setAgeFilter} />}
      </div>

      {/* Paywall */}
      <AnimatePresence>
        {showPW && <PaywallModal onClose={() => setShowPW(false)} onSubscribe={handleSubscribe} />}
      </AnimatePresence>

      {/* Toast */}
      <AnimatePresence>
        {toast && <Toast key={toast} msg={toast} />}
      </AnimatePresence>
    </div>
  );
}
