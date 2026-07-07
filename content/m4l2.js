window.CCNA_REGISTER({
  id: "4.2",
  title: "Static routing",
  objectives: [
    "Configure static routes with next-hop, exit-interface and fully-specified forms",
    "Build default routes and host routes",
    "Use floating static routes for backup paths",
    "Troubleshoot missing and one-way connectivity",
  ],
  sections: [
    {
      title: "The command and its three forms",
      html: `
<pre><span class="p">R1(config)#</span> <span class="k">ip route 192.168.2.0 255.255.255.0 10.1.12.2</span>
<span class="c">!            destination      mask            next hop</span></pre>
<p>Three ways to specify where the route points:</p>
<ul>
<li><b>Next-hop</b>: <code>ip route 192.168.2.0 255.255.255.0 10.1.12.2</code> — the standard, works everywhere.</li>
<li><b>Exit-interface</b>: <code>ip route 192.168.2.0 255.255.255.0 g0/1</code> — fine on point-to-point links; on Ethernet it forces the router to ARP for every destination (avoid).</li>
<li><b>Fully specified</b>: <code>ip route 192.168.2.0 255.255.255.0 g0/1 10.1.12.2</code> — both, the most explicit.</li>
</ul>
<p>When to use statics: small networks, stub networks with a single exit, default routes to an ISP, and backup paths. Their virtues — zero overhead, total predictability, AD 1. Their vice — <b>they never adapt</b>: topology changes mean manual edits on every relevant router.</p>`,
    },
    {
      title: "Default routes & host routes",
      html: `
<p>The <b>default route</b> is a static to 0.0.0.0/0 — "everything I don't otherwise know, send here." Standard at any internet edge:</p>
<pre><span class="p">R1(config)#</span> <span class="k">ip route 0.0.0.0 0.0.0.0 203.0.113.1</span>
<span class="p">R1#</span> <span class="k">show ip route</span>
Gateway of last resort is 203.0.113.1 to network 0.0.0.0
S*   0.0.0.0/0 [1/0] via 203.0.113.1</pre>
<p>The <code>*</code> marks the candidate default; "Gateway of last resort" confirms it's active.</p>
<p>A <b>host route</b> pins a single address with a /32 mask (<code>ip route 10.9.9.9 255.255.255.255 10.1.12.6</code>) — occasionally used to steer one server's traffic along a specific path. Being the longest possible prefix, it beats every other route to that host.</p>
<p>IPv6 versions are direct parallels: <code>ipv6 route 2001:db8:2::/64 2001:db8:12::2</code> and <code>ipv6 route ::/0 ...</code> for the default.</p>`,
    },
    {
      title: "Floating statics — backup by AD arithmetic",
      html: `
<p>Want a backup route that only activates when the primary dies? Configure a static with a <b>worse (higher) AD</b> than the primary route's source — it "floats" above the table, hidden, until the primary disappears:</p>
<pre><span class="c">! Primary: learned via OSPF (AD 110). Backup: static via the DSL link,
! deliberately configured with AD 115 so it loses to OSPF while OSPF lives.</span>
<span class="p">R1(config)#</span> <span class="k">ip route 172.16.0.0 255.255.0.0 192.0.2.9 115</span></pre>
<p>While OSPF supplies the route at AD 110, the 115 static stays out of the routing table. OSPF loses the route (link down, neighbor dead) → the floating static instantly installs. The number after the next hop sets the AD; pick anything higher than the primary's.</p>
<div class="tip">Two favorite exam variants: a floating static backing up OSPF (AD must be &gt; 110), and one static backing up another (e.g. AD 5 vs the default 1). The rule is always: bigger AD = the backup.</div>`,
    },
    {
      title: "Verification & the classic failure modes",
      html: `
<pre><span class="p">R1#</span> <span class="k">show ip route static</span>
<span class="p">R1#</span> <span class="k">show running-config | include ip route</span>
<span class="p">R1#</span> <span class="k">ping 192.168.2.10</span>
<span class="p">R1#</span> <span class="k">traceroute 192.168.2.10</span>   <span class="c">! shows each hop — where it dies is where to look</span></pre>
<p>The failure catalogue:</p>
<table>
<tr><th>Symptom</th><th>Usual cause</th></tr>
<tr><td>Ping fails immediately ("unreachable")</td><td>No matching route on this router — check the table</td></tr>
<tr><td>Ping times out; traceroute dies at hop N</td><td>Router N lacks the route (or the <b>return</b> route)</td></tr>
<tr><td>One direction works, the other doesn't</td><td>Return route missing — check the far side's table</td></tr>
<tr><td>Route in config but not in table</td><td>Next hop unreachable / exit interface down — a static needs a resolvable next hop to install</td></tr>
<tr><td>Wrong path taken</td><td>A longer-prefix route elsewhere is winning — remember the cascade</td></tr>
</table>
<div class="gotcha">A static route silently leaves the routing table if its exit interface goes down or its next hop stops being reachable. "The config shows the route but show ip route doesn't" — check interface status first.</div>`,
    },
  ],
  lab: {
    title: "Route a three-router chain end to end",
    steps: [
      "Build: PC1 — R1 — R2 — R3 — PC2. Five networks: two LANs (10.1.0.0/24, 10.3.0.0/24) and two /30 links (10.12.0.0/30, 10.23.0.0/30). Address and no-shut everything.",
      "On paper first: list every route each router needs for full connectivity (R1 needs 2 remote networks, R2 needs 2, R3 needs 2).",
      "Configure the statics. Verify each router's table with <code>show ip route</code>, then ping PC1→PC2 and traceroute to see all hops.",
      "Replace R1's individual routes with one default route toward R2. Confirm connectivity still works and find the S* entry.",
      "Add a floating static: a second route on R1 to 10.3.0.0/24 with AD 50 pointing somewhere wrong (e.g. a null path) — confirm it stays out of the table while the primary exists, then remove the primary and watch it install.",
    ],
  },
  quiz: [
    { q: "Which command creates a valid static route to 172.16.4.0/22 via 10.0.0.2?", choices: ["ip route 172.16.4.0 255.255.252.0 10.0.0.2", "ip route 172.16.4.0/22 10.0.0.2", "ip route 172.16.4.0 0.0.3.255 10.0.0.2", "route add 172.16.4.0 mask 22 10.0.0.2"], answer: 0, explain: "IOS static routes use dotted-decimal masks: /22 = 255.255.252.0. Wildcard masks belong to ACLs/OSPF, not ip route." },
    { q: "What does S* in the routing table indicate?", choices: ["A suspended static route", "A static candidate default route", "A summarized static", "A secure static"], answer: 1, explain: "The asterisk marks a candidate default — your 0.0.0.0/0 static." },
    { q: "A floating static route is created by:", choices: ["Adding the keyword 'floating'", "Configuring a higher administrative distance than the primary route", "Using a /32 mask", "Pointing it at a loopback"], answer: 1, explain: "The trailing AD parameter (e.g. ip route … 10.0.0.2 115) makes it lose to the primary until the primary vanishes." },
    { q: "OSPF (AD 110) provides the primary path. For a floating static backup, a valid AD would be:", choices: ["1", "90", "110", "120"], answer: 3, explain: "The backup needs an AD worse than 110. 120 floats; 1/90/110 would tie or beat OSPF." },
    { q: "Why is an exit-interface-only static route discouraged on Ethernet interfaces?", choices: ["It's not supported", "The router must ARP for every remote destination on that segment", "It has AD 255", "It can't be removed"], answer: 1, explain: "Without a next-hop IP on multi-access media, the router treats destinations as directly attached and ARPs for each — proxy-ARP dependence and bloat." },
    { q: "A configured static route doesn't appear in show ip route. A likely reason:", choices: ["Statics need a reload to install", "Its exit interface is down or next hop is unreachable", "The AD is set to 1", "The mask is /24"], answer: 1, explain: "A static installs only while its next hop resolves out an up interface." },
    { q: "PC1 can ping R3's near interface but not PC2 behind it. R3 has no route to PC1's network. What's happening?", choices: ["R3 blocks ICMP", "Echo requests arrive but replies can't return — missing return route", "PC2's mask is wrong", "TTL expires"], answer: 1, explain: "Traffic gets there; replies have no route back. Add the return route on R3." },
    { q: "Which route wins for a packet to 10.9.9.9: a /32 host route (AD 1) or an OSPF /16 (AD 110, better metric)?", choices: ["The OSPF route — dynamic beats static", "The host route — longest prefix wins before AD is even compared", "They load balance", "Neither — it's a conflict"], answer: 1, explain: "Prefix length is compared first. /32 beats /16 regardless of source or metric." },
  ],
  cards: [
    { f: "Static route syntax (next-hop form)", b: "ip route <network> <mask> <next-hop-IP> — e.g. ip route 192.168.2.0 255.255.255.0 10.1.12.2" },
    { f: "Default route command", b: "ip route 0.0.0.0 0.0.0.0 <next-hop> → shows as S* / Gateway of last resort" },
    { f: "Floating static route", b: "A static with a higher AD than the primary route — installs only when the primary disappears. AD is the trailing number." },
    { f: "Host route", b: "A /32 (255.255.255.255) route to a single address — the longest possible match." },
    { f: "When does a static route leave the table?", b: "When its exit interface goes down or its next hop becomes unresolvable." },
    { f: "Why avoid exit-interface statics on Ethernet?", b: "The router must ARP for every remote destination — works only with proxy ARP, scales badly." },
    { f: "Static routing pros/cons", b: "Pros: no overhead, predictable, secure, AD 1. Cons: no adaptation — every change is manual." },
    { f: "IPv6 static and default route", b: "ipv6 route 2001:db8:2::/64 <next-hop> · ipv6 route ::/0 <next-hop>" },
    { f: "traceroute's diagnostic value", b: "Shows each hop; the last responding hop tells you which router (or its return path) to inspect." },
    { f: "One-way ping across routers — first check", b: "The far router's route back to the source network." },
  ],
});
