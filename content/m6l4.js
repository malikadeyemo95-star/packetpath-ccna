window.CCNA_REGISTER({
  id: "6.4",
  title: "VPNs & wireless security",
  objectives: [
    "Compare site-to-site IPsec and remote-access TLS VPNs",
    "Explain what IPsec provides and where GRE fits",
    "Trace the evolution WEP → WPA → WPA2 → WPA3",
    "Configure a WPA2/WPA3 WLAN and explain PSK vs 802.1X",
  ],
  sections: [
    {
      title: "VPNs — private tunnels over public wires",
      html: `
<p>A <b>VPN</b> builds an encrypted tunnel across an untrusted network (usually the internet) so remote sites and workers join the private network securely.</p>
<table>
<tr><th></th><th>Site-to-site</th><th>Remote access</th></tr>
<tr><td>Connects</td><td>Whole networks, router/firewall to router/firewall</td><td>One user's device to the network</td></tr>
<tr><td>Typical tech</td><td><b>IPsec</b></td><td><b>TLS/SSL</b> (e.g. Cisco Secure Client / AnyConnect)</td></tr>
<tr><td>User experience</td><td>Invisible — hosts just route through it</td><td>Client app, login, MFA</td></tr>
</table>
<p><b>IPsec</b> provides the security services on top of IP: <b>confidentiality</b> (encryption — AES), <b>integrity</b> (hashing — SHA), <b>authentication</b> (pre-shared keys or certificates) and <b>anti-replay</b>. Its limitation: classic IPsec can't carry multicast/broadcast — which breaks routing protocols like OSPF across the tunnel.</p>
<p>The fix: <b>GRE over IPsec</b>. GRE (Generic Routing Encapsulation) tunnels <i>anything</i> — multicast included — but encrypts <i>nothing</i>; wrap GRE inside IPsec and you get flexibility + security. (Scaling many sites: Cisco DMVPN builds dynamic hub-and-spoke IPsec meshes.)</p>
<div class="tip">Pairings the exam expects: site-to-site → IPsec. Remote worker in a browser/client → TLS. Need OSPF through the tunnel → GRE over IPsec. Encryption+integrity+auth on IP → IPsec's service list.</div>`,
    },
    {
      title: "Wireless security — a history of fixing WEP",
      html: `
<p>Wireless frames fly through walls; encryption is the perimeter. The lineage:</p>
<table>
<tr><th>Standard</th><th>Crypto</th><th>Verdict</th></tr>
<tr><td>WEP</td><td>RC4, static keys</td><td>Broken decades ago. Never use; recognizing it as broken IS the exam point</td></tr>
<tr><td>WPA</td><td>TKIP (RC4 wrapped)</td><td>Stopgap for WEP-era hardware; obsolete</td></tr>
<tr><td><b>WPA2</b></td><td><b>AES-CCMP</b></td><td>The long-reigning standard; still everywhere</td></tr>
<tr><td><b>WPA3</b></td><td>AES-GCMP + <b>SAE</b> handshake</td><td>Current best: SAE (Simultaneous Authentication of Equals) resists offline dictionary attacks on the passphrase and adds forward secrecy; also PMF (protected management frames)</td></tr>
</table>
<p>Orthogonal to the version is <b>how users authenticate</b>:</p>
<ul>
<li><b>Personal (PSK)</b> — one shared passphrase for everyone. Fine at home; in offices, everyone knowing one secret is a problem (leavers, leaks).</li>
<li><b>Enterprise (802.1X)</b> — each user authenticates individually via <b>EAP</b> against a <b>RADIUS</b> server (lesson 6.1's protocol earning its keep). Per-user credentials, revocable, logged.</li>
</ul>
<p>So "WPA2-Enterprise" = AES-CCMP encryption + 802.1X/RADIUS authentication; "WPA3-Personal" = GCMP + SAE passphrase.</p>`,
    },
    {
      title: "Configuring a secure WLAN (and 802.1X on wires)",
      html: `
<p>On a WLC (GUI, as in lesson 3.5): create the WLAN → Security tab → Layer 2 → choose <b>WPA2/WPA3</b> policy → pick <b>PSK</b> (enter passphrase) or <b>802.1X</b> (point at your RADIUS server's IP + shared secret) → apply to the AP group. On a home/SOHO router it's one page of the same choices.</p>
<p>Other wireless-adjacent hardening the blueprint mentions:</p>
<ul>
<li>Change default admin credentials on APs/WLCs; manage via HTTPS/SSH only.</li>
<li>Separate <b>guest SSID</b> mapped to an isolated VLAN — guests reach the internet, never the LAN.</li>
<li>Rogue AP detection (monitor-mode APs, lesson 3.5) — an unauthorized AP wired into your LAN is an open door past every firewall.</li>
</ul>
<p><b>802.1X isn't only wireless:</b> the same EAP/RADIUS machinery can gate wired switch ports — the connected device must authenticate before the port passes traffic. Roles: the <b>supplicant</b> (client software) ↔ <b>authenticator</b> (switch/AP — just a relay) ↔ <b>authentication server</b> (RADIUS).</p>
<div class="gotcha">Don't confuse the two "personal vs enterprise" axes on the exam: WPA2 vs WPA3 is the <i>crypto generation</i>; Personal vs Enterprise is the <i>authentication method</i>. Any combination exists.</div>`,
    },
  ],
  lab: {
    title: "Upgrade your WLAN's security",
    steps: [
      "Reopen the lesson 3.5 WLC topology (WLC + lightweight AP + laptop).",
      "Reconfigure the WLAN from open/WPA2-PSK to WPA2 with a strong passphrase; reconnect the laptop (Desktop → PC Wireless) and verify traffic flows.",
      "Add a second SSID 'Guest' mapped to a different VLAN/dynamic interface; connect a second wireless device and confirm it can reach the internet-side router but not the internal server (add an ACL if needed).",
      "If your PT version has a RADIUS server service: add a server, define a user, and switch the corporate SSID to WPA2-Enterprise (802.1X) — log in with per-user credentials.",
      "On the wired side, sketch the 802.1X roles for a switch port deployment: which box is supplicant, authenticator, auth server?",
    ],
  },
  quiz: [
    { q: "Two offices need a permanent encrypted connection between their networks over the internet. The standard solution is:", choices: ["A TLS remote-access VPN", "A site-to-site IPsec VPN", "GRE without encryption", "MPLS"], answer: 1, explain: "Network-to-network over the internet = site-to-site IPsec. TLS VPNs serve individual remote users." },
    { q: "Which is NOT a service IPsec provides?", choices: ["Confidentiality", "Integrity", "Anti-replay", "Multicast transport"], answer: 3, explain: "IPsec encrypts, authenticates, hashes and resists replay — but classic IPsec can't carry multicast; that's why GRE gets involved." },
    { q: "Why run GRE over IPsec instead of plain IPsec?", choices: ["GRE is faster", "GRE carries multicast/routing protocols; IPsec adds the encryption GRE lacks", "IPsec can't cross the internet", "GRE compresses traffic"], answer: 1, explain: "GRE tunnels anything but encrypts nothing; IPsec encrypts but won't carry multicast. Combined, OSPF can run through an encrypted tunnel." },
    { q: "Which wireless security protocol is considered fundamentally broken and must never be used?", choices: ["WPA2", "WPA3", "WEP", "802.1X"], answer: 2, explain: "WEP's RC4/static-key design was broken long ago; it appears on the exam only as the wrong answer." },
    { q: "WPA2 encrypts with:", choices: ["RC4/TKIP", "AES-CCMP", "DES", "SAE"], answer: 1, explain: "WPA2 = AES-CCMP. TKIP was WPA1's stopgap; SAE is WPA3's handshake, not a cipher." },
    { q: "What does WPA3's SAE handshake specifically improve?", choices: ["Range", "Resistance to offline dictionary attacks on the passphrase", "Roaming speed", "Channel selection"], answer: 1, explain: "SAE (a PAKE) means captured handshakes can't be brute-forced offline, and adds forward secrecy." },
    { q: "In 802.1X, the switch or AP plays the role of:", choices: ["Supplicant", "Authenticator — relaying EAP between client and RADIUS", "Authentication server", "Certificate authority"], answer: 1, explain: "Client = supplicant, switch/AP = authenticator (middleman), RADIUS = authentication server." },
    { q: "'WPA2-Enterprise' means:", choices: ["AES encryption with a shared passphrase", "AES-CCMP encryption with per-user 802.1X/RADIUS authentication", "TKIP with certificates", "WPA2 for companies with >100 APs"], answer: 1, explain: "Enterprise = 802.1X/EAP authentication per user; Personal = one pre-shared key. The crypto (CCMP) is the same." },
  ],
  cards: [
    { f: "Site-to-site vs remote-access VPN", b: "Site-to-site: network↔network, IPsec, invisible to hosts. Remote access: user device↔network, TLS client (AnyConnect)." },
    { f: "IPsec's four services", b: "Confidentiality (AES), integrity (SHA), authentication (PSK/certs), anti-replay." },
    { f: "Why GRE over IPsec?", b: "GRE carries multicast/routing protocols but is cleartext; IPsec encrypts it. Enables OSPF through the tunnel." },
    { f: "WEP / WPA / WPA2 / WPA3 — one word each", b: "Broken · stopgap (TKIP) · AES-CCMP standard · SAE + GCMP current best." },
    { f: "SAE", b: "WPA3's Simultaneous Authentication of Equals — passphrase handshake immune to offline dictionary attacks, with forward secrecy." },
    { f: "Personal vs Enterprise authentication", b: "Personal: one pre-shared key. Enterprise: per-user 802.1X/EAP against RADIUS." },
    { f: "802.1X roles", b: "Supplicant (client) ↔ Authenticator (switch/AP) ↔ Authentication server (RADIUS)." },
    { f: "Guest Wi-Fi design", b: "Separate SSID on an isolated VLAN — internet yes, internal LAN no." },
    { f: "Rogue AP", b: "An unauthorized AP on your wired LAN — bypasses the entire perimeter; detect with monitor-mode APs/WLC." },
    { f: "Cisco's remote-access VPN client", b: "Cisco Secure Client (formerly AnyConnect), typically TLS-based." },
  ],
});
