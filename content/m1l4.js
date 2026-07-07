window.CCNA_REGISTER({
  id: "1.4",
  title: "Ethernet & cabling",
  objectives: [
    "Choose between copper UTP and fiber for a given link",
    "Know the common Ethernet standards, speeds and distance limits",
    "Read a MAC address and know which part identifies the vendor",
    "Diagnose speed/duplex mismatches and interface errors",
  ],
  sections: [
    {
      title: "Copper — UTP and its limits",
      html: `
<p><b>UTP</b> (Unshielded Twisted Pair) is the everyday network cable: 8 copper wires in 4 twisted pairs, RJ45 connector. The twists cancel electromagnetic interference between pairs.</p>
<table>
<tr><th>Standard</th><th>Speed</th><th>Cable</th><th>Max distance</th></tr>
<tr><td>10BASE-T</td><td>10 Mbps</td><td>Cat3+</td><td>100 m</td></tr>
<tr><td>100BASE-T (FastEthernet)</td><td>100 Mbps</td><td>Cat5</td><td>100 m</td></tr>
<tr><td>1000BASE-T (GigabitEthernet)</td><td>1 Gbps</td><td>Cat5e</td><td>100 m</td></tr>
<tr><td>10GBASE-T</td><td>10 Gbps</td><td>Cat6a</td><td>100 m</td></tr>
</table>
<p>The magic number: <b>copper Ethernet maxes out at 100 meters</b>. Longer than that → fiber.</p>
<p>10/100 Mbps standards used two pairs (one to transmit, one to receive), which created the straight-through vs <b>crossover</b> cable distinction — like devices (switch↔switch) historically needed crossover cables. Modern gear supports <b>auto-MDIX</b> and gigabit uses all four pairs bidirectionally, so in practice (and in Packet Tracer) crossover rarely matters anymore — but the exam may still ask.</p>`,
    },
    {
      title: "Fiber — light instead of electrons",
      html: `
<p>Fiber-optic cable carries data as pulses of light through a glass core. It's immune to electrical interference, can't be tapped easily, and goes <i>far</i>:</p>
<table>
<tr><th></th><th>Multimode (MMF)</th><th>Single-mode (SMF)</th></tr>
<tr><td>Core</td><td>Wider (50/62.5 µm) — light bounces along multiple paths</td><td>Tiny (~9 µm) — one straight path of laser light</td></tr>
<tr><td>Transmitter</td><td>LED (cheap)</td><td>Laser (pricier)</td></tr>
<tr><td>Distance</td><td>Up to ~550 m (1000BASE-SX)</td><td>Kilometers — 10 km+ (1000BASE-LX/ZX)</td></tr>
<tr><td>Typical use</td><td>Between buildings on a campus, within data centers</td><td>Long haul, metro links, ISP networks</td></tr>
</table>
<p>Switches accept fiber via pluggable <b>SFP/SFP+ transceivers</b>, so the same switch port can be short-range multimode or long-range single-mode depending on the module you insert.</p>
<div class="tip">Decision rule for exam scenarios: <b>≤100 m → UTP. Longer, between buildings, or electrically noisy environment → fiber.</b> Multimode for short/cheap, single-mode for long distances.</div>`,
    },
    {
      title: "MAC addresses & the Ethernet frame",
      html: `
<p>Every NIC ships with a <b>MAC address</b>: 48 bits, written as 12 hex digits — <code>00:1A:2B:3C:4D:5E</code> or Cisco-style <code>001A.2B3C.4D5E</code>.</p>
<ul>
<li>First 24 bits: <b>OUI</b> (Organizationally Unique Identifier) — identifies the vendor.</li>
<li>Last 24 bits: assigned by the vendor, unique per device.</li>
</ul>
<p>Special destination MACs: <b>FFFF.FFFF.FFFF</b> is broadcast (everyone on the LAN); addresses starting <code>01:00:5E</code> carry IPv4 multicast.</p>
<p>The Ethernet frame that carries everything:</p>
<figure class="fig">
<svg viewBox="0 0 660 90" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Ethernet frame fields">
  <g font-size="11">
    <rect x="10" y="20" width="90" height="40" rx="5" fill="var(--bg-raise-2)" stroke="var(--line)"/><text x="55" y="40" text-anchor="middle" fill="var(--text)">Dest MAC</text><text x="55" y="53" text-anchor="middle" fill="var(--text-dim)">6 B</text>
    <rect x="104" y="20" width="90" height="40" rx="5" fill="var(--bg-raise-2)" stroke="var(--line)"/><text x="149" y="40" text-anchor="middle" fill="var(--text)">Src MAC</text><text x="149" y="53" text-anchor="middle" fill="var(--text-dim)">6 B</text>
    <rect x="198" y="20" width="70" height="40" rx="5" fill="var(--bg-raise-2)" stroke="var(--line)"/><text x="233" y="40" text-anchor="middle" fill="var(--text)">Type</text><text x="233" y="53" text-anchor="middle" fill="var(--text-dim)">2 B</text>
    <rect x="272" y="20" width="290" height="40" rx="5" fill="var(--bg-raise-2)" stroke="var(--accent)"/><text x="417" y="40" text-anchor="middle" fill="var(--text)">Payload (the IP packet)</text><text x="417" y="53" text-anchor="middle" fill="var(--text-dim)">46–1500 B</text>
    <rect x="566" y="20" width="80" height="40" rx="5" fill="var(--bg-raise-2)" stroke="var(--warn)"/><text x="606" y="40" text-anchor="middle" fill="var(--text)">FCS</text><text x="606" y="53" text-anchor="middle" fill="var(--text-dim)">4 B</text>
  </g>
</svg>
<figcaption>Destination MAC comes first — the switch can start deciding before the rest arrives.</figcaption>
</figure>
<p>The payload's normal maximum — <b>1500 bytes</b> — is the <b>MTU</b> (Maximum Transmission Unit), a number that resurfaces in OSPF troubleshooting later.</p>`,
    },
    {
      title: "Speed, duplex & what goes wrong",
      html: `
<p>Interfaces negotiate two settings: <b>speed</b> (10/100/1000) and <b>duplex</b> — <b>full</b> (send and receive simultaneously) or <b>half</b> (one direction at a time, a relic of hubs and shared media). Autonegotiation normally gets both right.</p>
<p>The classic failure: one side hardcoded, the other autonegotiating. The auto side can't hear negotiation, defaults to <b>half duplex</b> (at 10/100), and you get a <b>duplex mismatch</b> — the link works but crawls, with <b>late collisions</b> on the half-duplex side.</p>
<pre><span class="p">SW1#</span> <span class="k">show interfaces g0/1</span>
GigabitEthernet0/1 is up, line protocol is up
  Full-duplex, 1000Mb/s ...
  0 input errors, 0 CRC, 0 runts, 0 giants
  0 late collisions
<span class="p">SW1(config-if)#</span> <span class="k">speed auto</span>
<span class="p">SW1(config-if)#</span> <span class="k">duplex auto</span></pre>
<table>
<tr><th>Counter</th><th>Suggests</th></tr>
<tr><td>CRC errors / input errors</td><td>Bad cable, interference, or a duplex mismatch corrupting frames</td></tr>
<tr><td>Runts (&lt;64 B) / giants (&gt;1518 B)</td><td>Malformed frames — often collisions (runts) or MTU issues (giants)</td></tr>
<tr><td>Late collisions</td><td>The signature of a duplex mismatch</td></tr>
</table>
<p>Interface status combinations to recognize:</p>
<ul>
<li><code>up / up</code> — healthy: physical layer and protocol both fine.</li>
<li><code>down / down</code> — Layer 1 problem: cable unplugged, far end dead, wrong port.</li>
<li><code>administratively down / down</code> — someone typed <code>shutdown</code>; fix with <code>no shutdown</code>.</li>
<li><code>up / down</code> — Layer 2 problem (rare on Ethernet; think encapsulation or keepalive issues).</li>
</ul>
<div class="gotcha">"Slow but working link + late collisions" is exam-speak for <b>duplex mismatch</b>. "Interface administratively down" always means a <b>shutdown</b> command, never a cable fault.</div>`,
    },
  ],
  lab: {
    title: "Break a link on purpose",
    steps: [
      "In your topology, click SW1 → CLI. Run <code>show interfaces f0/1</code> and find the speed, duplex and error counters.",
      "Hardcode a mismatch: on the router interface set <code>speed 100</code> and <code>duplex half</code>, while the switch side stays auto. Re-check <code>show interfaces</code> — note the duplex each side settled on.",
      "Fix it (<code>duplex auto</code>, <code>speed auto</code> both sides), then try <code>shutdown</code> on the router's G0/0 and observe <code>administratively down</code> from <code>show ip interface brief</code>.",
      "Bring it back with <code>no shutdown</code>. Watch the console log the interface coming up.",
      "Delete a cable and re-add it as the wrong type (crossover PC→switch). Note the link lights and status.",
    ],
  },
  quiz: [
    { q: "What is the maximum run length for UTP Ethernet (e.g. 1000BASE-T)?", choices: ["55 m", "100 m", "550 m", "1 km"], answer: 1, explain: "All the BASE-T copper standards share a 100-meter maximum. Beyond that, use fiber." },
    { q: "A link must span 8 km between two sites. Which medium fits?", choices: ["Cat6a UTP", "Multimode fiber", "Single-mode fiber", "Coaxial cable"], answer: 2, explain: "Single-mode fiber with its laser source handles multi-kilometer runs. Multimode tops out around 550 m." },
    { q: "The first half (24 bits) of a MAC address identifies:", choices: ["The host's network", "The NIC vendor (OUI)", "The VLAN", "The interface number"], answer: 1, explain: "The OUI — Organizationally Unique Identifier — is assigned to the manufacturer." },
    { q: "A working but very slow link shows increasing late collisions on one side. Most likely cause?", choices: ["Bad SFP module", "Duplex mismatch", "Wrong VLAN", "TTL expiry"], answer: 1, explain: "Late collisions are the classic signature of a duplex mismatch — one side full, the other half." },
    { q: "An interface shows 'administratively down'. What fixes it?", choices: ["Replace the cable", "no shutdown on the interface", "speed auto", "Reboot the switch"], answer: 1, explain: "Administratively down means the shutdown command is configured; no shutdown re-enables it." },
    { q: "What is the default MTU of an Ethernet interface?", choices: ["64 bytes", "512 bytes", "1500 bytes", "9000 bytes"], answer: 2, explain: "1500 bytes is the standard Ethernet payload maximum (MTU). 9000 is jumbo frames; 64 is the minimum frame size." },
    { q: "Which transceiver detail lets one switch port support either short multimode or long single-mode links?", choices: ["Auto-MDIX", "Pluggable SFP modules", "PoE", "CSMA/CD"], answer: 1, explain: "SFP/SFP+ ports take interchangeable transceiver modules matched to the fiber type and distance." },
    { q: "Frames smaller than 64 bytes counted on an interface are called:", choices: ["Giants", "Runts", "Fragments", "Jumbos"], answer: 1, explain: "Runts are undersized frames (<64 B), often the debris of collisions. Giants exceed the maximum size." },
  ],
  cards: [
    { f: "Max distance of copper UTP Ethernet", b: "100 meters — for 10BASE-T through 10GBASE-T alike" },
    { f: "Multimode vs single-mode fiber", b: "MMF: wide core, LED, ≤~550 m, cheaper. SMF: narrow core, laser, kilometers." },
    { f: "MAC address — size and structure", b: "48 bits / 12 hex digits. First 24 bits = OUI (vendor), last 24 = unique per NIC." },
    { f: "Ethernet broadcast MAC", b: "FFFF.FFFF.FFFF" },
    { f: "Default Ethernet MTU", b: "1500 bytes" },
    { f: "Symptom that screams 'duplex mismatch'", b: "A slow-but-working link with late collisions (on the half-duplex side)." },
    { f: "Interface status: administratively down / down", b: "The shutdown command is applied. Fix: no shutdown." },
    { f: "Interface status: down / down", b: "Layer 1 problem — unplugged/bad cable, far end off, wrong port." },
    { f: "Cable categories for 1 Gbps and 10 Gbps over copper", b: "1000BASE-T: Cat5e or better. 10GBASE-T: Cat6a (100 m)." },
    { f: "Runts vs giants", b: "Runts: frames under 64 bytes. Giants: frames over the maximum (1518 bytes standard)." },
  ],
});
