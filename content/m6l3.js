window.CCNA_REGISTER({
  id: "6.3",
  title: "Layer 2 security",
  objectives: [
    "Configure port security with the right violation mode",
    "Explain DHCP snooping and trusted vs untrusted ports",
    "Describe Dynamic ARP Inspection and what it validates",
    "Recover err-disabled ports and harden unused ones",
  ],
  sections: [
    {
      title: "Why Layer 2 needs its own defenses",
      html: `
<p>Everything above Layer 2 assumes the LAN itself is honest. It isn't: anyone with a wall jack can flood MAC addresses, impersonate the DHCP server, or poison ARP caches — and no firewall upstream will ever see it. The switch is the security perimeter for these attacks:</p>
<ul>
<li><b>MAC flooding</b> — blast thousands of fake source MACs; the MAC table fills; the switch degrades to flooding everything like a hub, and the attacker sniffs it all.</li>
<li><b>DHCP spoofing/starvation</b> — a rogue DHCP server answers clients first, assigning itself as the gateway (MITM); or the attacker leases the whole pool dry.</li>
<li><b>ARP poisoning</b> — from lesson 6.1: gratuitous ARP rewrites everyone's cache.</li>
</ul>
<p>The defenses stack: port security limits MACs; DHCP snooping protects addressing and builds the binding database; DAI uses that database to police ARP.</p>`,
    },
    {
      title: "Port security",
      html: `
<p>Limits which/how many MAC addresses may use a port:</p>
<pre><span class="p">SW1(config)#</span> <span class="k">interface f0/5</span>
<span class="p">SW1(config-if)#</span> <span class="k">switchport mode access</span>      <span class="c">! required first</span>
<span class="p">SW1(config-if)#</span> <span class="k">switchport port-security</span>
<span class="p">SW1(config-if)#</span> <span class="k">switchport port-security maximum 2</span>
<span class="p">SW1(config-if)#</span> <span class="k">switchport port-security mac-address sticky</span>
<span class="p">SW1(config-if)#</span> <span class="k">switchport port-security violation shutdown</span></pre>
<ul>
<li>Default: maximum 1 MAC, learned dynamically, violation mode shutdown.</li>
<li><b>sticky</b> — learned MACs are written into the running config, surviving as static entries (save to keep them across reboots).</li>
<li>Violation modes: <b>shutdown</b> (default — port goes <b>err-disabled</b>), <b>restrict</b> (drop offending frames, log + counter), <b>protect</b> (drop silently, no logging).</li>
</ul>
<pre><span class="p">SW1#</span> <span class="k">show port-security interface f0/5</span>
Port Security              : Enabled
Port Status                : Secure-shutdown     <span class="c">! violated!</span>
Violation Mode             : Shutdown
<span class="c">! recovery: fix the cause, then shutdown / no shutdown on the port
! or automate: errdisable recovery cause psecure-violation</span></pre>
<div class="gotcha">Port security requires the port to be a static access (or trunk) port — it refuses to enable on a <code>dynamic auto</code> DTP port. "Command rejected" on a default port → set <code>switchport mode access</code> first.</div>`,
    },
    {
      title: "DHCP snooping",
      html: `
<p>DHCP snooping makes the switch referee DHCP:</p>
<ul>
<li>Ports are <b>untrusted</b> by default: DHCP <i>server</i> messages (OFFER/ACK) arriving there are <b>dropped</b> — a rogue server is silenced.</li>
<li>Mark only the port toward the real server/relay as <b>trusted</b>.</li>
<li>Bonus: the switch records every lease in the <b>DHCP snooping binding table</b> (MAC ↔ IP ↔ port ↔ VLAN) — the evidence database DAI will use.</li>
</ul>
<pre><span class="p">SW1(config)#</span> <span class="k">ip dhcp snooping</span>
<span class="p">SW1(config)#</span> <span class="k">ip dhcp snooping vlan 10</span>
<span class="p">SW1(config)#</span> <span class="k">no ip dhcp snooping information option</span>  <span class="c">! unless your relay needs option 82</span>
<span class="p">SW1(config)#</span> <span class="k">interface g0/1</span>                <span class="c">! uplink toward the DHCP server</span>
<span class="p">SW1(config-if)#</span> <span class="k">ip dhcp snooping trust</span>
<span class="p">SW1#</span> <span class="k">show ip dhcp snooping binding</span></pre>
<p>It also rate-limits DISCOVER floods (<code>ip dhcp snooping limit rate</code>) to stop starvation attacks.</p>`,
    },
    {
      title: "Dynamic ARP Inspection & housekeeping",
      html: `
<p><b>DAI</b> checks every ARP packet on untrusted ports against the DHCP snooping binding table (or static ARP ACLs): does this sender's IP-to-MAC claim match a real lease on this port? No → dropped. Gratuitous-ARP poisoning dies here.</p>
<pre><span class="p">SW1(config)#</span> <span class="k">ip arp inspection vlan 10</span>
<span class="p">SW1(config)#</span> <span class="k">interface g0/1</span>
<span class="p">SW1(config-if)#</span> <span class="k">ip arp inspection trust</span>   <span class="c">! trust switch-to-switch links</span></pre>
<p>Trust here means "skip inspection" — trusted for DAI should be inter-switch links; hosts stay untrusted.</p>
<h3>Unused-port hygiene (cheap, effective)</h3>
<ul>
<li><code>shutdown</code> all unused ports</li>
<li>Park them in an unused "black-hole" VLAN, not VLAN 1</li>
<li>Hardcode <code>switchport mode access</code> + <code>switchport nonegotiate</code> (no DTP tricks — lesson 3.2)</li>
<li>PortFast + BPDU Guard on host ports (lesson 3.3)</li>
</ul>
<div class="tip">The trust logic differs and the exam probes it: <b>DHCP snooping trust = the port toward the DHCP server</b>. <b>DAI trust = inter-switch links</b>. Host ports are untrusted in both.</div>`,
    },
  ],
  lab: {
    title: "Catch a rogue device three ways",
    steps: [
      "Topology: SW1 with PC1, PC2, a legitimate DHCP server on G0/1 via R1 (or a server directly attached), and a spare 'attacker' laptop.",
      "Port security: on PC1's port set maximum 1, sticky, violation shutdown. Swap PC1 for the attacker laptop — the port err-disables. Inspect <code>show port-security</code> and recover the port.",
      "Try enabling port security on a defaulted (dynamic auto) port and read the rejection; fix with switchport mode access.",
      "DHCP snooping: enable for the VLAN, trust only the uplink. Add a rogue DHCP server (a second server device with a bogus pool) on an access port — clients keep getting correct leases; check <code>show ip dhcp snooping binding</code>.",
      "Change PC2's port violation mode to restrict and repeat the swap test — note the different behavior (drops + counter, port stays up).",
    ],
  },
  quiz: [
    { q: "MAC flooding aims to:", choices: ["Crash the router", "Fill the MAC table so the switch floods traffic the attacker can sniff", "Steal DHCP leases", "Break STP"], answer: 1, explain: "A full MAC table forces unknown-unicast flooding — the switch behaves like a hub and exposes everyone's traffic." },
    { q: "The default port-security violation mode is:", choices: ["Protect", "Restrict", "Shutdown", "Log"], answer: 2, explain: "Shutdown: the port goes err-disabled on violation. Restrict drops+logs; protect drops silently." },
    { q: "Which violation mode drops offending frames and increments a counter while keeping the port up?", choices: ["Shutdown", "Restrict", "Protect", "Sticky"], answer: 1, explain: "Restrict = drop + log/count. Protect does the same but silently." },
    { q: "What does 'sticky' MAC learning do?", choices: ["Locks the port speed", "Writes dynamically learned MACs into the running config as static entries", "Ages MACs faster", "Allows unlimited MACs"], answer: 1, explain: "Sticky converts learned addresses to config entries — save the config and they persist." },
    { q: "With DHCP snooping enabled, a DHCPOFFER arriving on an untrusted port is:", choices: ["Forwarded normally", "Dropped — server messages are only allowed on trusted ports", "Rate limited", "Converted to unicast"], answer: 1, explain: "Untrusted ports may only source client messages. Rogue servers are silenced." },
    { q: "Which port should be DHCP-snooping trusted?", choices: ["All access ports", "The uplink toward the legitimate DHCP server/relay", "The attacker's port", "None — trust defeats the feature"], answer: 1, explain: "Only the path to the real server is trusted; everything else stays untrusted." },
    { q: "Dynamic ARP Inspection validates ARP packets against:", choices: ["The routing table", "The DHCP snooping binding table (or ARP ACLs)", "The MAC address table", "CDP neighbors"], answer: 1, explain: "DAI checks the sender's IP/MAC claim against known lease bindings — mismatches are dropped." },
    { q: "A port-security port is err-disabled. After removing the offending device, you should:", choices: ["Reload the switch", "shutdown then no shutdown the interface (or errdisable recovery)", "Clear the MAC table", "Change the VLAN"], answer: 1, explain: "Bounce the interface to recover, or configure errdisable recovery for automatic restoration." },
  ],
  cards: [
    { f: "MAC flooding attack & its defense", b: "Fake source MACs overflow the table → switch floods like a hub. Defense: port security (max MACs per port)." },
    { f: "Port security violation modes", b: "shutdown (err-disable, default) · restrict (drop + log) · protect (drop silently)." },
    { f: "Sticky MACs", b: "switchport port-security mac-address sticky — learned MACs become config entries; save to persist." },
    { f: "Port security prerequisite", b: "The port must be statically access (or trunk) — not DTP dynamic. Set switchport mode access first." },
    { f: "Recover an err-disabled port", b: "Fix the cause, then shutdown / no shutdown (or errdisable recovery cause …)." },
    { f: "DHCP snooping — core behavior", b: "Server-type DHCP messages allowed only on trusted ports; builds the MAC↔IP↔port binding table." },
    { f: "DHCP snooping trusted port =", b: "The uplink toward the legitimate DHCP server/relay. Host ports stay untrusted." },
    { f: "DAI", b: "Dynamic ARP Inspection — drops ARP whose IP/MAC claim doesn't match the DHCP snooping bindings; kills ARP poisoning." },
    { f: "DAI trusted ports =", b: "Inter-switch links (skip inspection); host ports untrusted." },
    { f: "Unused-port hygiene", b: "shutdown, park in a black-hole VLAN (not VLAN 1), hardcode access mode + nonegotiate." },
  ],
});
