window.CCNA_REGISTER({
  id: "3.5",
  title: "Wireless networking & WLC",
  objectives: [
    "Explain 802.11 fundamentals: SSIDs, BSS/ESS, channels and bands",
    "Choose non-overlapping channels and understand why",
    "Compare autonomous vs lightweight APs and CAPWAP",
    "Describe WLC port/interface types and AP modes",
  ],
  sections: [
    {
      title: "802.11 building blocks",
      html: `
<p>Wi-Fi is IEEE <b>802.11</b>. Its vocabulary:</p>
<ul>
<li><b>SSID</b> — the network name clients see.</li>
<li><b>BSS</b> (Basic Service Set) — one AP and its clients; the AP's MAC serves as the <b>BSSID</b>. The coverage area is the Basic Service Area.</li>
<li><b>ESS</b> (Extended Service Set) — multiple APs advertising the <b>same SSID</b>, joined by a wired <i>distribution system</i>, so clients roam between them.</li>
<li><b>Mesh</b> — APs relay traffic wirelessly where cabling is impractical.</li>
</ul>
<p>Wireless is <b>half duplex on a shared medium</b> — only one radio talks per channel at a time (CSMA/CA, collision <i>avoidance</i>). More clients on an AP = less airtime each. This is why wireless design is really <i>channel and coverage</i> design.</p>
<table>
<tr><th>Standard</th><th>Band</th><th>Notable</th></tr>
<tr><td>802.11b/g</td><td>2.4 GHz</td><td>Legacy</td></tr>
<tr><td>802.11n</td><td>2.4 + 5</td><td>MIMO</td></tr>
<tr><td>802.11ac</td><td>5</td><td>Gigabit-class Wi-Fi</td></tr>
<tr><td>802.11ax (Wi-Fi 6/6E)</td><td>2.4 + 5 (+6 GHz)</td><td>Efficiency in dense environments</td></tr>
</table>`,
    },
    {
      title: "Bands & channels — the 1, 6, 11 rule",
      html: `
<p><b>2.4 GHz</b>: longer range, better wall penetration, but crowded (microwaves, Bluetooth) and only <b>three non-overlapping channels: 1, 6, 11</b>. Adjacent channels (e.g. 3 and 5) overlap and interfere — worse than sharing!</p>
<figure class="fig">
<svg viewBox="0 0 640 130" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="2.4GHz channel overlap">
  <g font-size="11">
    <path d="M 30 100 Q 90 20 150 100" fill="var(--accent)" opacity="0.5"/>
    <path d="M 250 100 Q 310 20 370 100" fill="var(--good)" opacity="0.5"/>
    <path d="M 470 100 Q 530 20 590 100" fill="var(--warn)" opacity="0.5"/>
    <path d="M 130 100 Q 190 35 250 100" fill="var(--bad)" opacity="0.35"/>
    <text x="90" y="115" text-anchor="middle" fill="var(--text)">ch 1</text>
    <text x="190" y="115" text-anchor="middle" fill="var(--bad)">ch 3 — overlaps!</text>
    <text x="310" y="115" text-anchor="middle" fill="var(--text)">ch 6</text>
    <text x="530" y="115" text-anchor="middle" fill="var(--text)">ch 11</text>
  </g>
</svg>
<figcaption>2.4 GHz: only 1, 6 and 11 avoid overlapping each other.</figcaption>
</figure>
<p><b>5 GHz</b>: many non-overlapping channels, higher speeds, shorter range. Modern designs put capacity on 5 GHz (and 6 GHz with Wi-Fi 6E) and treat 2.4 GHz as legacy/IoT coverage.</p>
<p>Neighboring APs in an ESS should use <b>different non-overlapping channels</b> with overlapping <i>coverage</i> (~10–15%) so clients roam seamlessly without the APs interfering.</p>`,
    },
    {
      title: "Autonomous vs lightweight — and CAPWAP",
      html: `
<p>Two ways to run a fleet of APs:</p>
<ul>
<li><b>Autonomous APs</b> — each AP is fully self-contained and individually configured. Fine for a café; a nightmare at 200 APs.</li>
<li><b>Lightweight APs</b> — the AP keeps only the real-time radio functions; everything else (config, auth, roaming logic, RF management) moves to a central <b>Wireless LAN Controller</b>. This is <b>split-MAC architecture</b>.</li>
</ul>
<p>Each lightweight AP builds a <b>CAPWAP</b> tunnel pair to its WLC (UDP <b>5246</b> control, encrypted with DTLS, and UDP <b>5247</b> data). Client traffic rides the tunnel to the controller, which applies policy centrally. The WLC also auto-tunes channels and power across the fleet, and coordinates roaming.</p>
<p>Deployment variants worth recognizing: WLC as an appliance in the data center (<i>centralized/unified</i>), embedded in a switch stack, or <b>cloud-managed</b> (e.g. Meraki). In small offices, <b>FlexConnect</b> lets a lightweight AP switch traffic locally if the WAN to the controller dies.</p>`,
    },
    {
      title: "WLC concepts you'll be asked about",
      html: `
<p><b>AP modes</b> — a lightweight AP can run as:</p>
<table>
<tr><th>Mode</th><th>Does</th></tr>
<tr><td><b>Local</b></td><td>Default — serves clients, tunnels traffic to the WLC</td></tr>
<tr><td><b>FlexConnect</b></td><td>Serves clients; can switch locally if the WLC is unreachable</td></tr>
<tr><td>Monitor</td><td>No clients — dedicated sensor (rogue detection, IDS)</td></tr>
<tr><td>Sniffer</td><td>Captures raw 802.11 frames for analysis (Wireshark)</td></tr>
<tr><td>Rogue detector</td><td>Wired-side rogue correlation</td></tr>
<tr><td>Bridge/Mesh</td><td>Point-to-point/mesh backhaul link</td></tr>
</table>
<p><b>WLC connections</b>: management traffic uses the <b>management interface</b>; each WLAN maps client traffic to a <b>dynamic interface</b> (one per VLAN, like SVIs for Wi-Fi); the physical ports uplink to the switch — usually as an LAG trunk carrying all those VLANs.</p>
<p>Configuring a WLAN on a controller is GUI work: create the WLAN (SSID), map it to a dynamic interface/VLAN, pick the security profile (WPA2/WPA3 — details in lesson 6.4), and enable it on the AP groups. You'll do exactly this in the lab.</p>
<div class="tip">Port/protocol facts the exam checks: CAPWAP control = UDP 5246, data = UDP 5247. Lightweight + WLC = split-MAC. AP that keeps working locally when the controller link dies = FlexConnect.</div>`,
    },
  ],
  lab: {
    title: "A controller-based WLAN in Packet Tracer",
    steps: [
      "Topology: WLC (3504), a lightweight AP (LAP-PT), a switch, a DHCP server (or router providing DHCP), and a wireless laptop. Cable AP and WLC to the switch.",
      "Give the WLC's management interface an IP and make sure the AP can reach it (same VLAN/subnet keeps it simple). Watch the AP join the controller (its light changes; it can take a minute).",
      "Browse to the WLC from a PC (https management GUI). Create a WLAN: SSID 'CCNA-Lab', WPA2-PSK with a strong passphrase, mapped to the management interface.",
      "On the laptop, connect to the SSID from the PC Wireless tab. Confirm it gets a DHCP address and can ping the wired network.",
      "In Simulation mode, capture the CAPWAP traffic between AP and WLC — identify UDP 5246/5247.",
    ],
  },
  quiz: [
    { q: "The non-overlapping channels in the 2.4 GHz band are:", choices: ["1, 5, 9", "1, 6, 11", "2, 7, 12", "All 11 channels"], answer: 1, explain: "Only 1, 6 and 11 (in most countries) avoid mutual overlap at 2.4 GHz." },
    { q: "Multiple APs advertising the same SSID over a wired distribution system form a(n):", choices: ["BSS", "IBSS", "ESS", "Mesh"], answer: 2, explain: "An Extended Service Set lets clients roam among APs sharing one SSID." },
    { q: "In the split-MAC architecture, real-time radio functions stay on the AP while management functions move to the:", choices: ["Switch", "WLC", "RADIUS server", "DNS server"], answer: 1, explain: "Lightweight APs handle transmission/acknowledgment; the WLC handles config, roaming, RF and security policy." },
    { q: "CAPWAP control traffic uses:", choices: ["TCP 443", "UDP 5246", "UDP 5247", "TCP 5246"], answer: 1, explain: "Control = UDP 5246 (DTLS-encrypted); data = UDP 5247." },
    { q: "Which AP mode keeps serving local clients when the WAN link to the WLC fails?", choices: ["Local", "Monitor", "FlexConnect", "Sniffer"], answer: 2, explain: "FlexConnect can locally switch traffic during controller unreachability — ideal for branch offices." },
    { q: "Compared with 2.4 GHz, the 5 GHz band offers:", choices: ["Longer range and fewer channels", "More non-overlapping channels and higher speeds, but shorter range", "Better wall penetration", "No interference ever"], answer: 1, explain: "5 GHz trades range/penetration for many clean channels and bandwidth." },
    { q: "Why is wireless communication half duplex?", choices: ["The standard forbids full duplex for security", "All radios on a channel share one medium — only one can transmit at a time (CSMA/CA)", "APs lack the hardware", "Because of CAPWAP tunneling"], answer: 1, explain: "The RF channel is shared; radios avoid collisions by waiting — halving effective throughput as clients increase." },
    { q: "On a WLC, client traffic for each WLAN/VLAN is mapped to a(n):", choices: ["Management interface", "Dynamic interface", "Service port", "Console port"], answer: 1, explain: "Dynamic interfaces connect WLANs to their wired VLANs — one per VLAN, like SVIs for wireless." },
  ],
  cards: [
    { f: "BSS vs ESS", b: "BSS: one AP + its clients (BSSID = AP radio MAC). ESS: multiple APs, same SSID, wired together for roaming." },
    { f: "2.4 GHz non-overlapping channels", b: "1, 6, 11" },
    { f: "2.4 GHz vs 5 GHz tradeoff", b: "2.4: range/penetration, crowded, 3 clean channels. 5: more channels, faster, shorter range." },
    { f: "Autonomous vs lightweight AP", b: "Autonomous: self-contained, configured per-AP. Lightweight: radio only; WLC centrally manages (split-MAC)." },
    { f: "CAPWAP ports", b: "UDP 5246 control (DTLS) · UDP 5247 data" },
    { f: "FlexConnect", b: "Lightweight AP mode that locally switches client traffic if the WLC becomes unreachable — branch-office insurance." },
    { f: "Monitor mode AP", b: "Serves no clients; dedicated to scanning — rogue AP detection, interference, IDS." },
    { f: "Why half duplex on Wi-Fi?", b: "Shared RF channel; CSMA/CA lets one transmitter speak at a time." },
    { f: "WLC dynamic interface", b: "Maps a WLAN's client traffic to a wired VLAN — one dynamic interface per VLAN." },
    { f: "Wi-Fi 6 standard name", b: "802.11ax (Wi-Fi 6; 6E adds the 6 GHz band)" },
  ],
});
