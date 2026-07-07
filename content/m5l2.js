window.CCNA_REGISTER({
  id: "5.2",
  title: "NAT",
  objectives: [
    "Explain why NAT exists and define inside local/global addresses",
    "Configure static NAT, dynamic NAT and PAT (overload)",
    "Read show ip nat translations fluently",
    "Choose the right NAT flavor for a scenario",
  ],
  sections: [
    {
      title: "Why NAT, and the four address terms",
      html: `
<p>Private addresses (10.x, 172.16–31.x, 192.168.x) can't be routed on the internet. <b>NAT</b> (Network Address Translation) rewrites packet addresses at the border router so private hosts can use public addresses they don't own — and it lets one public IP serve a whole office.</p>
<p>Cisco's four terms — the exam <i>will</i> test these. Parse them backwards: the second word is <b>where you're standing when you see it</b>, the first is <b>whose address it is</b>:</p>
<table>
<tr><th>Term</th><th>Meaning</th><th>Example</th></tr>
<tr><td><b>Inside local</b></td><td>The inside host's address, as seen inside</td><td>192.168.1.10</td></tr>
<tr><td><b>Inside global</b></td><td>The inside host's address, as seen from the internet (translated)</td><td>203.0.113.5</td></tr>
<tr><td><b>Outside global</b></td><td>The external host's real address</td><td>8.8.8.8</td></tr>
<tr><td>Outside local</td><td>The external host as seen inside (usually identical)</td><td>8.8.8.8</td></tr>
</table>
<figure class="fig">
<svg viewBox="0 0 660 130" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="NAT translation">
  <g font-size="11">
    <rect x="15" y="45" width="110" height="44" rx="8" fill="var(--bg-raise-2)" stroke="var(--line)"/><text x="70" y="64" text-anchor="middle" fill="var(--text)">PC</text><text x="70" y="80" text-anchor="middle" fill="var(--text-dim)" font-size="10">192.168.1.10</text>
    <rect x="255" y="40" width="130" height="54" rx="8" fill="var(--bg-raise-2)" stroke="var(--warn)" stroke-width="2"/><text x="320" y="62" text-anchor="middle" fill="var(--text)">R1 · NAT</text><text x="320" y="80" text-anchor="middle" fill="var(--warn)" font-size="10">rewrites source</text>
    <ellipse cx="560" cy="67" rx="75" ry="42" fill="var(--bg-raise-2)" stroke="var(--line)"/><text x="560" y="72" text-anchor="middle" fill="var(--text)">Internet</text>
    <line x1="125" y1="67" x2="255" y2="67" stroke="var(--accent)" stroke-width="2"/>
    <line x1="385" y1="67" x2="485" y2="67" stroke="var(--good)" stroke-width="2"/>
    <text x="190" y="58" text-anchor="middle" fill="var(--accent)" font-size="10">src 192.168.1.10</text>
    <text x="435" y="58" text-anchor="middle" fill="var(--good)" font-size="10">src 203.0.113.5</text>
  </g>
</svg>
<figcaption>Inside local 192.168.1.10 becomes inside global 203.0.113.5 as it crosses the NAT border.</figcaption>
</figure>`,
    },
    {
      title: "Static & dynamic NAT",
      html: `
<p><b>Static NAT</b>: one-to-one, permanent. Use it for servers that must be reachable <i>from</i> the internet:</p>
<pre><span class="p">R1(config)#</span> <span class="k">ip nat inside source static 192.168.1.100 203.0.113.10</span>
<span class="p">R1(config)#</span> <span class="k">interface g0/0</span>
<span class="p">R1(config-if)#</span> <span class="k">ip nat inside</span>     <span class="c">! LAN side</span>
<span class="p">R1(config)#</span> <span class="k">interface g0/1</span>
<span class="p">R1(config-if)#</span> <span class="k">ip nat outside</span>    <span class="c">! internet side</span></pre>
<p>Marking interfaces <code>inside</code>/<code>outside</code> is mandatory for <i>every</i> NAT flavor — and forgetting it is the #1 NAT lab bug.</p>
<p><b>Dynamic NAT</b>: a pool of public addresses leased one-to-one, first-come-first-served. An ACL defines <i>who</i> gets translated:</p>
<pre><span class="p">R1(config)#</span> <span class="k">access-list 1 permit 192.168.1.0 0.0.0.255</span>
<span class="p">R1(config)#</span> <span class="k">ip nat pool PUBLIC 203.0.113.5 203.0.113.9 netmask 255.255.255.0</span>
<span class="p">R1(config)#</span> <span class="k">ip nat inside source list 1 pool PUBLIC</span></pre>
<p>Five pool addresses = five simultaneous hosts; the sixth waits for a translation to age out. That limitation is why almost nobody runs plain dynamic NAT.</p>`,
    },
    {
      title: "PAT — the one everyone actually uses",
      html: `
<p><b>PAT</b> (Port Address Translation, "NAT overload") multiplexes <b>thousands of hosts onto one public IP</b> by translating ports as well as addresses. Each flow gets a unique source port on the public side; the router's translation table maps them back:</p>
<pre>inside               outside
192.168.1.10:51000 → 203.0.113.5:51000
192.168.1.11:51000 → 203.0.113.5:51001   <span class="c">! port collision resolved by NAT</span></pre>
<pre><span class="c">! PAT onto the interface's own address — the home-router config:</span>
<span class="p">R1(config)#</span> <span class="k">access-list 1 permit 192.168.1.0 0.0.0.255</span>
<span class="p">R1(config)#</span> <span class="k">ip nat inside source list 1 interface g0/1 overload</span>
<span class="c">! (plus ip nat inside / ip nat outside on the interfaces)</span></pre>
<p>Verification:</p>
<pre><span class="p">R1#</span> <span class="k">show ip nat translations</span>
Pro  Inside global       Inside local        Outside local     Outside global
tcp  203.0.113.5:51000   192.168.1.10:51000  8.8.8.8:443       8.8.8.8:443
<span class="p">R1#</span> <span class="k">show ip nat statistics</span>       <span class="c">! hits, misses, inside/outside interfaces</span>
<span class="p">R1#</span> <span class="k">clear ip nat translation *</span></pre>
<div class="tip">Flavor-choosing questions: "server must be reachable from outside" → static. "Many users share one public IP" → PAT/overload. "The keyword <b>overload</b>" is what makes a config PAT — its absence in an answer choice is the trap.</div>
<div class="gotcha">NAT breaks the "IP addresses never change end-to-end" rule from Module 1 — deliberately, at one controlled point. Also note PAT's side effect: outside hosts can't initiate connections in (no translation exists yet), which acts as accidental security.</div>`,
    },
  ],
  lab: {
    title: "PAT your LAN onto one address",
    steps: [
      "Build: 2 PCs → switch → R1 → 'ISP' router → a server (with HTTP enabled) at 8.8.8.8. Give R1's outside interface 203.0.113.5/30; ISP side .6. Add a default route on R1 to the ISP. Do NOT add any route for 192.168.1.0/24 on the ISP router — the internet can't route private addresses, that's the point.",
      "Confirm a PC ping to 8.8.8.8 fails (the reply has nowhere to go).",
      "Configure PAT: ACL 1 for 192.168.1.0/24, overload onto G0/1, and mark inside/outside interfaces.",
      "Ping and browse to 8.8.8.8 from both PCs, then read <code>show ip nat translations</code> — find each PC's flow and identify inside local vs inside global.",
      "Add a static NAT for a LAN server (192.168.1.100 → 203.0.113.5's spare pool address or a second public IP) and reach it from the ISP-side server to prove inbound access works only with static NAT.",
    ],
  },
  quiz: [
    { q: "A PC at 192.168.1.10 appears on the internet as 203.0.113.5. From Cisco's NAT vocabulary, 203.0.113.5 is the:", choices: ["Inside local", "Inside global", "Outside local", "Outside global"], answer: 1, explain: "It's the inside host's address as seen globally (outside) — inside global." },
    { q: "Which NAT type allows internet users to initiate connections to an internal server?", choices: ["Dynamic NAT", "PAT", "Static NAT", "Any of them"], answer: 2, explain: "Static NAT's permanent one-to-one mapping exists before any traffic — so inbound connections can be delivered. PAT mappings exist only after an inside host initiates." },
    { q: "What single keyword turns a dynamic NAT configuration into PAT?", choices: ["pat", "overload", "ports", "multiplex"], answer: 1, explain: "'overload' enables port translation — many inside hosts per global address." },
    { q: "Which pair of commands is required on interfaces for ANY NAT to function?", choices: ["ip nat enable on both", "ip nat inside on the LAN interface and ip nat outside on the internet interface", "ip nat source and ip nat destination", "No interface commands are needed"], answer: 1, explain: "NAT only translates traffic crossing from a designated inside interface to a designated outside one." },
    { q: "In dynamic NAT, what defines which internal hosts are eligible for translation?", choices: ["The NAT pool", "An access list referenced by the ip nat inside source command", "The routing table", "DHCP bindings"], answer: 1, explain: "The ACL selects the traffic; the pool provides the addresses." },
    { q: "How does PAT distinguish return traffic for two inside hosts using one public IP?", choices: ["By MAC address", "By unique translated source port numbers", "By TTL", "It cannot — collisions are dropped"], answer: 1, explain: "Each flow gets a unique public-side port; the translation table maps ports back to the right inside host." },
    { q: "A dynamic NAT pool of 4 addresses serves 10 hosts. Host #5 tries to reach the internet while 4 translations are active. Result:", choices: ["It shares an address via ports", "Its packets are dropped until a translation ages out", "The router creates a fifth address", "The oldest translation is instantly replaced"], answer: 1, explain: "Plain dynamic NAT is one-to-one; with the pool exhausted, new translations fail. (PAT would solve this.)" },
    { q: "Which command displays current NAT mappings?", choices: ["show nat all", "show ip nat translations", "show running-config nat", "show ip nat bindings"], answer: 1, explain: "show ip nat translations lists protocol, inside global/local and outside pairs." },
  ],
  cards: [
    { f: "Inside local vs inside global", b: "Inside local: the private address inside. Inside global: the same host's translated public address. (First word = whose; second = where seen.)" },
    { f: "Static NAT — use case", b: "Permanent 1:1 mapping; required for servers that must accept inbound connections from outside." },
    { f: "PAT / overload", b: "Many hosts share one public IP; flows distinguished by translated source ports. The 'overload' keyword." },
    { f: "PAT-to-interface config (one line)", b: "ip nat inside source list 1 interface g0/1 overload (+ inside/outside marks + ACL 1)." },
    { f: "The two interface commands NAT always needs", b: "ip nat inside (LAN side) and ip nat outside (internet side)." },
    { f: "Dynamic NAT's limitation", b: "One-to-one from a finite pool — pool exhausted means new hosts wait/fail. PAT removes the limit." },
    { f: "Verify / clear NAT", b: "show ip nat translations · show ip nat statistics · clear ip nat translation *" },
    { f: "Why can't outside hosts initiate through PAT?", b: "No translation-table entry exists until the inside host initiates — inbound packets have no mapping." },
    { f: "What role does the ACL play in dynamic NAT/PAT?", b: "Selects which inside source addresses are translated." },
    { f: "NAT's relationship to RFC 1918", b: "Private ranges aren't internet-routable; NAT at the border makes them usable for internet access." },
  ],
});
