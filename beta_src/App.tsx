import React, { useState, useEffect, useRef, useMemo } from "react";
import corpusData from "./data/corpus.json";
import {
  Aurora,
  ClickSpark,
  SpotlightCard,
  TiltedCard,
  SplitText,
  DecryptedText,
  CountUp,
  StarBorder,
  GradientText,
  Magnet,
} from "./components/reactbits";
import {
  Button,
  Badge,
  Progress,
  CyberDrawer,
  CyberModal,
} from "./components/ui";
import { ArcadeGames } from "./components/ArcadeGames";
import { BossArena } from "./components/BossArena";
import {
  Map,
  BookOpen,
  Gamepad2,
  Swords,
  Search,
  Trophy,
  Zap,
  Flame,
  Volume2,
  VolumeX,
  Sparkles,
  CheckCircle2,
  ChevronRight,
  ChevronLeft,
  Calculator,
  BookMarked,
  Palette,
  ArrowLeft,
  ShieldCheck,
  Layers,
} from "lucide-react";

// ============================================================================
// RPG RANKS, TROPHIES & STOPWORDS
// ============================================================================
const NETRUNNER_RANKS = [
  { level: 1, title: "Bit Apprentice", minXp: 0 },
  { level: 2, title: "Signal Modulator", minXp: 300 },
  { level: 3, title: "Frame Weaver", minXp: 750 },
  { level: 4, title: "MAC Switchblade", minXp: 1300 },
  { level: 5, title: "Datagram Pathfinder", minXp: 2000 },
  { level: 6, title: "BGP Autonomous Lord", minXp: 2900 },
  { level: 7, title: "Segment Commander", minXp: 4000 },
  { level: 8, title: "Congestion Tamer", minXp: 5300 },
  { level: 9, title: "Socket Architect", minXp: 6800 },
  { level: 10, title: "RFC-9999 Grandmaster", minXp: 8500 },
];

const TROPHIES = [
  { id: "first_quest", icon: "⚡", name: "First Handshake", desc: "Complete your first lesson quest" },
  { id: "combo_3x", icon: "🔥", name: "Zero Queuing Delay", desc: "Reach a 3x Quiz Combo Streak" },
  { id: "ch1_master", icon: "🌐", name: "Edge & Core Pioneer", desc: "Complete 4+ quests in Sector 1" },
  { id: "ch2_master", icon: "🚀", name: "HTTP & DNS Architect", desc: "Complete 4+ quests in Sector 2" },
  { id: "ch3_master", icon: "🛡️", name: "TCP Reno Commander", desc: "Complete 4+ quests in Sector 3" },
  { id: "midterm_ready", icon: "👑", name: "Midterm Ready (Ch 1–3)", desc: "Master 15+ Midterm 'I CAN' skills" },
  { id: "arcade_gamer", icon: "🕹️", name: "Packet Defender", desc: "Earn XP in the Protocol Arcade" },
  { id: "grandmaster", icon: "🏆", name: "RFC-9999 Legend", desc: "Reach 2,000+ Total XP" },
];

const STOPWORDS = new Set([
  "a", "about", "above", "after", "again", "against", "all", "am", "an", "and", "any", "are",
  "as", "at", "be", "because", "been", "before", "being", "below", "between", "both", "but",
  "by", "can", "could", "did", "do", "does", "doing", "down", "during", "each", "few", "for",
  "from", "further", "had", "has", "have", "having", "he", "her", "here", "hers", "herself",
  "him", "himself", "his", "how", "if", "in", "into", "is", "it", "its", "itself", "just",
  "me", "more", "most", "my", "myself", "no", "nor", "not", "now", "of", "off", "on", "once",
  "only", "or", "other", "our", "ours", "ourselves", "out", "over", "own", "same", "she",
  "should", "so", "some", "such", "than", "that", "the", "their", "theirs", "them", "themselves",
  "then", "there", "these", "they", "this", "those", "through", "to", "too", "under", "until",
  "up", "very", "was", "we", "were", "what", "when", "where", "which", "while", "who", "whom",
  "why", "will", "with", "would", "you", "your", "yours", "yourself", "yourselves",
  "goes", "going", "gone", "got", "get", "gets", "also", "well", "like"
]);

function escapeRegExp(str: string) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

// ============================================================================
// PROCEDURAL WEB AUDIO ARCADE SYNTHESIZER (Zero External Files)
// ============================================================================
function playArcadeSynth(type: "xp" | "levelup" | "wrong", enabled: boolean) {
  if (!enabled) return;
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);

    const now = ctx.currentTime;
    if (type === "xp") {
      osc.type = "triangle";
      osc.frequency.setValueAtTime(523.25, now); // C5
      osc.frequency.exponentialRampToValueAtTime(783.99, now + 0.14); // G5
      gain.gain.setValueAtTime(0.12, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
      osc.start(now);
      osc.stop(now + 0.16);
    } else if (type === "levelup") {
      osc.type = "sine";
      osc.frequency.setValueAtTime(440, now);
      osc.frequency.setValueAtTime(554.37, now + 0.08);
      osc.frequency.setValueAtTime(659.25, now + 0.16);
      osc.frequency.setValueAtTime(880, now + 0.24);
      gain.gain.setValueAtTime(0.16, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
      osc.start(now);
      osc.stop(now + 0.45);
    } else {
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(200, now);
      osc.frequency.linearRampToValueAtTime(130, now + 0.18);
      gain.gain.setValueAtTime(0.1, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
      osc.start(now);
      osc.stop(now + 0.2);
    }
  } catch {
    // Ignore audio context errors if browser blocks autoplay
  }
}

export const App: React.FC = () => {
  // ---- PERSISTENT GAME STATE ----
  const [xp, setXp] = useState<number>(() => Number(localStorage.getItem("cpcs371_beta_xp") || 250));
  const [combo, setCombo] = useState<number>(1);
  const [completedQuests, setCompletedQuests] = useState<string[]>(() => {
    try {
      return JSON.parse(localStorage.getItem("cpcs371_completed") || "[]");
    } catch {
      return [];
    }
  });
  const [checkedSkills, setCheckedSkills] = useState<string[]>(() => {
    try {
      return JSON.parse(localStorage.getItem("cpcs371_checklist") || "[]");
    } catch {
      return [];
    }
  });
  const [soundOn, setSoundOn] = useState<boolean>(true);
  const [skin, setSkin] = useState<"cyber" | "matrix" | "synthwave">("cyber");

  // ---- NAVIGATION & WORKSPACE STATE ----
  const [workspace, setWorkspace] = useState<"map" | "reader" | "arcade" | "boss">("map");
  const [activeSecId, setActiveSecId] = useState<string>("ch1-1");
  const [sidebarOpen, setSidebarOpen] = useState<boolean>(true);

  // ---- DRAWERS & MODALS ----
  const [searchOpen, setSearchOpen] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [activeHighlightTerm, setActiveHighlightTerm] = useState<string>("");
  const [formulaDrawerOpen, setFormulaDrawerOpen] = useState<boolean>(false);
  const [glossaryDrawerOpen, setGlossaryDrawerOpen] = useState<boolean>(false);
  const [glossaryFilter, setGlossaryFilter] = useState<string>("");
  const [trophyModalOpen, setTrophyModalOpen] = useState<boolean>(false);

  // ---- FLOATING XP TOAST ----
  const [xpToast, setXpToast] = useState<{ amount: number; reason: string } | null>(null);

  // ---- INLINE MINI-QUIZ ANSWERS PER SECTION ----
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});

  const lessonBodyRef = useRef<HTMLDivElement>(null);

  // Flatten all sections for easy prev/next navigation
  const allSections = useMemo(() => {
    const list: Array<{
      chNum: number;
      chTitle: string;
      chColor: string;
      chLayer: string;
      id: string;
      num: string;
      title: string;
      subtitle: string;
      content: string;
      plainText: string;
      quiz: Array<{ q: string; opts: string[]; ans: number; exp: string }>;
    }> = [];
    corpusData.chapters.forEach((ch) => {
      ch.sections.forEach((sec) => {
        list.push({
          chNum: ch.num,
          chTitle: ch.title,
          chColor: ch.color,
          chLayer: ch.layer,
          ...sec,
        });
      });
    });
    return list;
  }, []);

  const currentSecIndex = allSections.findIndex((s) => s.id === activeSecId);
  const currentSection = allSections[currentSecIndex] || allSections[0];

  // Calculate Rank & Level Progress
  const currentRankObj = useMemo(() => {
    let rank = NETRUNNER_RANKS[0];
    for (const r of NETRUNNER_RANKS) {
      if (xp >= r.minXp) rank = r;
    }
    return rank;
  }, [xp]);

  const nextRankObj =
    NETRUNNER_RANKS.find((r) => r.level === currentRankObj.level + 1) || currentRankObj;
  const levelProgressPct =
    nextRankObj.level === currentRankObj.level
      ? 100
      : Math.min(
          100,
          Math.round(
            ((xp - currentRankObj.minXp) / (nextRankObj.minXp - currentRankObj.minXp)) * 100
          )
        );

  // Award XP Function
  const awardXp = (amount: number, reason: string) => {
    setXp((prev) => {
      const next = prev + amount;
      localStorage.setItem("cpcs371_beta_xp", String(next));
      return next;
    });
    setXpToast({ amount, reason });
    playArcadeSynth("xp", soundOn);
  };

  useEffect(() => {
    if (!xpToast) return;
    const t = setTimeout(() => setXpToast(null), 2600);
    return () => clearTimeout(t);
  }, [xpToast]);

  // Global Keyboard Shortcut: Cmd+K / Ctrl+K for Search
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen((o) => !o);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  // Re-initialize legacy interactive calculators & highlight search keywords when section changes
  useEffect(() => {
    if (workspace !== "reader") return;
    const timer = setTimeout(() => {
      const win = window as unknown as Record<string, (() => void) | undefined>;
      if (typeof win.initSectionInteractives === "function") {
        win.initSectionInteractives();
      }
      if (activeHighlightTerm && lessonBodyRef.current) {
        applyBoldHighlightInDOM(lessonBodyRef.current, activeHighlightTerm);
      }
    }, 90);
    return () => clearTimeout(timer);
  }, [activeSecId, workspace, activeHighlightTerm]);

  // Highlight & Bold searched keywords inside the lesson DOM
  const applyBoldHighlightInDOM = (container: HTMLElement, query: string) => {
    // Clear existing highlights first
    container.querySelectorAll(".search-highlight").forEach((el) => {
      const textNode = document.createTextNode(el.textContent || "");
      el.parentNode?.replaceChild(textNode, el);
    });
    const cleanQ = query.trim().toLowerCase();
    if (!cleanQ || STOPWORDS.has(cleanQ)) return;

    const regex = new RegExp("\\b(" + escapeRegExp(cleanQ) + ")\\b", "gi");
    const walker = document.createTreeWalker(container, NodeFilter.SHOW_TEXT, null);
    const matchingNodes: Text[] = [];

    while (walker.nextNode()) {
      const node = walker.currentNode as Text;
      const parent = node.parentElement;
      if (
        parent &&
        (parent.tagName === "SCRIPT" ||
          parent.tagName === "STYLE" ||
          parent.tagName === "SVG" ||
          parent.closest(".search-highlight") ||
          parent.closest("button") ||
          parent.closest("input"))
      ) {
        continue;
      }
      if (node.nodeValue && regex.test(node.nodeValue)) {
        matchingNodes.push(node);
      }
    }

    let firstEl: HTMLElement | null = null;
    matchingNodes.forEach((node) => {
      const text = node.nodeValue || "";
      const frag = document.createDocumentFragment();
      let lastIdx = 0;
      let m: RegExpExecArray | null;
      regex.lastIndex = 0;

      while ((m = regex.exec(text)) !== null) {
        if (m.index > lastIdx) {
          frag.appendChild(document.createTextNode(text.substring(lastIdx, m.index)));
        }
        const strong = document.createElement("strong");
        strong.className = "search-highlight";
        strong.textContent = m[0];
        frag.appendChild(strong);
        if (!firstEl) firstEl = strong;
        lastIdx = regex.lastIndex;
      }
      if (lastIdx < text.length) {
        frag.appendChild(document.createTextNode(text.substring(lastIdx)));
      }
      node.parentNode?.replaceChild(frag, node);
    });

    if (firstEl) {
      (firstEl as HTMLElement).scrollIntoView({ behavior: "smooth", block: "center" });
    }
  };

  // Toggle Quest Completion
  const toggleQuestComplete = (secId: string) => {
    setCompletedQuests((prev) => {
      const exists = prev.includes(secId);
      const next = exists ? prev.filter((id) => id !== secId) : [...prev, secId];
      localStorage.setItem("cpcs371_completed", JSON.stringify(next));
      if (!exists) {
        awardXp(100, `Quest Cleared: ${secId.toUpperCase()}`);
      }
      return next;
    });
  };

  // Toggle Checklist Skill
  const toggleChecklistSkill = (id: string) => {
    setCheckedSkills((prev) => {
      const exists = prev.includes(id);
      const next = exists ? prev.filter((i) => i !== id) : [...prev, id];
      localStorage.setItem("cpcs371_checklist", JSON.stringify(next));
      if (!exists) {
        awardXp(75, `Skill Mastered: ${id.toUpperCase()}`);
      }
      return next;
    });
  };

  // Full-Text Search Results Computation
  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q || STOPWORDS.has(q) || (q.length < 2 && !["ip", "cs"].includes(q))) {
      return [];
    }
    const regex = new RegExp("\\b(" + escapeRegExp(q) + ")", "gi");
    const matches: Array<{
      id: string;
      num: string;
      title: string;
      chNum: number;
      count: number;
      snippet: string;
    }> = [];

    allSections.forEach((sec) => {
      const found = sec.plainText.match(regex);
      const count = found ? found.length : 0;
      const titleHit = sec.title.toLowerCase().includes(q);
      if (count > 0 || titleHit) {
        const lower = sec.plainText.toLowerCase();
        const idx = lower.indexOf(q);
        let snippet = sec.subtitle;
        if (idx !== -1) {
          const start = Math.max(0, idx - 45);
          const end = Math.min(sec.plainText.length, idx + q.length + 75);
          snippet =
            (start > 0 ? "..." : "") +
            sec.plainText.substring(start, end) +
            (end < sec.plainText.length ? "..." : "");
        }
        matches.push({
          id: sec.id,
          num: sec.num,
          title: sec.title,
          chNum: sec.chNum,
          count: count + (titleHit ? 2 : 0),
          snippet,
        });
      }
    });

    return matches.sort((a, b) => b.count - a.count).slice(0, 12);
  }, [searchQuery, allSections]);

  // Skin aurora palettes
  const skinColors: Record<"cyber" | "matrix" | "synthwave", [string, string, string]> = {
    cyber: ["#38BDF8", "#A855F7", "#10B981"],
    matrix: ["#10B981", "#84CC16", "#06B6D4"],
    synthwave: ["#F43F5E", "#F59E0B", "#A855F7"],
  };

  // Midterm Readiness Metric (Ch 1-3 Quests + Skills)
  const midtermSections = allSections.filter((s) => s.chNum <= 3);
  const completedMidtermQuests = midtermSections.filter((s) =>
    completedQuests.includes(s.id)
  ).length;
  const midtermPct = Math.round(
    ((completedMidtermQuests + checkedSkills.filter((id) => Number(id.slice(1)) <= 42).length) /
      (midtermSections.length + 42)) *
      100
  );

  return (
    <ClickSpark sparkColor={skinColors[skin][0]}>
      <div className="min-h-screen bg-[#060913] text-slate-100 relative selection:bg-sky-500 selection:text-white">
        {/* Animated Aurora Backdrop */}
        <Aurora colorStops={skinColors[skin]} />

        {/* FLOATING XP GAIN TOAST */}
        {xpToast && (
          <div className="fixed bottom-6 right-6 z-50 flex items-center gap-3 rounded-2xl border border-amber-400/50 bg-slate-950/95 px-5 py-3 shadow-2xl shadow-amber-500/20 animate-bounce">
            <span className="text-2xl">⚡</span>
            <div>
              <div className="text-sm font-extrabold text-amber-300">
                +{xpToast.amount} XP EARNED!
              </div>
              <div className="text-xs text-slate-300 font-mono">{xpToast.reason}</div>
            </div>
          </div>
        )}

        {/* ================================================================ */}
        {/* PERSISTENT TOP GAMIFIED TELEMETRY HUD                            */}
        {/* ================================================================ */}
        <header className="sticky top-0 z-40 border-b border-slate-800/80 bg-slate-950/85 backdrop-blur-xl">
          <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-3 px-4 py-2.5">
            {/* Left: Brand & Back to Classic Link */}
            <div className="flex items-center gap-3">
              <a
                href="../index.html"
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-800 bg-slate-900/90 px-3 py-1.5 text-xs font-bold text-slate-300 hover:border-sky-400 hover:text-sky-300 transition-all"
                title="Switch back to Classic Textbook View"
              >
                <ArrowLeft className="h-3.5 w-3.5" /> Classic View
              </a>

              <div
                onClick={() => setWorkspace("map")}
                className="cursor-pointer flex items-center gap-2.5"
              >
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-sky-500 via-indigo-500 to-purple-600 font-mono text-xs font-extrabold text-white shadow-lg shadow-sky-500/25">
                  371
                </div>
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="font-extrabold tracking-tight text-white text-sm sm:text-base">
                      NETRUNNER
                    </span>
                    <Badge tone="cyan" className="text-[10px] py-0">
                      BETA 2.0
                    </Badge>
                  </div>
                  <div className="text-[10px] text-slate-400 font-mono hidden sm:block">
                    CPCS-371 • Kurose & Ross Interactive Game Edition
                  </div>
                </div>
              </div>
            </div>

            {/* Center: Workspace Switcher Dock */}
            <nav className="flex items-center gap-1 rounded-2xl border border-slate-800/90 bg-slate-900/90 p-1">
              {[
                { id: "map" as const, label: "1. Campaign Map", icon: Map },
                { id: "reader" as const, label: "2. Quest Reader", icon: BookOpen },
                { id: "arcade" as const, label: "3. Protocol Arcade", icon: Gamepad2 },
                { id: "boss" as const, label: "4. Boss Arena", icon: Swords },
              ].map((tab) => {
                const Icon = tab.icon;
                const active = workspace === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setWorkspace(tab.id)}
                    className={`flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-extrabold transition-all ${
                      active
                        ? "bg-gradient-to-r from-sky-500 to-indigo-600 text-white shadow-md shadow-sky-500/25"
                        : "text-slate-400 hover:text-white hover:bg-slate-800/60"
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </nav>

            {/* Right: RPG Player Level, XP Bar, Search (Cmd+K), Codex Drawers */}
            <div className="flex items-center gap-2">
              {/* Cmd+K Search Trigger */}
              <button
                onClick={() => setSearchOpen(true)}
                className="flex items-center gap-2 rounded-xl border border-slate-800 bg-slate-900/90 px-3 py-1.5 text-xs text-slate-300 hover:border-sky-400 transition-all"
              >
                <Search className="h-3.5 w-3.5 text-sky-400" />
                <span className="hidden md:inline">Search TCP, ALOHA...</span>
                <kbd className="rounded bg-slate-800 px-1.5 py-0.5 font-mono text-[10px] text-sky-300">
                  ⌘K
                </kbd>
              </button>

              {/* RPG Rank & XP Pill */}
              <div
                onClick={() => setTrophyModalOpen(true)}
                className="cursor-pointer flex items-center gap-2.5 rounded-xl border border-sky-500/30 bg-slate-900/90 px-3 py-1 hover:border-sky-400 transition-all"
                title="Click to view Netrunner Rank & Achievements"
              >
                <div className="text-right">
                  <div className="flex items-center gap-1.5 text-[11px] font-extrabold text-sky-300">
                    <span>LVL {currentRankObj.level}</span>
                    <span className="hidden lg:inline text-slate-300">
                      • {currentRankObj.title}
                    </span>
                  </div>
                  <div className="w-20 sm:w-24 mt-0.5">
                    <Progress value={levelProgressPct} className="h-1.5" />
                  </div>
                </div>
                <div className="flex items-center gap-1 font-mono text-xs font-extrabold text-amber-400">
                  <Zap className="h-3.5 w-3.5 fill-amber-400" />
                  <CountUp to={xp} />
                </div>
              </div>

              {/* Slide-Over Formula Codex & Glossary Triggers */}
              <button
                onClick={() => setFormulaDrawerOpen(true)}
                className="rounded-xl border border-slate-800 bg-slate-900/90 p-2 text-amber-400 hover:border-amber-400/60 transition-all"
                title="Open Tactical Formula Codex Drawer"
              >
                <Calculator className="h-4 w-4" />
              </button>
              <button
                onClick={() => setGlossaryDrawerOpen(true)}
                className="rounded-xl border border-slate-800 bg-slate-900/90 p-2 text-emerald-400 hover:border-emerald-400/60 transition-all"
                title="Open Protocol Glossary Drawer"
              >
                <BookMarked className="h-4 w-4" />
              </button>
              <button
                onClick={() =>
                  setSkin((s) =>
                    s === "cyber" ? "matrix" : s === "matrix" ? "synthwave" : "cyber"
                  )
                }
                className="rounded-xl border border-slate-800 bg-slate-900/90 p-2 text-purple-400 hover:border-purple-400/60 transition-all"
                title="Switch Visual Cyber Skin"
              >
                <Palette className="h-4 w-4" />
              </button>
              <button
                onClick={() => setSoundOn((s) => !s)}
                className="rounded-xl border border-slate-800 bg-slate-900/90 p-2 text-sky-400 hover:border-sky-400/60 transition-all"
                title={soundOn ? "Mute Synth SFX" : "Unmute Synth SFX"}
              >
                {soundOn ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
              </button>
            </div>
          </div>
        </header>

        {/* ================================================================ */}
        {/* MAIN WORKSPACE STAGE                                             */}
        {/* ================================================================ */}
        <main className="relative z-10 mx-auto max-w-[1440px] px-4 py-8">
          {/* ============================================================== */}
          {/* WORKSPACE 1: CAMPAIGN MAP (9 CYBER SECTORS)                    */}
          {/* ============================================================== */}
          {workspace === "map" && (
            <div className="space-y-10">
              {/* Hero Bento Mission Control */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <SpotlightCard className="lg:col-span-2 p-8 border-sky-500/30 flex flex-col justify-between">
                  <div className="space-y-4">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge tone="cyan">⚡ PACKET ODYSSEY CAMPAIGN</Badge>
                      <Badge tone="purple">shadcn/ui + React Bits Engine</Badge>
                      <Badge tone="amber">Midterm Ch 1–3 Priority</Badge>
                    </div>

                    <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white leading-tight">
                      <SplitText text="Master Computer Networks" />{" "}
                      <GradientText>Like an RPG Game.</GradientText>
                    </h1>

                    <p className="text-slate-300 text-sm sm:text-base max-w-2xl leading-relaxed">
                      Welcome, Netrunner. Explore all <strong>9 Chapters (70 Quests)</strong> of Kurose & Ross, defend routers in the <strong>Protocol Arcade</strong>, solve all <strong>24 Midterm Study Guide Boss Problems (P1–P24)</strong>, and level up to RFC-9999 Grandmaster.
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 pt-6 mt-6 border-t border-slate-800/80">
                    <Magnet>
                      <StarBorder
                        onClick={() => setWorkspace("reader")}
                        className="cursor-pointer"
                      >
                        <span className="flex items-center gap-2 font-extrabold text-sky-300 text-sm">
                          ⚔️ Resume Quest: §{currentSection.num} {currentSection.title}
                        </span>
                      </StarBorder>
                    </Magnet>

                    <Button
                      variant="crimson"
                      size="md"
                      onClick={() => setWorkspace("boss")}
                    >
                      👾 Enter Midterm Boss Arena (P1–P24)
                    </Button>

                    <Button
                      variant="emerald"
                      size="md"
                      onClick={() => setWorkspace("arcade")}
                    >
                      🕹️ Play Router Rush Mini-Game
                    </Button>
                  </div>
                </SpotlightCard>

                {/* Right Telemetry & Midterm Readiness Radar */}
                <SpotlightCard
                  spotlightColor="rgba(168, 85, 247, 0.25)"
                  className="p-6 border-purple-500/30 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <Badge tone="purple">PLAYER TELEMETRY</Badge>
                      <button
                        onClick={() => setTrophyModalOpen(true)}
                        className="text-xs font-bold text-amber-400 hover:underline flex items-center gap-1"
                      >
                        <Trophy className="h-3.5 w-3.5" /> View Trophies
                      </button>
                    </div>

                    <div className="rounded-xl border border-slate-800 bg-slate-950/80 p-4 mb-4">
                      <div className="text-xs text-slate-400 font-mono">CURRENT NETRUNNER RANK</div>
                      <div className="text-2xl font-extrabold text-white mt-0.5">
                        LVL {currentRankObj.level} • {currentRankObj.title}
                      </div>
                      <div className="flex items-center justify-between text-xs text-sky-400 font-mono mt-2 mb-1">
                        <span>Total XP: {xp}</span>
                        <span>Next Rank: {nextRankObj.minXp} XP</span>
                      </div>
                      <Progress value={levelProgressPct} />
                    </div>

                    <div className="grid grid-cols-2 gap-3 mb-4">
                      <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3">
                        <div className="text-[11px] text-slate-400">Quests Cleared</div>
                        <div className="text-xl font-extrabold text-emerald-400">
                          {completedQuests.length} / {allSections.length}
                        </div>
                      </div>
                      <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3">
                        <div className="text-[11px] text-slate-400">Midterm Readiness</div>
                        <div className="text-xl font-extrabold text-amber-400">
                          <CountUp to={midtermPct} suffix="%" />
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="rounded-xl border border-emerald-500/30 bg-emerald-950/20 p-3 text-xs text-emerald-200 flex items-center gap-2.5">
                    <ShieldCheck className="h-5 w-5 text-emerald-400 shrink-0" />
                    <span>
                      <strong>100% Exam Coverage:</strong> All 24 Midterm problems (P1–P24) and 42 "I CAN" skills are loaded!
                    </span>
                  </div>
                </SpotlightCard>
              </div>

              {/* 9 Cyber Sectors (Chapters 1 to 9) Grid */}
              <div>
                <div className="flex items-center justify-between mb-5">
                  <div>
                    <h2 className="text-2xl font-extrabold text-white flex items-center gap-2">
                      <Layers className="h-6 w-6 text-sky-400" />
                      Select a Sector (All 9 Textbook Chapters)
                    </h2>
                    <p className="text-xs text-slate-400">
                      Each Sector is chromatically locked to its protocol stack layer. Click any Sector or Quest node to deploy.
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {corpusData.chapters.map((ch) => {
                    const chDoneCount = ch.sections.filter((s) =>
                      completedQuests.includes(s.id)
                    ).length;
                    const chPct = Math.round((chDoneCount / ch.sections.length) * 100);
                    const isMidterm = ch.num <= 3;

                    return (
                      <TiltedCard key={ch.num} maxTilt={6}>
                        <SpotlightCard
                          spotlightColor={`${ch.color}33`}
                          className="p-6 h-full flex flex-col justify-between border-slate-800/90 hover:border-sky-500/50"
                        >
                          <div>
                            <div className="flex items-center justify-between gap-2 mb-3">
                              <span
                                className="px-3 py-1 rounded-full text-xs font-extrabold text-white shadow"
                                style={{ backgroundColor: ch.color }}
                              >
                                SECTOR {ch.num}
                              </span>
                              {isMidterm ? (
                                <Badge tone="amber">🔥 MIDTERM CORE</Badge>
                              ) : (
                                <Badge tone="slate">{ch.layer}</Badge>
                              )}
                            </div>

                            <h3 className="text-xl font-extrabold text-white mb-1.5">
                              {ch.title}
                            </h3>
                            <p className="text-xs text-slate-400 leading-relaxed mb-4">
                              {ch.subtitle}
                            </p>

                            {/* Quick Quest Pills */}
                            <div className="space-y-1.5 mb-5 max-h-44 overflow-y-auto pr-1">
                              {ch.sections.map((sec) => {
                                const done = completedQuests.includes(sec.id);
                                return (
                                  <button
                                    key={sec.id}
                                    onClick={() => {
                                      setActiveSecId(sec.id);
                                      setWorkspace("reader");
                                    }}
                                    className="w-full flex items-center justify-between px-3 py-1.5 rounded-lg text-left text-xs font-medium bg-slate-950/70 hover:bg-sky-500/15 hover:text-sky-300 border border-slate-800/70 transition-all"
                                  >
                                    <span className="truncate pr-2">
                                      <strong className="font-mono text-sky-400 mr-1.5">
                                        §{sec.num}
                                      </strong>
                                      {sec.title}
                                    </span>
                                    {done ? (
                                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
                                    ) : (
                                      <ChevronRight className="h-3.5 w-3.5 text-slate-600 shrink-0" />
                                    )}
                                  </button>
                                );
                              })}
                            </div>
                          </div>

                          <div className="pt-3 border-t border-slate-800/80">
                            <div className="flex justify-between text-xs font-bold mb-1.5">
                              <span className="text-slate-400">
                                Sector Mastery ({chDoneCount}/{ch.sections.length} Quests)
                              </span>
                              <span className="text-sky-400">{chPct}%</span>
                            </div>
                            <Progress value={chPct} />
                          </div>
                        </SpotlightCard>
                      </TiltedCard>
                    );
                  })}
                </div>
              </div>

              {/* Educational Fair-Use Disclaimer Banner */}
              <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-4 text-xs text-slate-400 leading-relaxed">
                <strong className="text-sky-300">💡 Unofficial Student Companion & Fair-Use Notice:</strong>{" "}
                This gamified visual textbook is an independent, non-commercial student study companion created for peer learning and exam revision in CPCS-371 (Computer Networks). It is not affiliated with or endorsed by King Abdulaziz University (KAU) or Pearson Education. All theoretical concepts reference <em>Computer Networking: A Top-Down Approach</em> by Kurose & Ross.
              </div>
            </div>
          )}

          {/* ============================================================== */}
          {/* WORKSPACE 2: SPLIT-SCREEN QUEST READER (ALL 70 LESSONS)        */}
          {/* ============================================================== */}
          {workspace === "reader" && (
            <div className="flex flex-col lg:flex-row gap-6 items-start">
              {/* Collapsible Left Sector & Quest Tree */}
              {sidebarOpen && (
                <aside className="w-full lg:w-80 shrink-0 rounded-2xl border border-slate-800 bg-slate-900/85 backdrop-blur-xl p-4 lg:sticky lg:top-20 max-h-[82vh] overflow-y-auto">
                  <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-800">
                    <span className="text-xs font-extrabold uppercase tracking-wider text-sky-400">
                      🗺️ All 9 Sectors ({allSections.length} Quests)
                    </span>
                    <button
                      onClick={() => setSidebarOpen(false)}
                      className="text-xs text-slate-400 hover:text-white lg:hidden"
                    >
                      Hide
                    </button>
                  </div>

                  <div className="space-y-4">
                    {corpusData.chapters.map((ch) => (
                      <div key={ch.num} className="space-y-1">
                        <div className="flex items-center gap-2 px-2 py-1 text-xs font-extrabold text-white">
                          <span
                            className="h-2.5 w-2.5 rounded-full shrink-0"
                            style={{ backgroundColor: ch.color }}
                          />
                          <span className="truncate">
                            Ch {ch.num}: {ch.title}
                          </span>
                        </div>
                        <div className="space-y-1 pl-3 border-l border-slate-800">
                          {ch.sections.map((sec) => {
                            const isCurrent = sec.id === activeSecId;
                            const isDone = completedQuests.includes(sec.id);
                            return (
                              <button
                                key={sec.id}
                                onClick={() => {
                                  setActiveSecId(sec.id);
                                  window.scrollTo({ top: 0, behavior: "smooth" });
                                }}
                                className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-left text-xs transition-all ${
                                  isCurrent
                                    ? "bg-sky-500/20 text-sky-300 font-bold border border-sky-500/40"
                                    : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/50"
                                }`}
                              >
                                <span className="truncate pr-2">
                                  §{sec.num} {sec.title}
                                </span>
                                {isDone && (
                                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
                                )}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                </aside>
              )}

              {/* Center Quest Lesson Stage */}
              <div className="flex-1 min-w-0 space-y-6">
                {/* Quest Header Card */}
                <SpotlightCard className="p-6 border-sky-500/30">
                  <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
                    <div className="flex items-center gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setSidebarOpen((o) => !o)}
                      >
                        {sidebarOpen ? "◀ Hide Map" : "▶ Show Map"}
                      </Button>
                      <Badge tone="cyan">
                        SECTOR {currentSection.chNum} • {currentSection.chTitle}
                      </Badge>
                      {activeHighlightTerm && (
                        <Badge tone="amber">
                          Highlighting: "{activeHighlightTerm}"{" "}
                          <button
                            onClick={() => {
                              setActiveHighlightTerm("");
                              if (lessonBodyRef.current) {
                                applyBoldHighlightInDOM(lessonBodyRef.current, "");
                              }
                            }}
                            className="ml-1 underline"
                          >
                            Clear
                          </button>
                        </Badge>
                      )}
                    </div>

                    <Button
                      size="sm"
                      variant={
                        completedQuests.includes(currentSection.id)
                          ? "emerald"
                          : "cyber"
                      }
                      onClick={() => toggleQuestComplete(currentSection.id)}
                    >
                      <CheckCircle2 className="h-4 w-4" />
                      {completedQuests.includes(currentSection.id)
                        ? "Quest Completed (✓)"
                        : "Complete Quest (+100 XP)"}
                    </Button>
                  </div>

                  <h1 className="text-2xl sm:text-3xl font-extrabold text-white">
                    §{currentSection.num} {currentSection.title}
                  </h1>
                  <p className="text-sm text-slate-300 mt-1">
                    {currentSection.subtitle}
                  </p>
                </SpotlightCard>

                {/* Full Textbook Lesson Content & Interactive SVGs */}
                <div className="rounded-2xl border border-slate-800/90 bg-slate-900/85 backdrop-blur-xl p-6 sm:p-8 shadow-2xl">
                  <div
                    ref={lessonBodyRef}
                    className="lesson-prose"
                    dangerouslySetInnerHTML={{ __html: currentSection.content }}
                  />
                </div>

                {/* Inline XP Bounty Self-Check Quizzes */}
                {currentSection.quiz && currentSection.quiz.length > 0 && (
                  <SpotlightCard
                    spotlightColor="rgba(16, 185, 129, 0.2)"
                    className="p-6 border-emerald-500/35"
                  >
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-2">
                        <Badge tone="emerald">⚡ QUEST BOUNTY CHECKPOINT</Badge>
                        <span className="text-xs text-amber-400 font-bold">
                          <Flame className="inline h-4 w-4" /> Combo Multiplier: {combo}x
                        </span>
                      </div>
                      <span className="text-xs font-mono text-slate-400">
                        +{150 * combo} XP per first-try hit
                      </span>
                    </div>

                    <div className="space-y-6">
                      {currentSection.quiz.map((q, qIndex) => {
                        const qKey = `${currentSection.id}-q${qIndex}`;
                        const chosen = quizAnswers[qKey];
                        const isAnswered = chosen !== undefined;

                        return (
                          <div
                            key={qKey}
                            className="rounded-xl border border-slate-800 bg-slate-950/75 p-5 space-y-3"
                          >
                            <div className="text-xs font-mono text-sky-400 font-bold">
                              BOUNTY CHALLENGE #{qIndex + 1}
                            </div>
                            <div className="font-bold text-white text-base">
                              {q.q}
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                              {q.opts.map((opt, oIdx) => {
                                const isRight = oIdx === q.ans;
                                const isSelected = chosen === oIdx;
                                return (
                                  <button
                                    key={oIdx}
                                    onClick={() => {
                                      if (isAnswered) return;
                                      setQuizAnswers((prev) => ({
                                        ...prev,
                                        [qKey]: oIdx,
                                      }));
                                      if (isRight) {
                                        const earned = 150 * combo;
                                        setCombo((c) => Math.min(5, c + 1));
                                        awardXp(
                                          earned,
                                          `Bounty Hit! (${combo}x Combo)`
                                        );
                                      } else {
                                        setCombo(1);
                                        playArcadeSynth("wrong", soundOn);
                                      }
                                    }}
                                    className={`p-3 rounded-xl border text-left text-xs sm:text-sm font-semibold transition-all ${
                                      !isAnswered
                                        ? "border-slate-800 bg-slate-900 hover:border-sky-500/50 text-slate-200"
                                        : isRight
                                        ? "border-emerald-500 bg-emerald-500/15 text-emerald-300"
                                        : isSelected
                                        ? "border-rose-500 bg-rose-500/15 text-rose-300"
                                        : "border-slate-800/40 bg-slate-950/40 text-slate-500"
                                    }`}
                                  >
                                    <strong className="mr-2 text-sky-400">
                                      {["A", "B", "C", "D"][oIdx]}.
                                    </strong>
                                    {opt}
                                  </button>
                                );
                              })}
                            </div>
                            {isAnswered && (
                              <div className="rounded-lg border border-sky-500/30 bg-sky-950/20 p-3 text-xs text-slate-300">
                                <strong className="text-sky-300">Explanation:</strong>{" "}
                                {q.exp}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </SpotlightCard>
                )}

                {/* Prev / Complete / Next Quest Footer */}
                <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-800 bg-slate-900/80 p-4">
                  {currentSecIndex > 0 ? (
                    <Button
                      variant="outline"
                      onClick={() => {
                        setActiveSecId(allSections[currentSecIndex - 1].id);
                        window.scrollTo({ top: 0, behavior: "smooth" });
                      }}
                    >
                      <ChevronLeft className="h-4 w-4" /> Prev: §
                      {allSections[currentSecIndex - 1].num}
                    </Button>
                  ) : (
                    <div />
                  )}

                  <Button
                    variant={
                      completedQuests.includes(currentSection.id)
                        ? "emerald"
                        : "amber"
                    }
                    onClick={() => toggleQuestComplete(currentSection.id)}
                  >
                    <Sparkles className="h-4 w-4" />
                    {completedQuests.includes(currentSection.id)
                      ? "Quest Completed! (✓)"
                      : "Mark Quest Complete (+100 XP)"}
                  </Button>

                  {currentSecIndex < allSections.length - 1 ? (
                    <Button
                      variant="cyber"
                      onClick={() => {
                        if (!completedQuests.includes(currentSection.id)) {
                          toggleQuestComplete(currentSection.id);
                        }
                        setActiveSecId(allSections[currentSecIndex + 1].id);
                        window.scrollTo({ top: 0, behavior: "smooth" });
                      }}
                    >
                      Next: §{allSections[currentSecIndex + 1].num}{" "}
                      <ChevronRight className="h-4 w-4" />
                    </Button>
                  ) : (
                    <Button variant="crimson" onClick={() => setWorkspace("boss")}>
                      Enter Boss Arena →
                    </Button>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* ============================================================== */}
          {/* WORKSPACE 3: PROTOCOL ARCADE (MINI-GAMES + 7 SIMULATORS)       */}
          {/* ============================================================== */}
          {workspace === "arcade" && (
            <ArcadeGames
              interactivesHtml={corpusData.interactivesHtml}
              onAwardXp={awardXp}
            />
          )}

          {/* ============================================================== */}
          {/* WORKSPACE 4: BOSS ARENA (MIDTERM P1-P24 & 50-Q BOSS BATTLE)    */}
          {/* ============================================================== */}
          {workspace === "boss" && (
            <BossArena
              examPool={corpusData.examPool}
              checklist={corpusData.checklist}
              flashcards={corpusData.flashcards}
              checkedIds={checkedSkills}
              onToggleChecklist={toggleChecklistSkill}
              onJumpToSection={(secId) => {
                setActiveSecId(secId);
                setWorkspace("reader");
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
              onAwardXp={awardXp}
            />
          )}
        </main>

        {/* ================================================================ */}
        {/* CMD+K FULL-TEXT SEARCH COMMAND PALETTE WITH STOPWORD FILTER      */}
        {/* ================================================================ */}
        <CyberModal
          open={searchOpen}
          onOpenChange={setSearchOpen}
          title="🔍 Full-Text Lesson & Protocol Command Search (⌘K)"
        >
          <div className="space-y-4">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Type a protocol or concept (e.g. TCP, ALOHA, DNS, Checksum, Dijkstra, BGP)..."
              autoFocus
              className="w-full rounded-xl border border-sky-500/50 bg-slate-900 px-4 py-3 text-sm text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-400"
            />

            {/* Quick Suggestion Chips */}
            <div className="flex flex-wrap items-center gap-1.5 text-xs">
              <span className="text-slate-400 mr-1">Hot Tags:</span>
              {["TCP", "ALOHA", "DNS", "Checksum", "Dijkstra", "BGP", "Subnet", "RSA"].map(
                (tag) => (
                  <button
                    key={tag}
                    onClick={() => setSearchQuery(tag)}
                    className="rounded-lg border border-slate-800 bg-slate-900 px-2.5 py-1 font-mono text-sky-300 hover:border-sky-400"
                  >
                    {tag}
                  </button>
                )
              )}
            </div>

            {/* Results Area */}
            <div className="max-h-80 overflow-y-auto space-y-2 pr-1">
              {searchQuery.trim() !== "" &&
              (STOPWORDS.has(searchQuery.trim().toLowerCase()) ||
                (searchQuery.trim().length < 2 &&
                  !["ip", "cs"].includes(searchQuery.trim().toLowerCase()))) ? (
                <div className="rounded-xl border border-amber-500/30 bg-amber-950/20 p-4 text-center text-xs text-amber-200">
                  💡 <strong>"{searchQuery}"</strong> is a common filler word. Search for a networking concept like <strong>TCP</strong>, <strong>ALOHA</strong>, <strong>DNS</strong>, or <strong>Checksum</strong>!
                </div>
              ) : searchResults.length === 0 && searchQuery.trim() !== "" ? (
                <div className="p-6 text-center text-xs text-slate-400">
                  No lessons found matching "<strong>{searchQuery}</strong>".
                </div>
              ) : (
                searchResults.map((r) => (
                  <div
                    key={r.id}
                    onClick={() => {
                      const term = searchQuery.trim();
                      setActiveHighlightTerm(term);
                      setActiveSecId(r.id);
                      setWorkspace("reader");
                      setSearchOpen(false);
                    }}
                    className="cursor-pointer rounded-xl border border-slate-800 bg-slate-900/80 p-3.5 hover:border-sky-400 transition-all"
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-extrabold text-white text-sm">
                        Sector {r.chNum} • §{r.num} {r.title}
                      </span>
                      <Badge tone="cyan">{r.count} matches</Badge>
                    </div>
                    <p className="text-xs text-slate-300 line-clamp-2">
                      {r.snippet}
                    </p>
                  </div>
                ))
              )}
            </div>
          </div>
        </CyberModal>

        {/* ================================================================ */}
        {/* SLIDE-OVER DRAWER 1: TACTICAL FORMULA CODEX                      */}
        {/* ================================================================ */}
        <CyberDrawer
          open={formulaDrawerOpen}
          onOpenChange={setFormulaDrawerOpen}
          title="📐 Tactical Formula Codex (Ch 1–9 Equations)"
          subtitle="Zero-context-loss slide-over reference while solving problems"
        >
          <div
            className="lesson-prose"
            dangerouslySetInnerHTML={{ __html: corpusData.formulasHtml }}
          />
        </CyberDrawer>

        {/* ================================================================ */}
        {/* SLIDE-OVER DRAWER 2: PROTOCOL GLOSSARY                           */}
        {/* ================================================================ */}
        <CyberDrawer
          open={glossaryDrawerOpen}
          onOpenChange={setGlossaryDrawerOpen}
          title="📖 RFC & Textbook Protocol Glossary"
          subtitle="Instant lookup for all 66 core computer networking terms"
        >
          <div className="space-y-4">
            <input
              type="text"
              value={glossaryFilter}
              onChange={(e) => setGlossaryFilter(e.target.value)}
              placeholder="Filter glossary terms..."
              className="w-full rounded-xl border border-slate-800 bg-slate-900 px-3.5 py-2 text-sm text-white"
            />
            <div className="space-y-2.5">
              {corpusData.glossary
                .filter(
                  (g) =>
                    !glossaryFilter ||
                    g.term.toLowerCase().includes(glossaryFilter.toLowerCase()) ||
                    g.def.toLowerCase().includes(glossaryFilter.toLowerCase())
                )
                .map((g, i) => (
                  <div
                    key={i}
                    className="rounded-xl border border-slate-800 bg-slate-900/75 p-3.5"
                  >
                    <div className="font-extrabold text-sky-300 text-sm">
                      {g.term}
                    </div>
                    <div className="text-xs text-slate-300 mt-1 leading-relaxed">
                      {g.def}
                    </div>
                  </div>
                ))}
            </div>
          </div>
        </CyberDrawer>

        {/* ================================================================ */}
        {/* TROPHY CASE & NETRUNNER RANKS MODAL                              */}
        {/* ================================================================ */}
        <CyberModal
          open={trophyModalOpen}
          onOpenChange={setTrophyModalOpen}
          title="🏆 Netrunner Rank & Collectible Trophy Case"
        >
          <div className="space-y-5">
            <div className="rounded-xl border border-sky-500/30 bg-slate-900 p-4 flex items-center justify-between">
              <div>
                <div className="text-xs text-slate-400 font-mono">ACTIVE RANK</div>
                <div className="text-xl font-extrabold text-white">
                  LVL {currentRankObj.level} • {currentRankObj.title}
                </div>
              </div>
              <div className="text-right">
                <div className="text-xs text-slate-400 font-mono">TOTAL XP</div>
                <div className="text-2xl font-extrabold text-amber-400">{xp} ⚡</div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-80 overflow-y-auto">
              {TROPHIES.map((t) => {
                const unlocked =
                  (t.id === "first_quest" && completedQuests.length >= 1) ||
                  (t.id === "combo_3x" && combo >= 3) ||
                  (t.id === "ch1_master" &&
                    completedQuests.filter((id) => id.startsWith("ch1-")).length >= 4) ||
                  (t.id === "ch2_master" &&
                    completedQuests.filter((id) => id.startsWith("ch2-")).length >= 4) ||
                  (t.id === "ch3_master" &&
                    completedQuests.filter((id) => id.startsWith("ch3-")).length >= 4) ||
                  (t.id === "midterm_ready" && checkedSkills.length >= 15) ||
                  (t.id === "arcade_gamer" && xp >= 350) ||
                  (t.id === "grandmaster" && xp >= 2000);

                return (
                  <div
                    key={t.id}
                    className={`flex items-center gap-3 rounded-xl border p-3.5 ${
                      unlocked
                        ? "border-amber-400/50 bg-amber-500/10 text-white"
                        : "border-slate-800 bg-slate-900/40 text-slate-500 opacity-60"
                    }`}
                  >
                    <span className="text-2xl">{t.icon}</span>
                    <div>
                      <div className="text-sm font-extrabold">{t.name}</div>
                      <div className="text-xs">{t.desc}</div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </CyberModal>
      </div>
    </ClickSpark>
  );
};
