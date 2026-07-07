window.CCNA_REGISTER({
  id: "1.1",
  title: "Networks, devices & topologies",
  objectives: [
    "Explain what a network is and why we build them",
    "Describe the role of switches, routers, firewalls, access points and controllers",
    "Recognize star, mesh and hybrid topologies",
    "Read a basic network diagram without guessing",
  ],
  sections: [
    {
      title: "What a network really is",
      html: `
<p>A network is just <b>devices connected so they can share data</b>. Your laptop asking a web server for a page, a printer receiving a document, two PCs in an office swapping files — all of it is the same fundamental act: one <b>host</b> sending bits to another host.</p>
<p>Two words you'll use constantly:</p>
<ul>
<li><b>Client</b> — the device that <i>asks</i> for a service (your browser asking for a web page).</li>
<li><b>Server</b> — the device that <i>provides</i> the service (the machine hosting the web page).</li>
</ul>
<p>The same device can be both at different moments. "Client" and "server" describe <b>roles in a conversation</b>, not types of hardware.</p>
<figure class="fig">
<svg viewBox="0 0 620 150" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Client, network cloud, server">
  <rect x="20" y="45" width="120" height="60" rx="10" fill="var(--bg-raise-2)" stroke="var(--accent)"/>
  <text x="80" y="72" text-anchor="middle" fill="var(--text)" font-size="14">Client</text>
  <text x="80" y="92" text-anchor="middle" fill="var(--text-dim)" font-size="11">your laptop</text>
  <ellipse cx="310" cy="75" rx="90" ry="45" fill="var(--bg-raise-2)" stroke="var(--line)"/>
  <text x="310" y="80" text-anchor="middle" fill="var(--text)" font-size="14">The network</text>
  <rect x="480" y="45" width="120" height="60" rx="10" fill="var(--bg-raise-2)" stroke="var(--good)"/>
  <text x="540" y="72" text-anchor="middle" fill="var(--text)" font-size="14">Server</text>
  <text x="540" y="92" text-anchor="middle" fill="var(--text-dim)" font-size="11">web server</text>
  <line x1="140" y1="75" x2="220" y2="75" stroke="var(--accent)" stroke-width="2"/>
  <line x1="400" y1="75" x2="480" y2="75" stroke="var(--accent)" stroke-width="2"/>
  <text x="180" y="65" text-anchor="middle" fill="var(--accent)" font-size="11">request →</text>
</svg>
<figcaption>Everything in this course lives inside that cloud — the CCNA teaches you to build it.</figcaption>
</figure>
<p>Networks are usually described by scale: a <b>LAN</b> (Local Area Network) covers one site — a home, office or floor — and you own the equipment. A <b>WAN</b> (Wide Area Network) connects LANs across distance, usually over links you lease from a provider. The internet is the biggest WAN of all.</p>`,
    },
    {
      title: "The cast of devices",
      html: `
<p>Five devices do almost all the work in a CCNA-scale network. Learn what each one <b>decides</b>, because that's what the exam tests:</p>
<table>
<tr><th>Device</th><th>Job (its decision)</th><th>Works with</th></tr>
<tr><td><b>Switch</b></td><td>Connects hosts <i>within</i> a LAN. Decides which port a frame exits, based on MAC addresses.</td><td>Frames, MAC addresses (Layer 2)</td></tr>
<tr><td><b>Router</b></td><td>Connects <i>different</i> networks. Decides which next network a packet is forwarded to, based on IP addresses.</td><td>Packets, IP addresses (Layer 3)</td></tr>
<tr><td><b>Firewall</b></td><td>Sits between zones (e.g. your LAN and the internet). Decides which traffic is <i>allowed</i>, based on security rules.</td><td>Rules, sessions</td></tr>
<tr><td><b>Access point (AP)</b></td><td>Extends the wired LAN to Wi-Fi clients. Converts 802.11 wireless frames to Ethernet.</td><td>Radio, SSIDs</td></tr>
<tr><td><b>Wireless LAN controller (WLC)</b></td><td>Centrally manages fleets of APs — pushes their config, channels and power.</td><td>Lightweight APs, CAPWAP</td></tr>
</table>
<h3>Two refinements the exam loves</h3>
<ul>
<li><b>Next-generation firewalls (NGFW)</b> inspect beyond ports and addresses — they recognize <i>applications</i> and users, and often include intrusion prevention.</li>
<li>An <b>IPS</b> (Intrusion Prevention System) sits inline and <i>blocks</i> attack traffic it detects; an <b>IDS</b> only sits off to the side and <i>alerts</i>. Prevention = inline, Detection = passive.</li>
</ul>
<div class="tip">When a question asks which device "connects hosts in the same network," think <b>switch</b>. "Connects different networks / chooses paths" → <b>router</b>. "Permits or denies traffic between zones" → <b>firewall</b>. Match the verb to the device.</div>`,
    },
    {
      title: "Topologies — the shape of the network",
      html: `
<p>A <b>topology</b> is the pattern of connections. Three shapes matter:</p>
<ul>
<li><b>Star</b> — every host cables into one central device (a switch). This is every office LAN you'll ever see. Cheap, simple; the central device is the single point of failure.</li>
<li><b>Full mesh</b> — every device links directly to every other. Maximum redundancy, maximum cost. With n devices you need n(n−1)/2 links — 4 routers already need 6.</li>
<li><b>Partial mesh / hybrid</b> — some redundancy where it matters, none where it doesn't. Real networks are hybrids: stars at the edge, meshed links in the core.</li>
</ul>
<figure class="fig">
<svg viewBox="0 0 640 170" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Star and mesh topologies">
  <circle cx="120" cy="85" r="18" fill="var(--accent)" opacity="0.9"/>
  <text x="120" y="90" text-anchor="middle" fill="var(--accent-ink)" font-size="11" font-weight="bold">SW</text>
  <g fill="var(--bg-raise-2)" stroke="var(--line)">
    <circle cx="40" cy="30" r="12"/><circle cx="200" cy="30" r="12"/><circle cx="40" cy="140" r="12"/><circle cx="200" cy="140" r="12"/>
  </g>
  <g stroke="var(--text-dim)"><line x1="120" y1="85" x2="48" y2="38"/><line x1="120" y1="85" x2="192" y2="38"/><line x1="120" y1="85" x2="48" y2="132"/><line x1="120" y1="85" x2="192" y2="132"/></g>
  <text x="120" y="165" text-anchor="middle" fill="var(--text-dim)" font-size="12">Star</text>
  <g fill="var(--bg-raise-2)" stroke="var(--line)">
    <circle cx="430" cy="30" r="12"/><circle cx="560" cy="30" r="12"/><circle cx="430" cy="140" r="12"/><circle cx="560" cy="140" r="12"/>
  </g>
  <g stroke="var(--text-dim)">
    <line x1="430" y1="42" x2="430" y2="128"/><line x1="560" y1="42" x2="560" y2="128"/>
    <line x1="442" y1="30" x2="548" y2="30"/><line x1="442" y1="140" x2="548" y2="140"/>
    <line x1="440" y1="40" x2="550" y2="130"/><line x1="550" y1="40" x2="440" y2="130"/>
  </g>
  <text x="495" y="165" text-anchor="middle" fill="var(--text-dim)" font-size="12">Full mesh</text>
</svg>
<figcaption>Star: simple, one point of failure. Mesh: resilient, expensive.</figcaption>
</figure>
<p>You'll meet the formal campus designs (2-tier, 3-tier, spine-leaf) in lesson 1.6 — they're just disciplined ways of stacking stars and meshes.</p>`,
    },
    {
      title: "Reading a real diagram",
      html: `
<p>Here's a small office network — the topology you'll build in this lesson's lab, and roughly the shape of half the diagrams on the exam:</p>
<figure class="fig">
<svg viewBox="0 0 660 210" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Small office network diagram">
  <rect x="20" y="20" width="90" height="46" rx="8" fill="var(--bg-raise-2)" stroke="var(--line)"/><text x="65" y="47" text-anchor="middle" fill="var(--text)" font-size="12">PC1</text>
  <rect x="20" y="140" width="90" height="46" rx="8" fill="var(--bg-raise-2)" stroke="var(--line)"/><text x="65" y="167" text-anchor="middle" fill="var(--text)" font-size="12">PC2</text>
  <rect x="200" y="80" width="100" height="50" rx="8" fill="var(--bg-raise-2)" stroke="var(--accent)"/><text x="250" y="102" text-anchor="middle" fill="var(--text)" font-size="12">Switch</text><text x="250" y="118" text-anchor="middle" fill="var(--text-dim)" font-size="10">SW1</text>
  <rect x="380" y="80" width="100" height="50" rx="8" fill="var(--bg-raise-2)" stroke="var(--warn)"/><text x="430" y="102" text-anchor="middle" fill="var(--text)" font-size="12">Router</text><text x="430" y="118" text-anchor="middle" fill="var(--text-dim)" font-size="10">R1</text>
  <ellipse cx="580" cy="105" rx="60" ry="38" fill="var(--bg-raise-2)" stroke="var(--line)"/><text x="580" y="110" text-anchor="middle" fill="var(--text)" font-size="12">Internet</text>
  <g stroke="var(--text-dim)" stroke-width="1.5">
    <line x1="110" y1="43" x2="200" y2="95"/><line x1="110" y1="163" x2="200" y2="115"/>
    <line x1="300" y1="105" x2="380" y2="105"/><line x1="480" y1="105" x2="520" y2="105"/>
  </g>
  <text x="340" y="98" text-anchor="middle" fill="var(--text-dim)" font-size="10">G0/1</text>
</svg>
<figcaption>PCs → switch → router → internet. Same network on the left of R1, different network on the right.</figcaption>
</figure>
<p>How to read it: PC1 and PC2 share a switch, so they're in the <b>same LAN</b> and can talk directly through it. Anything destined for the internet is a <b>different network</b>, so it must go via the router — which is why hosts configure the router's address as their <b>default gateway</b>.</p>
<p>Labels like <code>G0/1</code> name a specific interface: <b>G</b>igabitEthernet, slot 0, port 1. Get comfortable with these — every config you write starts by naming an interface.</p>
<div class="gotcha">A switch does <b>not</b> separate networks. Ten PCs on one switch are one network. It takes a <b>router</b> (or a Layer 3 switch) to create a boundary between networks.</div>`,
    },
  ],
  lab: {
    title: "Your first topology",
    steps: [
      "Open Packet Tracer → new file. From the bottom device palette, drag in 2 <b>PCs</b>, 1 <b>2960 switch</b>, and 1 <b>2911 router</b>.",
      "Use <b>Connections → Copper Straight-Through</b> to cable: PC1→SW1 (FastEthernet0), PC2→SW1, SW1→R1 (GigabitEthernet0/0). Wait for link lights to turn green (switch ports take ~30s).",
      "Click PC1 → Desktop → IP Configuration. Set IP <code>192.168.1.11</code>, mask <code>255.255.255.0</code>, gateway <code>192.168.1.1</code>. Give PC2 <code>192.168.1.12</code> with the same mask/gateway.",
      "PC1 → Desktop → Command Prompt → <code>ping 192.168.1.12</code>. It should reply (first ping may time out while ARP resolves — that's normal).",
      "Switch to <b>Simulation mode</b> (bottom-right) and ping again. Step through the animation and watch the frame travel PC1 → switch → PC2.",
    ],
  },
  quiz: [
    { q: "Which device makes forwarding decisions based on destination MAC addresses?", choices: ["Router", "Switch", "Firewall", "Access point"], answer: 1, explain: "Switches operate at Layer 2 and forward frames based on MAC addresses. Routers use IP addresses." },
    { q: "A company needs to connect its LAN to a branch office across the city. What kind of network links the two sites?", choices: ["LAN", "PAN", "WAN", "VLAN"], answer: 2, explain: "A WAN connects geographically separate LANs, typically over provider links." },
    { q: "What is the primary job of a router?", choices: ["Forward frames within one LAN", "Connect different networks and choose paths between them", "Assign wireless channels to APs", "Block malicious traffic by application"], answer: 1, explain: "Routers forward packets between networks using IP addresses. Frames within a LAN are the switch's job." },
    { q: "Which statement about an IPS is true?", choices: ["It only generates alerts when it sees an attack", "It sits inline and can block attack traffic", "It assigns IP addresses to hosts", "It manages access points"], answer: 1, explain: "An IPS is inline and prevents (blocks); an IDS is passive and only detects/alerts." },
    { q: "Ten PCs are connected to one switch with no other devices. How many networks is this?", choices: ["Ten", "Two", "One", "Zero — switches don't create networks"], answer: 2, explain: "A switch extends a single network. Creating separate networks requires a router or Layer 3 boundary." },
    { q: "In a full mesh of 5 routers, how many links are required?", choices: ["5", "10", "20", "25"], answer: 1, explain: "n(n−1)/2 = 5×4/2 = 10 links. This formula shows why full mesh gets expensive fast." },
    { q: "A PC needs to reach a server on a different network. Which configured value tells it where to send that traffic first?", choices: ["DNS server", "Subnet mask", "Default gateway", "MAC address"], answer: 2, explain: "The default gateway is the local router's IP — the first hop for any traffic leaving the local network." },
    { q: "What does a wireless LAN controller (WLC) do?", choices: ["Converts 802.11 frames to Ethernet for one cell", "Centrally manages configuration for many access points", "Routes packets between wireless networks", "Encrypts all wireless traffic end-to-end"], answer: 1, explain: "A WLC centrally manages lightweight APs — their SSIDs, channels and power. The APs themselves convert wireless to wired frames." },
  ],
  cards: [
    { f: "Device that forwards <b>frames within a LAN</b> using MAC addresses", b: "Switch (Layer 2)" },
    { f: "Device that forwards <b>packets between networks</b> using IP addresses", b: "Router (Layer 3)" },
    { f: "Device that permits/denies traffic between security zones", b: "Firewall" },
    { f: "IPS vs IDS — which one blocks?", b: "IPS (inline, prevents). IDS is passive — it only detects and alerts." },
    { f: "What does an NGFW add over a traditional firewall?", b: "Application/user awareness and usually built-in intrusion prevention — it inspects beyond ports and IPs." },
    { f: "LAN vs WAN", b: "LAN = one site, you own it. WAN = connects sites over distance, usually provider links." },
    { f: "Links needed for a full mesh of n devices", b: "n(n−1)/2" },
    { f: "Default gateway", b: "The local router's IP address — where hosts send traffic destined for other networks." },
    { f: "Role of a WLC", b: "Centrally manages lightweight access points (config, channels, power) — typically via CAPWAP tunnels." },
    { f: "Star topology — main weakness", b: "The central device is a single point of failure." },
  ],
});
