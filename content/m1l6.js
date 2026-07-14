window.CCNA_REGISTER({
  id: "1.6",
  title: "Architectures, virtualization & cloud",
  objectives: [
    "Compare 2-tier and 3-tier campus designs and spine-leaf data centers",
    "Recognize WAN connectivity options and small-office (SOHO) design",
    "Explain virtualization: hypervisors, VMs and containers",
    "Explain how a VRF creates separate routing tables on one device",
    "Distinguish cloud service models (IaaS/PaaS/SaaS) and deployment models",
  ],
  sections: [
    {
      title: "Campus designs — 2-tier and 3-tier",
      html: `
<p>Enterprise LANs are built in named layers so they scale predictably:</p>
<ul>
<li><b>Access layer</b> — the switches end devices plug into (one per floor/closet). Ports, PoE for phones and APs, port security.</li>
<li><b>Distribution layer</b> — aggregates the access switches, applies policy, and usually marks the Layer 2/Layer 3 boundary.</li>
<li><b>Core layer</b> — a fast, simple backbone connecting distribution blocks. Its only job: forward packets as fast as possible.</li>
</ul>
<p>A <b>2-tier (collapsed core)</b> design merges core + distribution into one layer — right-sized for small and medium campuses. A <b>3-tier</b> design keeps all three — for large campuses with multiple buildings.</p>
<figure class="fig">
<svg viewBox="0 0 640 210" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Three tier campus design">
  <g font-size="11">
    <rect x="250" y="10" width="140" height="34" rx="6" fill="var(--bg-raise-2)" stroke="var(--bad)"/><text x="320" y="31" text-anchor="middle" fill="var(--text)">Core</text>
    <rect x="110" y="80" width="140" height="34" rx="6" fill="var(--bg-raise-2)" stroke="var(--warn)"/><text x="180" y="101" text-anchor="middle" fill="var(--text)">Distribution</text>
    <rect x="390" y="80" width="140" height="34" rx="6" fill="var(--bg-raise-2)" stroke="var(--warn)"/><text x="460" y="101" text-anchor="middle" fill="var(--text)">Distribution</text>
    <g fill="var(--bg-raise-2)" stroke="var(--accent)">
      <rect x="40" y="155" width="90" height="30" rx="6"/><rect x="150" y="155" width="90" height="30" rx="6"/>
      <rect x="400" y="155" width="90" height="30" rx="6"/><rect x="510" y="155" width="90" height="30" rx="6"/>
    </g>
    <g fill="var(--text)" text-anchor="middle"><text x="85" y="174">Access</text><text x="195" y="174">Access</text><text x="445" y="174">Access</text><text x="555" y="174">Access</text></g>
    <g stroke="var(--text-dim)">
      <line x1="290" y1="44" x2="200" y2="80"/><line x1="350" y1="44" x2="440" y2="80"/>
      <line x1="160" y1="114" x2="85" y2="155"/><line x1="200" y1="114" x2="195" y2="155"/>
      <line x1="440" y1="114" x2="445" y2="155"/><line x1="480" y1="114" x2="555" y2="155"/>
    </g>
  </g>
</svg>
<figcaption>3-tier: access → distribution → core. Collapse core into distribution and you have 2-tier.</figcaption>
</figure>
<p>Data centers use a different shape: <b>spine-leaf</b>. Every <b>leaf</b> (top-of-rack switch, where servers connect) links to every <b>spine</b>; leaves never connect to leaves, spines never to spines. Any server is exactly two hops from any other — perfect for the heavy server-to-server ("east-west") traffic of modern apps.</p>`,
    },
    {
      title: "WANs and the small office",
      html: `
<p>Ways to connect sites, in the order the exam cares:</p>
<table>
<tr><th>Option</th><th>What it is</th></tr>
<tr><td><b>MPLS</b></td><td>Provider-run private WAN; the carrier's routers label-switch your traffic between sites. Predictable, contracts and SLAs.</td></tr>
<tr><td><b>Internet VPN</b></td><td>Cheap: ordinary broadband + encrypted tunnels. <b>Site-to-site</b> VPNs join whole offices; <b>remote-access</b> VPNs connect individual laptops (details in lesson 6.4).</td></tr>
<tr><td><b>Metro Ethernet</b></td><td>Provider hands you what feels like a giant Ethernet link between sites in a metro area.</td></tr>
<tr><td>Leased line</td><td>Dedicated point-to-point circuit — legacy serial technology, mostly historical now.</td></tr>
</table>
<p>A <b>SOHO</b> (small office/home office) network typically collapses everything — router, switch, AP, firewall, sometimes modem — into <b>one box</b>: the "wireless router" on a shelf. Same functions you've learned, one chassis.</p>`,
    },
    {
      title: "Virtualization — many machines, one box",
      html: `
<p>A physical server is usually mostly idle. <b>Virtualization</b> runs several <b>virtual machines (VMs)</b> — each with its own OS, virtual NICs and virtual disks — on one physical host. The layer that makes it possible is the <b>hypervisor</b>, which allocates CPU, RAM and I/O between VMs:</p>
<ul>
<li><b>Type 1 (bare-metal)</b> — runs directly on hardware: VMware ESXi, Microsoft Hyper-V, KVM. What data centers use.</li>
<li><b>Type 2 (hosted)</b> — an app on a normal OS: VirtualBox, VMware Fusion on your Mac.</li>
</ul>
<p><b>Containers</b> (Docker, managed at scale by Kubernetes) are the lighter alternative: they share the host's OS kernel and package only the application and its dependencies. They start in milliseconds and pack far more densely than VMs — but every container on a host shares the same OS kernel.</p>
<table>
<tr><th></th><th>VM</th><th>Container</th></tr>
<tr><td>Contains</td><td>Full OS + app</td><td>App + dependencies only</td></tr>
<tr><td>Isolation layer</td><td>Hypervisor</td><td>Container engine on a shared kernel</td></tr>
<tr><td>Boot time / size</td><td>Minutes / GBs</td><td>Seconds / MBs</td></tr>
</table>
<p>Inside a virtualized host, VMs connect to <b>virtual switches (vSwitches)</b> — software switches the hypervisor runs — which then uplink through the host's physical NICs to your real network.</p>`,
    },
    {
      title: "Cloud — someone else's data center, on demand",
      html: `
<p>Cloud computing means getting compute, storage and networking <b>on demand, self-service, over the network, billed by use</b>. Two classification schemes to know:</p>
<h3>Service models — how much is managed for you</h3>
<ul>
<li><b>IaaS</b> (Infrastructure): you rent VMs/networks/storage; you manage the OS up. AWS EC2, Azure VMs.</li>
<li><b>PaaS</b> (Platform): you deploy code onto a managed platform. AWS Lambda, Heroku, Azure App Service.</li>
<li><b>SaaS</b> (Software): you just use the finished app. Office 365, Gmail, Salesforce, Webex.</li>
</ul>
<h3>Deployment models — whose cloud it is</h3>
<ul>
<li><b>Public</b> — provider's shared infrastructure (AWS, Azure, GCP).</li>
<li><b>Private</b> — cloud-style automation on infrastructure dedicated to one organization.</li>
<li><b>Hybrid</b> — public + private working together.</li>
<li><b>Community</b> — shared by organizations with common requirements (e.g. government).</li>
</ul>
<div class="tip">Exam shortcut: "who manages what" decides the service model. Managing the OS yourself → IaaS. Only your code → PaaS. Only your data in someone's app → SaaS.</div>`,
    },
    {
      title: "VRF — virtual routers inside one router",
      html: `
<p>A <b>VRF</b> (Virtual Routing and Forwarding instance) gives one physical router multiple separate routing tables. Two customers can both use <code>10.0.0.0/8</code> on the same provider router because each route lives in a different VRF and their traffic never mixes.</p>
<p>Think of VLANs and VRFs as parallel forms of separation: a <b>VLAN</b> creates a separate Layer 2 broadcast domain; a <b>VRF</b> creates a separate Layer 3 routing domain. Interfaces are assigned to a VRF, and route lookups use that VRF's table.</p>
<pre><span class="p">R1(config)#</span> <span class="k">ip vrf CUSTOMER_A</span>
<span class="p">R1(config)#</span> <span class="k">interface g0/1</span>
<span class="p">R1(config-if)#</span> <span class="k">ip vrf forwarding CUSTOMER_A</span>
<span class="p">R1#</span> <span class="k">show ip route vrf CUSTOMER_A</span></pre>
<div class="tip">CCNA depth is conceptual: VRF = multiple isolated routing tables on one router. Do not confuse it with a VLAN, which separates Layer 2.</div>`,
    },
  ],
  lab: {
    title: "Build a collapsed-core campus",
    steps: [
      "In Packet Tracer, create two 'floors': two access switches (2960), each with 2 PCs, both uplinked to a single distribution/core switch (3650 multilayer).",
      "Give PCs on floor 1 addresses in 192.168.10.0/24 and floor 2 in 192.168.10.0/24 as well (same LAN for now — VLANs come in Module 3).",
      "Verify any PC can ping any other. Identify which layer each switch represents (access vs collapsed core/distribution).",
      "Sketch (on paper or in the PT notes tool) how you'd extend this to 3-tier if the company grew to four buildings.",
      "Optional: drag in a 'Server', enable its HTTP service, and browse to it from a PC's web browser — congratulations, you're running a tiny SaaS.",
    ],
  },
  quiz: [
    { q: "In a 3-tier campus design, end-user devices connect to which layer?", choices: ["Core", "Distribution", "Access", "Spine"], answer: 2, explain: "The access layer is where endpoints plug in. Distribution aggregates access; core interconnects distribution blocks." },
    { q: "What defines a collapsed-core (2-tier) design?", choices: ["No access layer", "Core and distribution combined into one layer", "Every switch connects to every other", "Routing removed entirely"], answer: 1, explain: "2-tier merges the core and distribution layers — appropriate for small/medium campuses." },
    { q: "In spine-leaf, which statement is true?", choices: ["Leaves connect to each other for redundancy", "Every leaf connects to every spine", "Spines connect servers directly", "Spine-leaf is used mainly in home networks"], answer: 1, explain: "Each leaf uplinks to all spines; leaf-leaf and spine-spine links are forbidden. Servers attach to leaves." },
    { q: "Which WAN option provides a provider-managed private network between sites with SLAs?", choices: ["Internet VPN", "MPLS", "DSL", "Wi-Fi mesh"], answer: 1, explain: "MPLS is the classic provider-run private WAN. Internet VPNs are cheaper but ride the public internet." },
    { q: "A hypervisor that runs directly on server hardware is called:", choices: ["Type 2", "Hosted", "Type 1 / bare-metal", "A container engine"], answer: 2, explain: "Type 1 (ESXi, Hyper-V, KVM) runs on bare metal; Type 2 (VirtualBox) runs atop a normal OS." },
    { q: "What is the key architectural difference between containers and VMs?", choices: ["Containers include a full guest OS", "Containers share the host OS kernel; VMs each run their own OS", "VMs start faster than containers", "Containers require a Type 1 hypervisor"], answer: 1, explain: "Containers package just the app and dependencies over a shared kernel — smaller and faster than full VMs." },
    { q: "Your team rents virtual machines from AWS and manages the operating systems yourselves. Which service model is this?", choices: ["SaaS", "PaaS", "IaaS", "DaaS"], answer: 2, explain: "Renting infrastructure (VMs, networks, storage) while managing the OS and up is Infrastructure as a Service." },
    { q: "What does a VRF provide on a router?", choices: ["Multiple isolated routing tables", "Multiple spanning-tree roots", "One shared MAC table for all tenants", "A container runtime"], answer: 0, explain: "A VRF creates a separate Layer 3 routing domain and routing table on the same physical router." },
  ],
  cards: [
    { f: "3-tier campus layers and their jobs", b: "Access (endpoints plug in) → Distribution (aggregation & policy) → Core (fast backbone)." },
    { f: "Collapsed core", b: "2-tier design: distribution and core merged into one layer, for small/medium networks." },
    { f: "Spine-leaf connection rule", b: "Every leaf connects to every spine; never leaf-to-leaf or spine-to-spine. Servers attach to leaves." },
    { f: "East-west vs north-south traffic", b: "East-west: server↔server inside the data center. North-south: in/out of the data center." },
    { f: "MPLS in one line", b: "A provider-managed private WAN connecting your sites, with predictable performance/SLAs." },
    { f: "Type 1 vs Type 2 hypervisor", b: "Type 1: bare-metal (ESXi, Hyper-V, KVM). Type 2: app on a host OS (VirtualBox, Fusion)." },
    { f: "Container vs VM", b: "Container: app + dependencies sharing the host kernel — light, fast. VM: full OS per instance on a hypervisor." },
    { f: "IaaS / PaaS / SaaS — one-liners", b: "IaaS: rent VMs, manage OS up (EC2). PaaS: deploy code on a managed platform. SaaS: use a finished app (O365)." },
    { f: "Cloud deployment models", b: "Public, private, hybrid (public+private), community." },
    { f: "VRF", b: "Virtual Routing and Forwarding: multiple isolated routing tables on one physical router. VLAN separates L2; VRF separates L3." },
  ],
});
