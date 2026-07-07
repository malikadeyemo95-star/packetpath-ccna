window.CCNA_REGISTER({
  id: "3.4",
  title: "EtherChannel",
  objectives: [
    "Explain what EtherChannel solves and how load balancing works",
    "Configure LACP and PAgP channel groups correctly",
    "Predict whether a channel forms from the mode combination",
    "Troubleshoot the settings that must match across member ports",
  ],
  sections: [
    {
      title: "Bundling links into one logical pipe",
      html: `
<p>Two switches joined by four 1 Gbps cables: STP sees a loop and blocks three of them — you paid for 4 Gbps and got 1. <b>EtherChannel</b> bundles up to 8 physical links into <b>one logical interface</b> (a <i>port-channel</i>). STP sees a single link (nothing to block), you get the combined bandwidth, and if one cable dies the bundle just shrinks — no STP reconvergence, no drama.</p>
<figure class="fig">
<svg viewBox="0 0 640 140" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="EtherChannel bundle">
  <g font-size="12">
    <rect x="60" y="35" width="130" height="66" rx="10" fill="var(--bg-raise-2)" stroke="var(--accent)"/><text x="125" y="72" text-anchor="middle" fill="var(--text)">SW1</text>
    <rect x="450" y="35" width="130" height="66" rx="10" fill="var(--bg-raise-2)" stroke="var(--accent)"/><text x="515" y="72" text-anchor="middle" fill="var(--text)">SW2</text>
    <g stroke="var(--good)" stroke-width="2">
      <line x1="190" y1="48" x2="450" y2="48"/><line x1="190" y1="62" x2="450" y2="62"/>
      <line x1="190" y1="76" x2="450" y2="76"/><line x1="190" y1="90" x2="450" y2="90"/>
    </g>
    <rect x="270" y="38" width="100" height="60" rx="30" fill="none" stroke="var(--warn)" stroke-dasharray="6 4" stroke-width="2"/>
    <text x="320" y="125" text-anchor="middle" fill="var(--warn)" font-size="11">Port-channel 1 — one logical link to STP</text>
  </g>
</svg>
<figcaption>Four physical links, one logical interface. STP blocks nothing.</figcaption>
</figure>
<p><b>Load balancing</b> is per-flow, not per-packet: a hash of addresses (source/dest MAC or IP, configurable) pins each conversation to one member link. One single flow therefore never exceeds one member's speed — a 4×1G bundle is not a 4G pipe for one file transfer, but ~4G across many flows.</p>`,
    },
    {
      title: "Negotiation protocols: LACP and PAgP",
      html: `
<p>Bundles should be negotiated, so both ends agree before traffic flows:</p>
<table>
<tr><th>Protocol</th><th>Standard</th><th>Active mode</th><th>Passive mode</th></tr>
<tr><td><b>LACP</b></td><td>IEEE 802.3ad — use this</td><td><code>active</code> (initiates)</td><td><code>passive</code> (responds)</td></tr>
<tr><td><b>PAgP</b></td><td>Cisco proprietary</td><td><code>desirable</code></td><td><code>auto</code></td></tr>
<tr><td>Static</td><td>no negotiation</td><td colspan="2"><code>on</code> — both sides forced, no protocol checks</td></tr>
</table>
<p>The forming rule mirrors DTP: <b>at least one side must initiate</b>.</p>
<ul>
<li>LACP: active+active ✓ · active+passive ✓ · <b>passive+passive ✗</b></li>
<li>PAgP: desirable+desirable ✓ · desirable+auto ✓ · <b>auto+auto ✗</b></li>
<li><code>on</code> only works with <code>on</code> — mixing <code>on</code> with a negotiating mode fails (and can create loops, since checks are skipped).</li>
</ul>
<pre><span class="p">SW1(config)#</span> <span class="k">interface range g0/1 - 2</span>
<span class="p">SW1(config-if-range)#</span> <span class="k">channel-group 1 mode active</span>   <span class="c">! LACP</span>
Creating a port-channel interface Port-channel 1
<span class="p">SW1(config)#</span> <span class="k">interface port-channel 1</span>
<span class="p">SW1(config-if)#</span> <span class="k">switchport mode trunk</span>              <span class="c">! configure the bundle, not the members</span>
<span class="p">SW1#</span> <span class="k">show etherchannel summary</span>
1  Po1(SU)  LACP  Gi0/1(P) Gi0/2(P)   <span class="c">! SU = Layer2, in use; P = bundled</span></pre>`,
    },
    {
      title: "What must match — the troubleshooting checklist",
      html: `
<p>Every member port must be configured <b>identically</b>, or it's excluded from the bundle (suspended — flagged <code>s</code> or <code>D</code> in the summary):</p>
<ul>
<li>Speed and duplex</li>
<li>Switchport mode (all access in the same VLAN, or all trunk)</li>
<li>Allowed VLANs and native VLAN (on trunks)</li>
<li>Same channel protocol and compatible modes on both switches</li>
</ul>
<p>Debug order: <code>show etherchannel summary</code> for the one-screen verdict → flags tell the story. <code>SU</code>/<code>P</code> = healthy; <code>SD</code> or ports marked <code>s</code>/<code>I</code> = a mismatch to hunt.</p>
<div class="tip">Exam questions love to show two switch configs where one port has a different allowed-VLAN list or one side is passive+passive. Scan for the mode pair first, then per-port consistency.</div>
<p>EtherChannels can also be <b>Layer 3</b>: <code>no switchport</code> on the port-channel plus an IP address — common between core switches. Same bundling logic, routed instead of switched.</p>`,
    },
  ],
  lab: {
    title: "Bundle two uplinks with LACP",
    steps: [
      "Two 2960 switches with two crossover links between them, plus a PC on each switch (same subnet). Before configuring, run <code>show spanning-tree</code> — confirm STP blocked one of the two links.",
      "On both switches: put both uplink ports in <code>channel-group 1 mode active</code>, then make Port-channel 1 a trunk.",
      "<code>show etherchannel summary</code> — confirm Po1 is (SU) with both ports (P). Check <code>show spanning-tree</code> again: one logical link, nothing blocked.",
      "Ping between the PCs, then unplug one member cable mid-ping — the ping should barely notice. Replug.",
      "Break it on purpose: set one member port's allowed-VLAN list differently and watch the summary flags change. Fix it, then try passive+passive to see the channel never form.",
    ],
  },
  quiz: [
    { q: "What is the main benefit of EtherChannel over parallel unbundled links?", choices: ["Higher speed per single flow", "STP treats the bundle as one link, so no member is blocked", "It encrypts inter-switch traffic", "It removes the need for trunking"], answer: 1, explain: "Unbundled parallel links get blocked by STP. As one logical interface, all members forward simultaneously." },
    { q: "Which mode combination forms an LACP channel?", choices: ["passive + passive", "active + passive", "auto + desirable", "on + active"], answer: 1, explain: "At least one LACP side must be active. auto/desirable are PAgP modes; on doesn't negotiate at all." },
    { q: "PAgP is…", choices: ["An IEEE standard", "Cisco proprietary", "Deprecated LACP", "A routing protocol"], answer: 1, explain: "PAgP is Cisco-proprietary (desirable/auto). LACP (active/passive) is IEEE 802.3ad and preferred." },
    { q: "One flow (a single large file transfer) crosses a 4×1 Gbps EtherChannel. Its maximum throughput is about:", choices: ["4 Gbps", "2 Gbps", "1 Gbps", "500 Mbps"], answer: 2, explain: "Load balancing hashes each flow to one member link, so a single flow is limited to one link's bandwidth." },
    { q: "A member port shows suspended in the summary output. Most likely cause?", choices: ["The cable is too long", "Its configuration doesn't match the other members (e.g. VLANs, speed, mode)", "STP blocked it", "LACP timed out normally"], answer: 1, explain: "Members must match identically; a mismatched port is excluded from the bundle." },
    { q: "Where should trunk settings be configured for a bundle?", choices: ["On each member port individually after bundling", "On the port-channel interface", "Only on the master member", "On the VLAN interface"], answer: 1, explain: "Configure the logical port-channel; settings propagate to members. Configuring members individually invites mismatches." },
    { q: "channel-group 1 mode on — what does 'on' mean?", choices: ["LACP active", "PAgP desirable", "Static bundling with no negotiation protocol", "Standby mode"], answer: 2, explain: "'on' forces the bundle unconditionally — works only with 'on' on the far side, and skips safety checks." },
    { q: "Which command gives the quickest health check of an EtherChannel?", choices: ["show spanning-tree", "show etherchannel summary", "show interfaces trunk", "show ip interface brief"], answer: 1, explain: "show etherchannel summary shows the bundle, protocol, member ports and status flags in one screen." },
  ],
  cards: [
    { f: "EtherChannel in one line", b: "Bundle up to 8 physical links into one logical port-channel — full bandwidth, STP sees a single link." },
    { f: "LACP modes and forming rule", b: "active (initiates) / passive (responds). Needs at least one active. IEEE 802.3ad." },
    { f: "PAgP modes and forming rule", b: "desirable (initiates) / auto (responds). Needs at least one desirable. Cisco proprietary." },
    { f: "Mode 'on'", b: "Static bundle, no negotiation — only pairs with 'on'; skips consistency checks." },
    { f: "Why can't one flow use the whole bundle?", b: "Per-flow hashing pins each conversation to one member link." },
    { f: "What must match across member ports?", b: "Speed, duplex, switchport mode, access VLAN / allowed + native VLANs." },
    { f: "Health-check command", b: "show etherchannel summary — look for Po1(SU) and members flagged (P)." },
    { f: "Where do you apply trunk/VLAN config for a bundle?", b: "On the port-channel interface, not the individual members." },
    { f: "Layer 3 EtherChannel", b: "no switchport on the port-channel + an IP address — a routed bundle between L3 devices." },
    { f: "LACP passive + passive =", b: "No channel — nobody initiates. Same logic as DTP auto+auto." },
  ],
});
