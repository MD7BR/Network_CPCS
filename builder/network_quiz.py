"""Upcoming Quiz 2: Network Layer (Chapters 4 & 5 Focus)
10 focused questions on:
1. Forwarding vs Routing
2. Bandwidth doesn't guarantee arrival - Best effort service
3. Longest prefix matching (LPM)
4. Subnet mask (CIDR calculation, usable hosts)
5. DHCP uses (DORA, UDP 67/68, config parameters)
6. IPv4 vs IPv6 (Tunneling mechanism & header comparison)
7. Control Plane and Data Plane (SDN remote controller vs per-router)
8. Link-State routing (Dijkstra, global LSA flooding)
9. Bellman-Ford Distance Vector Algorithm (Numerical next-hop calculation)
10. Routing Protocols: RIP (Distance Vector) vs OSPF (Link State), and RIB vs FIB
"""

NETWORK_QUIZ_HTML = """
<!-- ========================================== -->
<!-- UPCOMING QUIZ 2: NETWORK LAYER (10 Qs)     -->
<!-- ========================================== -->
<section id="quiz-net-section" class="content-section">
  <div class="breadcrumb">Assessment &bull; Upcoming Quiz 2: Network Layer</div>

  <!-- HERO BANNER -->
  <div style="background:linear-gradient(135deg, #065f46 0%, #047857 50%, #059669 100%); color:white; border-radius:14px; padding:2rem 2.25rem; margin-bottom:2rem; box-shadow:var(--shadow-lg);">
    <div style="display:flex; align-items:center; gap:0.5rem; margin-bottom:0.75rem; flex-wrap:wrap;">
      <span style="background:rgba(255,255,255,0.25); font-size:0.75rem; font-weight:700; padding:0.25rem 0.65rem; border-radius:20px; text-transform:uppercase; letter-spacing:0.5px;">Upcoming In-Class Assessment</span>
      <span style="background:#10b981; color:white; font-size:0.75rem; font-weight:700; padding:0.25rem 0.65rem; border-radius:20px;">Chapters 4 &amp; 5 Focus</span>
      <span style="font-size:0.85rem; opacity:0.9;">10 High-Yield Questions &bull; 100% Interactive</span>
    </div>
    <h2 class="sec-heading" style="font-size:2.2rem; font-weight:800; line-height:1.2; margin-bottom:0.75rem;">Network Layer Mastery Quiz</h2>
    <p style="font-size:1.05rem; opacity:0.95; max-width:840px; line-height:1.6; margin-bottom:1.25rem;">
      Targeted preparation covering the 10 vital exam topics: Forwarding vs. Routing, Best-Effort Service, Longest Prefix Matching, Subnet Masks, DHCP DORA, IPv4/IPv6 Tunneling, SDN Control Plane, Link-State Dijkstra, Bellman-Ford Distance Vector, and RIP vs. OSPF (RIB/FIB).
    </p>
    <div style="display:flex; gap:1rem; align-items:center; flex-wrap:wrap;">
      <div style="background:rgba(255,255,255,0.15); padding:0.4rem 1rem; border-radius:8px; border:1px solid rgba(255,255,255,0.3); font-weight:700; font-size:0.95rem;">
        Score: <span id="quiz2-score">0</span> / 10
      </div>
      <button class="btn-secondary" style="background:rgba(255,255,255,0.2); color:white; border-color:rgba(255,255,255,0.4);" onclick="resetQuiz2()">🔄 Reset Quiz</button>
    </div>
  </div>

  <!-- TOPICS CHECKLIST BADGES -->
  <div class="interactive-card" style="margin-bottom:2rem; background:var(--bg-secondary);">
    <div style="font-size:0.85rem; font-weight:700; color:var(--text-muted); text-transform:uppercase; margin-bottom:0.75rem;">Quiz Syllabus Coverage Map:</div>
    <div style="display:flex; flex-wrap:wrap; gap:0.4rem;">
      <span class="interactive-badge" style="background:#ecfdf5; color:#047857; font-size:0.78rem;">1. Forwarding vs. Routing</span>
      <span class="interactive-badge" style="background:#ecfdf5; color:#047857; font-size:0.78rem;">2. Bandwidth &amp; Best-Effort</span>
      <span class="interactive-badge" style="background:#ecfdf5; color:#047857; font-size:0.78rem;">3. Longest Prefix Matching</span>
      <span class="interactive-badge" style="background:#ecfdf5; color:#047857; font-size:0.78rem;">4. Subnet Mask &amp; CIDR</span>
      <span class="interactive-badge" style="background:#ecfdf5; color:#047857; font-size:0.78rem;">5. DHCP 4-Step DORA</span>
      <span class="interactive-badge" style="background:#ecfdf5; color:#047857; font-size:0.78rem;">6. IPv4 vs. IPv6 (Tunneling)</span>
      <span class="interactive-badge" style="background:#ecfdf5; color:#047857; font-size:0.78rem;">7. Control vs. Data Plane (SDN)</span>
      <span class="interactive-badge" style="background:#ecfdf5; color:#047857; font-size:0.78rem;">8. Link-State (Dijkstra)</span>
      <span class="interactive-badge" style="background:#ecfdf5; color:#047857; font-size:0.78rem;">9. Bellman-Ford Distance Vector</span>
      <span class="interactive-badge" style="background:#ecfdf5; color:#047857; font-size:0.78rem;">10. RIP vs. OSPF (RIB &amp; FIB)</span>
    </div>
  </div>

  <!-- QUESTION 1: FORWARDING VS ROUTING -->
  <div class="quiz-box" id="quiz2-q1">
    <div class="quiz-header">
      <div style="display:flex; align-items:center; gap:0.5rem;">
        <span style="font-weight:700; color:#047857;">Question 1 of 10</span>
        <span class="interactive-badge" style="font-size:0.75rem;">Topic: Forwarding vs. Routing</span>
      </div>
      <span style="font-size:0.75rem; color:var(--text-muted);">Data Plane vs. Control Plane</span>
    </div>
    <div class="quiz-question">
      Which of the following statements correctly distinguishes <strong>forwarding</strong> from <strong>routing</strong> in the network layer?
    </div>
    <div class="quiz-options">
      <div class="quiz-opt" data-correct="false" onclick="handleQuiz2Click(this, false, 'Incorrect. Forwarding is local to a single router (data plane), whereas routing determines the network-wide end-to-end path (control plane).')">
        <span>A.</span> Forwarding is the network-wide process that determines end-to-end paths, while routing is the local action of transferring a packet across an internal switch fabric.
      </div>
      <div class="quiz-opt" data-correct="true" onclick="handleQuiz2Click(this, true, 'Correct! Forwarding is the local, per-router data-plane action of moving a packet from an input link interface to the appropriate output link interface (typically executed in hardware in nanoseconds). Routing is the network-wide control-plane process that coordinates routers via algorithms to determine the complete end-to-end path taken by packets from source to destination (executed in software in seconds).')">
        <span>B.</span> Forwarding is the local, per-router action of transferring a packet from an input link to the appropriate output link; routing is the network-wide process that determines the end-to-end path taken by packets from source to destination.
      </div>
      <div class="quiz-opt" data-correct="false" onclick="handleQuiz2Click(this, false, 'Incorrect. Forwarding is implemented in fast hardware (ASICs/TCAM), not slow software, and routing determines the path before or during forwarding.')">
        <span>C.</span> Forwarding is implemented entirely in software at the application layer, while routing is implemented in hardware at the physical layer.
      </div>
      <div class="quiz-opt" data-correct="false" onclick="handleQuiz2Click(this, false, 'Incorrect. Both functions operate at Layer 3 (Network Layer).')">
        <span>D.</span> Forwarding occurs only in bridges and switches at Layer 2, while routing occurs only in autonomous border gateways at Layer 4.
      </div>
    </div>
    <div class="quiz-feedback"></div>
  </div>

  <!-- QUESTION 2: BANDWIDTH & BEST-EFFORT SERVICE -->
  <div class="quiz-box" id="quiz2-q2">
    <div class="quiz-header">
      <div style="display:flex; align-items:center; gap:0.5rem;">
        <span style="font-weight:700; color:#047857;">Question 2 of 10</span>
        <span class="interactive-badge" style="font-size:0.75rem;">Topic: Best-Effort Service Model</span>
      </div>
      <span style="font-size:0.75rem; color:var(--text-muted);">Delivery Guarantees</span>
    </div>
    <div class="quiz-question">
      An enterprise upgrades its internet gateway connection from $100\\text{ Mbps}$ to a high-speed $10\\text{ Gbps}$ fiber link. Why does this significant bandwidth upgrade <strong>NOT guarantee</strong> that every transmitted packet will arrive safely at its remote destination?
    </div>
    <div class="quiz-options">
      <div class="quiz-opt" data-correct="false" onclick="handleQuiz2Click(this, false, 'Incorrect. 10 Gbps transmission hardware is highly reliable and does not generate chronic bit errors.')">
        <span>A.</span> Because 10 Gbps links suffer from chromatic dispersion that inherently corrupts more than 50% of transmitted packets.
      </div>
      <div class="quiz-opt" data-correct="true" onclick="handleQuiz2Click(this, true, 'Correct! The Internet Network Layer (IP) provides a strictly \"best-effort\" service model. Bandwidth defines solely how fast bits are transmitted onto a link (L/R), but IP provides zero guarantees regarding packet delivery, packet loss, transmission latency, or in-order arrival. If downstream intermediate routers experience buffer overflow due to transient congestion, or if a physical link suffers an outage, packets will still be dropped.')">
        <span>B.</span> Because the IP layer provides a \"best-effort\" service model: bandwidth only determines transmission speed, but IP makes zero guarantees regarding packet loss, bounded delay, or arrival. Packets can still be dropped if downstream router buffers overflow.
      </div>
      <div class="quiz-opt" data-correct="false" onclick="handleQuiz2Click(this, false, 'Incorrect. TCP can retransmit dropped segments, but IP itself never guarantees arrival.')">
        <span>C.</span> Because the IP layer converts all packets into UDP datagrams whenever link bandwidth exceeds 1 Gbps.
      </div>
      <div class="quiz-opt" data-correct="false" onclick="handleQuiz2Click(this, false, 'Incorrect. Propagation delay depends on distance and speed of light (d/s), not bandwidth.')">
        <span>D.</span> Because higher bandwidth increases signal propagation delay, causing sender timeouts to expire prematurely.
      </div>
    </div>
    <div class="quiz-feedback"></div>
  </div>

  <!-- QUESTION 3: LONGEST PREFIX MATCHING -->
  <div class="quiz-box" id="quiz2-q3">
    <div class="quiz-header">
      <div style="display:flex; align-items:center; gap:0.5rem;">
        <span style="font-weight:700; color:#047857;">Question 3 of 10</span>
        <span class="interactive-badge" style="font-size:0.75rem;">Topic: Longest Prefix Matching (LPM)</span>
      </div>
      <span style="font-size:0.75rem; color:var(--text-muted);">Forwarding Table Lookup</span>
    </div>
    <div class="quiz-question">
      A router has the following four entries in its CIDR-based forwarding table:
      <div style="background:var(--bg-elevated); padding:0.75rem; border-radius:6px; margin:0.5rem 0; font-family:monospace; font-size:0.875rem;">
        Prefix 1: 192.168.0.0/16 &nbsp;&rarr; Interface 0<br>
        Prefix 2: 192.168.128.0/18 &rarr; Interface 1<br>
        Prefix 3: 192.168.130.0/24 &rarr; Interface 2<br>
        Otherwise (Default) &nbsp;&nbsp;&nbsp;&nbsp;&rarr; Interface 3
      </div>
      A datagram arrives with destination IP address <strong>192.168.130.45</strong>. To which interface will this datagram be forwarded, and why?
    </div>
    <div class="quiz-options">
      <div class="quiz-opt" data-correct="false" onclick="handleQuiz2Click(this, false, 'Prefix 1 (/16) matches, but it is not the longest matching prefix.')">
        <span>A.</span> Interface 0, because 192.168.0.0/16 is the first entry listed in the forwarding table.
      </div>
      <div class="quiz-opt" data-correct="false" onclick="handleQuiz2Click(this, false, 'Prefix 2 (/18) matches, but /24 is longer (more specific).')">
        <span>B.</span> Interface 1, because 192.168.128.0/18 covers addresses up to 192.168.191.255.
      </div>
      <div class="quiz-opt" data-correct="true" onclick="handleQuiz2Click(this, true, 'Correct! Under Longest Prefix Matching (LPM), when a destination IP address matches multiple table entries, the router selects the entry with the longest prefix length (the most specific route). Here, 192.168.130.45 matches Prefix 1 (/16), Prefix 2 (/18), and Prefix 3 (/24). Because /24 is the longest match (24 bits match exactly), the router forwards the packet to Interface 2.')">
        <span>C.</span> Interface 2, because the destination IP matches multiple prefixes (/16, /18, and /24), and /24 is the longest (most specific) matching prefix.
      </div>
      <div class="quiz-opt" data-correct="false" onclick="handleQuiz2Click(this, false, 'Default is only chosen when zero specific prefixes match.')">
        <span>D.</span> Interface 3, because ambiguous multi-prefix matches are discarded to the default gateway.
      </div>
    </div>
    <div class="quiz-feedback"></div>
  </div>

  <!-- QUESTION 4: SUBNET MASK & HOST CAPACITY -->
  <div class="quiz-box" id="quiz2-q4">
    <div class="quiz-header">
      <div style="display:flex; align-items:center; gap:0.5rem;">
        <span style="font-weight:700; color:#047857;">Question 4 of 10</span>
        <span class="interactive-badge" style="font-size:0.75rem;">Topic: Subnet Mask &amp; CIDR</span>
      </div>
      <span style="font-size:0.75rem; color:var(--text-muted);">IP Addressing Mathematics</span>
    </div>
    <div class="quiz-question">
      A department is allocated the IPv4 block <strong>172.16.48.0/22</strong>. What is the dotted-decimal subnet mask for this network, and what is the maximum number of <strong>usable host IP addresses</strong> that can be assigned to workstations on this subnet?
    </div>
    <div class="quiz-options">
      <div class="quiz-opt" data-correct="false" onclick="handleQuiz2Click(this, false, 'Incorrect. /22 has 22 network bits and 10 host bits. 255.255.240.0 corresponds to /20.')">
        <span>A.</span> Subnet Mask: 255.255.240.0 &bull; Usable Hosts: 4,094
      </div>
      <div class="quiz-opt" data-correct="true" onclick="handleQuiz2Click(this, true, 'Correct! Calculation: /22 means the first 22 bits are 1s and the remaining 32 - 22 = 10 bits are 0s. 22 bits = 11111111.11111111.11111100.00000000 = 255.255.252.0. With 10 host bits, the total number of IP addresses is 2^10 = 1,024. Subtracting 2 (the subnet network address 172.16.48.0 and the directed broadcast address 172.16.51.255) yields 1,024 - 2 = 1,022 usable host addresses.')">
        <span>B.</span> Subnet Mask: 255.255.252.0 &bull; Usable Hosts: 1,022
      </div>
      <div class="quiz-opt" data-correct="false" onclick="handleQuiz2Click(this, false, 'Incorrect. 255.255.254.0 corresponds to /23, which provides 510 usable hosts.')">
        <span>C.</span> Subnet Mask: 255.255.254.0 &bull; Usable Hosts: 510
      </div>
      <div class="quiz-opt" data-correct="false" onclick="handleQuiz2Click(this, false, 'Remember: You must subtract 2 for the network address and broadcast address!')">
        <span>D.</span> Subnet Mask: 255.255.252.0 &bull; Usable Hosts: 1,024
      </div>
    </div>
    <div class="quiz-feedback"></div>
  </div>

  <!-- QUESTION 5: DHCP USES & 4-STEP DORA -->
  <div class="quiz-box" id="quiz2-q5">
    <div class="quiz-header">
      <div style="display:flex; align-items:center; gap:0.5rem;">
        <span style="font-weight:700; color:#047857;">Question 5 of 10</span>
        <span class="interactive-badge" style="font-size:0.75rem;">Topic: DHCP Protocol (DORA)</span>
      </div>
      <span style="font-size:0.75rem; color:var(--text-muted);">Dynamic Host Configuration</span>
    </div>
    <div class="quiz-question">
      When a laptop joins a campus Wi-Fi network, it runs the Dynamic Host Configuration Protocol (DHCP). What is the correct sequence of the 4-step DHCP exchange, what transport protocol and ports are used, and what key network configuration parameters does the client receive?
    </div>
    <div class="quiz-options">
      <div class="quiz-opt" data-correct="true" onclick="handleQuiz2Click(this, true, 'Correct! DHCP follows the 4-step DORA exchange: Discover &rarr; Offer &rarr; Request &rarr; ACK. It operates over UDP using port 67 (server) and port 68 (client). In the ACK, the client receives: (1) Allocated client IP address, (2) Subnet mask, (3) First-hop router / Default gateway IP address, and (4) Local DNS server IP address and domain name.')">
        <span>A.</span> 4-step DORA (Discover &rarr; Offer &rarr; Request &rarr; ACK) over UDP ports 67 (server) and 68 (client); allocates Client IP, Subnet Mask, First-Hop Router (Default Gateway), and Local DNS Server IP.
      </div>
      <div class="quiz-opt" data-correct="false" onclick="handleQuiz2Click(this, false, 'DHCP uses UDP, not TCP, because an unconfigured client has no IP address to perform a TCP 3-way handshake!')">
        <span>B.</span> 3-way TCP handshake (SYN &rarr; SYNACK &rarr; ACK) over TCP port 80; allocates only the client IP address.
      </div>
      <div class="quiz-opt" data-correct="false" onclick="handleQuiz2Click(this, false, 'The sequence is DORA (Discover, Offer, Request, ACK), not Request, Discover, Offer, ACK.')">
        <span>C.</span> Request &rarr; Discover &rarr; Offer &rarr; ACK over ICMP; allocates MAC address and BGP Autonomous System Number.
      </div>
      <div class="quiz-opt" data-correct="false" onclick="handleQuiz2Click(this, false, 'DHCP server listens on UDP port 67, client on 68.')">
        <span>D.</span> Discover &rarr; Request &rarr; Offer &rarr; ACK over UDP ports 53 and 443; allocates only the web proxy address.
      </div>
    </div>
    <div class="quiz-feedback"></div>
  </div>

  <!-- QUESTION 6: IPV4 VS IPV6 & TUNNELING -->
  <div class="quiz-box" id="quiz2-q6">
    <div class="quiz-header">
      <div style="display:flex; align-items:center; gap:0.5rem;">
        <span style="font-weight:700; color:#047857;">Question 6 of 10</span>
        <span class="interactive-badge" style="font-size:0.75rem;">Topic: IPv4 vs. IPv6 &amp; Tunneling</span>
      </div>
      <span style="font-size:0.75rem; color:var(--text-muted);">Transition Mechanisms</span>
    </div>
    <div class="quiz-question">
      During the global coexistence and transition from IPv4 to IPv6, how does <strong>dual-router tunneling</strong> allow two IPv6-capable nodes to exchange packets across an intervening IPv4-only core network backbone?
    </div>
    <div class="quiz-options">
      <div class="quiz-opt" data-correct="false" onclick="handleQuiz2Click(this, false, 'IPv6 addresses (128 bits) cannot fit into 32-bit IPv4 address fields; truncation is impossible.')">
        <span>A.</span> The ingress router truncates the 128-bit IPv6 address down to 32 bits and restores it using NAT at the egress router.
      </div>
      <div class="quiz-opt" data-correct="true" onclick="handleQuiz2Click(this, true, 'Correct! In tunneling, the sending IPv6 router takes the entire IPv6 datagram (headers + payload) and encapsulates it inside the payload (data field) of a standard IPv4 datagram. The IPv4 header destination is set to the IPv4 address of the tunnel exit router. Intermediate IPv4 routers forward the packet normally without inspecting its contents. Upon reaching the tunnel exit, the IPv4 header is stripped, and the original IPv6 datagram emerges intact.')">
        <span>B.</span> The ingress IPv6 router encapsulates the entire IPv6 datagram inside the payload field of an IPv4 datagram; intermediate IPv4 routers forward it normally, and the egress router unpackages the original IPv6 datagram.
      </div>
      <div class="quiz-opt" data-correct="false" onclick="handleQuiz2Click(this, false, 'Core IPv4 routers cannot be dynamically recompiled or converted via ICMP.')">
        <span>C.</span> The intermediate IPv4 routers execute an ICMP translation hook that dynamically converts the IPv4 routers into temporary IPv6 virtual switches.
      </div>
      <div class="quiz-opt" data-correct="false" onclick="handleQuiz2Click(this, false, 'Tunneling operates at Layer 3 (Network Layer encapsulation), not Layer 7 Application proxies.')">
        <span>D.</span> All IPv6 traffic is routed through application-layer DNS servers using HTTP POST requests.
      </div>
    </div>
    <div class="quiz-feedback"></div>
  </div>

  <!-- QUESTION 7: CONTROL PLANE & DATA PLANE (SDN) -->
  <div class="quiz-box" id="quiz2-q7">
    <div class="quiz-header">
      <div style="display:flex; align-items:center; gap:0.5rem;">
        <span style="font-weight:700; color:#047857;">Question 7 of 10</span>
        <span class="interactive-badge" style="font-size:0.75rem;">Topic: SDN &amp; Remote Controllers</span>
      </div>
      <span style="font-size:0.75rem; color:var(--text-muted);">Control Plane vs. Data Plane</span>
    </div>
    <div class="quiz-question">
      In modern Software-Defined Networking (SDN), how does the architecture decouple the <strong>Control Plane</strong> from the <strong>Data Plane</strong> compared to traditional per-router routing?
    </div>
    <div class="quiz-options">
      <div class="quiz-opt" data-correct="false" onclick="handleQuiz2Click(this, false, 'In traditional networks, the control plane is per-router and distributed, not centralized.')">
        <span>A.</span> In traditional networks, routing is centralized in the cloud; in SDN, each individual physical router computes its own routing tables independently.
      </div>
      <div class="quiz-opt" data-correct="true" onclick="handleQuiz2Click(this, true, 'Correct! In traditional networks, per-router control means each physical router runs distributed routing algorithm software (OSPF/BGP) and manages both data and control planes locally. In Software-Defined Networking (SDN), the control plane is moved out of the routers into a logically centralized remote controller (software running on servers). The controller calculates forwarding tables and installs flow rules directly into data-plane switches via southbound protocols (e.g., OpenFlow).')">
        <span>B.</span> In traditional routing, control and data planes reside in every physical router (per-router control). In SDN, the control plane is implemented in a logically centralized remote controller that computes routing state and installs flow tables into simple data-plane switches.
      </div>
      <div class="quiz-opt" data-correct="false" onclick="handleQuiz2Click(this, false, 'Data-plane switches still execute local packet forwarding at line rate.')">
        <span>C.</span> In SDN, physical switches do not forward packets; all packets are routed across the Internet to the remote controller to be inspected and redirected.
      </div>
      <div class="quiz-opt" data-correct="false" onclick="handleQuiz2Click(this, false, 'Data plane operates in fast hardware; control plane operates in software.')">
        <span>D.</span> SDN replaces hardware forwarding tables with manual DNS lookup tables stored on local client endpoints.
      </div>
    </div>
    <div class="quiz-feedback"></div>
  </div>

  <!-- QUESTION 8: LINK-STATE (DIJKSTRA) -->
  <div class="quiz-box" id="quiz2-q8">
    <div class="quiz-header">
      <div style="display:flex; align-items:center; gap:0.5rem;">
        <span style="font-weight:700; color:#047857;">Question 8 of 10</span>
        <span class="interactive-badge" style="font-size:0.75rem;">Topic: Link-State (Dijkstra)</span>
      </div>
      <span style="font-size:0.75rem; color:var(--text-muted);">Global Routing Algorithms</span>
    </div>
    <div class="quiz-question">
      In a Link-State (LS) routing algorithm such as OSPF, what fundamental prerequisite must be met before a router can execute Dijkstra's algorithm, and what is the computational complexity of the algorithm?
    </div>
    <div class="quiz-options">
      <div class="quiz-opt" data-correct="true" onclick="handleQuiz2Click(this, true, 'Correct! Link-State algorithms require complete, global network topology knowledge. Every router floods Link-State Advertisements (LSAs) so that all routers possess an identical graph of the network and link costs. Each router then independently runs Dijkstra\'s shortest-path algorithm (computational complexity O(n^2), or O(n log n) with a min-heap implementation).')">
        <span>A.</span> The router must have complete, global knowledge of all network nodes and link costs achieved via link-state broadcast (flooding); Dijkstra has computational complexity $O(n^2)$ or $O(n \\log n)$.
      </div>
      <div class="quiz-opt" data-correct="false" onclick="handleQuiz2Click(this, false, 'Routers only knowing directly connected neighbors and exchanging estimates with neighbors describes Distance Vector (Bellman-Ford), NOT Link-State!')">
        <span>B.</span> The router only needs to know the costs to its directly connected neighbors; it exchanges distance vectors iteratively with computational complexity $O(1)$.
      </div>
      <div class="quiz-opt" data-correct="false" onclick="handleQuiz2Click(this, false, 'Dijkstra computes least-cost paths, not spanning trees with zero cycles.')">
        <span>C.</span> All link costs must be configured to 1 hop, and Dijkstra runs in linear time $O(n)$ without flooding.
      </div>
      <div class="quiz-opt" data-correct="false" onclick="handleQuiz2Click(this, false, 'Link-state does not require a central master router.')">
        <span>D.</span> A single designated master router must compute all paths and push them via FTP to neighboring nodes.
      </div>
    </div>
    <div class="quiz-feedback"></div>
  </div>

  <!-- QUESTION 9: FORD ALGORITHM (BELLMAN-FORD) -->
  <div class="quiz-box" id="quiz2-q9">
    <div class="quiz-header">
      <div style="display:flex; align-items:center; gap:0.5rem;">
        <span style="font-weight:700; color:#047857;">Question 9 of 10</span>
        <span class="interactive-badge" style="font-size:0.75rem;">Topic: Bellman-Ford Distance Vector</span>
      </div>
      <span style="font-size:0.75rem; color:var(--text-muted);">Decentralized Equation</span>
    </div>
    <div class="quiz-question">
      Node $X$ is directly connected to two neighbors, $A$ and $B$, with link costs $c(X, A) = 2$ and $c(X, B) = 7$.
      Node $X$ receives distance vector updates from its neighbors regarding destination node $Y$:
      <div style="background:var(--bg-elevated); padding:0.5rem 1rem; border-radius:6px; margin:0.5rem 0; font-family:monospace; font-size:0.875rem;">
        Neighbor A reports: D_A(Y) = 8<br>
        Neighbor B reports: D_B(Y) = 2
      </div>
      Using the <strong>Bellman-Ford equation</strong> $d_x(y) = \\min_v \\{ c(x, v) + d_v(y) \\}$, what is node $X$'s new minimum distance estimate $D_X(Y)$, and which neighbor is chosen as the next hop?
    </div>
    <div class="quiz-options">
      <div class="quiz-opt" data-correct="false" onclick="handleQuiz2Click(this, false, 'Via neighbor A: cost = 2 + 8 = 10. But via neighbor B: cost = 7 + 2 = 9. Since 9 < 10, neighbor B gives a lower total cost!')">
        <span>A.</span> Distance: 10 &bull; Next Hop: Neighbor A (because direct link cost 2 is smaller than 7)
      </div>
      <div class="quiz-opt" data-correct="true" onclick="handleQuiz2Click(this, true, 'Correct! Bellman-Ford equation evaluates all neighbors v: d_X(Y) = min { c(X,A) + D_A(Y), c(X,B) + D_B(Y) } = min { 2 + 8, 7 + 2 } = min { 10, 9 } = 9. Therefore, node X updates its distance vector to D_X(Y) = 9, and sets its next-hop forwarding interface toward Neighbor B (even though link c(X,B) is locally more expensive!).')">
        <span>B.</span> Distance: 9 &bull; Next Hop: Neighbor B (because $c(X, B) + D_B(Y) = 7 + 2 = 9 < 10$)
      </div>
      <div class="quiz-opt" data-correct="false" onclick="handleQuiz2Click(this, false, 'You cannot simply take the minimum of D_A(Y) and D_B(Y) without adding the link cost from X!')">
        <span>C.</span> Distance: 2 &bull; Next Hop: Neighbor B
      </div>
      <div class="quiz-opt" data-correct="false" onclick="handleQuiz2Click(this, false, '17 is the sum of all values, which is incorrect.')">
        <span>D.</span> Distance: 17 &bull; Next Hop: Neighbor A
      </div>
    </div>
    <div class="quiz-feedback"></div>
  </div>

  <!-- QUESTION 10: ROUTING PROTOCOLS: RIP VS OSPF & RIB/FIB -->
  <div class="quiz-box" id="quiz2-q10">
    <div class="quiz-header">
      <div style="display:flex; align-items:center; gap:0.5rem;">
        <span style="font-weight:700; color:#047857;">Question 10 of 10</span>
        <span class="interactive-badge" style="font-size:0.75rem;">Topic: RIP vs. OSPF &amp; RIB vs. FIB</span>
      </div>
      <span style="font-size:0.75rem; color:var(--text-muted);">Protocol Classification</span>
    </div>
    <div class="quiz-question">
      Consider the interior gateway routing protocols <strong>RIP</strong> and <strong>OSPF</strong>, and the router tables <strong>RIB</strong> and <strong>FIB</strong>. Which statement accurately contrasts them?
    </div>
    <div class="quiz-options">
      <div class="quiz-opt" data-correct="true" onclick="handleQuiz2Click(this, true, 'Correct! RIP is a Distance-Vector protocol using hop count (max 15 hops; 16 = infinity) and periodic vector broadcasts. OSPF is a Link-State protocol using Dijkstra\'s shortest-path algorithm over flooded link-state advertisements (LSAs). The RIB (Routing Information Base) is the master control-plane routing repository stored in software containing all learned routes, while the FIB (Forwarding Information Base) is the distilled, optimized data-plane table installed in hardware (TCAM) for line-rate packet forwarding.')">
        <span>A.</span> RIP is a Distance-Vector protocol using hop count; OSPF is a Link-State protocol using Dijkstra. The RIB is the control-plane software routing repository, while the FIB is the hardware-installed forwarding table used for line-rate forwarding.
      </div>
      <div class="quiz-opt" data-correct="false" onclick="handleQuiz2Click(this, false, 'RIP uses Distance Vector, and OSPF uses Link State, not the reverse!')">
        <span>B.</span> RIP is a Link-State protocol using Dijkstra; OSPF is a Distance-Vector protocol using hop count. The FIB builds the RIB.
      </div>
      <div class="quiz-opt" data-correct="false" onclick="handleQuiz2Click(this, false, 'Both RIP and OSPF are interior gateway protocols, not exterior BGP.')">
        <span>C.</span> OSPF operates only between different Autonomous Systems across the public Internet, while RIP is used exclusively inside data center SDN switches.
      </div>
      <div class="quiz-opt" data-correct="false" onclick="handleQuiz2Click(this, false, 'RIB and FIB are distinct architectural structures (control plane vs data plane).')">
        <span>D.</span> RIB and FIB are identical acronyms for the same hardware memory buffer inside an Ethernet switch.
      </div>
    </div>
    <div class="quiz-feedback"></div>
  </div>

  <!-- SUMMARY & NEXT STEPS -->
  <div class="interactive-card" style="margin-top:2rem; background:linear-gradient(135deg, var(--bg-card) 0%, var(--bg-secondary) 100%);">
    <div class="interactive-header">
      <div class="interactive-title">🎓 Ready for More Practice?</div>
    </div>
    <p style="font-size:0.95rem; color:var(--text-secondary); line-height:1.6; margin-bottom:1rem;">
      Solidify your mastery by exploring the <strong>Sample Midterm Exam (Ch 1–3)</strong> with full step-by-step mathematical working, or experiment with the <strong>CIDR Subnet Calculator</strong> (§4.3) and the <strong>18 Interactive Calculators</strong> hub!
    </p>
    <div style="display:flex; gap:0.75rem; flex-wrap:wrap;">
      <button class="btn-primary" onclick="navigateTo('sample-midterm')">Practice Sample Midterm (Ch 1–3) &rarr;</button>
      <button class="btn-secondary" onclick="navigateTo('calculators')">Open Calculators Hub &rarr;</button>
      <button class="btn-secondary" onclick="navigateTo('ch4-1')">Review Chapter 4 (Network Layer) &rarr;</button>
    </div>
  </div>

</section>
"""
