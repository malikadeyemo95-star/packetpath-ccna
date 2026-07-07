window.CCNA_REGISTER({
  id: "6.2",
  title: "Access control lists",
  objectives: [
    "Write standard and extended ACLs, numbered and named",
    "Convert prefixes to wildcard masks without error",
    "Apply ACLs in the right direction and place them correctly",
    "Predict what an ACL matches — including the implicit deny",
  ],
  sections: [
    {
      title: "How ACLs think",
      html: `
<p>An <b>ACL</b> is an ordered list of permit/deny rules. A packet is compared against entries <b>top-down</b>; the <b>first match wins</b> and processing stops. If nothing matches, the invisible final rule applies: <b>implicit deny any</b> — an ACL with only deny statements blocks <i>everything</i>.</p>
<pre>access-list 10 deny   192.168.1.77
access-list 10 permit 192.168.1.0 0.0.0.255
<span class="c">! order matters: swap these lines and .77 would be permitted
! by the broader rule before its deny is ever reached</span></pre>
<p><b>Wildcard masks</b> (the inverse of subnet masks): 0-bit = must match, 1-bit = don't care. /24 → <code>0.0.0.255</code>; /30 → <code>0.0.0.3</code>; one host → <code>0.0.0.0</code> (or the keyword <code>host</code>); everything → <code>255.255.255.255</code> (keyword <code>any</code>).</p>
<div class="gotcha">Once applied, an interface ACL filters <i>transit</i> traffic — but a router does not apply its inbound/outbound ACLs to packets it originates itself (like its own pings). Also: editing numbered ACLs historically meant deleting and re-creating; named ACLs let you edit by sequence numbers.</div>`,
    },
    {
      title: "Standard vs extended",
      html: `
<h3>Standard (1–99, 1300–1999) — source address only</h3>
<pre><span class="p">R1(config)#</span> <span class="k">access-list 10 permit 192.168.1.0 0.0.0.255</span>
<span class="c">! or named:</span>
<span class="p">R1(config)#</span> <span class="k">ip access-list standard ALLOW-LAN1</span>
<span class="p">R1(config-std-nacl)#</span> <span class="k">permit 192.168.1.0 0.0.0.255</span></pre>
<h3>Extended (100–199, 2000–2699) — protocol, source, destination, ports</h3>
<pre><span class="p">R1(config)#</span> <span class="k">ip access-list extended BLOCK-WEB</span>
<span class="p">R1(config-ext-nacl)#</span> <span class="k">deny tcp 192.168.1.0 0.0.0.255 host 10.9.9.100 eq 80</span>
<span class="p">R1(config-ext-nacl)#</span> <span class="k">deny tcp 192.168.1.0 0.0.0.255 host 10.9.9.100 eq 443</span>
<span class="p">R1(config-ext-nacl)#</span> <span class="k">permit ip any any</span>       <span class="c">! or the implicit deny eats the rest</span></pre>
<p>Reading an extended entry: <code>deny tcp SOURCE wc DEST wc eq PORT</code> — protocol first, then source (with wildcard), then destination, then port operators (<code>eq</code>, <code>gt</code>, <code>lt</code>, <code>range</code>). The port qualifier binds to the address it follows — <code>eq 80</code> after the destination means <i>destination port 80</i>.</p>`,
    },
    {
      title: "Applying: direction and placement",
      html: `
<pre><span class="p">R1(config)#</span> <span class="k">interface g0/1</span>
<span class="p">R1(config-if)#</span> <span class="k">ip access-group BLOCK-WEB in</span>   <span class="c">! or 'out'</span>
<span class="c">! VTY lines take ACLs too — restrict who may SSH in:</span>
<span class="p">R1(config)#</span> <span class="k">line vty 0 4</span>
<span class="p">R1(config-line)#</span> <span class="k">access-class 10 in</span></pre>
<p><b>Direction</b> is from the router's perspective: <code>in</code> = arriving at this interface, <code>out</code> = leaving it. One ACL per interface, per direction, per protocol.</p>
<p><b>Placement rules of thumb</b>:</p>
<ul>
<li><b>Extended ACLs go close to the source</b> — they're specific enough to kill unwanted traffic before it wastes bandwidth.</li>
<li><b>Standard ACLs go close to the destination</b> — they only match source addresses, so placing them early would block that source from reaching <i>everything</i>, not just the target.</li>
</ul>
<p>Verify with <code>show access-lists</code> (match counters per line!) and <code>show ip interface g0/1</code> (which ACLs are applied where).</p>
<div class="tip">Match-counting questions: <code>show access-lists</code> shows hit counts per entry — an entry with 0 matches while traffic is "blocked" tells you a line above it matched first. Order, order, order.</div>`,
    },
    {
      title: "Worked example — read it like the exam will make you",
      html: `
<pre>ip access-list extended LAB
 10 permit tcp 10.1.1.0 0.0.0.255 any eq 22
 20 deny   ip 10.1.1.0 0.0.0.255 10.2.2.0 0.0.0.255
 30 permit icmp any any
 40 permit tcp any host 10.2.2.80 eq 443</pre>
<p>Questions you should be able to answer instantly:</p>
<ul>
<li>SSH from 10.1.1.5 to 10.2.2.9? → line 10 permits (tcp, source matches, any dest, port 22). <b>Permitted</b> — even though line 20 would deny; line 10 matched first.</li>
<li>HTTP (port 80) from 172.16.0.9 to 10.2.2.80? → no line matches (40 is only 443) → <b>implicit deny</b>.</li>
<li>Ping from 10.1.1.5 to 10.2.2.9? → line 20 denies (icmp is ip) before line 30 permits. <b>Denied.</b></li>
</ul>
<p>That last one is the subtlety to internalize: <b>the keyword <code>ip</code> matches all IP traffic including TCP/UDP/ICMP</b>, and first match always wins.</p>`,
    },
  ],
  lab: {
    title: "Filter a network, watch the counters",
    steps: [
      "Build: PC1, PC2 (192.168.1.0/24) — R1 — server subnet (10.0.0.0/24) with a web server (HTTP+HTTPS on).",
      "Baseline: both PCs can ping and browse the server.",
      "Write an extended named ACL: PC1 may browse (80/443) the server but not ping it; PC2 may ping but not browse; everything else permitted. Apply inbound on R1's LAN interface.",
      "Test all four combinations, then read <code>show access-lists</code> and match each counter to a test you ran.",
      "Add <code>access-class</code> on the VTY lines permitting only PC1's address, and prove PC2 can no longer SSH to R1. Then break something on purpose: put the permit ip any any FIRST and watch every rule below it become dead code.",
    ],
  },
  quiz: [
    { q: "A packet matches line 3 of a 10-line ACL. What happens to lines 4–10?", choices: ["They are still evaluated", "They are skipped — first match wins", "Only deny lines are evaluated", "They apply on the return trip"], answer: 1, explain: "ACL processing stops at the first matching entry." },
    { q: "What happens to a packet that matches no entry in an applied ACL?", choices: ["It is permitted by default", "It is dropped by the implicit deny any", "It is logged and forwarded", "It is buffered"], answer: 1, explain: "Every ACL ends with an invisible deny any. At least one permit is mandatory for any traffic to flow." },
    { q: "The wildcard mask matching exactly the 172.16.20.0/22 network is:", choices: ["0.0.3.255", "0.0.255.255", "255.255.252.0", "0.0.4.255"], answer: 0, explain: "/22 → subnet mask 255.255.252.0 → inverted = 0.0.3.255." },
    { q: "Standard ACLs can filter on:", choices: ["Source and destination IP", "Source IP only", "Ports and protocols", "MAC addresses"], answer: 1, explain: "Standard = source address only. Extended adds protocol, destination and ports." },
    { q: "Best-practice placement for an extended ACL is:", choices: ["Close to the destination", "Close to the source", "Always on VTY lines", "On every interface"], answer: 1, explain: "Extended ACLs are precise — kill the traffic before it travels. Standard ACLs go near the destination." },
    { q: "Which entry permits SSH from anywhere to host 10.1.1.1 only?", choices: ["permit tcp any host 10.1.1.1 eq 22", "permit tcp host 10.1.1.1 any eq 22", "permit udp any host 10.1.1.1 eq 22", "permit ip any 10.1.1.1 eq 22"], answer: 0, explain: "Protocol tcp, source any, destination host 10.1.1.1, destination port eq 22." },
    { q: "An ACL contains: 10 deny ip 10.0.0.0 0.255.255.255 any · 20 permit icmp any any. A ping from 10.4.4.4 is:", choices: ["Permitted by line 20", "Denied by line 10 — 'ip' includes ICMP and matches first", "Permitted — ICMP isn't IP", "Dropped by implicit deny"], answer: 1, explain: "ICMP rides in IP; line 10 matches the source and denies before line 20 is considered." },
    { q: "Which command restricts SSH access to the router itself using ACL 5?", choices: ["ip access-group 5 in on every interface", "access-class 5 in under line vty 0 4", "ssh access-list 5", "ip ssh acl 5"], answer: 1, explain: "access-class on the VTY lines filters management sessions to the device — cleaner than interface ACLs for this job." },
  ],
  cards: [
    { f: "ACL processing rules (two)", b: "Top-down, first match wins · unmatched traffic hits the implicit deny any at the end." },
    { f: "Wildcard mask", b: "Inverted subnet mask: 0 = must match, 1 = don't care. /24→0.0.0.255, host→0.0.0.0, any→255.255.255.255." },
    { f: "Standard ACL — numbers and matching", b: "1–99 (and 1300–1999); matches source IP only. Place near the destination." },
    { f: "Extended ACL — numbers and matching", b: "100–199 (and 2000–2699); protocol + source + destination + ports. Place near the source." },
    { f: "Apply an ACL to an interface / to VTY", b: "ip access-group NAME in|out · access-class N in (VTY)" },
    { f: "'eq 443' placed after the destination address means…", b: "Destination port 443. Port operators bind to the address they follow." },
    { f: "Does 'deny ip' block ICMP too?", b: "Yes — 'ip' matches all IP traffic (TCP, UDP, ICMP…). A later 'permit icmp' never gets evaluated." },
    { f: "Why did an entry get 0 matches while its traffic was clearly blocked?", b: "An earlier line matched first — check order with show access-lists (hit counters)." },
    { f: "host and any keywords", b: "host X = X 0.0.0.0 · any = 0.0.0.0 255.255.255.255" },
    { f: "One-per rule", b: "One ACL per interface, per direction, per protocol." },
  ],
});
