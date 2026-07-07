window.CCNA_REGISTER({
  id: "3.2",
  title: "VLANs & trunking",
  objectives: [
    "Create VLANs and assign access ports",
    "Configure 802.1Q trunks and explain tagging and the native VLAN",
    "Set up inter-VLAN routing (router-on-a-stick and SVIs)",
    "Recognize DTP and VTP and their risks",
  ],
  sections: [
    {
      title: "VLANs — many LANs in one switch",
      html: `
<p>A <b>VLAN</b> (Virtual LAN) splits one physical switch into multiple logical switches. Ports in VLAN 10 behave as if they share a switch; ports in VLAN 20 share a different one. Between them: <b>no communication at Layer 2</b> — a broadcast in VLAN 10 never reaches VLAN 20, and traffic can only cross via a router.</p>
<p>Why: smaller broadcast domains (performance), security segmentation (Guests can't ARP-scan Finance), and grouping by function regardless of physical location.</p>
<pre><span class="p">SW1(config)#</span> <span class="k">vlan 10</span>
<span class="p">SW1(config-vlan)#</span> <span class="k">name SALES</span>
<span class="p">SW1(config)#</span> <span class="k">interface range f0/1 - 8</span>
<span class="p">SW1(config-if-range)#</span> <span class="k">switchport mode access</span>
<span class="p">SW1(config-if-range)#</span> <span class="k">switchport access vlan 10</span>
<span class="p">SW1#</span> <span class="k">show vlan brief</span></pre>
<p>An <b>access port</b> belongs to exactly one VLAN and carries plain untagged Ethernet — the connected PC has no idea VLANs exist. Every port defaults to VLAN 1 (which is why unconfigured switches "just work" — and why security guides say get off VLAN 1).</p>`,
    },
    {
      title: "Trunks — carrying every VLAN on one link",
      html: `
<p>When VLAN 10 exists on two switches, the link between them must carry both VLANs' traffic and keep them separate. A <b>trunk port</b> does this by <b>tagging</b> each frame with its VLAN ID using <b>802.1Q</b>: a 4-byte tag inserted into the Ethernet header, of which 12 bits carry the VLAN ID (hence VLANs 1–4094).</p>
<figure class="fig">
<svg viewBox="0 0 640 150" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Trunk between two switches">
  <g font-size="11">
    <rect x="60" y="45" width="130" height="60" rx="10" fill="var(--bg-raise-2)" stroke="var(--accent)"/><text x="125" y="80" text-anchor="middle" fill="var(--text)">SW1</text>
    <rect x="450" y="45" width="130" height="60" rx="10" fill="var(--bg-raise-2)" stroke="var(--accent)"/><text x="515" y="80" text-anchor="middle" fill="var(--text)">SW2</text>
    <line x1="190" y1="75" x2="450" y2="75" stroke="var(--warn)" stroke-width="3"/>
    <text x="320" y="65" text-anchor="middle" fill="var(--warn)">trunk — 802.1Q tags</text>
    <rect x="240" y="90" width="70" height="22" rx="4" fill="var(--accent)" opacity="0.8"/><text x="275" y="105" text-anchor="middle" fill="var(--accent-ink)" font-size="10">VLAN 10</text>
    <rect x="330" y="90" width="70" height="22" rx="4" fill="var(--good)" opacity="0.8"/><text x="365" y="105" text-anchor="middle" fill="#06281c" font-size="10">VLAN 20</text>
    <text x="125" y="130" text-anchor="middle" fill="var(--text-dim)" font-size="10">access ports ↓ untagged</text>
    <text x="515" y="130" text-anchor="middle" fill="var(--text-dim)" font-size="10">access ports ↓ untagged</text>
  </g>
</svg>
<figcaption>Tagged on the trunk, untagged on access ports — the tag exists only switch-to-switch.</figcaption>
</figure>
<pre><span class="p">SW1(config)#</span> <span class="k">interface g0/1</span>
<span class="p">SW1(config-if)#</span> <span class="k">switchport mode trunk</span>
<span class="p">SW1(config-if)#</span> <span class="k">switchport trunk allowed vlan 10,20</span>
<span class="p">SW1(config-if)#</span> <span class="k">switchport trunk native vlan 99</span>
<span class="p">SW1#</span> <span class="k">show interfaces trunk</span></pre>
<p>The <b>native VLAN</b> (default: VLAN 1) is the one VLAN sent <b>untagged</b> on a trunk. It must <b>match on both ends</b> — a mismatch leaks traffic between VLANs and CDP will complain loudly.</p>
<div class="gotcha">On many switches (2960/3560), trunk config needs <code>switchport trunk encapsulation dot1q</code> before <code>switchport mode trunk</code> if the port supports the old ISL too. And note: "VLAN mismatch" symptoms — two PCs on the same switch, same subnet, can't ping — check <code>show vlan brief</code> before anything else.</div>`,
    },
    {
      title: "Routing between VLANs",
      html: `
<p>VLAN 10 (192.168.10.0/24) and VLAN 20 (192.168.20.0/24) are separate networks — they need a router. Two ways:</p>
<h3>1 · Router-on-a-stick (ROAS)</h3>
<p>One physical router interface, carried as a trunk, with a <b>subinterface</b> per VLAN:</p>
<pre><span class="p">R1(config)#</span> <span class="k">interface g0/0.10</span>
<span class="p">R1(config-subif)#</span> <span class="k">encapsulation dot1Q 10</span>
<span class="p">R1(config-subif)#</span> <span class="k">ip address 192.168.10.1 255.255.255.0</span>
<span class="p">R1(config)#</span> <span class="k">interface g0/0.20</span>
<span class="p">R1(config-subif)#</span> <span class="k">encapsulation dot1Q 20</span>
<span class="p">R1(config-subif)#</span> <span class="k">ip address 192.168.20.1 255.255.255.0</span>
<span class="c">! and don't forget: interface g0/0 → no shutdown (no IP on the physical int)</span></pre>
<h3>2 · Layer 3 switch with SVIs (the modern way)</h3>
<p>A multilayer switch routes internally using <b>Switched Virtual Interfaces</b> — one virtual interface per VLAN:</p>
<pre><span class="p">SW1(config)#</span> <span class="k">ip routing</span>
<span class="p">SW1(config)#</span> <span class="k">interface vlan 10</span>
<span class="p">SW1(config-if)#</span> <span class="k">ip address 192.168.10.1 255.255.255.0</span>
<span class="p">SW1(config)#</span> <span class="k">interface vlan 20</span>
<span class="p">SW1(config-if)#</span> <span class="k">ip address 192.168.20.1 255.255.255.0</span></pre>
<p>Hosts in each VLAN use the SVI (or subinterface) address as their default gateway.</p>
<div class="tip">ROAS questions test three details: subinterface number (cosmetic), <code>encapsulation dot1Q &lt;vlan&gt;</code> (the part that matters), and the physical interface being up with no IP.</div>`,
    },
    {
      title: "DTP & VTP — the two protocols to be wary of",
      html: `
<p><b>DTP</b> (Dynamic Trunking Protocol) lets ports <i>negotiate</i> trunking automatically. Modes: <code>dynamic auto</code> (passive — trunks if asked; the common default) and <code>dynamic desirable</code> (actively asks). Two <code>auto</code> ports facing each other stay access ports — a classic "why isn't my trunk forming" question.</p>
<table>
<tr><th>Side A \\ Side B</th><th>trunk</th><th>desirable</th><th>auto</th><th>access</th></tr>
<tr><td><b>trunk</b></td><td>trunk</td><td>trunk</td><td>trunk</td><td>(mismatch)</td></tr>
<tr><td><b>desirable</b></td><td>trunk</td><td>trunk</td><td>trunk</td><td>access</td></tr>
<tr><td><b>auto</b></td><td>trunk</td><td>trunk</td><td><b>access</b></td><td>access</td></tr>
</table>
<p>Security practice: disable negotiation on every port — <code>switchport nonegotiate</code>, and hardcode <code>mode access</code> or <code>mode trunk</code>.</p>
<p><b>VTP</b> (VLAN Trunking Protocol) propagates the VLAN <i>database</i> between switches (server/client/transparent modes). Sounds convenient; in practice a switch with a higher revision number can overwrite your whole VLAN database. Know it exists, know transparent mode ignores it, and prefer configuring VLANs manually.</p>`,
    },
  ],
  lab: {
    title: "Two VLANs, one router-on-a-stick",
    steps: [
      "One 2960 switch, four PCs: PC1–2 in VLAN 10 (192.168.10.11–12/24), PC3–4 in VLAN 20 (192.168.20.11–12/24). Create both VLANs with names, assign access ports.",
      "Verify with <code>show vlan brief</code>. Confirm PC1↔PC2 ping works but PC1↔PC3 fails — same switch, different VLANs.",
      "Connect a 2911 router to G0/1; make that port a trunk. Configure ROAS subinterfaces g0/0.10 and g0/0.20 as in this lesson (remember no shutdown on the physical port).",
      "Set gateways on the PCs (10.1 / 20.1) and confirm PC1 can now ping PC3 — through the router.",
      "In Simulation mode, follow one PC1→PC3 frame: watch it enter the router tagged VLAN 10 and leave tagged VLAN 20. Then run <code>show interfaces trunk</code> on the switch and read every column.",
    ],
  },
  quiz: [
    { q: "Two PCs on the same switch and subnet cannot ping each other. show vlan brief reveals their ports are in different VLANs. Why does the ping fail?", choices: ["Their MAC addresses conflict", "VLANs are separate broadcast domains — Layer 2 traffic cannot cross without a router", "The switch is in cut-through mode", "The trunk is down"], answer: 1, explain: "Different VLANs = different logical networks. ARP broadcasts never cross, so no communication without routing." },
    { q: "What does an 802.1Q tag carry, and how big is the VLAN ID field?", choices: ["The VLAN ID — 12 bits", "The port number — 8 bits", "The MAC address — 48 bits", "The native VLAN — 4 bits"], answer: 0, explain: "The 4-byte 802.1Q tag includes a 12-bit VLAN ID (1–4094) plus priority bits used by QoS." },
    { q: "Which frames does a trunk send untagged?", choices: ["VLAN 1 always", "The native VLAN's frames", "Broadcast frames", "None — everything is tagged"], answer: 1, explain: "The native VLAN travels untagged. It defaults to VLAN 1 but can (and should) be changed — identically on both ends." },
    { q: "In ROAS configuration, which command binds a subinterface to VLAN 30?", choices: ["switchport access vlan 30", "encapsulation dot1Q 30", "vlan 30 native", "ip vlan 30"], answer: 1, explain: "encapsulation dot1Q 30 on the subinterface tells the router to send/receive frames tagged VLAN 30." },
    { q: "Both ends of a link are set to switchport mode dynamic auto. The result is:", choices: ["A trunk forms", "An access link — neither side initiates negotiation", "The ports err-disable", "A native VLAN mismatch"], answer: 1, explain: "Auto is passive. Passive+passive = no trunk. At least one side must be desirable or hardcoded trunk." },
    { q: "On a Layer 3 switch, what serves as the default gateway for VLAN 10 hosts?", choices: ["The physical uplink port", "The SVI — interface vlan 10's IP address", "The VTP server", "Any access port in VLAN 10"], answer: 1, explain: "The SVI (interface vlan 10) is a virtual routed interface; with ip routing enabled the switch routes between SVIs." },
    { q: "A native VLAN mismatch between two trunk ends causes:", choices: ["The trunk to physically go down", "Untagged traffic to leak between two different VLANs", "All VLANs to be blocked", "DTP to renegotiate"], answer: 1, explain: "Each side drops its untagged frames into a different VLAN — cross-VLAN leakage. CDP logs a mismatch warning." },
    { q: "Which practice hardens switch ports against VLAN attacks?", choices: ["Leave DTP at dynamic auto", "Hardcode access/trunk mode and disable DTP with switchport nonegotiate", "Use VLAN 1 as the native VLAN", "Allow all VLANs on every trunk"], answer: 1, explain: "Disabling negotiation and pinning modes prevents attackers from tricking a port into trunking (VLAN hopping)." },
  ],
  cards: [
    { f: "VLAN in one line", b: "A logical switch partition = its own broadcast domain; traffic crosses VLANs only via a router/L3 switch." },
    { f: "Access port vs trunk port", b: "Access: one VLAN, untagged frames, for endpoints. Trunk: many VLANs, 802.1Q tagged, switch-to-switch." },
    { f: "802.1Q VLAN ID — size and range", b: "12 bits → VLANs 1–4094" },
    { f: "Native VLAN", b: "The VLAN sent untagged on a trunk (default VLAN 1). Must match on both ends; mismatch leaks traffic." },
    { f: "ROAS subinterface config (VLAN 10)", b: "interface g0/0.10 → encapsulation dot1Q 10 → ip address … (physical int: no shut, no IP)" },
    { f: "SVI", b: "Switched Virtual Interface — 'interface vlan X' with an IP; gateway for that VLAN on an L3 switch (enable ip routing)." },
    { f: "DTP auto + auto =", b: "No trunk — both sides passive. Need desirable or hardcoded trunk on at least one end." },
    { f: "Command to disable trunk negotiation", b: "switchport nonegotiate (plus hardcoded switchport mode access/trunk)" },
    { f: "VTP — what it syncs and its danger", b: "Propagates the VLAN database among switches; a higher-revision switch can overwrite your VLANs. Transparent mode opts out." },
    { f: "Verify VLANs and trunks", b: "show vlan brief · show interfaces trunk" },
  ],
});
