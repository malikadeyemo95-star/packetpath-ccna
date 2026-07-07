window.CCNA_REGISTER({
  id: "5.4",
  title: "QoS",
  objectives: [
    "Explain why voice and video need special treatment",
    "Describe classification, marking, queuing and scheduling",
    "Distinguish policing from shaping",
    "Recall standard markings (DSCP EF, CoS) and trust boundaries",
  ],
  sections: [
    {
      title: "The problem: all packets are not equal",
      html: `
<p>Data applications tolerate delay — a web page arriving 200 ms later is fine. Real-time media doesn't. A voice call needs, end to end:</p>
<ul>
<li><b>Latency</b> (one-way delay) ≤ ~150 ms</li>
<li><b>Jitter</b> (delay <i>variation</i>) ≤ ~30 ms</li>
<li><b>Loss</b> ≤ ~1%</li>
</ul>
<p>When a link is congested, packets queue; when queues fill, packets drop (<b>tail drop</b>). Without QoS, a backup job can starve every phone call in the building. <b>QoS = controlled unfairness</b>: deciding which traffic waits and which never does.</p>
<p>Mental model: a hospital triage desk, not a supermarket queue. QoS doesn't create bandwidth — it chooses who suffers when there isn't enough.</p>`,
    },
    {
      title: "Classification & marking",
      html: `
<p>First, recognize the traffic (<b>classification</b>) — by ACL, application inspection (NBAR), or existing markings. Then <b>mark</b> it so every downstream device can act on a simple label instead of re-inspecting:</p>
<table>
<tr><th>Marking</th><th>Where</th><th>Values</th></tr>
<tr><td><b>CoS</b></td><td>Layer 2 — 3 bits in the 802.1Q tag</td><td>0–7 (voice = 5)</td></tr>
<tr><td><b>DSCP</b></td><td>Layer 3 — 6 bits in the IP header's ToS byte</td><td>0–63; survives across routers</td></tr>
</table>
<p>Standard DSCP values to recognize: <b>EF (46)</b> — Expedited Forwarding, i.e. voice payloads; <b>AF41 (34)</b> — interactive video; <b>CS0/default (0)</b> — best effort. Cisco IP phones mark their own voice packets EF.</p>
<p>The <b>trust boundary</b>: the point where you accept markings rather than re-classify. Best practice — trust the IP phone, <b>don't trust PCs</b> (any laptop can mark its BitTorrent as EF). Switch ports extend trust to phones with <code>mls qos trust device cisco-phone</code>-style config.</p>`,
    },
    {
      title: "Queuing & congestion tools",
      html: `
<p>On each congested interface, marked traffic maps into queues and a <b>scheduler</b> decides sending order:</p>
<ul>
<li><b>Round-robin / CBWFQ</b> (Class-Based Weighted Fair Queuing) — each class gets a guaranteed bandwidth share.</li>
<li><b>LLQ</b> (Low Latency Queuing) — CBWFQ plus a <b>strict priority queue</b>: whatever sits in it (voice) is always sent <i>first</i>, up to a policed cap so it can't starve everything else. LLQ is the answer to "how do we guarantee voice latency."</li>
</ul>
<p>Preventing queue-full disasters: <b>WRED</b> (Weighted Random Early Detection) drops a few packets <i>early</i> — random, weighted by marking — nudging TCP senders to slow down before the queue overflows into synchronized tail-drop chaos.</p>`,
    },
    {
      title: "Policing vs shaping",
      html: `
<p>Both enforce a rate limit; they differ in what happens to the excess:</p>
<table>
<tr><th></th><th>Policing</th><th>Shaping</th></tr>
<tr><td>Excess traffic is…</td><td><b>Dropped</b> (or re-marked lower)</td><td><b>Buffered</b> and sent later</td></tr>
<tr><td>Effect</td><td>Hard cap, immediate</td><td>Smooths bursts; adds delay</td></tr>
<tr><td>Typical spot</td><td>Provider ingress ("you paid for 100 Mbps")</td><td>Customer egress (stay under the ISP's policer)</td></tr>
</table>
<p>Classic pairing: your ISP <i>polices</i> you at the contracted rate, so you <i>shape</i> your outbound traffic to just under it — better to queue your own packets gently than have the provider axe them.</p>
<div class="tip">One-word triggers: drop = police, buffer/delay = shape, strict priority for voice = LLQ, early random drops = WRED, L2 marking = CoS, L3 marking = DSCP (EF 46 = voice).</div>`,
    },
  ],
  lab: {
    title: "See congestion (conceptual lab)",
    steps: [
      "Packet Tracer's QoS support is limited, so this one is part lab, part thought experiment. Build: two PCs and an IP phone (Cisco 7960) on a switch, router uplink set to a slow serial or 10 Mbps link to a far server.",
      "Configure the phone's voice VLAN on the switch port and get a call or at least the phone registered (PT has a Call Manager Express setup on routers — optional stretch goal).",
      "Generate bulk traffic from both PCs to the server (PT's traffic generator / repeated big pings) and observe latency in pings rising as the slow link congests.",
      "On paper: design the QoS policy — classify voice (EF), video (AF41), everything else default; LLQ for EF with a 30% cap; CBWFQ shares for the rest; shape the WAN egress to the contracted rate.",
      "Explain out loud where your trust boundary sits and why the PC ports are untrusted.",
    ],
  },
  quiz: [
    { q: "Voice traffic requirements, per Cisco's rules of thumb, include one-way latency of at most about:", choices: ["15 ms", "150 ms", "500 ms", "1 second"], answer: 1, explain: "≤150 ms one-way latency, ≤30 ms jitter, ≤1% loss." },
    { q: "Jitter is:", choices: ["Total end-to-end delay", "Variation in delay between packets", "Packet loss percentage", "Out-of-order delivery"], answer: 1, explain: "Jitter is the variation in inter-packet delay — deadly for real-time audio, smoothed by (finite) de-jitter buffers." },
    { q: "DSCP marking lives in:", choices: ["The 802.1Q tag", "The IP header (6 bits of the ToS byte)", "The TCP header", "The Ethernet FCS"], answer: 1, explain: "DSCP is Layer 3 — it survives routing end to end. CoS (3 bits) rides the 802.1Q tag and dies at untagged links." },
    { q: "The DSCP value EF (46) conventionally marks:", choices: ["Bulk backups", "Interactive video", "Voice payload (RTP)", "Routing protocol traffic"], answer: 2, explain: "Expedited Forwarding = voice. AF41 is typical for interactive video." },
    { q: "Which queuing mechanism gives voice a strict-priority queue while other classes share guaranteed bandwidth?", choices: ["FIFO", "WRED", "LLQ", "Tail drop"], answer: 2, explain: "LLQ = CBWFQ + a policed strict-priority queue serviced first — the standard voice design." },
    { q: "A policer handling excess traffic will typically:", choices: ["Buffer it for later", "Drop or re-mark it", "Compress it", "Duplicate it"], answer: 1, explain: "Policing enforces a hard cap by dropping/re-marking. Shaping is the one that buffers." },
    { q: "Why shape your WAN egress to just below the provider's contracted rate?", choices: ["To increase bandwidth", "So your router queues bursts gently instead of the provider's policer dropping them", "To disable WRED", "To raise the trust boundary"], answer: 1, explain: "Shaping under the policer's rate keeps loss under your control." },
    { q: "Where should the QoS trust boundary normally sit?", choices: ["At the PC — trust everything", "At the IP phone/access port — trust phones, not PCs", "Only at the WAN edge", "Nowhere — markings are never trusted"], answer: 1, explain: "Trust device markings only as far as devices you control (phones); re-classify traffic from PCs." },
  ],
  cards: [
    { f: "Voice's three thresholds", b: "≤150 ms one-way latency · ≤30 ms jitter · ≤1% loss" },
    { f: "Jitter", b: "Variation in packet delay — the real-time killer that buffers can only partly absorb." },
    { f: "CoS vs DSCP", b: "CoS: 3 bits, L2 802.1Q tag, dies off-trunk. DSCP: 6 bits, IP header, survives end-to-end." },
    { f: "DSCP EF and AF41", b: "EF (46) = voice · AF41 (34) = interactive video" },
    { f: "LLQ", b: "CBWFQ plus a strict-priority (policed) queue serviced first — guarantees voice latency." },
    { f: "CBWFQ", b: "Class-Based WFQ — each traffic class gets a guaranteed bandwidth share under congestion." },
    { f: "WRED", b: "Drops random packets early (weighted by marking) so TCP slows before queues tail-drop." },
    { f: "Policing vs shaping", b: "Policing drops/re-marks excess (hard cap). Shaping buffers and delays it (smooths bursts)." },
    { f: "Trust boundary", b: "The point where existing markings are accepted — extend to IP phones, never to user PCs." },
    { f: "Tail drop", b: "Queue full → all new arrivals dropped; causes synchronized TCP slowdowns. WRED prevents it." },
  ],
});
