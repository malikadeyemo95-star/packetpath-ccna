window.CCNA_REGISTER({
  id: "2.4",
  title: "TCP & UDP",
  objectives: [
    "Compare TCP and UDP and choose the right one for an application",
    "Walk through the TCP three-way handshake and teardown",
    "Explain ports, sockets and how one server serves many clients",
    "Recall the well-known port numbers the exam demands",
  ],
  sections: [
    {
      title: "Two transports, two philosophies",
      html: `
<p>Layer 4 offers two services. <b>TCP</b> (Transmission Control Protocol) promises <i>reliable, ordered</i> delivery: it numbers every byte (sequence numbers), acknowledges receipt, retransmits losses, reorders out-of-order arrivals, and slows down when the network is congested (flow control via advertised windows). The price is overhead and latency.</p>
<p><b>UDP</b> (User Datagram Protocol) promises nothing: it slaps ports onto data and ships it. No handshake, no acknowledgments, no ordering, no retransmission. The reward is speed and minimal overhead — perfect when late data is worse than lost data.</p>
<table>
<tr><th></th><th>TCP</th><th>UDP</th></tr>
<tr><td>Connection</td><td>Connection-oriented (handshake first)</td><td>Connectionless</td></tr>
<tr><td>Reliability</td><td>ACKs + retransmission</td><td>None (app's problem)</td></tr>
<tr><td>Ordering</td><td>Sequence numbers</td><td>None</td></tr>
<tr><td>Flow control</td><td>Windowing</td><td>None</td></tr>
<tr><td>Header</td><td>20+ bytes</td><td>8 bytes</td></tr>
<tr><td>Used by</td><td>Web (HTTP/S), email, SSH, FTP</td><td>Voice/video (RTP), DNS queries, DHCP, SNMP, TFTP</td></tr>
</table>
<div class="tip">Choose by consequence: file corrupted if a byte is lost → TCP. A 200 ms-late voice sample is useless anyway → UDP. Exam scenarios describe the app; you pick the transport.</div>`,
    },
    {
      title: "The three-way handshake",
      html: `
<p>Every TCP conversation starts with three segments that synchronize sequence numbers:</p>
<figure class="fig">
<svg viewBox="0 0 620 200" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="TCP three-way handshake">
  <g font-size="12">
    <line x1="120" y1="30" x2="120" y2="185" stroke="var(--line)" stroke-width="2"/>
    <line x1="500" y1="30" x2="500" y2="185" stroke="var(--line)" stroke-width="2"/>
    <text x="120" y="20" text-anchor="middle" fill="var(--text)">Client</text>
    <text x="500" y="20" text-anchor="middle" fill="var(--text)">Server</text>
    <line x1="130" y1="55" x2="490" y2="75" stroke="var(--accent)" stroke-width="2" marker-end="url(#arr)"/>
    <text x="310" y="52" text-anchor="middle" fill="var(--accent)">1 · SYN (seq=x)</text>
    <line x1="490" y1="105" x2="130" y2="125" stroke="var(--good)" stroke-width="2"/>
    <text x="310" y="102" text-anchor="middle" fill="var(--good)">2 · SYN-ACK (seq=y, ack=x+1)</text>
    <line x1="130" y1="155" x2="490" y2="175" stroke="var(--accent)" stroke-width="2"/>
    <text x="310" y="152" text-anchor="middle" fill="var(--accent)">3 · ACK (ack=y+1) — connection open</text>
  </g>
</svg>
<figcaption>SYN → SYN-ACK → ACK. Then data flows, every byte acknowledged.</figcaption>
</figure>
<p>Graceful close uses <b>four</b> segments: FIN → ACK, then FIN → ACK in the other direction. An abrupt abort is a single <b>RST</b>.</p>
<p>Reliability in action: sender transmits segments up to the receiver's advertised <b>window size</b> without waiting, receiver ACKs; a missing ACK triggers retransmission. Larger windows = higher throughput on good links; shrinking windows = flow control.</p>`,
    },
    {
      title: "Ports & sockets",
      html: `
<p>An IP address reaches the <i>machine</i>; the <b>port number</b> (16 bits, 0–65535) reaches the <i>application</i> on it. A connection is uniquely identified by the 5-tuple: protocol + source IP + source port + destination IP + destination port — a pair of <b>sockets</b>.</p>
<ul>
<li><b>Well-known ports 0–1023</b> — reserved for standard services (80 HTTP, 22 SSH…).</li>
<li><b>Registered 1024–49151</b> — assigned to specific applications.</li>
<li><b>Ephemeral 49152–65535</b> — clients pick a random one per connection as their source port.</li>
</ul>
<p>This is how one server on port 443 talks to thousands of clients simultaneously — every client's source IP+port combination makes a distinct socket pair.</p>`,
    },
    {
      title: "The port table — pure memorization, pure marks",
      html: `
<table>
<tr><th>Port</th><th>Protocol</th><th>Service</th></tr>
<tr><td>20/21</td><td>TCP</td><td>FTP (20 data, 21 control)</td></tr>
<tr><td>22</td><td>TCP</td><td>SSH (and SCP/SFTP)</td></tr>
<tr><td>23</td><td>TCP</td><td>Telnet (insecure — SSH replaces it)</td></tr>
<tr><td>25</td><td>TCP</td><td>SMTP (sending mail)</td></tr>
<tr><td>53</td><td>UDP + TCP</td><td>DNS (UDP queries; TCP for zone transfers/large replies)</td></tr>
<tr><td>67/68</td><td>UDP</td><td>DHCP (67 server, 68 client)</td></tr>
<tr><td>69</td><td>UDP</td><td>TFTP</td></tr>
<tr><td>80</td><td>TCP</td><td>HTTP</td></tr>
<tr><td>110</td><td>TCP</td><td>POP3</td></tr>
<tr><td>123</td><td>UDP</td><td>NTP</td></tr>
<tr><td>143</td><td>TCP</td><td>IMAP</td></tr>
<tr><td>161/162</td><td>UDP</td><td>SNMP (161 agent, 162 traps)</td></tr>
<tr><td>443</td><td>TCP</td><td>HTTPS</td></tr>
<tr><td>514</td><td>UDP</td><td>Syslog</td></tr>
<tr><td>3389</td><td>TCP</td><td>RDP</td></tr>
</table>
<div class="gotcha">The exam's favorite pairings: DNS is <b>both</b> UDP and TCP 53. DHCP is UDP 67/68 (not 53!). TFTP 69 is UDP, FTP 20/21 is TCP. SNMP is UDP 161/162.</div>`,
    },
  ],
  lab: {
    title: "Watch the handshake happen",
    steps: [
      "Topology: PC → switch → server. Enable the HTTP service on the server (Services tab) and give both devices IPs in one subnet.",
      "Enter Simulation mode; filter to <b>TCP</b> and <b>HTTP</b>.",
      "On the PC: Desktop → Web Browser → the server's IP. Step the simulation: identify the SYN, SYN-ACK and ACK before any HTTP appears. Click each packet and read the TCP header — find the SYN/ACK flags and port numbers (src ephemeral → dst 80).",
      "Now filter to <b>UDP/DNS</b>: enable DNS on the server, add an A record, set the PC's DNS server, and browse by name. Note DNS resolving over UDP 53 with no handshake.",
      "Bonus: from the PC command prompt run <code>netstat</code> mid-transfer to see the socket pair.",
    ],
  },
  quiz: [
    { q: "Which TCP feature ensures lost segments are sent again?", choices: ["Windowing", "Acknowledgments with retransmission", "Sequence numbers alone", "The FCS trailer"], answer: 1, explain: "The sender retransmits data that isn't acknowledged in time. Sequence numbers order data; windows control flow; FCS is Layer 2." },
    { q: "Put the handshake in order:", choices: ["ACK, SYN, SYN-ACK", "SYN, ACK, SYN-ACK", "SYN, SYN-ACK, ACK", "SYN-ACK, SYN, ACK"], answer: 2, explain: "Client SYN → server SYN-ACK → client ACK." },
    { q: "A video call app should use which transport, and why?", choices: ["TCP — calls must be reliable", "UDP — retransmitted audio would arrive too late to be useful", "TCP — it has smaller headers", "UDP — it encrypts by default"], answer: 1, explain: "Real-time media prefers UDP: timely delivery beats reliable-but-late delivery. Neither protocol encrypts by itself." },
    { q: "Which field lets a web server distinguish two browser tabs from the same PC?", choices: ["Destination port", "Source IP address", "Source (ephemeral) port", "Sequence number"], answer: 2, explain: "Each connection uses a different client-side ephemeral source port, giving each a unique socket pair." },
    { q: "Which protocol/port carries DHCP?", choices: ["TCP 67/68", "UDP 67/68", "UDP 53", "TCP 69"], answer: 1, explain: "DHCP uses UDP — server port 67, client port 68. UDP 53 is DNS; 69 is TFTP." },
    { q: "SSH, HTTPS and RDP use, respectively:", choices: ["TCP 22, TCP 443, TCP 3389", "TCP 23, TCP 443, TCP 3389", "UDP 22, TCP 80, TCP 3389", "TCP 22, UDP 443, UDP 3389"], answer: 0, explain: "SSH TCP 22, HTTPS TCP 443, RDP TCP 3389. (23 is Telnet, 80 is plain HTTP.)" },
    { q: "Which statement about UDP is true?", choices: ["It reorders segments that arrive out of order", "It establishes a session before sending", "It adds only ports and a checksum — delivery is best-effort", "It acknowledges every datagram"], answer: 2, explain: "UDP's 8-byte header has ports, length and checksum. Everything else is the application's job." },
    { q: "DNS uses which transport(s) on port 53?", choices: ["UDP only", "TCP only", "Both UDP and TCP", "Neither — it uses ICMP"], answer: 2, explain: "Standard queries use UDP 53; zone transfers and oversized responses use TCP 53. Know both." },
  ],
  cards: [
    { f: "TCP vs UDP in one line each", b: "TCP: connection-oriented, reliable, ordered, flow-controlled. UDP: connectionless best-effort — fast and light." },
    { f: "Three-way handshake", b: "SYN → SYN-ACK → ACK" },
    { f: "TCP graceful close vs abort", b: "Close: FIN/ACK exchanged in both directions (4 segments). Abort: RST." },
    { f: "TCP windowing", b: "Receiver advertises how much data may be sent unacknowledged — flow control; window grows/shrinks dynamically." },
    { f: "Ephemeral ports", b: "49152–65535 — random client-side source ports, one per connection." },
    { f: "Ports: FTP, SSH, Telnet, SMTP", b: "20/21 · 22 · 23 · 25 (all TCP)" },
    { f: "Ports: DNS, DHCP, TFTP", b: "DNS 53 (UDP+TCP) · DHCP UDP 67/68 · TFTP UDP 69" },
    { f: "Ports: HTTP, HTTPS, RDP", b: "80 · 443 · 3389 (all TCP)" },
    { f: "Ports: NTP, SNMP, Syslog", b: "NTP UDP 123 · SNMP UDP 161/162 · Syslog UDP 514" },
    { f: "Ports: POP3 and IMAP", b: "POP3 TCP 110 · IMAP TCP 143 (both retrieve mail; SMTP 25 sends)" },
  ],
});
