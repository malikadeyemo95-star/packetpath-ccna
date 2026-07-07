window.CCNA_REGISTER({
  id: "4.3",
  title: "OSPF",
  objectives: [
    "Explain link-state routing: LSAs, LSDB and SPF",
    "Configure single-area OSPFv2 both ways (network command and per-interface)",
    "Predict the router ID, DR/BDR elections and cost calculations",
    "Troubleshoot the neighbor requirements that must match",
  ],
  sections: [
    {
      title: "Link-state thinking",
      html: `
<p><b>OSPF</b> (Open Shortest Path First) is the CCNA's dynamic routing protocol. Unlike a distance-vector protocol (RIP: "my neighbor says it's 3 hops"), a <b>link-state</b> protocol gives every router the <i>entire map</i>:</p>
<ol>
<li>Routers meet neighbors with <b>Hello</b> packets (multicast <b>224.0.0.5</b>).</li>
<li>Each router describes its links in <b>LSAs</b> (Link-State Advertisements), flooded to all routers in the area.</li>
<li>Everyone stores every LSA in the <b>LSDB</b> (Link-State Database) — an identical map on every router.</li>
<li>Each router independently runs <b>Dijkstra's SPF algorithm</b> over the map to compute its own shortest-path tree → routes go into the routing table.</li>
</ol>
<p>Because all routers share one map, OSPF converges fast and never creates the routing loops that plague distance-vector protocols. Areas keep the map manageable: CCNA covers <b>single area 0</b> (the backbone), but know that multi-area designs exist to shrink LSDBs and SPF runtime; routers bridging areas are ABRs.</p>
<p>Neighbors progress through states you should recognize: <b>Down → Init → 2-Way → ExStart → Exchange → Loading → Full</b>. "Full" = databases synchronized. On multi-access networks, most routers correctly stay in <b>2-Way</b> with each other and go Full only with the DR/BDR (next section).</p>`,
    },
    {
      title: "DR/BDR and the router ID",
      html: `
<p>On an Ethernet segment with 5 routers, full LSA-flooding between all pairs would be chaos (10 adjacencies). OSPF elects a <b>Designated Router</b> (and a <b>Backup DR</b>) per multi-access segment; everyone syncs with the DR/BDR only (using multicast <b>224.0.0.6</b> toward the DR).</p>
<p>Election: highest <b>interface priority</b> (default 1) wins; ties → highest <b>router ID</b>. Priority <b>0</b> = never participate (always a DROther). There's no preemption — a later, "better" router does not steal an established DR role.</p>
<p>The <b>router ID</b> (RID) identifies the router, chosen at OSPF start in this order:</p>
<ol>
<li>Manually configured <code>router-id x.x.x.x</code> — always wins, always use it</li>
<li>Highest IP on a <b>loopback</b> interface</li>
<li>Highest IP on any active physical interface</li>
</ol>
<div class="gotcha">RID changes take effect only after <code>clear ip ospf process</code> (or reload) — a favorite trick question: "the admin configured router-id but show ip ospf still shows the old one — why?"</div>`,
    },
    {
      title: "Configuration — both syntaxes",
      html: `
<h3>Classic: network statements with wildcard masks</h3>
<pre><span class="p">R1(config)#</span> <span class="k">router ospf 1</span>                    <span class="c">! process ID — locally significant only</span>
<span class="p">R1(config-router)#</span> <span class="k">router-id 1.1.1.1</span>
<span class="p">R1(config-router)#</span> <span class="k">network 10.1.1.0 0.0.0.255 area 0</span>
<span class="p">R1(config-router)#</span> <span class="k">network 10.1.12.0 0.0.0.3 area 0</span>
<span class="p">R1(config-router)#</span> <span class="k">passive-interface g0/0</span>    <span class="c">! LAN with no routers: advertise it, send no hellos</span>
<span class="p">R1(config-router)#</span> <span class="k">default-information originate</span> <span class="c">! share my default route via OSPF</span></pre>
<p>The <b>wildcard mask</b> is the inverted subnet mask (0=must match, 255=don't care): /24 → <code>0.0.0.255</code>, /30 → <code>0.0.0.3</code>, exact interface → <code>0.0.0.0</code>. The network command doesn't advertise the network per se — it <i>enables OSPF on interfaces</i> whose address matches; those interfaces' networks then get advertised.</p>
<h3>Modern: per-interface</h3>
<pre><span class="p">R1(config)#</span> <span class="k">interface g0/1</span>
<span class="p">R1(config-if)#</span> <span class="k">ip ospf 1 area 0</span></pre>
<h3>Cost — OSPF's metric</h3>
<p>Cost per interface = <b>reference bandwidth ÷ interface bandwidth</b>, default reference 100 Mbps. So FastEthernet = 1, and GigabitEthernet = ... also 1 (it never rounds below 1) — which makes gigabit and 10G links indistinguishable! Fix on <b>every router identically</b>: <code>auto-cost reference-bandwidth 10000</code> (10 Gbps → 100M=100, 1G=10, 10G=1). Route cost = sum of <i>outgoing</i> interface costs along the path. Override per interface: <code>ip ospf cost 5</code>.</p>`,
    },
    {
      title: "Verification & the neighbor checklist",
      html: `
<pre><span class="p">R1#</span> <span class="k">show ip ospf neighbor</span>
Neighbor ID     Pri   State      Dead Time   Address      Interface
2.2.2.2           1   FULL/DR    00:00:35    10.1.12.2    GigabitEthernet0/1
<span class="p">R1#</span> <span class="k">show ip ospf interface g0/1</span>   <span class="c">! timers, cost, DR/BDR, area</span>
<span class="p">R1#</span> <span class="k">show ip route ospf</span>             <span class="c">! O routes, [110/cost]</span></pre>
<p>Two routers become neighbors <b>only if all of these match</b> — the troubleshooting checklist:</p>
<ul>
<li>Same <b>area</b> on the connecting interfaces</li>
<li>Same subnet (and same mask)</li>
<li>Same <b>hello and dead timers</b> (Ethernet defaults: 10 s hello, 40 s dead)</li>
<li>Matching authentication (if configured)</li>
<li>Unique <b>router IDs</b> (duplicate RIDs break adjacency)</li>
<li>Neither interface passive, MTUs matching (mismatched MTU sticks in ExStart)</li>
</ul>
<div class="tip">Symptom→cause pairs to memorize: stuck in <b>ExStart/Exchange = MTU mismatch</b>. No neighbor at all = area/subnet/timer mismatch or a passive interface. Neighbor FULL but route missing = interface not enabled in OSPF on one side.</div>`,
    },
  ],
  lab: {
    title: "Single-area OSPF, three routers",
    steps: [
      "Build a triangle: R1, R2, R3, each pair linked by a /30, each router with a LAN and a PC. Address everything and create loopbacks (1.1.1.1/32 etc.).",
      "Enable OSPF: process 1, explicit router-ids, all networks in area 0. Use network statements on R1/R2 and the per-interface method on R3, so you know both.",
      "Watch neighbor adjacencies form in the console, then <code>show ip ospf neighbor</code> on each — identify who is DR/BDR on each segment and why.",
      "Ping PC-to-PC across the triangle and inspect <code>show ip route ospf</code>. Then unplug the best path mid-ping and watch OSPF reroute within seconds.",
      "Break it deliberately: change one side's hello timer (<code>ip ospf hello-interval 5</code>) and watch the adjacency drop; fix it. Then set <code>passive-interface</code> on a link and observe the difference.",
    ],
  },
  quiz: [
    { q: "Every OSPF router in an area holds an identical copy of the:", choices: ["Routing table", "LSDB (link-state database)", "MAC table", "Neighbor table only"], answer: 1, explain: "LSAs are flooded so all routers share one LSDB; each runs SPF on it independently. Routing tables differ per router." },
    { q: "OSPF's administrative distance and metric are:", choices: ["110 and hop count", "120 and cost", "110 and cost", "90 and bandwidth"], answer: 2, explain: "AD 110; metric = cost = sum of outgoing interface costs (reference bandwidth / interface bandwidth)." },
    { q: "The router ID is selected in which order of preference?", choices: ["Highest physical IP, highest loopback, manual", "Manual router-id, highest loopback IP, highest physical IP", "Lowest MAC, manual, loopback", "Manual, lowest loopback, lowest physical"], answer: 1, explain: "Manual beats loopback beats physical — and highest IP wins within each category." },
    { q: "With a default reference bandwidth of 100 Mbps, what is the OSPF cost of a GigabitEthernet interface?", choices: ["1", "10", "100", "0.1"], answer: 0, explain: "100/1000 rounds up to the minimum of 1 — the reason to raise reference-bandwidth network-wide." },
    { q: "Which wildcard mask matches exactly the 172.16.8.0/22 network in a network statement?", choices: ["0.0.3.255", "0.0.0.255", "255.255.252.0", "0.0.7.255"], answer: 0, explain: "/22 mask 255.255.252.0 inverts to 0.0.3.255." },
    { q: "Two OSPF routers are stuck in ExStart. The classic cause is:", choices: ["Mismatched hello timers", "Duplicate area numbers", "MTU mismatch between the interfaces", "A passive interface"], answer: 2, explain: "ExStart/Exchange is where database packets flow; mismatched MTUs break that exchange. Timer/area problems prevent any adjacency at all." },
    { q: "On a multi-access segment, the DR election is decided by:", choices: ["Lowest router ID", "Highest interface priority, then highest router ID", "Fastest interface", "First router booted always loses"], answer: 1, explain: "Highest priority (default 1) wins; router ID breaks ties; priority 0 never participates. No preemption once elected." },
    { q: "What does passive-interface g0/0 do under router ospf?", choices: ["Stops advertising g0/0's network", "Blocks all OSPF routes from g0/0", "Advertises g0/0's network but sends no hellos on it", "Sets cost to infinity"], answer: 2, explain: "The network is still advertised; the interface just won't form adjacencies — right for host-only LANs." },
  ],
  cards: [
    { f: "OSPF in four steps", b: "Hello neighbors → flood LSAs → identical LSDB per area → each router runs SPF (Dijkstra) for its own routes." },
    { f: "OSPF multicast addresses", b: "224.0.0.5 all OSPF routers · 224.0.0.6 DR/BDR" },
    { f: "Hello / dead timers (Ethernet)", b: "10 s hello, 40 s dead — must match between neighbors." },
    { f: "Neighbor requirements checklist", b: "Same area, same subnet/mask, matching timers & authentication, unique RIDs, matching MTU, not passive." },
    { f: "Router ID selection order", b: "1) router-id command 2) highest loopback IP 3) highest physical IP. Takes effect after clear ip ospf process." },
    { f: "DR/BDR election", b: "Highest interface priority (default 1), tie → highest RID. Priority 0 = never. No preemption." },
    { f: "OSPF cost formula", b: "Reference bandwidth (default 100 Mbps) ÷ interface bandwidth, min 1. Raise reference-bandwidth identically network-wide." },
    { f: "Wildcard mask", b: "Inverted subnet mask: /24→0.0.0.255, /30→0.0.0.3, exact host→0.0.0.0." },
    { f: "Stuck in ExStart/Exchange means…", b: "MTU mismatch (databases can't exchange)." },
    { f: "Neighbor states to Full", b: "Down → Init → 2-Way → ExStart → Exchange → Loading → Full (DROthers stay 2-Way with each other)." },
  ],
});
