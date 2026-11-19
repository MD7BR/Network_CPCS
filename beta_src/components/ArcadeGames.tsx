import React, { useState, useEffect } from "react";
import { SpotlightCard, CountUp, DecryptedText, StarBorder } from "./reactbits";
import { Button, Badge, Progress, Tabs, TabsList, TabsTrigger, TabsContent } from "./ui";
import {
  ShieldAlert,
  Zap,
  Flame,
  Heart,
  Play,
  RotateCcw,
  Cpu,
  Layers,
  Terminal,
  CheckCircle2,
  XCircle,
} from "lucide-react";

interface PacketEntity {
  id: number;
  label: string;
  proto: string;
  srcIp: string;
  dstPort: number;
  category: "web" | "dns" | "mail" | "attack";
  hint: string;
}

const PACKET_TEMPLATES: Omit<PacketEntity, "id">[] = [
  {
    label: "HTTP/1.1 GET /kurose/ch1.html",
    proto: "TCP",
    srcIp: "192.168.1.42",
    dstPort: 80,
    category: "web",
    hint: "Port 80/443 Application HTTP Web request",
  },
  {
    label: "TLS 1.3 ClientHello (HTTPS)",
    proto: "TCP",
    srcIp: "172.16.4.19",
    dstPort: 443,
    category: "web",
    hint: "Port 443 Encrypted Web traffic",
  },
  {
    label: "DNS Type A Query: cs.umass.edu",
    proto: "UDP",
    srcIp: "10.0.12.5",
    dstPort: 53,
    category: "dns",
    hint: "Port 53 UDP Domain Name resolution",
  },
  {
    label: "DNS Type MX Query: kau.edu.sa",
    proto: "UDP",
    srcIp: "10.0.8.88",
    dstPort: 53,
    category: "dns",
    hint: "Port 53 Mail Exchange lookup",
  },
  {
    label: "SMTP HELO & MAIL FROM: alice@kau.edu",
    proto: "TCP",
    srcIp: "192.168.10.9",
    dstPort: 25,
    category: "mail",
    hint: "Port 25 SMTP Push Electronic Mail",
  },
  {
    label: "⚠️ SYN FLOOD: 50,000 Half-Open SYNs (ACK=0)",
    proto: "TCP",
    srcIp: "203.0.113.66 (Spoofed)",
    dstPort: 80,
    category: "attack",
    hint: "DDoS SYN Flood Attack — Drop at Firewall!",
  },
  {
    label: "⚠️ Self-Propagating Worm Overflow 0x909090",
    proto: "UDP",
    srcIp: "198.51.100.13",
    dstPort: 1434,
    category: "attack",
    hint: "Malware Worm payload — Drop immediately!",
  },
  {
    label: "⚠️ IP Spoofed Land Attack (SrcIP == DstIP)",
    proto: "TCP",
    srcIp: "127.0.0.1 (Forged)",
    dstPort: 22,
    category: "attack",
    hint: "Spoofed Source Address — Drop at Ingress Filter!",
  },
];

const BLITZ_CHALLENGES = [
  {
    q: "What is the Transport Layer PDU (packet name) called?",
    opts: ["Message", "Segment", "Datagram", "Frame"],
    ans: 1,
    tag: "Ch 1.5 Encapsulation",
  },
  {
    q: "Which formula computes Transmission Delay (pushing bits onto the wire)?",
    opts: ["d / s", "L / R", "La / R", "(1 - α)RTT"],
    ans: 1,
    tag: "Ch 1.4 Nodal Delay",
  },
  {
    q: "What is the maximum theoretical channel efficiency of Slotted ALOHA?",
    opts: ["18.4% (1/2e)", "36.8% (1/e)", "50.0%", "100%"],
    ans: 1,
    tag: "Ch 6.3 Multiple Access",
  },
  {
    q: "Which HTTP status code indicates a cached object is still fresh (Conditional GET)?",
    opts: ["200 OK", "301 Moved", "304 Not Modified", "404 Not Found"],
    ans: 2,
    tag: "Ch 2.2 Web Caching",
  },
  {
    q: "How many fields are in a connectionless UDP segment header?",
    opts: ["4 fields (8 bytes total)", "8 fields (20 bytes)", "6 fields (12 bytes)", "2 fields (4 bytes)"],
    ans: 0,
    tag: "Ch 3.3 UDP Header",
  },
  {
    q: "When traffic intensity La/R > 1, what happens to the router queue?",
    opts: [
      "Queue stays empty",
      "Queue grows without bound & packet loss occurs",
      "Propagation speed doubles",
      "Checksums auto-repair",
    ],
    ans: 1,
    tag: "Ch 1.4 Traffic Intensity",
  },
  {
    q: "How many duplicate ACKs trigger TCP Fast Retransmit before timeout?",
    opts: ["1 duplicate ACK", "2 duplicate ACKs", "3 duplicate ACKs", "8 duplicate ACKs"],
    ans: 2,
    tag: "Ch 3.5 Reliable TCP",
  },
  {
    q: "Which table lookup rule do IP routers use to match destination prefixes?",
    opts: ["Shortest Prefix Match", "Longest Prefix Matching", "Exact MAC Match", "First-Come Match"],
    ans: 1,
    tag: "Ch 4.2 Forwarding",
  },
];

const DISSECTOR_PROTOCOLS: Record<
  string,
  {
    name: string;
    layer: string;
    color: string;
    hexDump: string;
    fields: Array<{ name: string; bits: string; value: string; desc: string }>;
  }
> = {
  tcp: {
    name: "TCP Segment Header (20 Bytes Fixed)",
    layer: "Layer 4 • Transport Layer (RFC 793 / 9293)",
    color: "#38BDF8",
    hexDump: "0x C001 0050 000003E8 000004B0 5018 4000 A7F2 0000",
    fields: [
      {
        name: "Source Port",
        bits: "16 bits (Bytes 0–1)",
        value: "49153 (Ephemeral Client)",
        desc: "Identifies the sending application process socket.",
      },
      {
        name: "Destination Port",
        bits: "16 bits (Bytes 2–3)",
        value: "80 (HTTP Web Server)",
        desc: "Demultiplexes segment to the target server process socket.",
      },
      {
        name: "Sequence Number",
        bits: "32 bits (Bytes 4–7)",
        value: "Seq = 1000 (First data byte)",
        desc: "Byte-stream offset of the first data byte in this segment.",
      },
      {
        name: "Acknowledgment Number",
        bits: "32 bits (Bytes 8–11)",
        value: "ACK = 1200 (Next expected byte)",
        desc: "Cumulative ACK telling sender all bytes through 1199 arrived safely.",
      },
      {
        name: "Header Len + Control Flags",
        bits: "16 bits (SYN, ACK, FIN, RST, PSH, URG)",
        value: "IHL=5 (20B), ACK=1, PSH=1",
        desc: "Manages 3-way handshake (SYN), teardown (FIN), reset (RST), and ACK validity.",
      },
      {
        name: "Receive Window (rwnd)",
        bits: "16 bits (Bytes 14–15)",
        value: "16,384 bytes free buffer",
        desc: "Flow control: advertises spare receiver buffer space RcvBuffer - buffered.",
      },
      {
        name: "Internet Checksum",
        bits: "16 bits (Bytes 16–17)",
        value: "0xA7F2 (1's Complement Sum)",
        desc: "Detects bit errors across pseudo-header, TCP header, and payload.",
      },
    ],
  },
  udp: {
    name: "UDP Datagram Header (8 Bytes Fixed)",
    layer: "Layer 4 • Transport Layer (RFC 768)",
    color: "#818CF8",
    hexDump: "0x D431 0035 0024 B8E1",
    fields: [
      {
        name: "Source Port",
        bits: "16 bits (Bytes 0–1)",
        value: "54321",
        desc: "Optional return port for replies.",
      },
      {
        name: "Destination Port",
        bits: "16 bits (Bytes 2–3)",
        value: "53 (DNS Server)",
        desc: "2-tuple demultiplexing target port.",
      },
      {
        name: "Length",
        bits: "16 bits (Bytes 4–5)",
        value: "36 bytes (8B header + 28B payload)",
        desc: "Total length of UDP segment in bytes.",
      },
      {
        name: "Checksum",
        bits: "16 bits (Bytes 6–7)",
        value: "0xB8E1",
        desc: "16-bit 1's complement sum with end-around carry to detect link bit flips.",
      },
    ],
  },
  ipv4: {
    name: "IPv4 Datagram Header (20 Bytes Base)",
    layer: "Layer 3 • Network Layer (RFC 791)",
    color: "#10B981",
    hexDump: "0x 4500 05DC 1C46 2000 4006 B1E6 C0A80105 CB007101",
    fields: [
      {
        name: "Version + IHL + TOS",
        bits: "16 bits",
        value: "Ver=4, IHL=5 (20B), ECN=0",
        desc: "Specifies IPv4 protocol version and 32-bit header word count.",
      },
      {
        name: "Total Length",
        bits: "16 bits",
        value: "1500 bytes (Ethernet MTU)",
        desc: "Combined length of IPv4 header plus encapsulated payload.",
      },
      {
        name: "ID + Flags + Fragment Offset",
        bits: "32 bits",
        value: "ID=0x1C46, MF=1, Offset=185 (1480/8)",
        desc: "Supports IPv4 datagram fragmentation across small-MTU links in 8-byte units.",
      },
      {
        name: "TTL + Upper Protocol",
        bits: "16 bits",
        value: "TTL=64 hops, Proto=6 (TCP)",
        desc: "Time-to-Live decrements at every router hop; Protocol binds to TCP (6) or UDP (17).",
      },
      {
        name: "Source & Destination IPv4",
        bits: "64 bits (32b + 32b)",
        value: "192.168.1.5 → 203.0.113.1",
        desc: "Logical 32-bit network addresses inspected via Longest Prefix Matching.",
      },
    ],
  },
  ethernet: {
    name: "IEEE 802.3 Ethernet Frame",
    layer: "Layer 2 • Link Layer (LAN)",
    color: "#F59E0B",
    hexDump: "0x AAAAAAAAAAAAAAAB 001A2B3C4D5E 0800 [IPv4 Payload] 9F4C210B",
    fields: [
      {
        name: "Preamble + SFD",
        bits: "64 bits (8 Bytes)",
        value: "7x 10101010 + 10101011",
        desc: "Synchronizes receiver NIC clock with sender clock.",
      },
      {
        name: "Destination & Source MAC",
        bits: "96 bits (48b + 48b)",
        value: "FF:FF:FF:FF:FF:FF ← 00:1A:2B:3C:4D:5E",
        desc: "48-bit physical adapter addresses used by self-learning L2 switches.",
      },
      {
        name: "EtherType",
        bits: "16 bits (2 Bytes)",
        value: "0x0800 (IPv4) / 0x0806 (ARP)",
        desc: "Demultiplexes frame payload to the proper Network Layer protocol.",
      },
      {
        name: "CRC-32 Frame Check Sequence",
        bits: "32 bits (4 Bytes)",
        value: "0x9F4C210B",
        desc: "Cyclic Redundancy Check remainder R computed via generator polynomial G(D).",
      },
    ],
  },
};

export const ArcadeGames: React.FC<{
  interactivesHtml: string;
  onAwardXp: (amount: number, reason: string) => void;
}> = ({ interactivesHtml, onAwardXp }) => {
  // ---- MINI-GAME 1: ROUTER RUSH STATE ----
  const [rushActive, setRushActive] = useState(false);
  const [rushScore, setRushScore] = useState(0);
  const [rushCombo, setRushCombo] = useState(1);
  const [rushHearts, setRushHearts] = useState(3);
  const [rushQueue, setRushQueue] = useState<PacketEntity[]>([]);
  const [rushFeedback, setRushFeedback] = useState("Click 'Start Router Rush' to defend your core link!");

  useEffect(() => {
    if (!rushActive) return;
    const spawner = setInterval(() => {
      setRushQueue((prev) => {
        if (prev.length >= 5) {
          // Buffer overflow (La/R > 1)!
          setRushHearts((h) => {
            if (h <= 1) {
              setRushActive(false);
              setRushFeedback("💥 BUFFER OVERFLOW (La/R > 1)! Packet loss overwhelmed the router.");
              return 0;
            }
            setRushFeedback("⚠️ Queue full! Dropped tail packet (-1 Heart)");
            return h - 1;
          });
          setRushCombo(1);
          return prev.slice(1);
        }
        const tpl = PACKET_TEMPLATES[Math.floor(Math.random() * PACKET_TEMPLATES.length)];
        return [...prev, { ...tpl, id: Date.now() + Math.random() }];
      });
    }, 1900);
    return () => clearInterval(spawner);
  }, [rushActive]);

  const startRush = () => {
    const first = PACKET_TEMPLATES[0];
    setRushQueue([{ ...first, id: Date.now() }]);
    setRushScore(0);
    setRushCombo(1);
    setRushHearts(3);
    setRushActive(true);
    setRushFeedback("⚡ Packets arriving! Route valid ports or DROP attacks!");
  };

  const handleRouteDecision = (choice: "web" | "dns" | "mail" | "attack") => {
    if (!rushActive || rushQueue.length === 0) return;
    const head = rushQueue[0];
    if (head.category === choice) {
      const gained = 25 * rushCombo;
      setRushScore((s) => s + gained);
      setRushCombo((c) => Math.min(5, c + 1));
      setRushQueue((q) => q.slice(1));
      setRushFeedback(
        choice === "attack"
          ? `🛡️ Blocked ${head.label}! (+${gained} pts • ${rushCombo}x Combo)`
          : `✅ Routed ${head.proto} :${head.dstPort} with zero queuing loss! (+${gained} pts)`
      );
      onAwardXp(20 * rushCombo, `Router Rush: ${head.proto} :${head.dstPort}`);
    } else {
      setRushCombo(1);
      setRushHearts((h) => {
        if (h <= 1) {
          setRushActive(false);
          setRushFeedback(`💥 Misrouted packet! Hint: ${head.hint}`);
          return 0;
        }
        return h - 1;
      });
      setRushFeedback(`❌ Misrouted! ${head.hint}`);
      setRushQueue((q) => q.slice(1));
    }
  };

  // ---- MINI-GAME 2: PROTOCOL BLITZ STATE ----
  const [blitzIdx, setBlitzIdx] = useState(0);
  const [blitzStreak, setBlitzStreak] = useState(0);
  const [blitzScore, setBlitzScore] = useState(0);
  const [blitzSelected, setBlitzSelected] = useState<number | null>(null);

  const handleBlitzAnswer = (optIdx: number) => {
    if (blitzSelected !== null) return;
    setBlitzSelected(optIdx);
    const current = BLITZ_CHALLENGES[blitzIdx];
    if (optIdx === current.ans) {
      const nextStreak = blitzStreak + 1;
      setBlitzStreak(nextStreak);
      setBlitzScore((s) => s + 100 * nextStreak);
      onAwardXp(40 * Math.min(4, nextStreak), `Blitz Combo ${nextStreak}x!`);
    } else {
      setBlitzStreak(0);
    }
  };

  const nextBlitz = () => {
    setBlitzSelected(null);
    setBlitzIdx((i) => (i + 1) % BLITZ_CHALLENGES.length);
  };

  // ---- PACKET DISSECTOR STATE ----
  const [activeProto, setActiveProto] = useState<string>("tcp");
  const [activeFieldIdx, setActiveFieldIdx] = useState<number>(0);

  // Trigger legacy calculator initializers when engineering tab mounts
  const initLegacyCalculators = () => {
    setTimeout(() => {
      const win = window as unknown as Record<string, (() => void) | undefined>;
      if (typeof win.initSectionInteractives === "function") {
        win.initSectionInteractives();
      }
    }, 80);
  };

  const trafficIntensityPct = Math.min(100, (rushQueue.length / 5) * 100);
  const currentProto = DISSECTOR_PROTOCOLS[activeProto];

  return (
    <div className="space-y-8">
      <Tabs defaultValue="rush" onValueChange={() => initLegacyCalculators()}>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <Badge tone="cyan" className="mb-2">
              🕹️ WORKSPACE 3 • PROTOCOL ARCADE & TELEMETRY LABS
            </Badge>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white">
              Interactive Mini-Games & Bit-Accurate Simulators
            </h2>
          </div>
          <TabsList>
            <TabsTrigger value="rush">
              <ShieldAlert className="h-4 w-4 text-rose-400" />
              1. Router Rush Game
            </TabsTrigger>
            <TabsTrigger value="blitz">
              <Flame className="h-4 w-4 text-amber-400" />
              2. Protocol Blitz
            </TabsTrigger>
            <TabsTrigger value="dissector">
              <Layers className="h-4 w-4 text-sky-400" />
              3. Packet Dissector
            </TabsTrigger>
            <TabsTrigger value="simulators">
              <Cpu className="h-4 w-4 text-emerald-400" />
              4. All 7 Engineering Labs
            </TabsTrigger>
          </TabsList>
        </div>

        {/* ================================================================ */}
        {/* TAB 1: ROUTER RUSH - PLAYABLE PACKET DEFENSE MINI-GAME           */}
        {/* ================================================================ */}
        <TabsContent value="rush">
          <SpotlightCard className="p-6 border-sky-500/30">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4 mb-6">
              <div>
                <div className="flex items-center gap-2">
                  <Badge tone="rose">ARCADE MINI-GAME</Badge>
                  <Badge tone="amber">Queue Physics: La / R</Badge>
                </div>
                <h3 className="text-xl font-extrabold text-white mt-1">
                  Router Rush: Firewall & Switching Fabric Defense
                </h3>
                <p className="text-xs text-slate-400">
                  Inspect the head-of-line packet in your router input port. Route valid segments by port number or drop DDoS / Spoofed packets before traffic intensity La/R overflows!
                </p>
              </div>

              <div className="flex items-center gap-4 bg-slate-950/90 border border-slate-800 px-4 py-2.5 rounded-2xl">
                <div className="text-center">
                  <div className="text-[10px] uppercase text-slate-400 font-bold">Score</div>
                  <div className="text-lg font-extrabold text-sky-400">
                    <CountUp to={rushScore} />
                  </div>
                </div>
                <div className="h-7 w-px bg-slate-800" />
                <div className="text-center">
                  <div className="text-[10px] uppercase text-slate-400 font-bold">Combo</div>
                  <div className="text-lg font-extrabold text-amber-400">{rushCombo}x 🔥</div>
                </div>
                <div className="h-7 w-px bg-slate-800" />
                <div className="text-center">
                  <div className="text-[10px] uppercase text-slate-400 font-bold">Router Integrity</div>
                  <div className="flex items-center gap-1 mt-0.5">
                    {[1, 2, 3].map((i) => (
                      <Heart
                        key={i}
                        className={`h-4 w-4 ${
                          i <= rushHearts ? "fill-rose-500 text-rose-500" : "text-slate-700"
                        }`}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Router Buffer La/R Meter */}
            <div className="mb-6">
              <div className="flex justify-between text-xs font-bold mb-1.5">
                <span className="text-slate-300">
                  Router Output Buffer Queue ({rushQueue.length} / 5 Packets)
                </span>
                <span
                  className={
                    trafficIntensityPct >= 80
                      ? "text-rose-400 animate-pulse"
                      : "text-emerald-400"
                  }
                >
                  Traffic Intensity La/R = {(rushQueue.length / 5).toFixed(2)}
                </span>
              </div>
              <Progress
                value={trafficIntensityPct}
                indicatorColor={
                  trafficIntensityPct >= 80
                    ? "linear-gradient(90deg,#f43f5e,#ef4444)"
                    : "linear-gradient(90deg,#10b981,#38bdf8)"
                }
              />
            </div>

            {/* Active Head-of-Line Packet Display */}
            <div className="min-h-[175px] flex flex-col justify-center items-center rounded-2xl border border-slate-800 bg-slate-950/90 p-6 mb-6 relative overflow-hidden">
              {!rushActive ? (
                <div className="text-center space-y-4">
                  <p className="text-sm text-slate-300 font-medium">{rushFeedback}</p>
                  <StarBorder onClick={startRush} className="cursor-pointer">
                    <span className="flex items-center gap-2 font-extrabold text-sky-300 text-sm">
                      <Play className="h-4 w-4 fill-sky-400" />
                      {rushScore > 0 ? "Play Again" : "Start Router Rush (+XP)"}
                    </span>
                  </StarBorder>
                </div>
              ) : rushQueue.length === 0 ? (
                <div className="text-center text-emerald-400 font-mono text-sm animate-pulse">
                  ⚡ Line clear! Waiting for next arriving datagram...
                </div>
              ) : (
                <div className="w-full max-w-xl space-y-3">
                  <div className="flex items-center justify-between text-xs font-mono">
                    <Badge tone={rushQueue[0].category === "attack" ? "rose" : "cyan"}>
                      HEAD-OF-LINE PACKET • PROTO: {rushQueue[0].proto}
                    </Badge>
                    <span className="text-slate-400">
                      SRC: {rushQueue[0].srcIp} → DST PORT: {rushQueue[0].dstPort}
                    </span>
                  </div>
                  <div className="p-4 rounded-xl border border-sky-500/30 bg-slate-900/90 font-mono text-base sm:text-lg font-extrabold text-white">
                    {rushQueue[0].label}
                  </div>
                  <div className="text-xs text-sky-300/90 font-mono">{rushFeedback}</div>
                </div>
              )}
            </div>

            {/* Switching Fabric Action Controls */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <Button
                variant="cyber"
                disabled={!rushActive || rushQueue.length === 0}
                onClick={() => handleRouteDecision("web")}
                className="py-3.5"
              >
                🌐 Route Web (:80 / :443)
              </Button>
              <Button
                variant="emerald"
                disabled={!rushActive || rushQueue.length === 0}
                onClick={() => handleRouteDecision("dns")}
                className="py-3.5"
              >
                🧭 Route DNS (:53)
              </Button>
              <Button
                variant="amber"
                disabled={!rushActive || rushQueue.length === 0}
                onClick={() => handleRouteDecision("mail")}
                className="py-3.5"
              >
                ✉️ Route Mail (:25)
              </Button>
              <Button
                variant="crimson"
                disabled={!rushActive || rushQueue.length === 0}
                onClick={() => handleRouteDecision("attack")}
                className="py-3.5"
              >
                🛡️ DROP ATTACK!
              </Button>
            </div>
          </SpotlightCard>
        </TabsContent>

        {/* ================================================================ */}
        {/* TAB 2: PROTOCOL BLITZ - RAPID SPEEDRUN QUIZ GAME                 */}
        {/* ================================================================ */}
        <TabsContent value="blitz">
          <SpotlightCard className="p-6 border-amber-500/30">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4 mb-6">
              <div>
                <Badge tone="amber">SPEEDRUN CHALLENGE</Badge>
                <h3 className="text-xl font-extrabold text-white mt-1">
                  Protocol Blitz: High-Speed Concept & Formula Multiplier
                </h3>
              </div>
              <div className="flex items-center gap-4 bg-slate-950 px-4 py-2 rounded-xl border border-slate-800">
                <div>
                  <span className="text-xs text-slate-400">Blitz Score: </span>
                  <span className="font-extrabold text-amber-400">{blitzScore}</span>
                </div>
                <div>
                  <span className="text-xs text-slate-400">Streak: </span>
                  <span className="font-extrabold text-rose-400">{blitzStreak} 🔥</span>
                </div>
              </div>
            </div>

            <div className="space-y-5">
              <div className="flex items-center justify-between">
                <Badge tone="purple">{BLITZ_CHALLENGES[blitzIdx].tag}</Badge>
                <span className="text-xs text-slate-400 font-mono">
                  Challenge {blitzIdx + 1} of {BLITZ_CHALLENGES.length}
                </span>
              </div>
              <h4 className="text-lg sm:text-xl font-bold text-white">
                {BLITZ_CHALLENGES[blitzIdx].q}
              </h4>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {BLITZ_CHALLENGES[blitzIdx].opts.map((opt, idx) => {
                  const isAnswered = blitzSelected !== null;
                  const isCorrect = idx === BLITZ_CHALLENGES[blitzIdx].ans;
                  const isChosen = idx === blitzSelected;
                  return (
                    <button
                      key={idx}
                      onClick={() => handleBlitzAnswer(idx)}
                      className={`flex items-center justify-between p-4 rounded-xl border text-left font-semibold transition-all ${
                        !isAnswered
                          ? "border-slate-800 bg-slate-950/70 hover:border-sky-500/50 text-slate-200"
                          : isCorrect
                          ? "border-emerald-500 bg-emerald-500/15 text-emerald-300"
                          : isChosen
                          ? "border-rose-500 bg-rose-500/15 text-rose-300"
                          : "border-slate-800/50 bg-slate-950/30 text-slate-500"
                      }`}
                    >
                      <span>
                        <strong className="mr-2 text-sky-400">
                          {["A", "B", "C", "D"][idx]}.
                        </strong>
                        {opt}
                      </span>
                      {isAnswered && isCorrect && (
                        <CheckCircle2 className="h-5 w-5 text-emerald-400 shrink-0" />
                      )}
                      {isAnswered && isChosen && !isCorrect && (
                        <XCircle className="h-5 w-5 text-rose-400 shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>

              {blitzSelected !== null && (
                <div className="flex justify-end pt-2">
                  <Button variant="cyber" onClick={nextBlitz}>
                    Next Blitz Target →
                  </Button>
                </div>
              )}
            </div>
          </SpotlightCard>
        </TabsContent>

        {/* ================================================================ */}
        {/* TAB 3: BIT-ACCURATE PACKET DISSECTOR WITH DECRYPTED HEX          */}
        {/* ================================================================ */}
        <TabsContent value="dissector">
          <SpotlightCard className="p-6 border-indigo-500/30">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4 mb-6">
              <div>
                <Badge tone="purple">WIRESHARK-GRADE INSPECTOR</Badge>
                <h3 className="text-xl font-extrabold text-white mt-1">
                  Interactive Protocol Header Dissector
                </h3>
              </div>
              <div className="flex flex-wrap gap-2">
                {Object.keys(DISSECTOR_PROTOCOLS).map((key) => (
                  <Button
                    key={key}
                    size="sm"
                    variant={activeProto === key ? "cyber" : "outline"}
                    onClick={() => {
                      setActiveProto(key);
                      setActiveFieldIdx(0);
                      onAwardXp(15, `Inspected ${key.toUpperCase()} Header`);
                    }}
                  >
                    {key.toUpperCase()}
                  </Button>
                ))}
              </div>
            </div>

            <div className="mb-5 rounded-xl border border-slate-800 bg-slate-950 p-4 font-mono text-xs sm:text-sm">
              <div className="flex items-center justify-between text-slate-400 text-xs mb-1">
                <span>{currentProto.name}</span>
                <span>{currentProto.layer}</span>
              </div>
              <div className="text-sky-400 font-bold tracking-wider">
                <Terminal className="inline h-4 w-4 mr-1.5 text-emerald-400" />
                <DecryptedText text={currentProto.hexDump} />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 mb-6">
              {currentProto.fields.map((f, idx) => (
                <div
                  key={idx}
                  onClick={() => setActiveFieldIdx(idx)}
                  className={`cursor-pointer rounded-xl border p-3.5 transition-all ${
                    activeFieldIdx === idx
                      ? "border-sky-400 bg-sky-500/15 shadow-lg shadow-sky-500/10"
                      : "border-slate-800 bg-slate-950/60 hover:border-slate-700"
                  }`}
                >
                  <div className="flex items-center justify-between text-[11px] font-mono text-slate-400 mb-1">
                    <span>{f.bits}</span>
                    <span className="text-sky-400 font-bold">FIELD #{idx + 1}</span>
                  </div>
                  <div className="font-extrabold text-white text-sm">{f.name}</div>
                  <div className="text-xs font-mono text-emerald-400 mt-1">{f.value}</div>
                </div>
              ))}
            </div>

            {currentProto.fields[activeFieldIdx] && (
              <div className="rounded-xl border border-sky-500/40 bg-slate-950/90 p-4">
                <div className="text-xs font-mono uppercase text-sky-400 font-bold">
                  RFC Field Specification • {currentProto.fields[activeFieldIdx].name}
                </div>
                <p className="text-sm text-slate-200 mt-1">
                  {currentProto.fields[activeFieldIdx].desc}
                </p>
              </div>
            )}
          </SpotlightCard>
        </TabsContent>

        {/* ================================================================ */}
        {/* TAB 4: ALL 7 PRECISION ENGINEERING CALCULATORS & SIMULATORS      */}
        {/* ================================================================ */}
        <TabsContent value="simulators">
          <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-6">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <Badge tone="emerald">7 LIVE CALCULATORS & PROTOCOL SIMULATORS</Badge>
                <p className="text-xs text-slate-400 mt-1">
                  Adjust sliders and parameters to compute step-by-step derivations for Nodal Delay, P2P Distribution, 16-bit Checksum, CIDR Subnets, CDMA, RSA, and Token Bucket.
                </p>
              </div>
              <Button
                size="sm"
                variant="emerald"
                onClick={() => {
                  initLegacyCalculators();
                  onAwardXp(50, "Calibrated Engineering Simulators");
                }}
              >
                <RotateCcw className="h-3.5 w-3.5" /> Refresh Labs
              </Button>
            </div>
            <div
              className="lesson-prose"
              dangerouslySetInnerHTML={{ __html: interactivesHtml }}
            />
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};
