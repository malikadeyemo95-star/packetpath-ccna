window.CCNA_REGISTER({
  id: "2.1",
  title: "IPv4 addressing",
  objectives: [
    "Convert between binary and decimal octets confidently",
    "Explain the network/host split and what the mask does",
    "Identify address classes and the private (RFC 1918) ranges",
    "Recognize special addresses: loopback, broadcast, APIPA, multicast",
  ],
  sections: [
    {
      title: "Binary first — 20 minutes that pay for the whole exam",
      html: `
<p>An IPv4 address is <b>32 bits</b>, shown as four decimal <b>octets</b>: <code>192.168.1.10</code>. Every subnetting skill reduces to reading one octet in binary, so nail the bit values now:</p>
<table>
<tr><th>Bit</th><td>128</td><td>64</td><td>32</td><td>16</td><td>8</td><td>4</td><td>2</td><td>1</td></tr>
<tr><th>Example: 192</th><td>1</td><td>1</td><td>0</td><td>0</td><td>0</td><td>0</td><td>0</td><td>0</td></tr>
<tr><th>Example: 173</th><td>1</td><td>0</td><td>1</td><td>0</td><td>1</td><td>1</td><td>0</td><td>1</td></tr>
</table>
<p>To convert decimal → binary, subtract from the left: 173 → take 128 (45 left) → skip 64 → take 32 (13 left) → skip 16 → take 8 (5) → take 4 (1) → skip 2 → take 1 → <code>10101101</code>.</p>
<p>Milestones worth memorizing because they recur constantly: 128, 192, 224, 240, 248, 252, 254, 255 — the values you get filling ones from the left. And powers of two up to 4096: 2, 4, 8, 16, 32, 64, 128, 256, 512, 1024, 2048, 4096.</p>`,
    },
    {
      title: "Network vs host — what the mask means",
      html: `
<p>Every address has two parts: the <b>network portion</b> (which network) and the <b>host portion</b> (which device on it). The <b>subnet mask</b> draws the line: mask bits set to 1 mark network, 0 marks host.</p>
<pre>Address  192.168.1.10   11000000.10101000.00000001.00001010
Mask     255.255.255.0  11111111.11111111.11111111.00000000
                        └────── network ─────────┘└─ host ─┘</pre>
<p>Two notations, same thing: <code>255.255.255.0</code> = <code>/24</code> (24 one-bits). A host ANDs address and mask to get its network: here <code>192.168.1.0/24</code>.</p>
<p>Every network reserves two addresses:</p>
<ul>
<li><b>Network address</b> — host bits all 0 (<code>192.168.1.0</code>): names the network itself.</li>
<li><b>Broadcast address</b> — host bits all 1 (<code>192.168.1.255</code>): reaches every host on it.</li>
</ul>
<p>So usable hosts = 2<sup>host bits</sup> − 2. A /24 has 2<sup>8</sup> − 2 = <b>254 usable</b> addresses.</p>
<div class="tip">The rule hosts live by: same network → deliver directly (ARP for the target). Different network → send to the default gateway. Everything in routing builds on this single comparison.</div>`,
    },
    {
      title: "Classes and the private ranges",
      html: `
<p>Historically addresses came in <b>classes</b> determined by the first octet — obsolete for allocation (we use classless CIDR now) but still exam vocabulary:</p>
<table>
<tr><th>Class</th><th>First octet</th><th>Default mask</th><th>Note</th></tr>
<tr><td>A</td><td>1–126</td><td>/8 (255.0.0.0)</td><td>127 is reserved for loopback</td></tr>
<tr><td>B</td><td>128–191</td><td>/16 (255.255.0.0)</td><td></td></tr>
<tr><td>C</td><td>192–223</td><td>/24 (255.255.255.0)</td><td></td></tr>
<tr><td>D</td><td>224–239</td><td>—</td><td>Multicast</td></tr>
<tr><td>E</td><td>240–255</td><td>—</td><td>Experimental</td></tr>
</table>
<p><b>RFC 1918 private ranges</b> — usable by anyone internally, never routed on the internet (NAT translates them at the edge, lesson 5.2):</p>
<ul>
<li><code>10.0.0.0/8</code> — 10.0.0.0 to 10.255.255.255</li>
<li><code>172.16.0.0/12</code> — 172.16.0.0 to 172.31.255.255</li>
<li><code>192.168.0.0/16</code> — 192.168.0.0 to 192.168.255.255</li>
</ul>
<div class="gotcha">The tricky one is <code>172.16.0.0/12</code>: only 172.<b>16</b> through 172.<b>31</b> are private. 172.32.5.1 is a public address — a favorite trap.</div>`,
    },
    {
      title: "Special addresses you must recognize on sight",
      html: `
<table>
<tr><th>Address</th><th>Meaning</th></tr>
<tr><td><code>127.0.0.1</code> (whole 127/8)</td><td>Loopback — "this machine". Pinging it tests your own IP stack.</td></tr>
<tr><td><code>255.255.255.255</code></td><td>Limited broadcast — all hosts on the local LAN (used by DHCP discovery).</td></tr>
<tr><td><code>169.254.x.x</code></td><td>APIPA / link-local — a host self-assigns this when <b>DHCP fails</b>. Seeing it = "couldn't reach a DHCP server".</td></tr>
<tr><td><code>224.x.x.x–239.x.x.x</code></td><td>Multicast groups — one sender, many subscribed receivers (OSPF uses 224.0.0.5/6).</td></tr>
<tr><td><code>0.0.0.0</code></td><td>"No/any address" — also how the default route is written (0.0.0.0/0).</td></tr>
</table>
<p>And the three delivery types: <b>unicast</b> (one-to-one), <b>broadcast</b> (one-to-all on the LAN — doesn't cross routers), <b>multicast</b> (one-to-subscribed-many).</p>
<div class="tip">"A user's PC has 169.254.10.7 and can't reach anything" — the answer is always DHCP failure, not a routing problem.</div>`,
    },
  ],
  lab: {
    title: "Addressing detective work",
    steps: [
      "Build 2 PCs on a switch. Set PC1 to 192.168.1.10/24 and PC2 to 192.168.2.10/24 (different network, same LAN!). Ping — it fails. Explain why before moving on: PC1 knows 192.168.2.10 is off-net and has no gateway to send it to.",
      "Fix PC2 to 192.168.1.20/24 and confirm ping succeeds.",
      "Set PC1's IP to DHCP with no DHCP server present. Run <code>ipconfig</code> — observe the 169.254.x.x APIPA address.",
      "On any PC, <code>ping 127.0.0.1</code> — loopback works even with the cable removed. Try it.",
      "Set PC1 to 10.5.5.5/8 and PC2 to 10.200.1.1/8 — ping works: both are in the single giant 10.0.0.0/8 network. Now change PC2's mask to /24 and watch it break one direction. Think through which host believes they're on different networks.",
    ],
  },
  quiz: [
    { q: "What is 10101100 in decimal?", choices: ["172", "168", "180", "164"], answer: 0, explain: "128+32+8+4 = 172. (This is the first octet of 172.16.0.0 — worth recognizing.)" },
    { q: "How many usable host addresses are in a /24 network?", choices: ["256", "255", "254", "252"], answer: 2, explain: "8 host bits → 2^8 = 256 total, minus network and broadcast = 254." },
    { q: "Which address is in a private (RFC 1918) range?", choices: ["172.32.1.1", "192.169.1.1", "10.254.3.9", "11.0.0.1"], answer: 2, explain: "10.0.0.0/8 is entirely private. 172.32.x is past the private 172.16–172.31 window; 192.169.x and 11.x are public." },
    { q: "A workstation shows the address 169.254.33.20. What does this tell you?", choices: ["It's on a private LAN behind NAT", "It failed to reach a DHCP server and self-assigned (APIPA)", "It's configured for multicast", "Its subnet mask is wrong"], answer: 1, explain: "169.254.0.0/16 is the APIPA/link-local range a host self-assigns when DHCP fails." },
    { q: "What is the broadcast address of the network 192.168.4.0/24?", choices: ["192.168.4.0", "192.168.4.1", "192.168.4.254", "192.168.4.255"], answer: 3, explain: "Broadcast = host bits all set to 1 → 192.168.4.255." },
    { q: "The first octet of an address is 190. Which class is it, historically?", choices: ["Class A", "Class B", "Class C", "Class D"], answer: 1, explain: "Class B spans first octets 128–191, with a default /16 mask." },
    { q: "Which address range is reserved for multicast?", choices: ["127.0.0.0/8", "169.254.0.0/16", "224.0.0.0–239.255.255.255", "240.0.0.0–255.255.255.254"], answer: 2, explain: "Class D (224–239) is multicast. 240+ is experimental Class E." },
    { q: "PC1 is 192.168.1.10/24 sending to 192.168.1.77. What does PC1 do?", choices: ["Sends the frame to its default gateway", "ARPs for 192.168.1.77 and delivers directly", "Broadcasts the data to the whole LAN", "Drops the packet — no route"], answer: 1, explain: "Same network (both in 192.168.1.0/24) → deliver directly on the LAN via ARP. The gateway is only for off-net destinations." },
  ],
  cards: [
    { f: "The eight bit values of an octet", b: "128 · 64 · 32 · 16 · 8 · 4 · 2 · 1" },
    { f: "Usable hosts formula", b: "2^(host bits) − 2 (minus network and broadcast addresses)" },
    { f: "RFC 1918 private ranges (all three)", b: "10.0.0.0/8 · 172.16.0.0/12 (172.16–172.31) · 192.168.0.0/16" },
    { f: "Class A / B / C first-octet ranges", b: "A: 1–126 (/8) · B: 128–191 (/16) · C: 192–223 (/24). 127 = loopback." },
    { f: "169.254.x.x means…", b: "APIPA/link-local: the host couldn't reach a DHCP server and self-assigned." },
    { f: "127.0.0.1", b: "Loopback — tests the local IP stack; the 127.0.0.0/8 block is reserved for it." },
    { f: "Network address vs broadcast address", b: "Network: host bits all 0. Broadcast: host bits all 1. Neither is assignable to a host." },
    { f: "Multicast range", b: "224.0.0.0 – 239.255.255.255 (Class D). OSPF uses 224.0.0.5 and 224.0.0.6." },
    { f: "Does a broadcast cross a router?", b: "No — routers do not forward broadcasts; they bound the broadcast domain." },
    { f: "Same-network test a host performs", b: "AND its own IP and the destination with its mask; equal result → deliver directly, else → default gateway." },
  ],
});
