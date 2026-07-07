window.CCNA_REGISTER({
  id: "5.1",
  title: "DHCP & DNS",
  objectives: [
    "Walk through the DORA lease process",
    "Configure a Cisco router as DHCP server and as relay agent",
    "Explain why ip helper-address exists and what it does",
    "Describe DNS resolution and common record types",
  ],
  sections: [
    {
      title: "DHCP — DORA",
      html: `
<p><b>DHCP</b> hands hosts their IP configuration automatically: address, mask, gateway, DNS servers, lease time. The exchange is four messages — <b>DORA</b>:</p>
<ol>
<li><b>Discover</b> — client broadcasts "any DHCP servers out there?" (src 0.0.0.0, dst 255.255.255.255, UDP 68→67)</li>
<li><b>Offer</b> — server proposes an address + options</li>
<li><b>Request</b> — client broadcasts "I'll take that one" (broadcast so competing servers also hear)</li>
<li><b>Ack</b> — server confirms; the lease begins</li>
</ol>
<p>Clients renew mid-lease (unicast Request at 50% lease time). Remember from lesson 2.1: a client that gets no answer self-assigns <b>169.254.x.x</b> (APIPA).</p>
<pre><span class="c">! Router as DHCP server</span>
<span class="p">R1(config)#</span> <span class="k">ip dhcp excluded-address 192.168.1.1 192.168.1.10</span>
<span class="p">R1(config)#</span> <span class="k">ip dhcp pool FLOOR1</span>
<span class="p">R1(dhcp-config)#</span> <span class="k">network 192.168.1.0 255.255.255.0</span>
<span class="p">R1(dhcp-config)#</span> <span class="k">default-router 192.168.1.1</span>
<span class="p">R1(dhcp-config)#</span> <span class="k">dns-server 8.8.8.8</span>
<span class="p">R1(dhcp-config)#</span> <span class="k">lease 7</span>
<span class="p">R1#</span> <span class="k">show ip dhcp binding</span></pre>
<div class="gotcha">Exclude the addresses you've assigned statically (gateways, servers, printers) <i>before</i> clients start leasing, or the pool will hand out duplicates.</div>`,
    },
    {
      title: "DHCP relay — crossing the router",
      html: `
<p>Discover messages are <b>broadcasts, and routers drop broadcasts</b>. So how does a central DHCP server serve twenty branch subnets? The router on each subnet becomes a <b>relay agent</b>:</p>
<pre><span class="p">R1(config)#</span> <span class="k">interface g0/0</span>            <span class="c">! the interface facing the clients</span>
<span class="p">R1(config-if)#</span> <span class="k">ip helper-address 10.5.5.100</span>   <span class="c">! the far-away DHCP server</span></pre>
<p>The relay converts the client's broadcast into a <b>unicast</b> to the server, stamping the packet with the receiving interface's subnet (the giaddr field) so the server knows <i>which pool</i> to allocate from. The reply is relayed back. One server, many subnets, one command per interface.</p>
<div class="tip">"Clients on VLAN 30 get no addresses; the DHCP server is on VLAN 10" → the answer contains <code>ip helper-address</code> on the VLAN 30 gateway interface. This appears on nearly every exam.</div>
<p>A router can also be a DHCP <b>client</b> (<code>ip address dhcp</code> on an interface) — common on internet-facing ports.</p>`,
    },
    {
      title: "DNS — names to numbers",
      html: `
<p><b>DNS</b> resolves names (www.example.com) to addresses. The client asks its configured <b>resolver</b> (UDP 53); if the resolver doesn't know, it walks the hierarchy — root servers → <code>.com</code> TLD servers → example.com's authoritative servers — then caches the answer per its TTL.</p>
<table>
<tr><th>Record</th><th>Maps</th></tr>
<tr><td><b>A</b></td><td>name → IPv4 address</td></tr>
<tr><td><b>AAAA</b></td><td>name → IPv6 address</td></tr>
<tr><td>CNAME</td><td>name → another name (alias)</td></tr>
<tr><td>MX</td><td>domain → its mail servers</td></tr>
<tr><td>PTR</td><td>address → name (reverse lookup)</td></tr>
</table>
<p>On Cisco devices, DNS matters in two small ways:</p>
<pre><span class="p">R1(config)#</span> <span class="k">ip name-server 8.8.8.8</span>     <span class="c">! let the router resolve names (ping google.com)</span>
<span class="p">R1(config)#</span> <span class="k">ip domain-lookup</span>           <span class="c">! on by default; you disabled it in lesson 1.5</span></pre>
<p>Troubleshooting split: <code>ping 142.250.80.46</code> works but <code>ping google.com</code> fails → routing is fine, <b>DNS is broken</b> (wrong/unreachable name server). That one distinction solves a whole family of exam questions.</p>`,
    },
  ],
  lab: {
    title: "Central DHCP with a relay",
    steps: [
      "Build: Server0 (10.0.0.100) on R1's G0/1 subnet; a client LAN (192.168.1.0/24) on R1's G0/0 with two PCs set to DHCP.",
      "On Server0, enable the DHCP service with a pool for 192.168.1.0/24 (gateway .1, DNS 10.0.0.100). Note the PCs get nothing yet — the Discover broadcast dies at R1.",
      "Add <code>ip helper-address 10.0.0.100</code> to R1 G0/0. Renew the PCs' leases (toggle DHCP) — they now get addresses. Watch the DORA exchange in Simulation mode: broadcast on the LAN, unicast across the router.",
      "Enable DNS service on Server0 with an A record www.lab.local → 10.0.0.100, and its HTTP service. Browse to www.lab.local from a PC.",
      "Break DNS (remove the record) and observe: ping by IP works, by name fails. Internalize that symptom.",
    ],
  },
  quiz: [
    { q: "Order the DHCP lease messages:", choices: ["Offer, Discover, Ack, Request", "Discover, Offer, Request, Ack", "Request, Offer, Discover, Ack", "Discover, Request, Offer, Ack"], answer: 1, explain: "DORA: Discover (client bcast), Offer (server), Request (client bcast), Ack (server)." },
    { q: "Which are the DHCP UDP ports?", choices: ["53 server / 54 client", "67 server / 68 client", "69 server / 70 client", "80 server / 81 client"], answer: 1, explain: "UDP 67 (server) and 68 (client). 53 is DNS, 69 is TFTP." },
    { q: "Why do DHCP clients on a different subnet from the server need a relay agent?", choices: ["DHCP uses IPv6 by default", "Discover messages are broadcasts, which routers do not forward", "The server can only hold one pool", "Leases can't cross VLANs"], answer: 1, explain: "The relay (ip helper-address) converts the broadcast to a unicast aimed at the server." },
    { q: "Where is ip helper-address configured?", choices: ["Globally", "On the interface facing the DHCP clients", "On the interface facing the server", "Under the DHCP pool"], answer: 1, explain: "It goes on the client-facing interface — the one that receives the broadcasts." },
    { q: "How does a central DHCP server know which pool to use for a relayed request?", choices: ["It guesses from the MAC", "The relay stamps the packet with the client subnet's gateway address (giaddr)", "The client includes its VLAN ID", "It uses the server's own subnet"], answer: 1, explain: "The relay fills in giaddr with the receiving interface address, which the server matches to a pool." },
    { q: "A user can ping 8.8.8.8 but not google.com. The problem layer is:", choices: ["Routing", "DNS resolution", "The default gateway", "Duplex"], answer: 1, explain: "IP connectivity works; name resolution doesn't. Check the client's DNS server settings/reachability." },
    { q: "Which DNS record type returns an IPv6 address?", choices: ["A", "AAAA", "PTR", "MX"], answer: 1, explain: "AAAA maps a name to IPv6. A is IPv4; PTR is reverse; MX is mail." },
    { q: "Before defining a DHCP pool's network, a best practice is to:", choices: ["Disable DNS", "Exclude statically assigned addresses from the pool", "Set the lease to infinite", "Reserve the broadcast address"], answer: 1, explain: "ip dhcp excluded-address prevents the pool from leasing addresses already used by gateways/servers." },
  ],
  cards: [
    { f: "DORA", b: "Discover → Offer → Request → Ack. Discover and Request are client broadcasts." },
    { f: "DHCP ports", b: "UDP 67 (server) / UDP 68 (client)" },
    { f: "ip helper-address — what and where", b: "Turns the router into a DHCP relay: converts client broadcasts to unicasts toward the server. Configured on the client-facing interface." },
    { f: "Router DHCP pool essentials", b: "ip dhcp pool NAME → network …, default-router …, dns-server …; plus ip dhcp excluded-address globally." },
    { f: "Symptom: ping by IP works, by name fails", b: "DNS problem — resolver unreachable or misconfigured. Routing is fine." },
    { f: "DNS record types A / AAAA / CNAME / MX / PTR", b: "IPv4 · IPv6 · alias · mail server · reverse (IP→name)" },
    { f: "DNS transport", b: "UDP 53 for queries (TCP 53 for zone transfers/large answers)." },
    { f: "Client got 169.254.x.x", b: "DHCP failed (no server reachable) — APIPA self-assignment." },
    { f: "Verify DHCP leases on a router server", b: "show ip dhcp binding" },
    { f: "Router interface as DHCP client", b: "interface → ip address dhcp (typical on ISP-facing ports)." },
  ],
});
