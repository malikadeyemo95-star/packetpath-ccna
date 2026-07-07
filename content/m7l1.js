window.CCNA_REGISTER({
  id: "7.1",
  title: "SDN, controllers & REST APIs",
  objectives: [
    "Separate the data, control and management planes",
    "Explain SDN, controllers, and northbound vs southbound APIs",
    "Describe Cisco Catalyst Center and controller-based vs traditional networking",
    "Use REST fundamentals: verbs, URIs, status codes, authentication",
  ],
  sections: [
    {
      title: "Three planes of a network device",
      html: `
<p>Every router/switch does three kinds of work:</p>
<ul>
<li><b>Data plane</b> (forwarding plane) — actually moving frames/packets: MAC lookups, route lookups, NAT rewrites, ACL drops. Done in hardware (ASICs) at line rate.</li>
<li><b>Control plane</b> — deciding <i>how</i> to forward: OSPF adjacencies, STP elections, ARP — building the tables the data plane uses.</li>
<li><b>Management plane</b> — you talking to the box: SSH, HTTPS, SNMP, syslog, NTP.</li>
</ul>
<p>Traditional networking: every device runs its own control plane — 500 switches make 500 independent decisions. <b>SDN</b> (Software-Defined Networking) centralizes some or all control-plane logic in a <b>controller</b> with a global view.</p>`,
    },
    {
      title: "Controllers and their APIs",
      html: `
<figure class="fig">
<svg viewBox="0 0 640 230" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="SDN controller with northbound and southbound APIs">
  <g font-size="12">
    <rect x="200" y="10" width="240" height="40" rx="8" fill="var(--bg-raise-2)" stroke="var(--line)"/><text x="320" y="35" text-anchor="middle" fill="var(--text)">Apps / scripts / NMS</text>
    <rect x="200" y="95" width="240" height="44" rx="8" fill="var(--accent)" opacity="0.9"/><text x="320" y="122" text-anchor="middle" fill="var(--accent-ink)" font-weight="bold">SDN Controller</text>
    <g fill="var(--bg-raise-2)" stroke="var(--line)">
      <rect x="90" y="180" width="120" height="38" rx="8"/><rect x="260" y="180" width="120" height="38" rx="8"/><rect x="430" y="180" width="120" height="38" rx="8"/>
    </g>
    <g fill="var(--text)" text-anchor="middle"><text x="150" y="203">Switch</text><text x="320" y="203">Router</text><text x="490" y="203">Switch</text></g>
    <line x1="320" y1="50" x2="320" y2="95" stroke="var(--good)" stroke-width="2"/>
    <text x="340" y="77" fill="var(--good)" font-size="11">Northbound API (REST)</text>
    <g stroke="var(--warn)" stroke-width="2"><line x1="280" y1="139" x2="160" y2="180"/><line x1="320" y1="139" x2="320" y2="180"/><line x1="360" y1="139" x2="480" y2="180"/></g>
    <text x="435" y="160" fill="var(--warn)" font-size="11">Southbound APIs</text>
  </g>
</svg>
<figcaption>Northbound: how apps talk to the controller. Southbound: how the controller programs devices.</figcaption>
</figure>
<ul>
<li><b>Southbound APIs</b> — controller → devices: NETCONF, RESTCONF, OpenFlow, SSH/CLI, SNMP.</li>
<li><b>Northbound APIs</b> — apps → controller: virtually always <b>REST</b>. Your Python script asks the controller for "all devices with high CPU" instead of SSH-ing into 500 boxes.</li>
</ul>
<p><b>Cisco Catalyst Center</b> (formerly DNA Center) is the flagship enterprise controller: intent-based configuration ("all guest VLANs get these policies" — the controller works out per-device configs), assurance/telemetry (spot problems from aggregated data), software image management, and a full northbound REST API. Cisco <b>SD-Access</b> is the campus fabric it orchestrates; <b>SD-WAN</b> applies the same controller idea to WAN links (vManage/vSmart controllers steering traffic over internet/MPLS/LTE per policy).</p>
<div class="tip">Compare-and-contrast is the exam pattern: traditional = per-device config via CLI, distributed control plane. Controller-based = central policy, global view, APIs for automation, config drift eliminated. The data plane stays on the devices in either model.</div>`,
    },
    {
      title: "REST — the API dialect you must read",
      html: `
<p><b>REST</b> APIs ride HTTP(S). Anatomy of a call:</p>
<pre>GET https://catalystcenter.example.com/dna/intent/api/v1/network-device
    Headers:  X-Auth-Token: eyJhbGciOi...     <span class="c">! auth token</span>
              Accept: application/json</pre>
<table>
<tr><th>HTTP verb</th><th>CRUD action</th><th>Meaning</th></tr>
<tr><td><b>POST</b></td><td>Create</td><td>Add a new resource</td></tr>
<tr><td><b>GET</b></td><td>Read</td><td>Retrieve — never changes anything</td></tr>
<tr><td><b>PUT / PATCH</b></td><td>Update</td><td>Replace / modify a resource</td></tr>
<tr><td><b>DELETE</b></td><td>Delete</td><td>Remove it</td></tr>
</table>
<p>Status codes worth recognizing: <b>200</b> OK · <b>201</b> created · <b>400</b> bad request · <b>401</b> unauthorized (bad/missing auth) · <b>403</b> forbidden · <b>404</b> not found · <b>500</b> server error. Authentication is typically basic (user:pass) to obtain a <b>token</b>, then the token rides in a header on every call.</p>
<p>REST is <b>stateless</b>: each request is self-contained — the server keeps no session memory between calls (that's what the token re-proves each time). Data almost always travels as <b>JSON</b> — next lesson.</p>`,
    },
  ],
  lab: {
    title: "Think like a controller",
    steps: [
      "No PT build this time — a design exercise that mirrors exam questions. Take your Module 3 topology (3 switches, VLANs, STP).",
      "List every task you performed per-device (create VLANs, set trunks, priorities…). Count the total CLI touches.",
      "Now write the 'intent' version: one policy statement per outcome (e.g. 'VLAN 10 exists everywhere; SW1 is STP root'). That's what you'd hand Catalyst Center once.",
      "Classify 10 activities into planes: OSPF hello (control), SSH session (management), a frame being MAC-switched (data), SNMP poll (management), ARP reply generation (control)…",
      "Sketch the API call you'd make: GET /api/v1/network-device to list devices; POST /api/v1/template to push a VLAN template. Label which are northbound.",
    ],
  },
  quiz: [
    { q: "Forwarding a frame based on a MAC table lookup belongs to which plane?", choices: ["Control", "Data", "Management", "Northbound"], answer: 1, explain: "Moving traffic = data plane. Building the MAC table's routing/switching logic = control plane; SSH to the box = management." },
    { q: "OSPF exchanging hellos and computing routes is which plane?", choices: ["Data", "Control", "Management", "Application"], answer: 1, explain: "The control plane makes forwarding decisions; protocols like OSPF/STP/ARP live here." },
    { q: "In SDN, the API between applications and the controller is the:", choices: ["Southbound API", "Northbound API", "Eastbound API", "CLI"], answer: 1, explain: "Apps sit 'above' the controller — northbound (usually REST). Devices sit below — southbound (NETCONF, OpenFlow…)." },
    { q: "Which is a southbound protocol a controller uses to program devices?", choices: ["REST toward apps", "NETCONF", "SMTP", "BGP only"], answer: 1, explain: "NETCONF (also RESTCONF, OpenFlow, even SSH/SNMP) are controller-to-device southbound options." },
    { q: "Which HTTP verb should retrieve data without modifying anything?", choices: ["POST", "GET", "PUT", "DELETE"], answer: 1, explain: "GET = read-only. POST creates, PUT/PATCH update, DELETE removes — the CRUD mapping." },
    { q: "A REST call returns 401. The problem is:", choices: ["The resource doesn't exist", "Missing or invalid authentication", "The server crashed", "The JSON was malformed"], answer: 1, explain: "401 Unauthorized = authentication failure. 404 = not found, 500 = server error, 400 = bad request." },
    { q: "REST APIs are called 'stateless' because:", choices: ["They never change device state", "Each request is self-contained; the server keeps no client session between calls", "They only use GET", "They don't use TCP"], answer: 1, explain: "Every request carries everything needed (including auth) — no server-side session memory." },
    { q: "Compared with traditional per-device management, a controller-based network primarily offers:", choices: ["A faster data plane on each switch", "Centralized policy/intent, global visibility and API-driven automation", "Elimination of all switches", "No need for security"], answer: 1, explain: "The win is central intent, consistency and automation; packets are still forwarded by the devices themselves." },
  ],
  cards: [
    { f: "The three planes", b: "Data: forward traffic (ASICs). Control: decide forwarding (OSPF, STP, ARP). Management: admin access (SSH, SNMP, syslog)." },
    { f: "SDN in one line", b: "Centralize control-plane intelligence in a controller with a global view; devices keep forwarding (data plane)." },
    { f: "Northbound vs southbound APIs", b: "Northbound: apps ↔ controller (REST). Southbound: controller ↔ devices (NETCONF, RESTCONF, OpenFlow, SSH, SNMP)." },
    { f: "Cisco Catalyst Center", b: "Enterprise controller (ex-DNA Center): intent-based config, assurance/telemetry, image management, northbound REST API." },
    { f: "SD-WAN idea", b: "Controllers steer WAN traffic across internet/MPLS/LTE links per centralized policy instead of per-router routing." },
    { f: "REST verbs → CRUD", b: "POST create · GET read · PUT/PATCH update · DELETE delete" },
    { f: "HTTP codes: 200/201/400/401/403/404/500", b: "OK · created · bad request · unauthorized · forbidden · not found · server error" },
    { f: "REST authentication pattern", b: "Authenticate once for a token; send the token in a header with every (stateless) request." },
    { f: "Where does ARP processing happen?", b: "Control plane — it builds tables; the data plane just uses them." },
    { f: "What stays on devices even in SDN?", b: "The data plane — hardware forwarding never centralizes." },
  ],
});
