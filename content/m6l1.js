window.CCNA_REGISTER({
  id: "6.1",
  title: "Security concepts & AAA",
  objectives: [
    "Define the CIA triad and core threat vocabulary",
    "Recognize common attacks: spoofing, MITM, DoS, social engineering",
    "Explain AAA and compare RADIUS with TACACS+",
    "Apply password policy, MFA and secure device-access practices",
  ],
  sections: [
    {
      title: "Vocabulary: CIA, threats, vulnerabilities",
      html: `
<p>Security thinking starts with the <b>CIA triad</b> — what you're protecting:</p>
<ul>
<li><b>Confidentiality</b> — only authorized eyes see the data (encryption, access control).</li>
<li><b>Integrity</b> — data isn't altered in transit or storage (hashing, signatures).</li>
<li><b>Availability</b> — systems work when needed (redundancy, DoS protection).</li>
</ul>
<p>Precision vocabulary the exam checks: a <b>vulnerability</b> is a weakness; an <b>exploit</b> is the tool/technique that uses the weakness; a <b>threat</b> is the potential for someone to use it; <b>mitigation</b> is what you do about it.</p>`,
    },
    {
      title: "The attack catalogue",
      html: `
<table>
<tr><th>Attack</th><th>What happens</th></tr>
<tr><td><b>Spoofing</b></td><td>Faking an identity — source IP, MAC, or DHCP server (a "rogue DHCP" handing out itself as gateway)</td></tr>
<tr><td><b>Man-in-the-middle</b></td><td>Attacker inserts themselves into the path and relays traffic — often via <b>ARP poisoning</b>: gratuitous ARP replies claiming the gateway's IP maps to the attacker's MAC</td></tr>
<tr><td><b>DoS / DDoS</b></td><td>Exhausting a resource so legitimate users can't use it — e.g. <b>TCP SYN flood</b>: endless SYNs, never completing the handshake, filling the connection table. DDoS = from many (botnet) sources</td></tr>
<tr><td><b>Reflection/amplification</b></td><td>Small spoofed queries to third-party servers produce big replies aimed at the victim</td></tr>
<tr><td><b>Reconnaissance</b></td><td>Scanning and probing to map targets before attacking</td></tr>
<tr><td><b>Malware</b></td><td>Virus (attaches to files, needs user action), worm (self-propagates), trojan (masquerades as legitimate software)</td></tr>
<tr><td><b>Social engineering</b></td><td>Hacking humans: <b>phishing</b> (mass fake emails), <b>spear phishing</b> (targeted at specific people), <b>vishing</b> (voice), <b>whaling</b> (targeting executives), pretexting, tailgating</td></tr>
</table>
<div class="tip">Match the tell-tale detail: "gratuitous ARP" → ARP poisoning/MITM. "Half-open connections" → SYN flood. "Email appears to be from the CEO to the finance officer" → spear phishing/whaling. Layer 2 defenses for several of these are lesson 6.3.</div>`,
    },
    {
      title: "AAA — who, what, and proof",
      html: `
<p><b>AAA</b> separates three security questions:</p>
<ul>
<li><b>Authentication</b> — who are you? (password, certificate, token)</li>
<li><b>Authorization</b> — what may you do? (privilege level, allowed commands)</li>
<li><b>Accounting</b> — what did you do? (logs of sessions and commands)</li>
</ul>
<p>Enterprises centralize AAA on servers (Cisco ISE) so credentials aren't scattered across 500 devices. Two protocols connect devices to the AAA server:</p>
<table>
<tr><th></th><th>TACACS+</th><th>RADIUS</th></tr>
<tr><td>Port</td><td>TCP 49</td><td>UDP 1812/1813 (auth/accounting)</td></tr>
<tr><td>Encryption</td><td>Entire payload</td><td>Only the password field</td></tr>
<tr><td>AAA separation</td><td>Full — per-command authorization</td><td>Auth+authorization combined</td></tr>
<tr><td>Best for</td><td><b>Device administration</b></td><td><b>Network/user access</b> (802.1X, VPN, Wi-Fi)</td></tr>
</table>
<p>Local fallback is standard practice: if the AAA server is unreachable, a locally configured account still gets you in.</p>
<pre><span class="p">R1(config)#</span> <span class="k">username admin secret StrongPass1</span>
<span class="p">R1(config)#</span> <span class="k">line vty 0 4</span>
<span class="p">R1(config-line)#</span> <span class="k">login local</span>       <span class="c">! use the local user database</span>
<span class="p">R1(config-line)#</span> <span class="k">transport input ssh</span></pre>`,
    },
    {
      title: "Passwords, MFA and hardening habits",
      html: `
<p>Password program elements: length beats complexity theater (passphrases), no reuse, and <b>multi-factor authentication</b> — combining at least two of:</p>
<ul>
<li>Something you <b>know</b> (password/PIN)</li>
<li>Something you <b>have</b> (phone app code, hardware token, smart card)</li>
<li>Something you <b>are</b> (fingerprint, face — biometrics)</li>
</ul>
<p>Two passwords = still one factor. A <b>digital certificate</b> is another authentication method — a CA-signed public key proving identity (how HTTPS servers authenticate to you).</p>
<p>Device-access hardening you already partly know from lesson 1.5, completed:</p>
<pre><span class="p">R1(config)#</span> <span class="k">service password-encryption</span>
<span class="p">R1(config)#</span> <span class="k">login block-for 120 attempts 3 within 60</span>  <span class="c">! brute-force brake</span>
<span class="p">R1(config)#</span> <span class="k">ip ssh version 2</span>
<span class="p">R1(config-line)#</span> <span class="k">exec-timeout 5 0</span>
<span class="c">! + banner with legal warning, NTP for accurate logs, syslog for accounting</span></pre>
<p>And the physical layer of security people forget: locked racks and closets — console access is total access (password recovery works for anyone holding the cable).</p>`,
    },
  ],
  lab: {
    title: "Local AAA and SSH-only management",
    steps: [
      "On your standard router+switch+PC topology: create <code>username admin secret ...</code> on R1, generate SSH keys (<code>ip domain-name lab.local</code> then <code>crypto key generate rsa</code>, 1024+ bits), and enable <code>ip ssh version 2</code>.",
      "Configure VTY lines: <code>login local</code> and <code>transport input ssh</code>. From the PC: <code>ssh -l admin 192.168.1.1</code> — you're in. Try <code>telnet 192.168.1.1</code> — refused.",
      "Add <code>login block-for 120 attempts 3 within 60</code>, then deliberately fail three SSH logins and watch the lockout.",
      "Set <code>enable secret</code>, and confirm the privilege ladder: SSH login (authentication) → user EXEC → enable (a second gate) → privileged EXEC.",
      "Discussion: which of the A's did each step implement? Where would RADIUS/TACACS+ slot into this picture in a 500-device network?",
    ],
  },
  quiz: [
    { q: "Encrypting data so only authorized parties can read it addresses which CIA element?", choices: ["Confidentiality", "Integrity", "Availability", "Accounting"], answer: 0, explain: "Confidentiality = secrecy. Integrity = no tampering; availability = uptime." },
    { q: "An attacker sends gratuitous ARP replies binding the gateway's IP to their own MAC. This is:", choices: ["A SYN flood", "ARP poisoning enabling man-in-the-middle", "DHCP starvation", "Phishing"], answer: 1, explain: "Poisoned ARP caches send hosts' traffic through the attacker — classic MITM setup." },
    { q: "A server's connection table fills with half-open TCP sessions. The attack is:", choices: ["ARP spoofing", "A SYN flood (DoS)", "A worm", "Vishing"], answer: 1, explain: "SYN floods send endless SYNs and never complete the handshake, exhausting the listener's resources." },
    { q: "A carefully crafted email targets your CFO specifically, appearing to come from the CEO. This is:", choices: ["Mass phishing", "Spear phishing / whaling", "Pretexting only", "A trojan"], answer: 1, explain: "Targeted phishing = spear phishing; aimed at executives it's also called whaling." },
    { q: "In AAA, determining which commands a logged-in admin may run is:", choices: ["Authentication", "Authorization", "Accounting", "Auditing"], answer: 1, explain: "Authentication proves identity; authorization sets permissions; accounting records actions." },
    { q: "Which protocol encrypts its entire payload and is preferred for device administration?", choices: ["RADIUS", "TACACS+", "SNMPv2c", "Kerberos"], answer: 1, explain: "TACACS+ (TCP 49) fully encrypts and separates AAA — ideal for managing network devices. RADIUS suits network access." },
    { q: "A password plus a code from a phone app is:", choices: ["Two passwords — one factor", "Two-factor authentication (know + have)", "Biometric authentication", "Certificate authentication"], answer: 1, explain: "Something you know + something you have = MFA. Two knowledge items would still be single-factor." },
    { q: "RADIUS uses which ports?", choices: ["TCP 49", "UDP 1812/1813", "TCP 443", "UDP 500"], answer: 1, explain: "UDP 1812 (authentication) and 1813 (accounting). TCP 49 is TACACS+." },
  ],
  cards: [
    { f: "CIA triad", b: "Confidentiality (secrecy), Integrity (no tampering), Availability (uptime)." },
    { f: "Vulnerability vs exploit vs threat vs mitigation", b: "Weakness · technique that uses it · potential for it to be used · the countermeasure." },
    { f: "ARP poisoning", b: "Fake (gratuitous) ARP replies redirect LAN traffic through the attacker → man-in-the-middle." },
    { f: "SYN flood", b: "DoS via endless half-open TCP handshakes filling the connection table." },
    { f: "Phishing / spear phishing / whaling / vishing", b: "Mass email fraud · targeted individual · targeting executives · by phone." },
    { f: "AAA", b: "Authentication (who are you), Authorization (what may you do), Accounting (what did you do)." },
    { f: "TACACS+ vs RADIUS — ports", b: "TACACS+: TCP 49 · RADIUS: UDP 1812/1813" },
    { f: "TACACS+ vs RADIUS — use case", b: "TACACS+: device admin (full encryption, per-command authz). RADIUS: network access (802.1X, VPN, Wi-Fi)." },
    { f: "MFA factors", b: "Know (password) · Have (token/phone) · Are (biometric). Two of different types = MFA." },
    { f: "SSH-only remote management (VTY)", b: "username … secret, crypto key generate rsa, then line vty: login local + transport input ssh." },
  ],
});
