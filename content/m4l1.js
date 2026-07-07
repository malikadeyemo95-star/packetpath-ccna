window.CCNA_REGISTER({
  id: "4.1",
  title: "Routing fundamentals",
  objectives: [
    "Read every part of a routing table entry",
    "Apply the longest-prefix-match rule to pick a route",
    "Rank route sources by administrative distance",
    "Explain connected and local routes",
  ],
  sections: [
    {
      title: "What a router actually does",
      html: `
<p>For every packet, a router asks one question: <b>"Which of my routes best matches this destination — and where does that route point?"</b> The answers live in the <b>routing table</b>:</p>
<pre><span class="p">R1#</span> <span class="k">show ip route</span>
Codes: L - local, C - connected, S - static, O - OSPF, D - EIGRP, * - candidate default

      10.0.0.0/8 is variably subnetted, 2 subnets, 2 masks
C        10.1.1.0/24 is directly connected, GigabitEthernet0/0
L        10.1.1.1/32 is directly connected, GigabitEthernet0/0
S        192.168.5.0/24 [1/0] via 10.1.2.2
O        172.16.0.0/16 [110/3] via 10.1.2.2, 00:12:44, GigabitEthernet0/1
S*       0.0.0.0/0 [1/0] via 203.0.113.1</pre>
<p>Anatomy of an entry, using the OSPF line: <b>O</b> = how the route was learned · <b>172.16.0.0/16</b> = the destination network · <b>[110/3]</b> = [administrative distance / metric] · <b>via 10.1.2.2</b> = next hop · then age and exit interface.</p>
<p>Two entries appear automatically the moment you configure an interface:</p>
<ul>
<li><b>C (connected)</b> — the network on that interface: "10.1.1.0/24 lives out G0/0".</li>
<li><b>L (local)</b> — the router's own address as a /32: "10.1.1.1 is me".</li>
</ul>`,
    },
    {
      title: "Longest prefix match — the only selection rule that matters",
      html: `
<p>When several routes match a destination, the router picks the <b>most specific</b> one — the longest prefix. Metrics and AD only break ties <i>between routes to the exact same prefix</i>; they never beat specificity.</p>
<pre>Packet to 10.1.1.55. Table contains:
  10.0.0.0/8      via A
  10.1.0.0/16     via B
  10.1.1.0/24     via C   ← wins (longest match)
  0.0.0.0/0       via D</pre>
<p>The <b>default route 0.0.0.0/0</b> matches <i>everything</i> with zero prefix bits — so it's always the last resort. No match at all and no default? The packet is <b>dropped</b> (and an ICMP "destination unreachable" goes back).</p>
<div class="tip">Exam sets love this: give a table with /8, /16, /24 and /0 routes to the same region and ask where a specific packet goes. Sort by prefix length first, always. AD/metric questions will say two routes to the <i>same</i> network.</div>`,
    },
    {
      title: "Administrative distance — trusting your sources",
      html: `
<p>Suppose OSPF <i>and</i> a static route both offer 192.168.5.0/24 — same prefix, different sources. The router prefers the source with the lower <b>administrative distance (AD)</b> — a trustworthiness score:</p>
<table>
<tr><th>Source</th><th>AD</th></tr>
<tr><td>Connected</td><td>0</td></tr>
<tr><td>Static</td><td>1</td></tr>
<tr><td>eBGP</td><td>20</td></tr>
<tr><td>EIGRP (internal)</td><td>90</td></tr>
<tr><td>OSPF</td><td>110</td></tr>
<tr><td>RIP</td><td>120</td></tr>
<tr><td>Unusable/never installed</td><td>255</td></tr>
</table>
<p>The selection cascade, in full:</p>
<ol>
<li><b>Longest prefix match</b> decides which routes are candidates for this packet.</li>
<li>For identical prefixes from different protocols: <b>lowest AD</b> decides which enters the table.</li>
<li>For identical prefixes within one protocol: <b>lowest metric</b> (protocol-specific — OSPF cost, RIP hop count) decides. Equal metrics → load balancing.</li>
</ol>
<div class="gotcha">AD compares <i>sources</i>, metrics compare <i>paths within a source</i>. "Static (AD 1) vs OSPF (AD 110) for the same network" → the static wins even if the OSPF path is objectively better. The router doesn't know better; it just trusts.</div>`,
    },
    {
      title: "How hosts and routers cooperate",
      html: `
<p>Trace the decisions for PC1 (10.1.1.10/24, gw 10.1.1.1) sending to 192.168.5.5:</p>
<ol>
<li><b>PC1:</b> destination is off-net → frame to gateway MAC (ARP if needed).</li>
<li><b>R1:</b> longest match for 192.168.5.5 → say <code>S 192.168.5.0/24 via 10.1.2.2</code>. Decrement TTL, re-frame toward 10.1.2.2 (ARP on that interface if needed), forward.</li>
<li><b>R2:</b> match → <code>C 192.168.5.0/24, G0/1</code> — directly connected! ARP for 192.168.5.5 itself and deliver.</li>
<li><b>Return traffic repeats the whole process in reverse</b> — routing is per-packet, per-direction. A working ping requires valid routes <i>both ways</i>.</li>
</ol>
<div class="tip">Half the "why does the ping fail" lab questions are a missing <b>return</b> route. When you troubleshoot, always check the far router's table for a route back to the source.</div>`,
    },
  ],
  lab: {
    title: "Read tables before you write them",
    steps: [
      "Build: PC1 — R1 — R2 — PC2, with three networks (LAN1 10.1.1.0/24, link 10.1.12.0/30, LAN2 10.1.2.0/24). Address everything; no routes yet.",
      "On R1: <code>show ip route</code>. Identify each C and L entry and say aloud what each means.",
      "From PC1, ping PC2 — it fails. Predict exactly where the packet dies (R1 has no route to 10.1.2.0/24), then verify in Simulation mode.",
      "Add a static route on R1 only (<code>ip route 10.1.2.0 255.255.255.0 10.1.12.2</code>). Ping again — still fails! Find the return-route problem on R2, fix it, and confirm.",
      "Run <code>show ip route 10.1.2.55</code> on R1 — IOS tells you exactly which route would carry that packet.",
    ],
  },
  quiz: [
    { q: "A routing table holds 10.0.0.0/8, 10.2.0.0/16, 10.2.3.0/24 and 0.0.0.0/0. Where does a packet to 10.2.3.77 go?", choices: ["Via the /8 route", "Via the /16 route", "Via the /24 route", "Via the default route"], answer: 2, explain: "Longest prefix match: /24 is the most specific route containing 10.2.3.77." },
    { q: "In the entry 'O 172.16.0.0/16 [110/3] via 10.1.2.2', what is 110?", choices: ["The OSPF cost", "The administrative distance", "The TTL", "The interface number"], answer: 1, explain: "[AD/metric] — 110 is OSPF's administrative distance; 3 is the OSPF cost metric." },
    { q: "Both OSPF and RIP learn a route to 192.168.9.0/24. Which enters the routing table?", choices: ["RIP's — lower metric", "OSPF's — lower AD (110 vs 120)", "Both, load balanced", "Neither until an admin chooses"], answer: 1, explain: "Same prefix from different protocols → lowest AD wins. OSPF 110 beats RIP 120." },
    { q: "What is the AD of a static route? Of a connected route?", choices: ["0 and 1", "1 and 0", "110 and 90", "1 and 120"], answer: 1, explain: "Static = 1, connected = 0 — the two most trusted sources." },
    { q: "Which routes appear automatically when you configure and enable an interface with an IP?", choices: ["A static and a default route", "A connected (C) route and a local (L) /32 route", "An OSPF route", "None — all routes require configuration"], answer: 1, explain: "The connected network and a /32 local route for the router's own address appear with no routing configuration." },
    { q: "A packet matches no route and there is no default route. The router:", choices: ["Floods it out all interfaces", "Buffers it until a route appears", "Drops it and sends ICMP unreachable", "Broadcasts an ARP request"], answer: 2, explain: "No match = drop, typically with an ICMP destination-unreachable message to the source." },
    { q: "A ping from PC1 reaches PC2, but no reply returns. The most likely routing cause:", choices: ["PC1 lacks a gateway", "The far-side router lacks a route back to PC1's network", "TTL is too high", "The switch blocked ICMP"], answer: 1, explain: "Forward and return paths are independent. The classic culprit is a missing return route." },
    { q: "Two OSPF routes to the same prefix have equal cost. The router will:", choices: ["Install only the older one", "Drop both", "Load-balance across both", "Prefer the higher router ID"], answer: 2, explain: "Equal AD + equal metric to the same prefix → ECMP load balancing across the paths." },
  ],
  cards: [
    { f: "Route selection order (the cascade)", b: "1) Longest prefix match → 2) lowest AD (between sources) → 3) lowest metric (within a source); ties load-balance." },
    { f: "AD values: connected/static/eBGP/EIGRP/OSPF/RIP", b: "0 / 1 / 20 / 90 / 110 / 120" },
    { f: "In [110/3], what are the numbers?", b: "[administrative distance / metric]" },
    { f: "C route vs L route", b: "C: the connected network of an interface. L: the router's own IP as a /32 host route." },
    { f: "Default route notation", b: "0.0.0.0/0 — matches everything; used last (S* when static)." },
    { f: "Longest prefix match", b: "Among routes containing the destination, the one with the most prefix bits wins — before AD or metric is considered." },
    { f: "What must be true for a two-way ping across routers?", b: "Valid routes in BOTH directions — forward path and return path." },
    { f: "AD vs metric — what does each compare?", b: "AD: trust between different route sources. Metric: quality of paths within one protocol." },
    { f: "Command: which route will carry packet X?", b: "show ip route <address> — IOS names the exact matching route." },
    { f: "Unmatched packet, no default route →", b: "Dropped + ICMP destination unreachable to the sender." },
  ],
});
