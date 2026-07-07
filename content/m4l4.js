window.CCNA_REGISTER({
  id: "4.4",
  title: "First-hop redundancy (HSRP)",
  objectives: [
    "Explain the first-hop problem FHRPs solve",
    "Describe HSRP roles, the virtual IP/MAC and preemption",
    "Configure and verify a basic HSRP group",
    "Name the three FHRPs and their key differences",
  ],
  sections: [
    {
      title: "The problem: hosts only know one gateway",
      html: `
<p>Your LAN has two routers for redundancy — but every PC is configured with a <b>single</b> default gateway IP. If that router dies, the PCs keep sending frames to a corpse. The redundant router sits idle because <i>hosts can't fail over by themselves</i>.</p>
<p><b>FHRPs</b> (First-Hop Redundancy Protocols) fix this with an elegant trick: the routers jointly present a <b>virtual router</b> — a virtual IP (VIP) and virtual MAC that hosts use as their gateway. Whichever physical router is <i>active</i> answers to those addresses. If it fails, another takes over the same VIP and virtual MAC — <b>hosts notice nothing</b>, not even an ARP cache problem.</p>
<figure class="fig">
<svg viewBox="0 0 640 200" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="HSRP virtual gateway">
  <g font-size="11">
    <rect x="150" y="20" width="120" height="46" rx="8" fill="var(--bg-raise-2)" stroke="var(--good)" stroke-width="2"/><text x="210" y="40" text-anchor="middle" fill="var(--text)">R1 · .2</text><text x="210" y="56" text-anchor="middle" fill="var(--good)" font-size="10">ACTIVE</text>
    <rect x="370" y="20" width="120" height="46" rx="8" fill="var(--bg-raise-2)" stroke="var(--warn)"/><text x="430" y="40" text-anchor="middle" fill="var(--text)">R2 · .3</text><text x="430" y="56" text-anchor="middle" fill="var(--warn)" font-size="10">STANDBY</text>
    <rect x="245" y="85" width="150" height="36" rx="18" fill="var(--accent)" opacity="0.9"/><text x="320" y="107" text-anchor="middle" fill="var(--accent-ink)" font-weight="bold">Virtual GW · .1</text>
    <g stroke="var(--line)"><line x1="210" y1="66" x2="295" y2="88"/><line x1="430" y1="66" x2="345" y2="88"/></g>
    <rect x="130" y="150" width="90" height="38" rx="8" fill="var(--bg-raise-2)" stroke="var(--line)"/><text x="175" y="173" text-anchor="middle" fill="var(--text)">PC</text>
    <rect x="420" y="150" width="90" height="38" rx="8" fill="var(--bg-raise-2)" stroke="var(--line)"/><text x="465" y="173" text-anchor="middle" fill="var(--text)">PC</text>
    <g stroke="var(--line)"><line x1="175" y1="150" x2="300" y2="121"/><line x1="465" y1="150" x2="340" y2="121"/></g>
    <text x="577" y="107" fill="var(--text-dim)" font-size="10">gw = .1</text>
  </g>
</svg>
<figcaption>PCs point at the virtual .1. R1 answers today; R2 answers if R1 dies. Nobody reconfigures anything.</figcaption>
</figure>`,
    },
    {
      title: "HSRP mechanics",
      html: `
<p><b>HSRP</b> (Hot Standby Router Protocol, Cisco proprietary) elects per group:</p>
<ul>
<li><b>Active</b> router — owns the VIP, forwards all traffic sent to the virtual MAC.</li>
<li><b>Standby</b> router — monitors hellos (default every 3 s, dead after 10 s) and takes over on failure.</li>
</ul>
<p>Election: highest <b>priority</b> (default 100) wins; tie → highest interface IP. The virtual MAC encodes the group: <code>0000.0c07.ac<b>XX</b></code> (XX = group number in hex, HSRPv1) — recognize this format on sight.</p>
<p><b>Preemption is off by default</b>: if the failed ex-active router comes back, it does <i>not</i> reclaim the active role unless <code>standby 1 preempt</code> is configured. Without preemption, whoever is active stays active.</p>
<pre><span class="p">R1(config)#</span> <span class="k">interface g0/0</span>
<span class="p">R1(config-if)#</span> <span class="k">ip address 192.168.1.2 255.255.255.0</span>
<span class="p">R1(config-if)#</span> <span class="k">standby 1 ip 192.168.1.1</span>      <span class="c">! the virtual IP hosts use</span>
<span class="p">R1(config-if)#</span> <span class="k">standby 1 priority 110</span>        <span class="c">! beat R2's default 100</span>
<span class="p">R1(config-if)#</span> <span class="k">standby 1 preempt</span>
<span class="p">R1#</span> <span class="k">show standby brief</span>
Interface   Grp  Pri P State   Active          Standby         Virtual IP
Gi0/0       1    110 P Active  local           192.168.1.3     192.168.1.1</pre>`,
    },
    {
      title: "The FHRP family",
      html: `
<table>
<tr><th></th><th>HSRP</th><th>VRRP</th><th>GLBP</th></tr>
<tr><td>Ownership</td><td>Cisco proprietary</td><td>Open standard</td><td>Cisco proprietary</td></tr>
<tr><td>Roles</td><td>Active / Standby</td><td>Master / Backup</td><td>AVG + multiple AVFs</td></tr>
<tr><td>Load balancing</td><td>Per group only (run group 1 active on R1, group 2 on R2 for different VLANs)</td><td>Per group only</td><td><b>Built-in</b> — the AVG hands different clients different virtual MACs, so multiple routers forward simultaneously</td></tr>
</table>
<p>For the exam: know all three names, that VRRP is the standards-based one, and that <b>GLBP uniquely load-balances within a single group</b>. Configuration questions are HSRP.</p>
<div class="tip">Question patterns: "industry-standard FHRP?" → VRRP. "FHRP that load balances per-host?" → GLBP. "Virtual MAC 0000.0c07.ac05?" → HSRP group 5. "Failed router returned but didn't resume active?" → preemption not configured (and that's normal, not a fault).</div>`,
    },
  ],
  lab: {
    title: "Kill the gateway, keep the ping",
    steps: [
      "Build: two routers (R1, R2) both connected to one switch; a PC on the switch. LAN 192.168.1.0/24 — R1 = .2, R2 = .3. Both routers also uplink to a third 'ISP' router with a loopback (e.g. 8.8.8.8) and default routes.",
      "Configure HSRP group 1 with VIP 192.168.1.1 on both routers; give R1 priority 110 + preempt. Point the PC's gateway at .1.",
      "<code>show standby brief</code> on both — confirm Active/Standby. From the PC, start a continuous ping to 8.8.8.8.",
      "Power off R1 mid-ping. A packet or two dies; then R2 becomes active and pings resume. Check <code>show standby brief</code> on R2.",
      "Power R1 back on and watch preemption return it to active. Then remove <code>preempt</code> and repeat to see the difference.",
    ],
  },
  quiz: [
    { q: "What address do hosts use as their default gateway in an HSRP deployment?", choices: ["The active router's physical IP", "The standby router's physical IP", "The group's virtual IP", "Either router's IP, alternating"], answer: 2, explain: "Hosts point at the virtual IP; whichever router is active answers for it (and for the virtual MAC)." },
    { q: "The HSRP active router fails. What must hosts change?", choices: ["Their default gateway", "Their ARP cache", "Their subnet mask", "Nothing"], answer: 3, explain: "The standby takes over both virtual IP and virtual MAC — the failover is invisible to hosts." },
    { q: "HSRP election is won by:", choices: ["Lowest priority, then lowest IP", "Highest priority (default 100), tie broken by highest IP", "The first router configured", "The router with the most bandwidth"], answer: 1, explain: "Highest priority wins; highest interface IP breaks ties." },
    { q: "R1 (priority 110) fails and R2 takes over. R1 returns, but R2 stays active. Why?", choices: ["R1's priority reset to 100", "Preemption is not configured — HSRP doesn't take back the role by default", "The virtual MAC changed", "R2's IP is higher"], answer: 1, explain: "Without standby preempt, a returning router — even with better priority — waits. Preemption must be explicitly enabled." },
    { q: "The MAC 0000.0c07.ac0a belongs to:", choices: ["A VRRP master", "HSRP group 10's virtual router", "A GLBP AVF", "A multicast group"], answer: 1, explain: "HSRPv1 virtual MAC = 0000.0c07.acXX where XX is the group in hex — 0a = group 10." },
    { q: "Which FHRP is an open standard?", choices: ["HSRP", "GLBP", "VRRP", "All three"], answer: 2, explain: "VRRP is the IETF standard; HSRP and GLBP are Cisco proprietary." },
    { q: "Which FHRP load-balances traffic across multiple routers within a single group?", choices: ["HSRP", "VRRP", "GLBP", "None can"], answer: 2, explain: "GLBP's AVG assigns different virtual MACs to different hosts, spreading traffic across several forwarders." },
    { q: "How can HSRP itself be used to share load across two routers?", choices: ["It can't in any form", "Configure multiple groups — R1 active for VLAN 10's group, R2 active for VLAN 20's", "Enable per-packet balancing", "Lower both priorities to 0"], answer: 1, explain: "Per-VLAN groups with alternating priorities spread traffic — coarse, but standard practice." },
  ],
  cards: [
    { f: "Problem FHRPs solve", b: "Hosts have one static gateway IP; FHRPs make that IP virtual so a standby router can take it over transparently." },
    { f: "HSRP roles", b: "Active (forwards for the VIP) and Standby (monitors hellos, takes over on failure)." },
    { f: "HSRP election", b: "Highest priority (default 100); tie → highest interface IP." },
    { f: "HSRP preemption", b: "Off by default — a returning better-priority router won't reclaim active unless 'standby X preempt' is set." },
    { f: "HSRPv1 virtual MAC format", b: "0000.0c07.acXX — XX is the group number in hex." },
    { f: "HSRP timers", b: "Hello 3 s, hold 10 s (defaults)." },
    { f: "The three FHRPs and one keyword each", b: "HSRP: Cisco, active/standby · VRRP: open standard, master/backup · GLBP: Cisco, per-host load balancing." },
    { f: "HSRP config essentials", b: "interface → standby 1 ip <VIP> · standby 1 priority 110 · standby 1 preempt" },
    { f: "Verify HSRP", b: "show standby brief — group, priority, P(reempt), state, active/standby addresses, VIP." },
    { f: "GLBP roles", b: "AVG (answers ARP with rotating virtual MACs) + AVFs (multiple routers actively forwarding)." },
  ],
});
