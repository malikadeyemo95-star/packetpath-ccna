window.CCNA_REGISTER({
  id: "3.3",
  title: "Spanning Tree Protocol",
  objectives: [
    "Explain why Layer 2 loops are catastrophic and how STP prevents them",
    "Determine the root bridge, root ports and designated ports for a topology",
    "Compare STP port states and Rapid PVST+ improvements",
    "Configure PortFast, BPDU Guard and root bridge priority",
  ],
  sections: [
    {
      title: "The problem: loops kill LANs",
      html: `
<p>Redundant links between switches are good (a cable dies, the LAN survives) — but Ethernet frames have <b>no TTL</b>. Give a broadcast a physical loop and it circulates <i>forever</i>, multiplying at every switch: a <b>broadcast storm</b>. Within seconds: 100% link utilization, MAC tables flapping between ports, and a dead network.</p>
<p><b>STP (802.1D)</b> solves this by logically <b>blocking</b> just enough ports to turn any physical topology into a loop-free tree — while keeping the blocked links on standby, ready to take over if an active link fails.</p>
<figure class="fig">
<svg viewBox="0 0 640 190" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="STP blocking a loop">
  <g font-size="12">
    <rect x="250" y="15" width="140" height="48" rx="9" fill="var(--bg-raise-2)" stroke="var(--good)" stroke-width="2"/><text x="320" y="38" text-anchor="middle" fill="var(--text)">SW1 (root)</text><text x="320" y="54" text-anchor="middle" fill="var(--good)" font-size="10">all ports designated</text>
    <rect x="60" y="120" width="130" height="48" rx="9" fill="var(--bg-raise-2)" stroke="var(--accent)"/><text x="125" y="148" text-anchor="middle" fill="var(--text)">SW2</text>
    <rect x="450" y="120" width="130" height="48" rx="9" fill="var(--bg-raise-2)" stroke="var(--accent)"/><text x="515" y="148" text-anchor="middle" fill="var(--text)">SW3</text>
    <line x1="270" y1="63" x2="150" y2="120" stroke="var(--good)" stroke-width="2.5"/>
    <line x1="370" y1="63" x2="490" y2="120" stroke="var(--good)" stroke-width="2.5"/>
    <line x1="190" y1="144" x2="450" y2="144" stroke="var(--bad)" stroke-width="2.5" stroke-dasharray="7 5"/>
    <text x="320" y="136" text-anchor="middle" fill="var(--bad)" font-size="11">blocked ✕</text>
    <text x="196" y="80" fill="var(--text-dim)" font-size="10">RP</text><text x="432" y="80" fill="var(--text-dim)" font-size="10">RP</text>
  </g>
</svg>
<figcaption>Physical triangle, logical tree: STP blocks one port on the SW2–SW3 link.</figcaption>
</figure>`,
    },
    {
      title: "The election — three steps, always in this order",
      html: `
<p>Switches exchange <b>BPDUs</b> (Bridge Protocol Data Units) and compute the tree. You must be able to run this algorithm on paper:</p>
<h3>1 · Elect one root bridge</h3>
<p>Lowest <b>Bridge ID</b> wins. BID = <b>priority</b> (default 32768 + VLAN number) then <b>MAC address</b> as tiebreak. Lower is better — so with default priorities, the <b>oldest/lowest MAC</b> becomes root (rarely what you want; set priority deliberately).</p>
<h3>2 · Each non-root switch picks one root port (RP)</h3>
<p>Its best path <i>toward</i> the root: lowest total <b>path cost</b> (sum of link costs), tie-broken by neighbor's BID, then neighbor's port ID. Costs: 100 Mbps = 19, 1 Gbps = 4, 10 Gbps = 2.</p>
<h3>3 · Each segment gets one designated port (DP)</h3>
<p>On every link, the side with the lower cost to the root forwards. The root bridge's ports are all DPs. <b>Everything that is neither RP nor DP → blocking.</b></p>
<pre><span class="p">SW1(config)#</span> <span class="k">spanning-tree vlan 1 root primary</span>   <span class="c">! or: spanning-tree vlan 1 priority 24576</span>
<span class="p">SW1#</span> <span class="k">show spanning-tree</span>
VLAN0001  Root ID  Priority 24577  ...  This bridge is the root</pre>
<div class="tip">Make your core/distribution switch the root <b>on purpose</b>. Exam questions show four switches with priorities and MACs and ask "who is root?" — compare priority first, MAC only on ties.</div>`,
    },
    {
      title: "Port states & Rapid PVST+",
      html: `
<p>Classic 802.1D ports crawl through states to avoid transient loops: <b>Blocking (20s) → Listening (15s) → Learning (15s) → Forwarding</b> — up to <b>50 seconds</b> before traffic flows. Fine in 1990, unacceptable now.</p>
<p><b>Rapid PVST+</b> (Cisco's per-VLAN 802.1w, the modern default) converges in seconds through handshakes instead of timers, and simplifies states to <b>Discarding → Learning → Forwarding</b>. It also adds port roles: an <b>alternate port</b> is a ready-made backup root port; a <b>backup port</b> backs up a designated port on shared media.</p>
<table>
<tr><th></th><th>802.1D STP</th><th>Rapid PVST+ (802.1w)</th></tr>
<tr><td>Convergence</td><td>30–50 s</td><td>~1–6 s</td></tr>
<tr><td>States</td><td>Blocking/Listening/Learning/Forwarding</td><td>Discarding/Learning/Forwarding</td></tr>
<tr><td>Blocked-port role</td><td>(just blocking)</td><td>Alternate / Backup</td></tr>
<tr><td>Cisco flavor</td><td>PVST+ (a tree per VLAN)</td><td>Rapid PVST+ — <code>spanning-tree mode rapid-pvst</code></td></tr>
</table>
<p>Per-VLAN trees mean you can make SW1 root for VLANs 10 while SW2 is root for VLAN 20 — load-sharing across your uplinks.</p>`,
    },
    {
      title: "PortFast & the guards",
      html: `
<p>Access ports facing PCs can't create loops — but classic STP still made a freshly connected PC wait ~30 s (often outliving its DHCP attempts). Two features fix the edge:</p>
<pre><span class="p">SW1(config-if)#</span> <span class="k">spanning-tree portfast</span>       <span class="c">! skip straight to forwarding</span>
<span class="p">SW1(config-if)#</span> <span class="k">spanning-tree bpduguard enable</span> <span class="c">! if a BPDU arrives, err-disable the port</span>
<span class="c">! or globally for all access ports:</span>
<span class="p">SW1(config)#</span> <span class="k">spanning-tree portfast default</span>
<span class="p">SW1(config)#</span> <span class="k">spanning-tree portfast bpduguard default</span></pre>
<ul>
<li><b>PortFast</b> — port goes to forwarding immediately. Only ever on ports to <b>end devices</b>; on a switch-to-switch link it invites a loop.</li>
<li><b>BPDU Guard</b> — insurance for PortFast ports: if a switch (i.e. any BPDU) appears on the port, shut it down (<b>err-disabled</b>). Recover with shutdown/no shutdown after removing the offender.</li>
<li><b>Root Guard</b> — on ports that should never lead to the root: if superior BPDUs arrive, block the port. Protects your chosen root bridge from rogue switches.</li>
</ul>
<div class="gotcha">"A port went err-disabled after someone plugged a switch into a wall jack" = BPDU Guard did its job. The fix is not to disable the feature — it's to remove the rogue switch and bounce the port.</div>`,
    },
  ],
  lab: {
    title: "Build a loop and watch STP tame it",
    steps: [
      "Cable three 2960 switches in a triangle, one PC on each. Wait a minute, then <code>show spanning-tree</code> on each: identify the root bridge, each RP, each DP and the blocked port. Draw the tree on paper.",
      "Make a different switch root: <code>spanning-tree vlan 1 root primary</code>. Re-check — which port is blocked now?",
      "Unplug the active SW1–SW2 link and watch (repeat <code>show spanning-tree</code>) the blocked port take over.",
      "On a PC-facing port, enable PortFast and BPDU Guard. Then deliberately cable a 4th switch to that port — watch it go err-disabled (<code>show interfaces status err-disabled</code>). Recover it.",
      "Bonus: set <code>spanning-tree mode rapid-pvst</code> everywhere, then repeat the failover test and compare convergence times.",
    ],
  },
  quiz: [
    { q: "What does STP fundamentally prevent?", choices: ["Routing loops", "Layer 2 loops and broadcast storms", "Duplex mismatches", "MAC spoofing"], answer: 1, explain: "Ethernet has no TTL; loops multiply broadcasts forever. STP blocks ports to build a loop-free tree." },
    { q: "The root bridge is elected by the lowest:", choices: ["MAC address, then priority", "Priority, then MAC address", "Port cost", "IP address"], answer: 1, explain: "Bridge ID = priority first (default 32768+VLAN), then MAC as tiebreaker. Lowest wins." },
    { q: "A non-root switch's root port is:", choices: ["Its fastest port", "Its port with the lowest total path cost to the root", "Always G0/1", "The port facing the most switches"], answer: 1, explain: "Each non-root switch picks exactly one root port — the cheapest path toward the root bridge." },
    { q: "STP cost of a 1 Gbps link (classic values):", choices: ["19", "4", "2", "100"], answer: 1, explain: "100 Mbps = 19, 1 Gbps = 4, 10 Gbps = 2." },
    { q: "In Rapid PVST+, the standby port that leads toward the root (ready to replace the root port) is called:", choices: ["Designated", "Backup", "Alternate", "Disabled"], answer: 2, explain: "The alternate port is a blocked port with a viable path to the root — it takes over rapidly if the RP fails." },
    { q: "How long can a port take to reach forwarding in classic 802.1D?", choices: ["2 seconds", "15 seconds", "Up to 50 seconds", "5 minutes"], answer: 2, explain: "20s blocking (max age) + 15s listening + 15s learning = up to 50 seconds." },
    { q: "PortFast should be enabled on:", choices: ["All trunk links", "Switch-to-switch links only", "Ports connecting end devices", "The root bridge's ports"], answer: 2, explain: "PortFast skips the loop-prevention wait — safe only where no switch (and thus no loop) can appear. Pair it with BPDU Guard." },
    { q: "A BPDU Guard port receives a BPDU. What happens?", choices: ["The BPDU is ignored", "The port becomes a trunk", "The port is placed in err-disabled state", "The switch becomes root"], answer: 2, explain: "BPDU Guard shuts the port (err-disabled) the moment any BPDU arrives — a rogue switch was connected." },
  ],
  cards: [
    { f: "Why does Ethernet need STP at all?", b: "Frames have no TTL — a Layer 2 loop multiplies broadcasts into a storm that saturates the LAN." },
    { f: "Bridge ID composition", b: "Priority (default 32768 + VLAN) : MAC address. Lowest BID = root bridge." },
    { f: "STP election order", b: "1) One root bridge (lowest BID) 2) one root port per non-root switch (lowest cost to root) 3) one designated port per segment; rest block." },
    { f: "STP link costs: 100M / 1G / 10G", b: "19 / 4 / 2" },
    { f: "802.1D port states and total delay", b: "Blocking → Listening (15s) → Learning (15s) → Forwarding; up to 50 s with max-age." },
    { f: "Rapid PVST+ states and roles", b: "Discarding/Learning/Forwarding; adds Alternate (backup RP) and Backup roles. Converges in seconds." },
    { f: "PortFast", b: "Access port jumps straight to forwarding. End-device ports only — never switch links." },
    { f: "BPDU Guard", b: "Err-disables a (PortFast) port if any BPDU arrives — stops rogue switches at the edge." },
    { f: "Root Guard", b: "Blocks a port that receives superior BPDUs — protects the intended root bridge." },
    { f: "Force a switch to be root", b: "spanning-tree vlan X root primary — or set priority manually (e.g. 24576)." },
  ],
});
