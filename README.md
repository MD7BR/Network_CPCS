# CPCS-371 Computer Networks — Unofficial Interactive Visual Study Companion

An offline-capable, interactive single-page study textbook for **CPCS-371 Computer Networks (I)** at King Abdulaziz University (KAU), based on *Computer Networking: A Top-Down Approach* (6th/8th Ed.) by Kurose & Ross.

> **💡 Disclaimer & Educational Fair-Use Notice:**  
> This project is an independent, **unofficial student study companion** created strictly for peer learning, review, and exam revision. It is **not** an official publication of, nor affiliated with or endorsed by, King Abdulaziz University (KAU) or Pearson Education. All curriculum topics, problem sets, and theoretical references belong to their respective authors and publishers.

## Features
- **All 9 Chapters** fully expanded with deep textbook, lecture slide, and video tutorial fidelity:
  - **Chapter 4: The Network Layer** (Data Plane & Control Plane, 72 slides combined) — Forwarding vs. Routing, Input/Output Ports, Switching Fabrics (memory, bus, crossbar), Longest Prefix Matching (TCAM), 20-byte IPv4 Header, Subnets & CIDR, DHCP 4-Step DORA, Hierarchical Route Aggregation, IPv6 Fixed 40B Header with Tunneling, Link-State (Dijkstra's Algorithm & Trace Table), Traffic Oscillations, Distance-Vector (Bellman-Ford Equation), Intra-AS Internet Routing (RIP vs. OSPF), Software RIB vs. Hardware FIB, and SDN.
  - **Chapter 5: The Link Layer and LANs** (72 slides) — Link Services, NIC Implementation, Error Detection (1D/2D Parity, Internet Checksum, CRC modulo-2 XOR division), Multiple Access (TDMA, FDMA, Taking Turns Polling/Token/DOCSIS), Random Access (Slotted ALOHA 36.8%, Pure ALOHA 18.4%, CSMA, CSMA/CD with Binary Exponential Backoff), 48-bit MAC Addresses, ARP Cache & Protocol, Multi-Subnet Hop-by-Hop MAC Address Swapping Walkthrough, Ethernet Frame Anatomy, Self-Learning Switches (Filtering, Forwarding, Flooding vs. Routers), VLANs, MPLS, Data Center Networking, and A Day in the Life of a Web Page Request.
  - **Chapter 6: Wireless and Mobile Networks** — Wireless Link Characteristics, CDMA (Chipping Codes & Inner Product Decoding), IEEE 802.11 WiFi (CSMA/CA, RTS/CTS, 4-address frame), Cellular 3G/4G/5G Architecture, Mobility Management (Home Agent, Foreign Agent, Triangle Routing), Mobile IP (RFC 5944 Tunneling), Cellular Handoff (Anchor MSC), and Wireless TCP Performance.
  - **Chapters 7 & 9 [Book Exclusive]** — Prominently tagged with curriculum badges as textbook-exclusive material from Kurose & Ross not covered in the semester lecture slides (Ch 7: Multimedia Networking; Ch 9: Network Management).
- **5 Video Tutorial Deep-Dives Embedded Directly in Content**:
  - 🎥 **Video 1 (Sunny Classroom — "Subnetting is Simple")**: Embedded in §4.4 with the full Subnetting Master Reference Table, 4-step foolproof method, Block Size / Magic Jump numbers, and worked departmental subnetting walkthrough.
  - 🎥 **Video 2 (Neso Academy — "CRC Part 1: Sender Side")**: Embedded in §5.2 with $(k-1)$ zero-appending, Modulo-2 binary XOR division, Leftmost Bit Rule, and Codeword generation.
  - 🎥 **Video 3 (Neso Academy — "CRC Part 2: Receiver Side")**: Embedded in §5.2 with receiver verification, Zero-Remainder Rule, error detection power (single, double, odd, burst $\le k-1$), and polynomial representation.
  - 🎥 **Video 4 (Shortest Path — Dijkstra's Algorithm)**: Embedded in §4.5 with Permanent vs. Temporary Node Labeling, greedy relaxation step, and predecessor pointer traceback.
  - 🎥 **Video 5 (Simplilearn — Distance Vector Routing Algorithm)**: Embedded in §4.5 with DVR routing table structures `[Dest, Metric, NextHop]`, periodic asynchronous sharing, convergence trace, Count-to-Infinity problem, Split Horizon, and Poison Reverse ($\infty=16$).
- **45+ Inline SVG Architecture Diagrams & Timelines** (protocol timelines, TCP/UDP headers, rdt 3.0 scenarios, router architecture, switching fabrics, DHCP DORA flow, hop-by-hop ARP routing, and more).
- **Interactive Visual Simulators**:
  - Live Packet Journey Simulator (§1.1)
  - Nodal Delay Calculator (§1.4)
  - 16-bit Internet Checksum Calculator (§3.3)
  - CIDR Subnet Calculator (§4.3)
  - CDMA Chipping Code Decoder (§7.2)
  - RSA Key Generator & Cipher (§8.2)
  - Stateless Packet Filter Simulator (§8.9)
  - Token Bucket Leaky Bucket Simulator (§9.4)
- **Midterm Exam Preparation (Chapters 1–3)**:
  - **Sample Midterm Exam (21 Questions)**: Comprehensive practice set (10 MCQs + 11 Written Problems) covering Chapters 1–3, with complete collapsible step-by-step mathematical solutions and slide reference tags (plus high-yield textbook topics reported by students).
  - All 24 Practice Problems (**P1–P24**) with full step-by-step collapsible solutions.
  - 55-item checklist covering all 42 official *"I CAN ..."* objectives.
- **Upcoming Quiz 2: Network Layer (10 Focused Questions)**:
  - Interactive self-check assessment focusing on: Forwarding vs. Routing, Best-Effort Service, Longest Prefix Matching (LPM), Subnet Masks & Host Capacity, DHCP 4-Step DORA, IPv4 vs. IPv6 (Tunneling), SDN Remote Control Plane, Link-State (Dijkstra), Bellman-Ford Distance Vector Algorithm, and RIP vs. OSPF (RIB vs. FIB).
- **50-Question Timed Mock Exam** with automated scoring and review explanations.
- **100% Self-Contained**: Zero external CDNs, zero image dependencies, runs entirely in the browser offline.

## License & Usage
Shared under educational fair use for students preparing for CPCS-371 exams.
