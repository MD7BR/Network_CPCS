import React, { useState } from "react";
import { SpotlightCard, TiltedCard, CountUp, StarBorder } from "./reactbits";
import { Button, Badge, Progress, Tabs, TabsList, TabsTrigger, TabsContent } from "./ui";
import {
  Swords,
  Trophy,
  Heart,
  Flame,
  CheckCircle2,
  XCircle,
  RotateCw,
  CheckSquare,
  Sparkles,
  ArrowRight,
  Shield,
} from "lucide-react";

export interface ExamQuestion {
  q: string;
  opts: string[];
  ans: number;
  exp: string;
}

export interface ChecklistItem {
  id: string;
  ch: string;
  text: string;
}

export interface FlashcardItem {
  id: number;
  ch: string;
  category: string;
  front: string;
  back: string;
}

export const BossArena: React.FC<{
  examPool: ExamQuestion[];
  checklist: ChecklistItem[];
  flashcards: FlashcardItem[];
  checkedIds: string[];
  onToggleChecklist: (id: string) => void;
  onJumpToSection: (secId: string) => void;
  onAwardXp: (amount: number, reason: string) => void;
}> = ({
  examPool,
  checklist,
  flashcards,
  checkedIds,
  onToggleChecklist,
  onJumpToSection,
  onAwardXp,
}) => {
  // ---- BOSS BATTLE EXAM STATE ----
  const [bossMode, setBossMode] = useState<"midterm" | "full">("midterm");
  const activeQuestions = bossMode === "midterm" ? examPool.slice(0, 24) : examPool;
  const [qIdx, setQIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [streak, setStreak] = useState(0);
  const [playerHearts, setPlayerHearts] = useState(5);
  const [showExplanation, setShowExplanation] = useState(false);

  const correctCount = Object.entries(answers).filter(
    ([idxStr, ansIdx]) => activeQuestions[Number(idxStr)]?.ans === ansIdx
  ).length;
  const bossHpPct = Math.max(
    0,
    Math.round(((activeQuestions.length - correctCount) / activeQuestions.length) * 100)
  );

  const handleSelectOption = (optIdx: number) => {
    if (answers[qIdx] !== undefined) return;
    const isRight = optIdx === activeQuestions[qIdx].ans;
    setAnswers((prev) => ({ ...prev, [qIdx]: optIdx }));
    setShowExplanation(true);

    if (isRight) {
      const nextStreak = streak + 1;
      setStreak(nextStreak);
      onAwardXp(60 * Math.min(5, nextStreak), `Boss Hit! (${nextStreak}x Combo)`);
    } else {
      setStreak(0);
      setPlayerHearts((h) => Math.max(1, h - 1));
    }
  };

  const resetBossBattle = (mode: "midterm" | "full") => {
    setBossMode(mode);
    setQIdx(0);
    setAnswers({});
    setStreak(0);
    setPlayerHearts(5);
    setShowExplanation(false);
  };

  // ---- 3D FLASHCARDS STATE ----
  const [fcFilter, setFcFilter] = useState("all");
  const filteredCards =
    fcFilter === "all" ? flashcards : flashcards.filter((c) => c.ch === fcFilter);
  const [fcIdx, setFcIdx] = useState(0);
  const [fcFlipped, setFcFlipped] = useState(false);
  const [masteredCards, setMasteredCards] = useState<number[]>([]);

  const currentCard = filteredCards[fcIdx] || flashcards[0];

  // ---- SKILL TREE CHECKLIST FILTER ----
  const [skillFilter, setSkillFilter] = useState("all");
  const filteredSkills = checklist.filter((item) => {
    if (skillFilter === "unmastered") return !checkedIds.includes(item.id);
    if (skillFilter === "midterm")
      return item.ch === "Ch 1" || item.ch === "Ch 2" || item.ch === "Ch 3";
    return true;
  });

  const currentQ = activeQuestions[qIdx];

  return (
    <div className="space-y-8">
      <Tabs defaultValue="boss">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <Badge tone="rose" className="mb-2">
              👾 WORKSPACE 4 • BOSS ARENA & MIDTERM GAUNTLET
            </Badge>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white">
              Defeat the Exam Boss & Master All 42 Midterm Skills
            </h2>
          </div>
          <TabsList>
            <TabsTrigger value="boss">
              <Swords className="h-4 w-4 text-rose-400" />
              1. Boss Battle ({activeQuestions.length} Qs)
            </TabsTrigger>
            <TabsTrigger value="p24">
              <Sparkles className="h-4 w-4 text-amber-400" />
              2. P1–P24 Study Guide
            </TabsTrigger>
            <TabsTrigger value="flashcards">
              <RotateCw className="h-4 w-4 text-sky-400" />
              3. 3D Holo-Cards ({flashcards.length})
            </TabsTrigger>
            <TabsTrigger value="skills">
              <CheckSquare className="h-4 w-4 text-emerald-400" />
              4. "I CAN" Skill Tree ({checkedIds.length}/{checklist.length})
            </TabsTrigger>
          </TabsList>
        </div>

        {/* ================================================================ */}
        {/* TAB 1: BOSS BATTLE EXAM ARENA                                    */}
        {/* ================================================================ */}
        <TabsContent value="boss">
          <SpotlightCard className="p-6 border-rose-500/35">
            {/* Boss HUD Bar */}
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-5 mb-6">
              <div className="flex items-center gap-3">
                <Button
                  size="sm"
                  variant={bossMode === "midterm" ? "crimson" : "outline"}
                  onClick={() => resetBossBattle("midterm")}
                >
                  🎯 Midterm Boss (P1–P24 Core)
                </Button>
                <Button
                  size="sm"
                  variant={bossMode === "full" ? "cyber" : "outline"}
                  onClick={() => resetBossBattle("full")}
                >
                  👑 Final Grandmaster Boss (All 50 Qs)
                </Button>
              </div>

              <div className="flex items-center gap-4 bg-slate-950 px-4 py-2 rounded-xl border border-slate-800">
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <Heart
                      key={i}
                      className={`h-4 w-4 ${
                        i <= playerHearts ? "fill-rose-500 text-rose-500" : "text-slate-700"
                      }`}
                    />
                  ))}
                </div>
                <div className="h-5 w-px bg-slate-800" />
                <div className="text-xs font-bold text-amber-400">
                  <Flame className="inline h-4 w-4 mr-0.5" /> {streak}x Streak
                </div>
                <div className="h-5 w-px bg-slate-800" />
                <div className="text-xs font-bold text-emerald-400">
                  Hits: {correctCount}/{activeQuestions.length}
                </div>
              </div>
            </div>

            {/* Boss Health Bar */}
            <div className="mb-6 rounded-2xl border border-rose-500/30 bg-slate-950/90 p-4">
              <div className="flex items-center justify-between text-xs font-extrabold uppercase tracking-wider mb-2">
                <span className="text-rose-400 flex items-center gap-2">
                  <Shield className="h-4 w-4" />
                  {bossMode === "midterm"
                    ? "BOSS: CPCS-371 MIDTERM GUARDIAN (CH 1–3)"
                    : "OVERLORD: RFC-9999 CORE MAINFRAME (CH 1–9)"}
                </span>
                <span className="text-white font-mono">
                  BOSS HP: <CountUp to={bossHpPct} suffix="%" />
                </span>
              </div>
              <Progress
                value={bossHpPct}
                indicatorColor="linear-gradient(90deg,#f43f5e,#f97316,#eab308)"
              />
            </div>

            {/* Active Question Card */}
            {currentQ && (
              <div className="space-y-5">
                <div className="flex items-center justify-between">
                  <Badge tone="cyan">
                    STRIKE #{qIdx + 1} OF {activeQuestions.length}
                  </Badge>
                  <span className="text-xs text-slate-400 font-mono">
                    Reward: +{60 * Math.max(1, streak)} XP
                  </span>
                </div>

                <h3 className="text-lg sm:text-xl font-extrabold text-white leading-snug">
                  {currentQ.q}
                </h3>

                <div className="grid grid-cols-1 gap-3">
                  {currentQ.opts.map((opt, idx) => {
                    const userChoice = answers[qIdx];
                    const isAnswered = userChoice !== undefined;
                    const isRight = idx === currentQ.ans;
                    const isPicked = userChoice === idx;

                    return (
                      <button
                        key={idx}
                        onClick={() => handleSelectOption(idx)}
                        className={`flex items-center justify-between p-4 rounded-xl border text-left text-sm sm:text-base font-semibold transition-all ${
                          !isAnswered
                            ? "border-slate-800 bg-slate-950/80 hover:border-sky-400/60 text-slate-200"
                            : isRight
                            ? "border-emerald-500 bg-emerald-500/15 text-emerald-300"
                            : isPicked
                            ? "border-rose-500 bg-rose-500/15 text-rose-300"
                            : "border-slate-800/40 bg-slate-950/30 text-slate-500"
                        }`}
                      >
                        <span>
                          <strong className="mr-2.5 text-sky-400 font-mono">
                            [{["A", "B", "C", "D"][idx]}]
                          </strong>
                          {opt}
                        </span>
                        {isAnswered && isRight && (
                          <CheckCircle2 className="h-5 w-5 text-emerald-400 shrink-0" />
                        )}
                        {isAnswered && isPicked && !isRight && (
                          <XCircle className="h-5 w-5 text-rose-400 shrink-0" />
                        )}
                      </button>
                    );
                  })}
                </div>

                {showExplanation && answers[qIdx] !== undefined && (
                  <div className="rounded-xl border border-sky-500/40 bg-sky-950/25 p-4 text-sm text-slate-200">
                    <div className="font-extrabold text-sky-300 text-xs uppercase mb-1">
                      📘 Tactical Debrief & Textbook Proof
                    </div>
                    {currentQ.exp}
                  </div>
                )}

                {/* Question Navigator Bar */}
                <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-slate-800">
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={qIdx === 0}
                      onClick={() => {
                        setQIdx((i) => Math.max(0, i - 1));
                        setShowExplanation(true);
                      }}
                    >
                      ← Prev
                    </Button>
                    <Button
                      variant="cyber"
                      size="sm"
                      disabled={qIdx === activeQuestions.length - 1}
                      onClick={() => {
                        setQIdx((i) => Math.min(activeQuestions.length - 1, i + 1));
                        setShowExplanation(true);
                      }}
                    >
                      Next Target →
                    </Button>
                  </div>

                  <div className="flex flex-wrap gap-1.5 max-w-md">
                    {activeQuestions.map((_, i) => {
                      const ans = answers[i];
                      const right = ans !== undefined && ans === activeQuestions[i].ans;
                      return (
                        <button
                          key={i}
                          onClick={() => {
                            setQIdx(i);
                            setShowExplanation(true);
                          }}
                          className={`h-7 w-7 rounded-lg font-mono text-xs font-bold transition-all ${
                            qIdx === i
                              ? "ring-2 ring-sky-400 bg-sky-500/30 text-white"
                              : ans === undefined
                              ? "bg-slate-900 text-slate-400 border border-slate-800"
                              : right
                              ? "bg-emerald-500/25 text-emerald-300 border border-emerald-500/40"
                              : "bg-rose-500/25 text-rose-300 border border-rose-500/40"
                          }`}
                        >
                          {i + 1}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}
          </SpotlightCard>
        </TabsContent>

        {/* ================================================================ */}
        {/* TAB 2: MIDTERM STUDY GUIDE P1-P24 DIRECT WORKBENCH               */}
        {/* ================================================================ */}
        <TabsContent value="p24">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                ch: "Sector 1 • Chapter 1",
                secId: "ch1-8",
                probs: "Practice Problems P1 – P8",
                color: "rgba(99, 102, 241, 0.25)",
                tone: "cyan" as const,
                items: [
                  "P1: Units Conversion (MB to bits, µs to ms)",
                  "P2: Transmission (L/R) vs Propagation (d/s) Dominance",
                  "P3: Store-and-Forward 1 Packet vs 3 Pipelined Packets",
                  "P4: Caravan Analogy (100 km/h vs 1000 km/h Toll Booths)",
                  "P5: Traffic Intensity La/R = 0.80 vs Queue Overflow",
                  "P6: Bottleneck Link End-to-End Throughput",
                  "P7: Packet vs Circuit Switching (35 Users Binomial)",
                  "P8: 5-Layer Internet Stack & Encapsulation PDUs",
                ],
              },
              {
                ch: "Sector 2 • Chapter 2",
                secId: "ch2-8",
                probs: "Practice Problems P9 – P16",
                color: "rgba(168, 85, 247, 0.25)",
                tone: "purple" as const,
                items: [
                  "P9: Non-Persistent (10 RTT) vs Persistent HTTP",
                  "P10: HTTP Headers & 304 Not Modified Conditional GET",
                  "P11: Four Components of HTTP State Cookies",
                  "P12: Web Caching Hit-Rate Average Delay (1.21 s)",
                  "P13: SMTP Push vs POP3/IMAP Pull Mail Protocols",
                  "P14: DNS Hierarchy, Iterative Queries & Resource Records",
                  "P15: Client-Server vs P2P File Distribution Scaling",
                  "P16: BitTorrent Rarest-First & Tit-for-Tat Unchoking",
                ],
              },
              {
                ch: "Sector 3 • Chapter 3",
                secId: "ch3-8",
                probs: "Practice Problems P17 – P24",
                color: "rgba(56, 189, 248, 0.25)",
                tone: "emerald" as const,
                items: [
                  "P17: UDP 2-Tuple vs TCP 4-Tuple Socket Demux",
                  "P18: 16-Bit 1's Complement Checksum & Wraparound Carry",
                  "P19: rdt 1.0 → 3.0 FSMs & Corrupted ACK/NAK Flaw",
                  "P20: Stop-and-Wait Utilization (0.027%) vs Pipelining N",
                  "P21: Multi-Step TCP Seq/ACK Trace & Out-of-Order Gaps",
                  "P22: EWMA EstimatedRTT, DevRTT & TimeoutInterval",
                  "P23: Flow Control rwnd vs Congestion Control & 3-Way SYN",
                  "P24: TCP Reno vs Tahoe Fast Recovery & AIMD Sawtooth",
                ],
              },
            ].map((group, idx) => (
              <SpotlightCard key={idx} spotlightColor={group.color} className="p-6 flex flex-col justify-between">
                <div>
                  <Badge tone={group.tone}>{group.ch}</Badge>
                  <h3 className="text-xl font-extrabold text-white mt-2 mb-3">
                    {group.probs}
                  </h3>
                  <ul className="space-y-2 text-xs sm:text-sm text-slate-300 mb-6">
                    {group.items.map((it, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <span className="text-sky-400 font-bold">▸</span>
                        <span>{it}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <StarBorder
                  onClick={() => {
                    onAwardXp(100, `Opened ${group.probs} Workbench`);
                    onJumpToSection(group.secId);
                  }}
                  className="w-full cursor-pointer"
                >
                  <span className="flex items-center justify-center gap-2 font-extrabold text-sky-300 text-sm">
                    Open Step-by-Step Solutions (+100 XP) <ArrowRight className="h-4 w-4" />
                  </span>
                </StarBorder>
              </SpotlightCard>
            ))}
          </div>
        </TabsContent>

        {/* ================================================================ */}
        {/* TAB 3: 3D HOLO-FLASHCARDS                                        */}
        {/* ================================================================ */}
        <TabsContent value="flashcards">
          <SpotlightCard className="p-6">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
              <div className="flex flex-wrap gap-1.5">
                {["all", "ch1", "ch2", "ch3", "ch4", "ch5", "ch6", "ch7", "ch8", "ch9"].map(
                  (c) => (
                    <Button
                      key={c}
                      size="sm"
                      variant={fcFilter === c ? "cyber" : "outline"}
                      onClick={() => {
                        setFcFilter(c);
                        setFcIdx(0);
                        setFcFlipped(false);
                      }}
                    >
                      {c === "all" ? "All Sectors" : c.toUpperCase()}
                    </Button>
                  )
                )}
              </div>
              <Badge tone="emerald">
                Mastered: {masteredCards.length} / {flashcards.length} Cards
              </Badge>
            </div>

            {currentCard && (
              <div className="max-w-2xl mx-auto space-y-6">
                <TiltedCard
                  onClick={() => setFcFlipped((f) => !f)}
                  className="cursor-pointer"
                >
                  <div className="min-h-[240px] flex flex-col justify-between rounded-2xl border-2 border-sky-500/40 bg-gradient-to-br from-slate-900 via-slate-950 to-indigo-950/60 p-8 shadow-2xl">
                    <div className="flex items-center justify-between text-xs font-mono text-slate-400">
                      <Badge tone="cyan">{currentCard.category}</Badge>
                      <span>
                        Card {fcIdx + 1} of {filteredCards.length} • Click to Flip
                      </span>
                    </div>

                    <div className="my-6 text-center">
                      {!fcFlipped ? (
                        <>
                          <div className="text-xs uppercase tracking-widest text-sky-400 font-bold mb-2">
                            PROTOCOL TERM / CONCEPT
                          </div>
                          <div className="text-2xl sm:text-3xl font-extrabold text-white">
                            {currentCard.front}
                          </div>
                        </>
                      ) : (
                        <>
                          <div className="text-xs uppercase tracking-widest text-emerald-400 font-bold mb-2">
                            TEXTBOOK DEFINITION & MECHANISM
                          </div>
                          <div className="text-base sm:text-lg font-medium text-slate-200 leading-relaxed">
                            {currentCard.back}
                          </div>
                        </>
                      )}
                    </div>

                    <div className="text-center text-xs text-slate-500 font-mono">
                      [Tap Card to Flip 3D Perspective]
                    </div>
                  </div>
                </TiltedCard>

                <div className="flex flex-wrap items-center justify-between gap-3">
                  <Button
                    variant="outline"
                    onClick={() => {
                      setFcFlipped(false);
                      setFcIdx((i) => (i - 1 + filteredCards.length) % filteredCards.length);
                    }}
                  >
                    ← Previous Card
                  </Button>

                  <Button
                    variant="emerald"
                    onClick={() => {
                      if (!masteredCards.includes(currentCard.id)) {
                        setMasteredCards((m) => [...m, currentCard.id]);
                        onAwardXp(40, `Mastered Card: ${currentCard.front}`);
                      }
                      setFcFlipped(false);
                      setFcIdx((i) => (i + 1) % filteredCards.length);
                    }}
                  >
                    <Trophy className="h-4 w-4" /> Got It! (+40 XP)
                  </Button>

                  <Button
                    variant="cyber"
                    onClick={() => {
                      setFcFlipped(false);
                      setFcIdx((i) => (i + 1) % filteredCards.length);
                    }}
                  >
                    Next Card →
                  </Button>
                </div>
              </div>
            )}
          </SpotlightCard>
        </TabsContent>

        {/* ================================================================ */}
        {/* TAB 4: 55-ITEM "I CAN..." SKILL TREE CHECKLIST                   */}
        {/* ================================================================ */}
        <TabsContent value="skills">
          <SpotlightCard className="p-6">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4 mb-6">
              <div>
                <h3 className="text-xl font-extrabold text-white">
                  "I CAN..." Mastery Skill Tree (42 Official Midterm + 13 Advanced)
                </h3>
                <p className="text-xs text-slate-400">
                  Tick each skill only when you can solve or explain it without looking at notes (+75 XP each).
                </p>
              </div>
              <div className="flex gap-2">
                <Button
                  size="sm"
                  variant={skillFilter === "all" ? "cyber" : "outline"}
                  onClick={() => setSkillFilter("all")}
                >
                  All 55 Skills
                </Button>
                <Button
                  size="sm"
                  variant={skillFilter === "midterm" ? "amber" : "outline"}
                  onClick={() => setSkillFilter("midterm")}
                >
                  Midterm Ch 1–3 (42)
                </Button>
                <Button
                  size="sm"
                  variant={skillFilter === "unmastered" ? "crimson" : "outline"}
                  onClick={() => setSkillFilter("unmastered")}
                >
                  Unmastered Only
                </Button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {filteredSkills.map((item) => {
                const done = checkedIds.includes(item.id);
                return (
                  <div
                    key={item.id}
                    onClick={() => onToggleChecklist(item.id)}
                    className={`cursor-pointer flex items-start gap-3 p-3.5 rounded-xl border transition-all ${
                      done
                        ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-200"
                        : "border-slate-800 bg-slate-950/60 hover:border-sky-500/40 text-slate-300"
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={done}
                      onChange={() => {}}
                      className="mt-1 h-4 w-4 rounded accent-emerald-500 cursor-pointer"
                    />
                    <div className="text-xs sm:text-sm leading-relaxed">
                      <Badge
                        tone={
                          item.ch === "Ch 1"
                            ? "cyan"
                            : item.ch === "Ch 2"
                            ? "purple"
                            : item.ch === "Ch 3"
                            ? "amber"
                            : "emerald"
                        }
                        className="mr-2"
                      >
                        {item.ch}
                      </Badge>
                      <span className={done ? "line-through opacity-80" : "font-medium"}>
                        {item.text}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </SpotlightCard>
        </TabsContent>
      </Tabs>
    </div>
  );
};
