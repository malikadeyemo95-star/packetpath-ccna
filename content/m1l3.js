window.CCNA_REGISTER({
  id: "1.3",
  title: "TCP/IP & encapsulation",
  objectives: [
    "Map the 4-layer TCP/IP model to OSI",
    "Trace encapsulation: data → segment → packet → frame → bits",
    "Explain what ARP does and when a host uses it",
    "Follow a packet's full journey from your PC to a web server",
  ],
  sections: [
    {
      title: "The model networks actually run",
      html: `
<p>OSI is the vocabulary; <b>TCP/IP is the implementation</b>. The TCP/IP model collapses the seven layers into four working ones:</p>
<table>
<tr><th>TCP/IP layer</th><th>OSI equivalent</th><th>What lives here</th></tr>
<tr><td><b>Application</b></td><td>7, 6, 5</td><td>HTTP, DNS, SMTP, SSH, TLS…</td></tr>
<tr><td><b>Transport</b></td><td>4</td><td>TCP, UDP</td></tr>
<tr><td><b>Internet</b></td><td>3</td><td>IP, ICMP</td></tr>
<tr><td><b>Network access</b> (link)</td><td>2, 1</td><td>Ethernet, Wi-Fi, cables</td></tr>
</table>
<p>Nothing new to learn — just two maps of the same territory. When the exam says "transport layer" both models agree; when it says "Layer 5" it means OSI.</p>`,
    },
    {
      title: "Encapsulation — wrapping the data",
      html: `
<p>When you send data, each layer <b>wraps</b> the output of the layer above with its own header, like nested envelopes. The wrapped unit at each stage has a name — a <b>PDU</b> (Protocol Data Unit) — and the exam expects you to know all four:</p>
<figure class="fig">
<svg viewBox="0 0 660 240" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Encapsulation diagram">
  <g font-size="12">
    <rect x="380" y="10" width="180" height="34" rx="6" fill="var(--bg-raise-2)" stroke="var(--accent)"/><text x="470" y="31" text-anchor="middle" fill="var(--text)">Data (HTTP)</text>
    <text x="620" y="31" fill="var(--text-dim)" font-size="11">L7</text>
    <rect x="290" y="58" width="80" height="34" rx="6" fill="var(--good)" opacity="0.85"/><text x="330" y="79" text-anchor="middle" fill="#06281c" font-weight="bold">TCP</text>
    <rect x="380" y="58" width="180" height="34" rx="6" fill="var(--bg-raise-2)" stroke="var(--line)"/><text x="470" y="79" text-anchor="middle" fill="var(--text-dim)">Data</text>
    <text x="600" y="79" fill="var(--text-dim)" font-size="11">Segment · L4</text>
    <rect x="200" y="106" width="80" height="34" rx="6" fill="var(--accent)" opacity="0.9"/><text x="240" y="127" text-anchor="middle" fill="var(--accent-ink)" font-weight="bold">IP</text>
    <rect x="290" y="106" width="270" height="34" rx="6" fill="var(--bg-raise-2)" stroke="var(--line)"/><text x="425" y="127" text-anchor="middle" fill="var(--text-dim)">Segment</text>
    <text x="600" y="127" fill="var(--text-dim)" font-size="11">Packet · L3</text>
    <rect x="110" y="154" width="80" height="34" rx="6" fill="var(--warn)" opacity="0.9"/><text x="150" y="175" text-anchor="middle" fill="#3a2b03" font-weight="bold">Eth</text>
    <rect x="200" y="154" width="360" height="34" rx="6" fill="var(--bg-raise-2)" stroke="var(--line)"/><text x="380" y="175" text-anchor="middle" fill="var(--text-dim)">Packet</text>
    <rect x="570" y="154" width="60" height="34" rx="6" fill="var(--warn)" opacity="0.9"/><text x="600" y="175" text-anchor="middle" fill="#3a2b03" font-weight="bold">FCS</text>
    <text x="60" y="175" fill="var(--text-dim)" font-size="11">Frame · L2</text>
    <text x="330" y="222" text-anchor="middle" fill="var(--text-dim)">…then transmitted as bits on the wire (L1)</text>
  </g>
</svg>
<figcaption>Each layer adds a header. Only Layer 2 also adds a trailer (the FCS checksum).</figcaption>
</figure>
<p>Memorize the ladder: <b>Data → Segment → Packet → Frame → Bits</b> ("Don't Some People Fear Binary"). Receiving works in reverse — <b>de-encapsulation</b> — each layer strips its header and hands the contents up.</p>
<div class="tip">The <b>frame is the only PDU with a trailer</b>: the Frame Check Sequence (FCS), a CRC checksum the receiver uses to detect corrupted frames. Corrupt frame → silently dropped, and recovery (if any) is TCP's problem.</div>`,
    },
    {
      title: "ARP — the missing glue",
      html: `
<p>Here's a puzzle: PC1 (192.168.1.11) wants to send to PC2 (192.168.1.12). It knows PC2's <b>IP</b>, but to build the frame it needs PC2's <b>MAC</b>. How does it learn it?</p>
<p><b>ARP — Address Resolution Protocol.</b> PC1 broadcasts a frame to everyone on the LAN (destination MAC <code>FFFF.FFFF.FFFF</code>): "Who has 192.168.1.12? Tell 192.168.1.11." PC2 replies unicast: "192.168.1.12 is at 000B.BE47.1D22." PC1 caches the answer in its <b>ARP table</b> so it doesn't have to ask again.</p>
<pre><span class="c">! View the ARP cache</span>
<span class="p">C:\\></span> arp -a          <span class="c">(Windows / Packet Tracer PC)</span>
<span class="p">R1#</span> <span class="k">show arp</span>       <span class="c">(Cisco IOS)</span></pre>
<p>The subtle exam-relevant rule: ARP resolves the MAC of the <b>next hop</b>, not necessarily the destination.</p>
<ul>
<li>Destination in <b>my subnet</b> → ARP for the destination's MAC directly.</li>
<li>Destination in a <b>different network</b> → ARP for my <b>default gateway's</b> MAC, and frame everything to the router.</li>
</ul>
<div class="gotcha">This is why the first ping to a new host often shows one timeout: the ARP exchange delays the first packet. It's also why "ping works the second time" is normal, not a fault.</div>`,
    },
    {
      title: "The life of a packet — end to end",
      html: `
<p>Tie it all together. You type a URL; DNS has already given you the server's IP (203.0.113.50). Your PC is 192.168.1.11/24, gateway 192.168.1.1:</p>
<ol>
<li><b>Compare networks.</b> 203.0.113.50 is not in 192.168.1.0/24 → send via the gateway.</li>
<li><b>ARP</b> (if needed) for 192.168.1.1's MAC.</li>
<li><b>Encapsulate:</b> HTTP data → TCP segment (dst port 443) → IP packet (src 192.168.1.11, dst 203.0.113.50) → Ethernet frame (src = my MAC, <b>dst = the router's MAC</b>).</li>
<li><b>Switch</b> forwards the frame to the router by MAC — never reads the IP header.</li>
<li><b>Router</b> strips the frame, looks up 203.0.113.50 in its routing table, decrements TTL, wraps the packet in a <b>new frame</b> for the next hop. This repeats at every router.</li>
<li><b>Server</b> receives the final frame, de-encapsulates layer by layer, and hands the data to the web server process listening on port 443.</li>
</ol>
<p>Every device touches exactly the layers it owns: switches L2, routers L3, hosts all layers. Once this picture is solid, VLANs, routing, NAT and ACLs are all just refinements of one story.</p>`,
    },
  ],
  lab: {
    title: "Catch ARP in the act",
    steps: [
      "Open your 2-PC + switch + router topology. On PC1: Desktop → Command Prompt → <code>arp -d</code> to clear the ARP cache.",
      "Enter Simulation mode; filter events to <b>ARP</b> and <b>ICMP</b>.",
      "Ping PC2 from PC1. Watch the ARP request flood out of every switch port (broadcast), and the reply come back unicast. Then the ICMP pings flow.",
      "Run <code>arp -a</code> on PC1 — PC2's MAC is now cached.",
      "Now ping <code>8.8.8.8</code> (unreachable is fine). Check <code>arp -a</code> again: PC1 ARPed for the <b>gateway's</b> MAC, not 8.8.8.8's. That's the next-hop rule in action.",
    ],
  },
  quiz: [
    { q: "Put the PDUs in encapsulation order, starting from application data:", choices: ["Data, packet, segment, frame, bits", "Data, segment, packet, frame, bits", "Data, frame, packet, segment, bits", "Bits, frame, packet, segment, data"], answer: 1, explain: "Data → Segment (L4) → Packet (L3) → Frame (L2) → Bits (L1)." },
    { q: "Which PDU includes a trailer?", choices: ["Segment", "Packet", "Frame", "All of them"], answer: 2, explain: "Only the Layer 2 frame has a trailer — the FCS, used to detect corrupted frames." },
    { q: "What does ARP resolve?", choices: ["An IP address from a hostname", "A MAC address from a known IP address", "A port number from an application", "A route from a destination network"], answer: 1, explain: "ARP maps a known IP address to its MAC address so the frame can be built." },
    { q: "PC A (10.1.1.5/24, gateway 10.1.1.1) sends to a server at 172.16.8.9. Whose MAC address goes in the frame's destination field?", choices: ["The server's MAC", "The default gateway's MAC", "The broadcast MAC", "The switch's MAC"], answer: 1, explain: "The destination is off-subnet, so the frame is addressed to the next hop — the default gateway. IPs still name the server end-to-end." },
    { q: "An ARP request is sent to which destination MAC address?", choices: ["The gateway's MAC", "0000.0000.0000", "FFFF.FFFF.FFFF (broadcast)", "The DNS server's MAC"], answer: 2, explain: "ARP requests are broadcast so every host on the LAN sees the question; only the owner of the IP replies (unicast)." },
    { q: "In the TCP/IP model, OSI layers 5, 6 and 7 map to:", choices: ["The transport layer", "The application layer", "The internet layer", "They have no equivalent"], answer: 1, explain: "TCP/IP folds session, presentation and application into a single application layer." },
    { q: "A router receives a frame containing a packet destined for a remote network. What does the router do with the Layer 2 header?", choices: ["Forwards it unchanged", "Discards it and builds a new frame for the outgoing link", "Copies the source MAC into the destination field", "Encrypts it"], answer: 1, explain: "Routers de-encapsulate to Layer 3, route the packet, then re-encapsulate in a new frame appropriate to the exit interface." },
    { q: "The first ping to a new local host times out but subsequent pings succeed. Most likely cause?", choices: ["A routing loop", "The ARP resolution delayed the first packet", "A duplex mismatch", "TTL expired in transit"], answer: 1, explain: "The initial ARP exchange can cause the first ICMP echo to be dropped or delayed — normal behavior, not a fault." },
  ],
  cards: [
    { f: "PDU names, L7→L1", b: "Data → Segment → Packet → Frame → Bits" },
    { f: "TCP/IP model layers (4)", b: "Application, Transport, Internet, Network access" },
    { f: "What does ARP do?", b: "Resolves a known IP address to its MAC address, via a LAN broadcast request and a unicast reply." },
    { f: "Destination MAC of an ARP request", b: "FFFF.FFFF.FFFF — the Layer 2 broadcast address" },
    { f: "Destination is in a different network — whose MAC does the host ARP for?", b: "The default gateway's (next hop), never the far-away destination's." },
    { f: "Only PDU with a trailer, and what the trailer is", b: "The frame — its trailer is the FCS (Frame Check Sequence), a CRC for error detection." },
    { f: "What happens to a frame with a bad FCS?", b: "It is silently discarded. Retransmission, if any, is up to upper layers (TCP)." },
    { f: "De-encapsulation", b: "The receiving side stripping headers layer by layer, handing the payload upward." },
    { f: "What does a router do to TTL?", b: "Decrements it by 1 at each hop; at 0 the packet is dropped (prevents infinite loops)." },
    { f: "Which layers does a switch process? A router? A host?", b: "Switch: up to L2. Router: up to L3. Host: all layers." },
  ],
});
