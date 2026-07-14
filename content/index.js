/* PacketPath — course manifest. Lesson bodies live in content/mXlY.js and load on demand. */
window.CCNA_MANIFEST = {
  version: 1,
  modules: [
    {
      num: 1, title: "Network Fundamentals", weight: 20, examWeight: 10,
      lessons: [
        { id: "1.1", file: "m1l1.js", title: "Networks, devices & topologies", blurb: "What a network is, and what routers, switches and firewalls actually do", minutes: 25, cards: 10 },
        { id: "1.2", file: "m1l2.js", title: "The OSI model", blurb: "The 7-layer map every exam question secretly relies on", minutes: 25, cards: 10 },
        { id: "1.3", file: "m1l3.js", title: "TCP/IP & encapsulation", blurb: "How data actually moves: headers, PDUs, de-encapsulation", minutes: 25, cards: 10 },
        { id: "1.4", file: "m1l4.js", title: "Ethernet & cabling", blurb: "Copper, fiber, speeds, connectors and interface errors", minutes: 25, cards: 10 },
        { id: "1.5", file: "m1l5.js", title: "The Cisco IOS CLI", blurb: "Your cockpit for the rest of the course — modes, config, show commands", minutes: 30, cards: 10 },
        { id: "1.6", file: "m1l6.js", title: "Architectures, virtualization & cloud", blurb: "2-tier vs spine-leaf, WAN options, VMs, containers and cloud models", minutes: 25, cards: 10 },
      ],
    },
    {
      num: 2, title: "IP Addressing & Transport", weight: 20, examWeight: 10,
      lessons: [
        { id: "2.1", file: "m2l1.js", title: "IPv4 addressing", blurb: "Binary, classes, private ranges and address types", minutes: 30, cards: 10 },
        { id: "2.2", file: "m2l2.js", title: "Subnetting I — the method", blurb: "A repeatable 4-step recipe for any subnetting question", minutes: 35, cards: 10 },
        { id: "2.3", file: "m2l3.js", title: "Subnetting II — VLSM & design", blurb: "Carving networks efficiently, plus exam speed tricks", minutes: 35, cards: 10 },
        { id: "2.4", file: "m2l4.js", title: "TCP & UDP", blurb: "The 3-way handshake, ports, and when reliability matters", minutes: 25, cards: 10 },
        { id: "2.5", file: "m2l5.js", title: "IPv6", blurb: "128-bit addresses, abbreviation rules, address types, SLAAC", minutes: 30, cards: 10 },
      ],
    },
    {
      num: 3, title: "Network Access", weight: 20,
      lessons: [
        { id: "3.1", file: "m3l1.js", title: "Switching & MAC learning", blurb: "How a switch decides where every frame goes", minutes: 25, cards: 10 },
        { id: "3.2", file: "m3l2.js", title: "VLANs & trunking", blurb: "Segmenting at layer 2: access/trunk ports, 802.1Q, inter-VLAN routing", minutes: 35, cards: 10 },
        { id: "3.3", file: "m3l3.js", title: "Spanning Tree Protocol", blurb: "Killing loops: root bridges, port roles, PortFast and guards", minutes: 35, cards: 10 },
        { id: "3.4", file: "m3l4.js", title: "EtherChannel", blurb: "Bundling links with LACP and PAgP", minutes: 20, cards: 10 },
        { id: "3.5", file: "m3l5.js", title: "Wireless networking & WLC", blurb: "802.11, channels, AP modes and controller-based architectures", minutes: 30, cards: 10 },
      ],
    },
    {
      num: 4, title: "IP Connectivity", weight: 25,
      lessons: [
        { id: "4.1", file: "m4l1.js", title: "Routing fundamentals", blurb: "How routers choose: longest match, AD, metrics, the routing table", minutes: 30, cards: 10 },
        { id: "4.2", file: "m4l2.js", title: "Static routing", blurb: "Next hops, default routes, floating statics and host routes", minutes: 25, cards: 10 },
        { id: "4.3", file: "m4l3.js", title: "OSPF", blurb: "Neighbors, LSAs, DR/BDR, cost and single-area configuration", minutes: 40, cards: 10 },
        { id: "4.4", file: "m4l4.js", title: "First-hop redundancy (HSRP)", blurb: "Virtual gateways that survive a dead router", minutes: 20, cards: 10 },
      ],
    },
    {
      num: 5, title: "IP Services", weight: 10,
      lessons: [
        { id: "5.1", file: "m5l1.js", title: "DHCP & DNS", blurb: "DORA, relays, pools and name resolution", minutes: 25, cards: 10 },
        { id: "5.2", file: "m5l2.js", title: "NAT", blurb: "Static, dynamic and PAT — inside local vs inside global", minutes: 30, cards: 10 },
        { id: "5.3", file: "m5l3.js", title: "NTP, SNMP, Syslog & file transfer", blurb: "Keeping time, monitoring, logging severity levels, FTP/TFTP", minutes: 25, cards: 10 },
        { id: "5.4", file: "m5l4.js", title: "QoS", blurb: "Classification, marking, queuing and policing vs shaping", minutes: 25, cards: 10 },
      ],
    },
    {
      num: 6, title: "Security Fundamentals", weight: 15,
      lessons: [
        { id: "6.1", file: "m6l1.js", title: "Security concepts & AAA", blurb: "Threats, passwords, MFA, RADIUS vs TACACS+", minutes: 25, cards: 10 },
        { id: "6.2", file: "m6l2.js", title: "Access control lists", blurb: "Standard vs extended, wildcard masks, placement rules", minutes: 35, cards: 10 },
        { id: "6.3", file: "m6l3.js", title: "Layer 2 security", blurb: "Port security, DHCP snooping and dynamic ARP inspection", minutes: 30, cards: 10 },
        { id: "6.4", file: "m6l4.js", title: "VPNs & wireless security", blurb: "IPsec, TLS, WPA2/WPA3 and configuring a secure WLAN", minutes: 25, cards: 10 },
      ],
    },
    {
      num: 7, title: "Automation & Programmability", weight: 10,
      lessons: [
        { id: "7.1", file: "m7l1.js", title: "SDN, controllers & REST APIs", blurb: "Control vs data plane, Catalyst Center, CRUD verbs and REST", minutes: 30, cards: 10 },
        { id: "7.2", file: "m7l2.js", title: "JSON, config management & AI", blurb: "Reading JSON, Ansible/Terraform, and AI in network operations", minutes: 25, cards: 10 },
      ],
    },
  ],
};

/* Curated resources — rendered on the Resources tab */
window.CCNA_RESOURCES_HTML = [
  "<div class='res-group'><h2>About the exam</h2>",
  "<div class='res-item'><b>CCNA 200-301 (v1.1)</b><p>One exam, ~100 questions, 120 minutes, $300 USD. Question types: multiple choice, drag-and-drop and labs. No prerequisites; valid 3 years. Domains: Network Fundamentals 20%, Network Access 20%, IP Connectivity 25%, IP Services 10%, Security Fundamentals 15%, Automation &amp; Programmability 10%. Register at <a href='https://cisco.com/go/ccna' target='_blank' rel='noopener'>cisco.com/go/ccna</a>.</p></div>",
  "</div>",

  "<div class='res-group'><h2>Core study path (what most people pass with)</h2>",
  "<div class='res-item'><b><a href='https://www.jeremysitlab.com' target='_blank' rel='noopener'>Jeremy's IT Lab</a><span class='res-tag free'>Free</span></b><p>The gold-standard free CCNA video course on YouTube — 60+ days of videos, each with a free Packet Tracer lab and an Anki flashcard deck. If you use one external resource, use this. Watch a day's video, do its lab, review the flashcards.</p></div>",
  "<div class='res-item'><b>CCNA Official Cert Guide Library — Wendell Odom (Vol 1 &amp; 2)<span class='res-tag paid'>~$60</span></b><p>The canonical book set. Dense but complete; excellent chapter review questions. Best used as a reference and second pass, not a first exposure.</p></div>",
  "<div class='res-item'><b><a href='https://www.netacad.com' target='_blank' rel='noopener'>Cisco Packet Tracer</a><span class='res-tag free'>Free</span></b><p>Already installed on this Mac (version 9.0). Build every topology you study. The exam includes lab items — CLI speed only comes from typing.</p></div>",
  "<div class='res-item'><b><a href='https://www.boson.com/practice-exam/200-301-cisco-ccna-practice-exam' target='_blank' rel='noopener'>Boson ExSim-Max</a><span class='res-tag paid'>~$99</span></b><p>Widely considered the most exam-realistic practice tests. If you score 85%+ on Boson in exam mode, you're ready. Buy near the end of your prep, not the start.</p></div>",
  "</div>",

  "<div class='res-group'><h2>Alternatives & supplements</h2>",
  "<div class='res-item'><b>Neil Anderson — CCNA course (Udemy)<span class='res-tag paid'>~$15 on sale</span></b><p>Tight, well-structured paid video course with labs; a good alternative if Jeremy's pace doesn't suit you.</p></div>",
  "<div class='res-item'><b>David Bombal — CCNA course (Udemy)<span class='res-tag paid'>~$15 on sale</span></b><p>Energetic, lab-heavy course with lots of Packet Tracer scenarios.</p></div>",
  "<div class='res-item'><b><a href='https://u.cisco.com' target='_blank' rel='noopener'>Cisco U</a> &amp; <a href='https://learningnetwork.cisco.com' target='_blank' rel='noopener'>Cisco Learning Network</a><span class='res-tag free'>Free tier</span></b><p>Official study plans, the exact exam topic list, community forums and webinars.</p></div>",
  "<div class='res-item'><b><a href='https://www.reddit.com/r/ccna/' target='_blank' rel='noopener'>r/ccna</a><span class='res-tag free'>Free</span></b><p>Read the weekly 'I passed' posts — the same advice keeps appearing: Jeremy + labs + Boson.</p></div>",
  "</div>",

  "<div class='res-group'><h2>Drills</h2>",
  "<div class='res-item'><b><a href='https://subnettingpractice.com' target='_blank' rel='noopener'>subnettingpractice.com</a> / <a href='https://subnetting.org' target='_blank' rel='noopener'>subnetting.org</a><span class='res-tag free'>Free</span></b><p>Extra subnetting reps beyond this app's trainer. Target: any question in under 30 seconds, no calculator (there isn't one on the exam).</p></div>",
  "<div class='res-item'><b><a href='https://apps.ankiweb.net' target='_blank' rel='noopener'>Anki</a> + Jeremy's IT Lab deck<span class='res-tag free'>Free</span></b><p>If you prefer a dedicated flashcard app over the built-in deck here, Jeremy's course ships a complete Anki deck synced to his videos.</p></div>",
  "</div>",

  "<div class='res-group'><h2>A plan that works (8–12 weeks)</h2>",
  "<div class='res-item'><b>Weeks 1–6 · Learn</b><p>Work through this app in order (roughly one module per week; Module 4 deserves extra time). For every lesson: read it, do the Packet Tracer lab, pass the quiz, then keep the flashcards green daily. Supplement tricky topics with the matching Jeremy's IT Lab video.</p></div>",
  "<div class='res-item'><b>Weeks 7–8 · Drill</b><p>Daily subnetting drills until they're reflex. Re-do the labs for OSPF, VLANs, ACLs and NAT from a blank topology. Run this app's 60-question exam sims until you clear 85%.</p></div>",
  "<div class='res-item'><b>Weeks 9+ · Verify</b><p>Boson ExSim in exam mode. Review every miss down to the 'why'. Two clean passes → book the real exam. Skim IPv6, wireless and automation the final week — they're easy points people throw away.</p></div>",
  "</div>",
].join("");
