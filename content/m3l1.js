window.CCNA_REGISTER({
  id: "3.1",
  title: "Switching & MAC learning",
  objectives: [
    "Explain how a switch learns MAC addresses and forwards frames",
    "Predict flooding, forwarding and filtering behavior",
    "Read and manage the MAC address table in IOS",
    "Define collision domains and broadcast domains",
  ],
  sections: [
    {
      title: "The switch's one algorithm",
      html: `
<p>A switch runs one beautifully simple algorithm on every frame:</p>
<ol>
<li><b>Learn:</b> read the <b>source</b> MAC, record "this MAC lives out this port" in the <b>MAC address table</b> (with a 5-minute default aging timer).</li>
<li><b>Forward:</b> look up the <b>destination</b> MAC:
<ul>
<li>Known → send out that one port only (<b>forward/filter</b>).</li>
<li><b>Unknown</b> → send out <b>every port except the one it came in</b> (<b>flood</b>).</li>
<li>Broadcast (FFFF.FFFF.FFFF) → always flood.</li>
</ul></li>
</ol>
<figure class="fig">
<svg viewBox="0 0 640 190" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Switch MAC learning">
  <rect x="240" y="60" width="160" height="70" rx="10" fill="var(--bg-raise-2)" stroke="var(--accent)"/>
  <text x="320" y="90" text-anchor="middle" fill="var(--text)" font-size="13">SW1</text>
  <text x="320" y="110" text-anchor="middle" fill="var(--text-dim)" font-size="10">MAC table: A→F0/1</text>
  <g fill="var(--bg-raise-2)" stroke="var(--line)" font-size="11">
    <rect x="30" y="70" width="80" height="46" rx="8"/><rect x="530" y="20" width="80" height="46" rx="8"/><rect x="530" y="120" width="80" height="46" rx="8"/>
  </g>
  <g fill="var(--text)" font-size="11" text-anchor="middle">
    <text x="70" y="97">Host A</text><text x="570" y="47">Host B</text><text x="570" y="147">Host C</text>
  </g>
  <g stroke="var(--text-dim)"><line x1="110" y1="93" x2="240" y2="95"/><line x1="400" y1="80" x2="530" y2="45"/><line x1="400" y1="110" x2="530" y2="140"/></g>
  <g fill="var(--text-dim)" font-size="9" text-anchor="middle"><text x="175" y="85">F0/1</text><text x="455" y="72">F0/2</text><text x="455" y="135">F0/3</text></g>
  <text x="320" y="180" text-anchor="middle" fill="var(--text-dim)" font-size="11">A → B, B unknown: learn A on F0/1, flood out F0/2 and F0/3</text>
</svg>
<figcaption>Learning is from source addresses; forwarding decisions use destination addresses.</figcaption>
</figure>
<p>After B replies, the switch knows both hosts and all further traffic is precise unicast. The whole table builds itself — zero configuration.</p>
<div class="tip">Exam questions give you a topology and an empty table, then ask "host A sends to host B — what does the switch do?" Track it mechanically: learn source, then known/unknown destination. Never skip the learning step — it changes the next question in the series.</div>`,
    },
    {
      title: "Reading the table in IOS",
      html: `
<pre><span class="p">SW1#</span> <span class="k">show mac address-table</span>
          Mac Address Table
Vlan    Mac Address       Type        Ports
----    -----------       --------    -----
   1    000a.f3b1.8c01    DYNAMIC     Fa0/1
   1    000b.be47.1d22    DYNAMIC     Fa0/2
<span class="p">SW1#</span> <span class="k">show mac address-table dynamic</span>
<span class="p">SW1#</span> <span class="k">clear mac address-table dynamic</span></pre>
<ul>
<li><b>DYNAMIC</b> — learned automatically, ages out after 300 s of silence.</li>
<li><b>STATIC</b> — configured by an admin (or created by port security, lesson 6.3).</li>
</ul>
<p>Notice the <b>VLAN column</b>: the table is kept per-VLAN, which will matter in the next lesson. A MAC that moves ports (laptop re-plugged, or... a loop) causes the entry to be rewritten — constant "MAC flapping" log messages are a loop symptom you'll meet in lesson 3.3.</p>`,
    },
    {
      title: "Collision domains vs broadcast domains",
      html: `
<p>Two boundary concepts the exam still tests:</p>
<ul>
<li>A <b>collision domain</b> is the set of devices whose transmissions could collide. Ancient <b>hubs</b> repeated every bit everywhere: one big collision domain, half duplex, CSMA/CD to manage the chaos. A <b>switch port is its own collision domain</b> — with full duplex, collisions are extinct.</li>
<li>A <b>broadcast domain</b> is how far a broadcast frame reaches. Switches <i>flood</i> broadcasts, so a whole switched LAN is <b>one broadcast domain</b>. Only a <b>router</b> (or a VLAN boundary) stops broadcasts.</li>
</ul>
<table>
<tr><th>Device</th><th>Collision domains created</th><th>Broadcast domains created</th></tr>
<tr><td>Hub</td><td>1 shared</td><td>1 shared</td></tr>
<tr><td>Switch</td><td>1 per port</td><td>1 total (per VLAN)</td></tr>
<tr><td>Router</td><td>1 per port</td><td>1 per port</td></tr>
</table>
<p>Counting drill: 2 switches (12 ports used) + 1 router connecting them into two LANs = every used switch port and router port is a collision domain; broadcast domains = 2 (one per router side). This exact style of counting question appears often.</p>`,
    },
    {
      title: "Frame switching methods",
      html: `
<p>How soon does the switch start transmitting a frame it's still receiving?</p>
<ul>
<li><b>Store-and-forward</b> — receive the whole frame, verify the FCS, then forward. Catches errors; adds slight latency. <b>Default on modern Catalyst switches.</b></li>
<li><b>Cut-through</b> — start forwarding as soon as the destination MAC (first 6 bytes) arrives. Minimal latency, but corrupt frames get propagated. Used where microseconds matter (some data centers).</li>
<li><b>Fragment-free</b> — a cut-through variant that waits for the first 64 bytes (past the collision window) before forwarding.</li>
</ul>
<div class="gotcha">Only store-and-forward checks the FCS. If a question mentions "error checking before forwarding," that's store-and-forward; "lowest latency" means cut-through.</div>`,
    },
  ],
  lab: {
    title: "Watch a MAC table build itself",
    steps: [
      "Four PCs on one 2960 switch, addressed 192.168.1.11–14/24. On SW1: <code>show mac address-table</code> — empty (or nearly).",
      "Ping PC1→PC3. Re-check the table: two entries appeared. Explain why exactly two, and why those ports.",
      "In Simulation mode, clear the table (<code>clear mac address-table dynamic</code>) and repeat: watch the first frame flood to all PCs but only PC3 answer.",
      "Move PC1's cable to a different switch port and ping again — watch the table entry move.",
      "Count the collision domains and broadcast domains in your topology. Then add a router splitting the PCs 2+2 into different networks and count again.",
    ],
  },
  quiz: [
    { q: "A switch learns MAC addresses by reading:", choices: ["The destination MAC of received frames", "The source MAC of received frames", "ARP replies only", "The IP header"], answer: 1, explain: "Learning always uses the source MAC — 'this sender is reachable out this port'." },
    { q: "A frame arrives for a destination MAC not in the table. The switch:", choices: ["Drops it", "Sends it back to the source", "Floods it out all ports except the incoming one", "Sends it to the router"], answer: 2, explain: "Unknown unicast frames are flooded everywhere except the receiving port." },
    { q: "How many collision domains does a 24-port switch with all ports in use create?", choices: ["1", "2", "12", "24"], answer: 3, explain: "Every switch port is its own collision domain — 24 ports, 24 domains." },
    { q: "Which device separates broadcast domains?", choices: ["Hub", "Switch", "Router", "Repeater"], answer: 2, explain: "Switches flood broadcasts; routers don't forward them. (VLANs also split broadcast domains — coming next lesson.)" },
    { q: "Which switching method verifies the FCS before forwarding?", choices: ["Cut-through", "Fragment-free", "Store-and-forward", "Fast-forward"], answer: 2, explain: "Store-and-forward buffers the entire frame and checks the FCS; the cut-through family does not." },
    { q: "How long does a dynamic MAC entry live without seeing traffic, by default?", choices: ["30 seconds", "300 seconds", "3600 seconds", "Forever"], answer: 1, explain: "Default aging time is 300 seconds (5 minutes)." },
    { q: "Hosts A and B sit on the same switch. A's frame to B is delivered only to B's port. This behavior is called:", choices: ["Flooding", "Forward/filter", "Broadcasting", "Cut-through"], answer: 1, explain: "A known destination is forwarded out exactly one port and filtered from the rest." },
    { q: "The log shows a MAC address rapidly 'flapping' between two ports. A likely cause is:", choices: ["Normal aging", "A Layer 2 loop", "Store-and-forward switching", "An idle host"], answer: 1, explain: "A loop delivers copies of the same source frame to multiple ports, rewriting the table constantly — a classic loop symptom." },
  ],
  cards: [
    { f: "Switch learning rule", b: "Record the SOURCE MAC of each incoming frame against its ingress port." },
    { f: "Unknown unicast handling", b: "Flood out all ports except the one it arrived on." },
    { f: "Known unicast handling", b: "Forward out exactly the one learned port (filter from all others)." },
    { f: "Default MAC table aging time", b: "300 seconds (5 minutes)" },
    { f: "Collision domains: hub vs switch", b: "Hub: one shared domain. Switch: one per port (full duplex kills collisions)." },
    { f: "What bounds a broadcast domain?", b: "A router (or a VLAN boundary). Switches flood broadcasts within the VLAN." },
    { f: "Store-and-forward vs cut-through", b: "S&F: whole frame + FCS check (default). Cut-through: forward after the dest MAC — fastest, no error check." },
    { f: "Fragment-free switching", b: "Cut-through that waits for the first 64 bytes — skips collision fragments (runts)." },
    { f: "Command: view the MAC table", b: "show mac address-table (add 'dynamic' to filter learned entries)" },
    { f: "MAC flapping between ports usually means…", b: "A Layer 2 loop (or a host genuinely moving). Investigate STP." },
  ],
});
