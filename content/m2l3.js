window.CCNA_REGISTER({
  id: "2.3",
  title: "Subnetting II — VLSM & design",
  objectives: [
    "Size a subnet for a required host count",
    "Carve one block into different-sized subnets with VLSM",
    "Summarize routes and spot summarization errors",
    "Solve 'which subnet fits' design questions under time pressure",
  ],
  sections: [
    {
      title: "Designing from requirements",
      html: `
<p>Real questions run backwards: not "analyze this subnet" but "the sales VLAN needs <b>60 hosts</b> — what prefix?" The procedure:</p>
<ol>
<li>Find host bits: smallest h with 2<sup>h</sup> − 2 ≥ hosts needed.</li>
<li>Prefix = 32 − h.</li>
</ol>
<pre>60 hosts  → 2^6−2 = 62 ≥ 60  → h=6 → /26
100 hosts → 2^7−2 = 126      → /25
500 hosts → 2^9−2 = 510      → /23
2 hosts   → /30 (router link)</pre>
<div class="gotcha">The trap: needing exactly a power of two. 30 hosts fits /27 (30 usable) — but <b>32 hosts does not fit /27</b>; you need /26. Always compute 2^h − 2, not 2^h.</div>`,
    },
    {
      title: "VLSM — different sizes from one block",
      html: `
<p><b>Variable Length Subnet Masking</b> just means using different prefix lengths within one address block, so big LANs get big subnets and router links get /30s — no waste.</p>
<p>The one rule that prevents disasters: <b>allocate the largest subnets first</b>, from the start of the block, and keep each subnet aligned to its own block size.</p>
<h3>Worked design — carve 192.168.20.0/24 for:</h3>
<pre>Engineering  100 hosts → /25
Sales         50 hosts → /26
Guests        20 hosts → /27
2 WAN links    2 hosts → /30 each

Largest first:
Engineering  192.168.20.0/25     .0   – .127
Sales        192.168.20.128/26   .128 – .191
Guests       192.168.20.192/27   .192 – .223
WAN1         192.168.20.224/30   .224 – .227
WAN2         192.168.20.228/30   .228 – .231
free         192.168.20.232 – .255</pre>
<figure class="fig">
<svg viewBox="0 0 640 110" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="VLSM allocation bar">
  <g font-size="11">
    <rect x="10" y="30" width="310" height="40" fill="var(--accent)" opacity="0.75"/><text x="165" y="55" text-anchor="middle" fill="var(--accent-ink)" font-weight="bold">Engineering /25</text>
    <rect x="320" y="30" width="155" height="40" fill="var(--good)" opacity="0.75"/><text x="397" y="55" text-anchor="middle" fill="#06281c" font-weight="bold">Sales /26</text>
    <rect x="475" y="30" width="78" height="40" fill="var(--warn)" opacity="0.8"/><text x="514" y="55" text-anchor="middle" fill="#3a2b03" font-weight="bold">Guests /27</text>
    <rect x="553" y="30" width="20" height="40" fill="var(--bad)" opacity="0.8"/>
    <rect x="575" y="30" width="20" height="40" fill="var(--bad)" opacity="0.6"/>
    <rect x="597" y="30" width="33" height="40" fill="var(--bg-raise-2)" stroke="var(--line)"/>
    <text x="563" y="88" text-anchor="middle" fill="var(--text-dim)">/30s</text>
    <text x="613" y="88" text-anchor="middle" fill="var(--text-dim)">free</text>
    <text x="10" y="20" fill="var(--text-dim)">.0</text><text x="620" y="20" text-anchor="end" fill="var(--text-dim)">.255</text>
  </g>
</svg>
<figcaption>One /24 carved by VLSM — largest allocations first, no overlaps, room to grow.</figcaption>
</figure>
<p>Why largest-first? A /25 must start at .0 or .128 (multiples of its 128 block). If you'd placed the /30s first at .0, the /25 could no longer fit cleanly — fragmentation.</p>`,
    },
    {
      title: "Summarization — the reverse operation",
      html: `
<p><b>Route summarization</b> combines many subnets into one shorter-prefix advertisement, keeping routing tables small. To summarize, find the bits all networks share:</p>
<pre>172.16.8.0/24   00001000
172.16.9.0/24   00001001
172.16.10.0/24  00001010
172.16.11.0/24  00001011
                └ share first 6 bits of octet 3 ┘
Summary: 172.16.8.0/22   (covers .8 – .11)</pre>
<p>Quick method for aligned blocks: 4 consecutive /24s = /22 (each halving of prefix doubles coverage: /23 covers 2, /22 covers 4, /21 covers 8).</p>
<div class="tip">Verify a summary covers the right range: 172.16.8.0/22 → block size 4 in octet 3 → covers 8, 9, 10, 11. If the question's subnets were .8–.12, a /22 misses .12 — you'd need /21 (covers 8–15, over-covering). Watch for both under- and over-coverage in answers.</div>`,
    },
    {
      title: "Exam-day playbook",
      html: `
<p>Every subnetting question is one of five shapes. Recognize the shape, run the recipe:</p>
<table>
<tr><th>Question shape</th><th>Recipe</th></tr>
<tr><td>"What network/broadcast is X in?"</td><td>Block size → count blocks (lesson 2.2)</td></tr>
<tr><td>"How many subnets / hosts?"</td><td>2^borrowed and 2^host−2</td></tr>
<tr><td>"Need N hosts, which prefix?"</td><td>Smallest h: 2^h−2 ≥ N → /32−h</td></tr>
<tr><td>"Are these two hosts in the same subnet?"</td><td>Find each one's network address; compare</td></tr>
<tr><td>"Which summary covers these?"</td><td>Common leading bits; verify range</td></tr>
</table>
<p>Timing plan: these are free marks <i>if</i> they take you ≤60 seconds each. Drill in the Practice tab daily until then. Write the mask ladder and powers of two on your wipeboard the minute the exam starts — then you'll never re-derive them under stress.</p>`,
    },
  ],
  lab: {
    title: "Build the VLSM design for real",
    steps: [
      "Recreate this lesson's worked design: one router (use a 2911; add switches as needed), with G0/0 = Engineering (192.168.20.1/25), G0/1 = Sales (192.168.20.129/26), G0/2 = Guests (192.168.20.193/27).",
      "Put one PC in each subnet with a correct address, mask, and gateway. Note each interface's different mask — that's VLSM.",
      "Ping across all three subnets. Then check <code>show ip route</code> on the router: three connected networks with three different prefixes.",
      "Deliberately give the Sales PC the Guests mask (/27) and observe what breaks and what still works. Explain it.",
      "Paper drill: carve 10.0.0.0/22 for 400, 200, 100 and 50 hosts plus three /30 WAN links. Check totals fit.",
    ],
  },
  quiz: [
    { q: "A department needs 45 hosts. What is the longest prefix that accommodates it?", choices: ["/25", "/26", "/27", "/28"], answer: 1, explain: "2^6−2 = 62 ≥ 45; a /27 only gives 30. Longest prefix = smallest sufficient subnet = /26." },
    { q: "You need subnets for 120 hosts. Which prefix wastes the fewest addresses?", choices: ["/24", "/25", "/26", "/23"], answer: 1, explain: "/25 = 126 usable ≥ 120. /24 would waste more; /26 (62) is too small." },
    { q: "In VLSM design, why allocate the largest subnets first?", choices: ["Routers process them faster", "Subnets must align to their block size, and small ones first cause fragmentation", "It reduces broadcast traffic", "IOS requires it"], answer: 1, explain: "Each subnet must start on a multiple of its own size. Placing small subnets early can leave no aligned space for large ones." },
    { q: "What single route summarizes 10.1.4.0/24 through 10.1.7.0/24?", choices: ["10.1.4.0/23", "10.1.4.0/22", "10.1.0.0/21", "10.1.4.0/24"], answer: 1, explain: "Four consecutive /24s starting at a multiple of 4 (.4) → /22 covers .4–.7 exactly." },
    { q: "Exactly 32 hosts must fit in one subnet. Which prefix works?", choices: ["/27", "/26", "/28", "/25 only"], answer: 1, explain: "A /27 has only 30 usable (2^5−2). 32 hosts need 2^6−2 = 62 → /26. The power-of-two trap." },
    { q: "Which subnet can NOT start at 192.168.5.96?", choices: ["/27", "/28", "/26", "/30"], answer: 2, explain: "A /26 (block 64) must start at 0, 64, 128, 192. 96 is a multiple of 32, 16 and 4 — valid for /27, /28 and /30 but not /26." },
    { q: "The summary 172.20.16.0/21 covers which range of third octets?", choices: ["16–23", "16–31", "16–19", "0–21"], answer: 0, explain: "/21 → block size 8 in octet 3 → covers 16 through 23." },
    { q: "Two point-to-point WAN links must be addressed from 10.9.9.0/29 with zero waste. Which plan works?", choices: ["Two /30s: 10.9.9.0/30 and 10.9.9.4/30", "One /29 shared by both links", "Two /31s and a spare /30", "It cannot be done"], answer: 0, explain: "A /29 splits exactly into two /30s (.0 and .4), each providing the 2 addresses a link needs." },
  ],
  cards: [
    { f: "Prefix for N hosts — procedure", b: "Smallest h where 2^h − 2 ≥ N, then prefix = 32 − h." },
    { f: "VLSM", b: "Using different prefix lengths within one block so each subnet matches its host count. Allocate largest first." },
    { f: "Hosts: /25, /26, /27, /28", b: "126 · 62 · 30 · 14" },
    { f: "Why largest-first in VLSM?", b: "Subnets must start on multiples of their block size; small early allocations fragment the space." },
    { f: "Summarize 4 consecutive /24s", b: "One /22 (if the first octet-3 value is a multiple of 4)." },
    { f: "Each 1-bit shorter prefix covers…", b: "Twice the address space: /23=2 /24s, /22=4, /21=8, /20=16." },
    { f: "Route summarization — why", b: "Fewer routing-table entries, smaller updates, contains instability from flapping subnets." },
    { f: "Classic power-of-two trap", b: "Exactly 2^n hosts do NOT fit in the subnet with n host bits — the −2 eats two addresses. 32 hosts → /26, not /27." },
    { f: "/23 — mask and hosts", b: "255.255.254.0 · 510 usable hosts" },
    { f: "Valid start check for subnet X/p", b: "The interesting octet must be a multiple of the block size (256 − mask octet)." },
  ],
});
