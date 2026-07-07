window.CCNA_REGISTER({
  id: "1.2",
  title: "The OSI model",
  objectives: [
    "Name the 7 OSI layers in order, both directions",
    "Explain what each layer is responsible for",
    "Map protocols and devices to their layers",
    "Use layer numbers the way network engineers actually use them",
  ],
  sections: [
    {
      title: "Why a layered model exists",
      html: `
<p>Sending a photo from your phone to a friend involves dozens of problems: turning pixels into bits, addressing the right machine, surviving a lost packet, sharing a Wi-Fi channel, encrypting the data… If one giant protocol handled all of it, nothing would interoperate and nothing could be replaced.</p>
<p>So networking is built in <b>layers</b>: each layer solves one class of problem, provides a service to the layer above, and relies on the layer below. Your browser doesn't care if you're on Wi-Fi or fiber; Wi-Fi doesn't care if you're loading a website or a game. That independence is the whole point.</p>
<p>The <b>OSI model</b> (Open Systems Interconnection) is the classic 7-layer map. Modern networks actually run TCP/IP (next lesson), but engineers still <i>speak</i> in OSI numbers every day: "that's a Layer 2 problem", "check Layer 1 first", "it's a Layer 7 issue".</p>
<div class="tip">Mnemonics, bottom-up: <b>P</b>lease <b>D</b>o <b>N</b>ot <b>T</b>hrow <b>S</b>ausage <b>P</b>izza <b>A</b>way. Top-down: <b>A</b>ll <b>P</b>eople <b>S</b>eem <b>T</b>o <b>N</b>eed <b>D</b>ata <b>P</b>rocessing. Know the layers by <i>number</i> instantly — exam questions say "Layer 4" without naming it.</div>`,
    },
    {
      title: "The 7 layers, top to bottom",
      html: `
<figure class="fig">
<svg viewBox="0 0 640 330" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="OSI 7 layer stack">
  <g font-size="13">
    <rect x="40" y="10" width="360" height="38" rx="6" fill="var(--bg-raise-2)" stroke="var(--accent)"/><text x="55" y="34" fill="var(--text)">7 · Application</text><text x="420" y="34" fill="var(--text-dim)" font-size="11">HTTP, DNS, SMTP, SSH</text>
    <rect x="40" y="54" width="360" height="38" rx="6" fill="var(--bg-raise-2)" stroke="var(--accent)"/><text x="55" y="78" fill="var(--text)">6 · Presentation</text><text x="420" y="78" fill="var(--text-dim)" font-size="11">encryption, formats (TLS, JPEG)</text>
    <rect x="40" y="98" width="360" height="38" rx="6" fill="var(--bg-raise-2)" stroke="var(--accent)"/><text x="55" y="122" fill="var(--text)">5 · Session</text><text x="420" y="122" fill="var(--text-dim)" font-size="11">dialog control</text>
    <rect x="40" y="142" width="360" height="38" rx="6" fill="var(--bg-raise-2)" stroke="var(--good)"/><text x="55" y="166" fill="var(--text)">4 · Transport</text><text x="420" y="166" fill="var(--text-dim)" font-size="11">TCP, UDP · ports · segments</text>
    <rect x="40" y="186" width="360" height="38" rx="6" fill="var(--bg-raise-2)" stroke="var(--good)"/><text x="55" y="210" fill="var(--text)">3 · Network</text><text x="420" y="210" fill="var(--text-dim)" font-size="11">IP · routers · packets</text>
    <rect x="40" y="230" width="360" height="38" rx="6" fill="var(--bg-raise-2)" stroke="var(--warn)"/><text x="55" y="254" fill="var(--text)">2 · Data link</text><text x="420" y="254" fill="var(--text-dim)" font-size="11">Ethernet, MAC · switches · frames</text>
    <rect x="40" y="274" width="360" height="38" rx="6" fill="var(--bg-raise-2)" stroke="var(--warn)"/><text x="55" y="298" fill="var(--text)">1 · Physical</text><text x="420" y="298" fill="var(--text-dim)" font-size="11">cables, radio, bits</text>
  </g>
</svg>
<figcaption>Layers 1–4 move data (the network's job); 5–7 use data (the application's job).</figcaption>
</figure>
<table>
<tr><th>#</th><th>Layer</th><th>Responsibility — in one line</th></tr>
<tr><td>7</td><td>Application</td><td>The protocols apps speak: HTTP for web, SMTP for mail, DNS for names.</td></tr>
<tr><td>6</td><td>Presentation</td><td>Data format and translation: encryption, compression, character encoding.</td></tr>
<tr><td>5</td><td>Session</td><td>Opening, managing and closing dialogs between applications.</td></tr>
<tr><td>4</td><td>Transport</td><td>Host-to-host delivery: splits data into <b>segments</b>, adds <b>port numbers</b>, and (with TCP) reliability.</td></tr>
<tr><td>3</td><td>Network</td><td>End-to-end addressing and path selection across networks — <b>IP addresses</b>, routers, <b>packets</b>.</td></tr>
<tr><td>2</td><td>Data link</td><td>Delivery across one link/LAN — <b>MAC addresses</b>, switches, <b>frames</b>, error detection (FCS).</td></tr>
<tr><td>1</td><td>Physical</td><td>The actual signals: voltages, light pulses, radio waves, connectors, cable specs.</td></tr>
</table>
<p>In practice, layers 5–7 blur together — TCP/IP treats them as one "application" layer, and so do most engineers.</p>`,
    },
    {
      title: "Layers 2 and 3 — the pair you must never confuse",
      html: `
<p>The CCNA lives at layers 2 and 3, and telling them apart is half the exam:</p>
<table>
<tr><th></th><th>Layer 2 — Data link</th><th>Layer 3 — Network</th></tr>
<tr><td>Address</td><td>MAC (48-bit, burned into the NIC, e.g. <code>00:1A:2B:3C:4D:5E</code>)</td><td>IP (32-bit, assigned by config/DHCP, e.g. <code>192.168.1.10</code>)</td></tr>
<tr><td>Scope</td><td>One hop — this link, this LAN</td><td>End to end — across the whole internet</td></tr>
<tr><td>Device</td><td>Switch</td><td>Router</td></tr>
<tr><td>PDU</td><td>Frame</td><td>Packet</td></tr>
<tr><td>Analogy</td><td>The <i>next</i> stop on the route</td><td>The final street address</td></tr>
</table>
<p>Think of mailing a parcel through several depots. The destination address on the label (Layer 3) never changes. But at each depot, the parcel gets a new routing sticker to the <i>next</i> depot (Layer 2). Exactly so: as a packet crosses the internet, its <b>IP addresses stay constant</b> while the surrounding <b>frame is rebuilt at every router hop</b> with new MAC addresses.</p>
<div class="gotcha">"A router replaces the source and destination IP addresses at each hop" — <b>false</b>, and a classic trap answer. Routers rewrite the Layer 2 <i>frame</i>; the Layer 3 IP addresses stay end-to-end (NAT, much later, is the exception).</div>`,
    },
    {
      title: "Using the model like an engineer",
      html: `
<p>The model isn't trivia — it's a <b>troubleshooting checklist</b>. "User can't reach the server" becomes a bottom-up walk:</p>
<ol>
<li><b>L1:</b> Is the cable plugged in? Link light on? Interface up?</li>
<li><b>L2:</b> Right VLAN? Is the switch learning the MAC? Errors on the port?</li>
<li><b>L3:</b> Correct IP and mask? Can you ping the gateway? Is there a route?</li>
<li><b>L4:</b> Is the port open, or is a firewall/ACL blocking TCP 443?</li>
<li><b>L7:</b> Is the application itself actually running?</li>
</ol>
<p>Common exam mappings to memorize cold:</p>
<table>
<tr><th>Thing</th><th>Layer</th></tr>
<tr><td>Hub, repeater, cable, connector</td><td>1</td></tr>
<tr><td>Switch, MAC address, Ethernet, frame</td><td>2</td></tr>
<tr><td>Router, IP, ICMP (ping), packet</td><td>3</td></tr>
<tr><td>TCP, UDP, port numbers, segment</td><td>4</td></tr>
<tr><td>HTTP, HTTPS, DNS, DHCP, FTP, SSH, SMTP</td><td>7</td></tr>
</table>
<div class="tip">ICMP (what ping uses) is <b>Layer 3</b> — it rides directly inside IP with no TCP/UDP, so it has no port numbers. This appears on the exam regularly.</div>`,
    },
  ],
  lab: {
    title: "Watch the layers in Simulation mode",
    steps: [
      "Reopen your lesson 1.1 topology (or rebuild it: 2 PCs, a switch, a router).",
      "Switch to <b>Simulation mode</b> and set the event filter to show only <b>ICMP</b>.",
      "From PC1, ping PC2. Click the traveling envelope, then open the <b>OSI Model</b> tab in the PDU window.",
      "At PC1, read the outbound layers: ICMP at L3, wrapped in Ethernet at L2, bits at L1. Note the switch only shows activity up to <b>Layer 2</b> — it never looks at the IP header.",
      "Now ping an address outside the LAN (e.g. 8.8.8.8) and inspect the PDU at the router: it processes up to <b>Layer 3</b> and builds a new Layer 2 frame on the way out.",
    ],
  },
  quiz: [
    { q: "Which OSI layer is responsible for end-to-end path selection using logical addresses?", choices: ["Layer 2 — Data link", "Layer 3 — Network", "Layer 4 — Transport", "Layer 7 — Application"], answer: 1, explain: "Layer 3 (Network) handles IP addressing and routing between networks." },
    { q: "A switch makes its forwarding decisions at which layer?", choices: ["Layer 1", "Layer 2", "Layer 3", "Layer 4"], answer: 1, explain: "Switches read destination MAC addresses in the frame header — Layer 2." },
    { q: "Port numbers belong to which layer?", choices: ["Network", "Session", "Transport", "Presentation"], answer: 2, explain: "TCP and UDP port numbers live in Layer 4 headers, identifying the sending/receiving application." },
    { q: "As a packet crosses three routers to reach a server, what happens to its addresses?", choices: ["IP and MAC addresses both stay the same end-to-end", "IP addresses change at each hop; MACs stay the same", "MAC addresses change at each hop; IPs stay the same", "Both change at every hop"], answer: 2, explain: "The Layer 2 frame is rebuilt at every router hop (new MACs); the Layer 3 IP addresses remain end-to-end." },
    { q: "Encryption and data formatting are classically the job of which OSI layer?", choices: ["Application", "Presentation", "Session", "Transport"], answer: 1, explain: "Layer 6 (Presentation) handles data representation: encryption, compression, encoding." },
    { q: "ICMP echo requests (ping) operate at which layer?", choices: ["Layer 2", "Layer 3", "Layer 4", "Layer 7"], answer: 1, explain: "ICMP rides directly inside IP with no TCP/UDP header — it's a Layer 3 protocol with no port numbers." },
    { q: "A technician confirms the cable is good and the interface is up, then checks whether the port is in the right VLAN. Which layer are they troubleshooting now?", choices: ["Layer 1", "Layer 2", "Layer 3", "Layer 4"], answer: 1, explain: "VLAN membership and MAC learning are Layer 2 concerns — the step after physical connectivity." },
    { q: "Which set lists protocols that all operate at the application layer?", choices: ["HTTP, DNS, SMTP", "TCP, UDP, ICMP", "IP, ARP, Ethernet", "TLS, MAC, OSPF"], answer: 0, explain: "HTTP, DNS and SMTP are all Layer 7. TCP/UDP are L4, ICMP/IP are L3, Ethernet is L2." },
  ],
  cards: [
    { f: "OSI layers 7 → 1, in order", b: "Application, Presentation, Session, Transport, Network, Data link, Physical (All People Seem To Need Data Processing)" },
    { f: "Layer 3 — name, address, device, PDU", b: "Network layer — IP address — router — packet" },
    { f: "Layer 2 — name, address, device, PDU", b: "Data link layer — MAC address — switch — frame" },
    { f: "Layer 4 — job and protocols", b: "Transport: host-to-host delivery, port numbers, segmentation. TCP (reliable) and UDP (best-effort)." },
    { f: "Which addresses change hop-by-hop, and which stay end-to-end?", b: "MAC addresses (L2) are rewritten at every router hop; IP addresses (L3) stay the same end-to-end." },
    { f: "What layer is ICMP/ping?", b: "Layer 3 — it rides inside IP directly, so it has no port numbers." },
    { f: "Layer 1 examples", b: "Cables, connectors, hubs, repeaters, radio signals — raw bits as signals." },
    { f: "Presentation layer (6) — job", b: "Data format: encryption, compression, character encoding (e.g. TLS, JPEG)." },
    { f: "HTTP, DNS, DHCP, SSH, SMTP — which layer?", b: "Layer 7, Application." },
    { f: "Bottom-up troubleshooting order for 'can't reach the server'", b: "L1 cable/link → L2 VLAN/MAC → L3 IP/gateway/route → L4 ports/ACL → L7 application." },
  ],
});
