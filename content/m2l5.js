window.CCNA_REGISTER({
  id: "2.5",
  title: "IPv6",
  objectives: [
    "Abbreviate and expand IPv6 addresses correctly",
    "Identify address types: global unicast, link-local, unique local, multicast",
    "Configure IPv6 on router interfaces, including EUI-64 and SLAAC",
    "Explain how NDP replaces ARP",
  ],
  sections: [
    {
      title: "Why IPv6, and how to read it",
      html: `
<p>IPv4's 32 bits give ~4.3 billion addresses — long exhausted. IPv6 uses <b>128 bits</b>: 340 undecillion addresses, enough to never think about scarcity (or NAT) again.</p>
<p>Format: eight groups of 4 hex digits ("quartets/hextets") separated by colons:</p>
<pre>2001:0db8:0000:0000:0000:ff00:0042:8329</pre>
<p>Two abbreviation rules:</p>
<ol>
<li><b>Drop leading zeros</b> in each group: <code>0db8</code> → <code>db8</code>, <code>0000</code> → <code>0</code>.</li>
<li><b>One double colon <code>::</code></b> may replace the longest single run of consecutive all-zero groups — once only, or the address becomes ambiguous.</li>
</ol>
<pre>2001:0db8:0000:0000:0000:ff00:0042:8329
→ 2001:db8::ff00:42:8329</pre>
<p>Typical split: first 64 bits = network (<b>prefix</b>), last 64 bits = <b>interface ID</b>. Standard LAN subnet = <code>/64</code>, always. Your ISP might delegate a /48, giving you 65,536 /64 subnets to play with.</p>
<div class="gotcha">If an address has two separate zero runs (e.g. 2001:0:0:1:0:0:0:5), :: may compress only one of them — the longer one: <code>2001:0:0:1::5</code>. Two :: in one address is always an invalid answer.</div>`,
    },
    {
      title: "Address types",
      html: `
<table>
<tr><th>Type</th><th>Prefix</th><th>Meaning</th></tr>
<tr><td><b>Global unicast</b></td><td><code>2000::/3</code> (starts 2 or 3)</td><td>Public, internet-routable — IPv6's normal addresses</td></tr>
<tr><td><b>Unique local</b></td><td><code>fc00::/7</code> (in practice fd…)</td><td>Private addressing, like RFC 1918 — not internet-routable</td></tr>
<tr><td><b>Link-local</b></td><td><code>fe80::/10</code></td><td>Auto-generated on <i>every</i> IPv6 interface; valid only on that link. Used for routing protocol hellos, next-hops, gateways</td></tr>
<tr><td><b>Multicast</b></td><td><code>ff00::/8</code></td><td>One-to-many. ff02::1 = all nodes, ff02::2 = all routers, ff02::5/6 = OSPFv3</td></tr>
<tr><td>Loopback</td><td><code>::1</code></td><td>Like 127.0.0.1</td></tr>
<tr><td>Unspecified</td><td><code>::</code></td><td>Like 0.0.0.0</td></tr>
</table>
<p>Two big departures from IPv4 thinking:</p>
<ul>
<li><b>There is no broadcast in IPv6.</b> Multicast groups replace it.</li>
<li>Interfaces routinely hold <b>multiple addresses</b> at once — at minimum a link-local plus usually a global unicast.</li>
</ul>
<div class="tip">Recognize types by first characters: <b>2</b>xxx/<b>3</b>xxx global · <b>fe80</b> link-local · <b>fd</b> unique local · <b>ff</b> multicast. Several exam questions are exactly this fast sort.</div>`,
    },
    {
      title: "Configuration, EUI-64 & SLAAC",
      html: `
<pre><span class="p">R1(config)#</span> <span class="k">ipv6 unicast-routing</span>        <span class="c">! enable IPv6 routing — easy to forget!</span>
<span class="p">R1(config)#</span> <span class="k">interface g0/0</span>
<span class="p">R1(config-if)#</span> <span class="k">ipv6 address 2001:db8:acad:1::1/64</span>
<span class="p">R1(config-if)#</span> <span class="k">no shutdown</span>
<span class="p">R1#</span> <span class="k">show ipv6 interface brief</span>
GigabitEthernet0/0     [up/up]
    FE80::260:70FF:FE5D:1  &lt;- link-local, automatic
    2001:DB8:ACAD:1::1     &lt;- your global unicast</pre>
<p><b>EUI-64</b> lets an interface derive its 64-bit interface ID from its 48-bit MAC: split the MAC in half, insert <code>FFFE</code> in the middle, and <b>flip the 7th bit</b> of the first byte. Config: <code>ipv6 address 2001:db8:acad:1::/64 eui-64</code>.</p>
<pre>MAC  00:60:70:5D:00:01
     0060.70 | 5D.0001
insert FFFE: 0060:70FF:FE5D:0001
flip bit 7:  0260:70FF:FE5D:0001  → interface ID</pre>
<p><b>SLAAC</b> (Stateless Address Autoconfiguration): a host sends a Router Solicitation; the router's <b>Router Advertisement</b> supplies the /64 prefix; the host appends its own interface ID (EUI-64 or random) — a full address with <b>no DHCP server at all</b>. (DHCPv6 still exists for centralized control or extra options.)</p>`,
    },
    {
      title: "NDP — how IPv6 lives without ARP",
      html: `
<p>The <b>Neighbor Discovery Protocol</b> (NDP, part of ICMPv6) replaces ARP and more:</p>
<table>
<tr><th>Message</th><th>Replaces / does</th></tr>
<tr><td><b>Neighbor Solicitation (NS)</b></td><td>"Who has this IPv6?" — like an ARP request, but sent to a targeted <i>solicited-node multicast</i> group instead of broadcast</td></tr>
<tr><td><b>Neighbor Advertisement (NA)</b></td><td>The reply — like an ARP reply</td></tr>
<tr><td><b>Router Solicitation (RS)</b></td><td>Host asks "any routers here?"</td></tr>
<tr><td><b>Router Advertisement (RA)</b></td><td>Router announces itself + prefix (enables SLAAC)</td></tr>
</table>
<p>The learned mappings live in the <b>neighbor table</b> (<code>show ipv6 neighbors</code>) — IPv6's ARP cache. NDP also performs <b>Duplicate Address Detection</b> (DAD): before using an address, a host NS-queries for its own address; silence = safe to use.</p>
<pre><span class="p">R1#</span> <span class="k">show ipv6 route</span>
C   2001:DB8:ACAD:1::/64 [0/0]  via GigabitEthernet0/0, directly connected
L   2001:DB8:ACAD:1::1/128     via GigabitEthernet0/0, receive</pre>
<p>Static routing works exactly like IPv4: <code>ipv6 route 2001:db8:acad:2::/64 2001:db8:acad:12::2</code>.</p>`,
    },
  ],
  lab: {
    title: "Dual-stack a small network",
    steps: [
      "Two routers connected back to back, one PC behind each. Enable <code>ipv6 unicast-routing</code> on both.",
      "Address the R1 LAN 2001:db8:acad:1::/64 (router = ::1), the R2 LAN 2001:db8:acad:2::/64, and the inter-router link 2001:db8:acad:12::/64.",
      "Set the PCs to <b>Auto Config (SLAAC)</b> in IP Configuration → IPv6, and watch them build addresses from the router's RA. Note their link-local fe80:: addresses too.",
      "Add static IPv6 routes on each router for the far LAN. Verify with <code>show ipv6 route</code>.",
      "Ping end to end with <code>ping 2001:db8:acad:2::...</code> from PC1. In Simulation mode, watch NDP (ICMPv6 NS/NA) play the role ARP played in Module 1.",
    ],
  },
  quiz: [
    { q: "Fully abbreviate 2001:0db8:0000:0000:0af3:0000:0000:0001 correctly:", choices: ["2001:db8::af3::1", "2001:db8::af3:0:0:1", "2001:db8:0:0:af3::1", "Both B and C are valid"], answer: 3, explain: "Only one zero-run may become ::. Both B (compressing the first run) and C (compressing the second) are legal; A uses :: twice — invalid." },
    { q: "An address beginning fe80:: is:", choices: ["Global unicast", "Link-local — valid only on its own link", "Multicast", "Unique local"], answer: 1, explain: "fe80::/10 is link-local, auto-configured on every IPv6 interface, never routed." },
    { q: "Which command must be enabled for a Cisco router to route IPv6?", choices: ["ipv6 enable", "ipv6 routing enable", "ipv6 unicast-routing", "ip routing v6"], answer: 2, explain: "ipv6 unicast-routing globally enables IPv6 packet forwarding — the most-forgotten IPv6 command." },
    { q: "In EUI-64, what is inserted into the middle of the MAC address?", choices: ["0000", "FFFE", "FEFF", "FFFF"], answer: 1, explain: "The 48-bit MAC is split and FFFE inserted, then the 7th bit of the first byte is flipped." },
    { q: "How does a SLAAC host learn its network prefix?", choices: ["From a DHCPv6 server", "From the router's Router Advertisement", "It generates it randomly", "From DNS"], answer: 1, explain: "RAs carry the /64 prefix; the host appends its own interface ID. No DHCP needed." },
    { q: "What replaces ARP in IPv6?", choices: ["Broadcast ARPv6", "NDP Neighbor Solicitation/Advertisement", "DHCPv6", "IGMP"], answer: 1, explain: "NDP's NS/NA messages (ICMPv6) resolve IPv6→MAC using solicited-node multicast instead of broadcast." },
    { q: "Which statement about IPv6 broadcast is true?", choices: ["ff02::1 is the broadcast address", "Broadcast works like IPv4 but larger", "IPv6 has no broadcast — multicast replaces it", "Only routers may broadcast"], answer: 2, explain: "IPv6 removed broadcast entirely. ff02::1 (all nodes) is multicast, functionally similar but subscription-based." },
    { q: "The standard prefix length for an IPv6 LAN segment is:", choices: ["/48", "/56", "/64", "/128"], answer: 2, explain: "LANs are /64 — required for SLAAC/EUI-64 to work. /48s are typical site delegations; /128 is a host route." },
  ],
  cards: [
    { f: "IPv6 address size and format", b: "128 bits — eight quartets of hex separated by colons; standard LAN prefix /64." },
    { f: "Two abbreviation rules", b: "1) Drop leading zeros per group. 2) One :: replaces the longest run of zero groups — once only." },
    { f: "Identify: 2xxx/3xxx · fe80 · fd · ff", b: "Global unicast · link-local · unique local (private) · multicast" },
    { f: "IPv6 loopback and unspecified", b: "::1 (loopback) · :: (unspecified/any)" },
    { f: "Command to enable IPv6 routing on IOS", b: "ipv6 unicast-routing (global config)" },
    { f: "EUI-64 procedure", b: "Split MAC in half, insert FFFE, flip the 7th bit of the first byte → 64-bit interface ID." },
    { f: "SLAAC in one line", b: "Host learns the prefix from Router Advertisements and self-generates the interface ID — addressing without DHCP." },
    { f: "NDP messages and their ARP equivalents", b: "NS ≈ ARP request, NA ≈ ARP reply; RS/RA discover routers & enable SLAAC. All ICMPv6." },
    { f: "IPv6 multicast groups: all nodes / all routers", b: "ff02::1 all nodes · ff02::2 all routers (link-local scope)" },
    { f: "Does IPv6 have broadcast?", b: "No. Multicast (e.g. ff02::1) covers the use cases." },
  ],
});
