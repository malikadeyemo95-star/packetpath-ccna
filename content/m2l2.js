window.CCNA_REGISTER({
  id: "2.2",
  title: "Subnetting I — the method",
  objectives: [
    "Explain why networks are subnetted",
    "Use the block-size method to solve any subnet question fast",
    "Find network, broadcast, and usable range for any address/prefix",
    "Convert fluently between prefix length and dotted mask",
  ],
  sections: [
    {
      title: "Why subnet at all",
      html: `
<p>Given 10.0.0.0/8 you have one network with 16.7 million hosts — one gigantic broadcast domain, no structure, no security boundaries. <b>Subnetting borrows host bits to create more, smaller networks</b> inside the block you own.</p>
<p>Each borrowed bit doubles the number of subnets and halves their size:</p>
<pre>192.168.1.0/24                    1 network, 254 hosts
192.168.1.0/25, .128/25           2 subnets, 126 hosts each
192.168.1.0/26, .64, .128, .192   4 subnets, 62 hosts each</pre>
<p>Two formulas run everything:</p>
<ul>
<li><b>Subnets created</b> = 2<sup>borrowed bits</sup></li>
<li><b>Usable hosts</b> = 2<sup>remaining host bits</sup> − 2</li>
</ul>`,
    },
    {
      title: "The mask ladder — know it cold",
      html: `
<p>Every prefix maps to a mask. The last non-255 octet always comes from this ladder (fill ones from the left):</p>
<table>
<tr><th>Ones in the octet</th><td>1</td><td>2</td><td>3</td><td>4</td><td>5</td><td>6</td><td>7</td><td>8</td></tr>
<tr><th>Mask value</th><td>128</td><td>192</td><td>224</td><td>240</td><td>248</td><td>252</td><td>254</td><td>255</td></tr>
<tr><th>Block size (256−value)</th><td>128</td><td>64</td><td>32</td><td>16</td><td>8</td><td>4</td><td>2</td><td>1</td></tr>
</table>
<p>Examples: /26 = 24 + 2 → <code>255.255.255.192</code>. /21 = 16 + 5 → third octet gets 5 ones → <code>255.255.248.0</code>. /29 → <code>255.255.255.248</code>.</p>
<p>The <b>block size</b> (256 minus the interesting mask octet) is the spacing between consecutive subnets — the single most useful number in subnetting.</p>`,
    },
    {
      title: "The 4-step recipe",
      html: `
<p>For any question "host X.X.X.X/nn — find the subnet":</p>
<ol>
<li><b>Find the interesting octet</b> — the one where the mask isn't 255 or 0.</li>
<li><b>Block size</b> = 256 − mask value in that octet.</li>
<li><b>Network address</b>: count up from 0 in block-size steps in the interesting octet; the network is the last step ≤ the address.</li>
<li><b>Broadcast</b> = next network − 1. Usable range = network+1 through broadcast−1.</li>
</ol>
<h3>Worked example 1 — 172.16.99.200/20</h3>
<pre>/20 → mask 255.255.240.0 → interesting octet = 3rd
block size = 256 − 240 = 16 → subnets: 0, 16, 32 … 96, 112 …
99 falls in the 96 block:
  network   172.16.96.0
  next net  172.16.112.0
  broadcast 172.16.111.255
  usable    172.16.96.1 – 172.16.111.254   (2^12−2 = 4094 hosts)</pre>
<h3>Worked example 2 — 192.168.10.77/27</h3>
<pre>/27 → 255.255.255.224 → block = 32 → 0, 32, 64, 96 …
77 falls in the 64 block:
  network 192.168.10.64  broadcast 192.168.10.95
  usable  .65 – .94   (30 hosts)</pre>
<div class="tip">When the interesting octet isn't the last one, everything to its right runs the full 0–255. That's why 172.16.111.<b>255</b> above is the broadcast — octet 4 is all host bits.</div>`,
    },
    {
      title: "The reference table & speed habits",
      html: `
<p>For the last octet (the most common case) — worth writing on your whiteboard at the exam:</p>
<table>
<tr><th>Prefix</th><th>Mask ends</th><th>Block</th><th>Hosts</th></tr>
<tr><td>/25</td><td>.128</td><td>128</td><td>126</td></tr>
<tr><td>/26</td><td>.192</td><td>64</td><td>62</td></tr>
<tr><td>/27</td><td>.224</td><td>32</td><td>30</td></tr>
<tr><td>/28</td><td>.240</td><td>16</td><td>14</td></tr>
<tr><td>/29</td><td>.248</td><td>8</td><td>6</td></tr>
<tr><td>/30</td><td>.252</td><td>4</td><td>2</td></tr>
<tr><td>/31</td><td>.254</td><td>2</td><td>2*</td></tr>
</table>
<p>* /30 is the classic two-host subnet for router-to-router links; modern kit also supports /31 (no network/broadcast reserved, both addresses usable) for point-to-point links — the exam may mention it.</p>
<p>Speed habits that make you exam-fast:</p>
<ul>
<li>See a prefix → say the block size out loud before anything else.</li>
<li>Check suspicious answers: a <i>network</i> address is always a multiple of the block size; a <i>broadcast</i> is always one less than one.</li>
<li>Head to the <b>Practice tab</b> in this app — the trainer generates unlimited questions with worked solutions. Target: 30 seconds each.</li>
</ul>
<div class="gotcha">"How many hosts" questions: read carefully whether they ask <i>addresses</i> (2^h) or <i>usable hosts</i> (2^h − 2). Both appear as answer choices, always.</div>`,
    },
  ],
  lab: {
    title: "Prove your math with pings",
    steps: [
      "Work out on paper: for 192.168.50.0/26, list all four subnets, and each one's broadcast and usable range.",
      "In Packet Tracer: one router, two switches. Put PC1 and PC2 on switch A with addresses from subnet 192.168.50.0/26, PC3 on switch B from 192.168.50.64/26. Router G0/0 = .1/26 (subnet 0), G0/1 = .65/26 (subnet 64).",
      "Ping PC1→PC2 (same subnet, works via switch) and PC1→PC3 (crosses the router — set gateways first!).",
      "Now deliberately mis-address PC2 as 192.168.50.70/26 (wrong subnet for its LAN) and watch the ping fail. Explain exactly why using the 4-step recipe.",
      "Drill: open this app's Practice tab → 'Analyze a subnet' and do 10 questions.",
    ],
  },
  quiz: [
    { q: "What is the block size of a /28 subnet?", choices: ["8", "14", "16", "32"], answer: 2, explain: "/28 → mask .240 → 256−240 = 16. (Usable hosts = 14, but block size = 16.)" },
    { q: "Host 10.1.37.90/27 — what is its network address?", choices: ["10.1.37.64", "10.1.37.80", "10.1.37.96", "10.1.37.0"], answer: 0, explain: "/27 block = 32 → 0, 32, 64, 96. 90 falls in the 64 block → network 10.1.37.64, broadcast .95." },
    { q: "What is the broadcast address of 172.16.32.0/19?", choices: ["172.16.32.255", "172.16.63.255", "172.16.47.255", "172.16.39.255"], answer: 1, explain: "/19 → third octet mask 224, block 32 → next subnet 172.16.64.0 → broadcast 172.16.63.255." },
    { q: "Which mask corresponds to /21?", choices: ["255.255.240.0", "255.255.248.0", "255.255.252.0", "255.255.255.248"], answer: 1, explain: "/21 = 16 ones + 5 in the third octet → 248 → 255.255.248.0." },
    { q: "How many usable hosts does a /29 provide?", choices: ["8", "6", "4", "14"], answer: 1, explain: "3 host bits → 2^3 − 2 = 6 usable." },
    { q: "You subnet 192.168.1.0/24 into /26 networks. How many subnets do you get?", choices: ["2", "4", "8", "64"], answer: 1, explain: "Borrowed bits = 26 − 24 = 2 → 2^2 = 4 subnets of 62 hosts each." },
    { q: "Which of these is a valid usable host address in 10.10.10.128/26?", choices: ["10.10.10.128", "10.10.10.191", "10.10.10.190", "10.10.10.192"], answer: 2, explain: ".128 is the network, .191 the broadcast, .192 the next subnet. Usable = .129–.190." },
    { q: "The traditional subnet for a point-to-point router link that wastes the fewest addresses is:", choices: ["/24", "/29", "/30", "/32"], answer: 2, explain: "A /30 provides exactly 2 usable addresses. (/31 is the modern zero-waste option; /32 is a single host route.)" },
  ],
  cards: [
    { f: "Block size formula", b: "256 − (mask value in the interesting octet). It's the spacing between subnets." },
    { f: "Mask ladder (1–8 ones in an octet)", b: "128, 192, 224, 240, 248, 252, 254, 255" },
    { f: "/26 — mask, block, hosts", b: "255.255.255.192 · block 64 · 62 usable hosts" },
    { f: "/27 — mask, block, hosts", b: "255.255.255.224 · block 32 · 30 usable hosts" },
    { f: "/28 — mask, block, hosts", b: "255.255.255.240 · block 16 · 14 usable hosts" },
    { f: "/29 and /30 — hosts", b: "/29: 6 usable · /30: 2 usable (classic point-to-point link)" },
    { f: "Subnets created by borrowing b bits", b: "2^b subnets" },
    { f: "4-step subnet recipe", b: "1) find interesting octet 2) block = 256−mask 3) count blocks to find network 4) broadcast = next network −1" },
    { f: "/20 — mask and hosts", b: "255.255.240.0 · 4094 usable hosts (12 host bits)" },
    { f: "Quick validity check for a 'network address' answer", b: "It must be a multiple of the block size in the interesting octet (with all lower octets 0)." },
  ],
});
