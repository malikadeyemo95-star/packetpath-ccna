window.CCNA_REGISTER({
  id: "5.3",
  title: "NTP, SNMP, Syslog & file transfer",
  objectives: [
    "Configure NTP client/server relationships and explain stratum",
    "Describe SNMP components: manager, agent, MIB, traps",
    "Rank the eight syslog severity levels from memory",
    "Compare FTP and TFTP for IOS file operations",
    "Use CDP and LLDP to discover directly connected neighbors",
  ],
  sections: [
    {
      title: "CDP & LLDP — discover the next device",
      html: `
<p><b>CDP</b> (Cisco Discovery Protocol) and <b>LLDP</b> (Link Layer Discovery Protocol) advertise a device's identity and capabilities to its <b>directly connected</b> neighbors. Both work at Layer 2, so they can reveal a neighbor even when IP addressing is missing or broken.</p>
<table>
<tr><th></th><th>CDP</th><th>LLDP</th></tr>
<tr><td>Vendor</td><td>Cisco proprietary</td><td>Open IEEE standard</td></tr>
<tr><td>Default on Cisco IOS</td><td>Usually enabled</td><td>Usually disabled</td></tr>
<tr><td>Useful output</td><td colspan="2">Device name, local/remote port, platform, capabilities, and management IP</td></tr>
</table>
<pre><span class="p">SW1#</span> <span class="k">show cdp neighbors</span>
<span class="p">SW1#</span> <span class="k">show cdp neighbors detail</span>
<span class="p">SW1(config)#</span> <span class="k">no cdp run</span>              <span class="c">! disable CDP globally</span>
<span class="p">SW1(config)#</span> <span class="k">lldp run</span>                 <span class="c">! enable LLDP globally</span>
<span class="p">SW1#</span> <span class="k">show lldp neighbors detail</span></pre>
<div class="gotcha">Discovery protocols only report one hop away; they do not map the whole routed network. Disable them on untrusted edge ports because advertisements reveal useful device details.</div>`,
    },
    {
      title: "NTP — one clock to rule them all",
      html: `
<p>Logs are useless if every device disagrees about the time; certificates and authentication can break outright. <b>NTP</b> (UDP <b>123</b>) synchronizes clocks across the network.</p>
<p><b>Stratum</b> measures distance from the reference clock: stratum 0 = the atomic/GPS source itself, stratum 1 = a server directly attached to one, stratum 2 = a client of stratum 1… up to 15; 16 means unsynchronized. Lower is better.</p>
<pre><span class="p">R1(config)#</span> <span class="k">ntp server 216.239.35.0</span>      <span class="c">! become a client of a public server</span>
<span class="p">R1(config)#</span> <span class="k">ntp master 3</span>                 <span class="c">! or: serve time yourself at stratum 3</span>
<span class="p">R1#</span> <span class="k">show ntp status</span>
Clock is synchronized, stratum 4, reference is 216.239.35.0
<span class="p">R1#</span> <span class="k">show ntp associations</span>
<span class="p">R1(config)#</span> <span class="k">clock timezone PST -8</span>        <span class="c">! display timezone (NTP itself runs on UTC)</span></pre>
<p>Typical design: two internal routers sync to public NTP and serve everyone else — consistent time with minimal internet chatter.</p>`,
    },
    {
      title: "SNMP — structured monitoring",
      html: `
<p><b>SNMP</b> lets a monitoring system watch (and optionally configure) devices:</p>
<ul>
<li><b>Manager</b> (NMS) — the monitoring server (e.g. LibreNMS, SolarWinds).</li>
<li><b>Agent</b> — the process on each device answering queries.</li>
<li><b>MIB</b> — the database of variables (OIDs) an agent exposes: interface counters, CPU, temperature…</li>
</ul>
<p>Operations: the manager <b>Get</b>s values and <b>Set</b>s writable ones (UDP <b>161</b> to the agent); the agent pushes unsolicited <b>Trap</b> alerts to the manager (UDP <b>162</b>) when events happen — interface down, threshold crossed.</p>
<p>Versions: <b>v2c</b> — community strings ("passwords" in cleartext: <code>public</code>/<code>private</code> defaults are an attack vector); <b>v3</b> — real authentication and encryption. Use v3 where possible; read-only community strings if you must run v2c.</p>
<pre><span class="p">R1(config)#</span> <span class="k">snmp-server community CCNAro RO</span>   <span class="c">! read-only community (v2c)</span>
<span class="p">R1(config)#</span> <span class="k">snmp-server host 10.0.0.50 traps CCNAro</span></pre>`,
    },
    {
      title: "Syslog — the eight levels",
      html: `
<p>IOS events become <b>syslog messages</b>, shown on the console and optionally shipped to a syslog server (UDP <b>514</b>). Format: <code>%FACILITY-SEVERITY-MNEMONIC: text</code> — e.g. <code>%LINEPROTO-5-UPDOWN</code>.</p>
<table>
<tr><th>#</th><th>Level</th><th>Mnemonic sentence</th></tr>
<tr><td>0</td><td>Emergency</td><td rowspan="8"><b>E</b>very <b>A</b>wesome <b>C</b>isco <b>E</b>ngineer <b>W</b>ill <b>N</b>eed <b>I</b>ce cream <b>D</b>aily</td></tr>
<tr><td>1</td><td>Alert</td></tr>
<tr><td>2</td><td>Critical</td></tr>
<tr><td>3</td><td>Error</td></tr>
<tr><td>4</td><td>Warning</td></tr>
<tr><td>5</td><td>Notification</td></tr>
<tr><td>6</td><td>Informational</td></tr>
<tr><td>7</td><td>Debugging</td></tr>
</table>
<p>Setting a level means "log this severity <b>and everything more severe</b> (numerically lower)":</p>
<pre><span class="p">R1(config)#</span> <span class="k">logging host 10.0.0.50</span>          <span class="c">! send to syslog server</span>
<span class="p">R1(config)#</span> <span class="k">logging trap warnings</span>           <span class="c">! levels 0–4 to the server</span>
<span class="p">R1(config)#</span> <span class="k">logging console informational</span>
<span class="p">R1(config)#</span> <span class="k">service timestamps log datetime msec</span>
<span class="p">R1(config)#</span> <span class="k">logging synchronous</span>             <span class="c">! stop logs interrupting your typing (line con 0)</span>
<span class="p">R1#</span> <span class="k">show logging</span></pre>
<div class="tip">Know the numbers cold: interface up/down messages are level 5 (notifications); debug output is level 7. "logging trap 4" sends 0 through 4 — not just 4.</div>`,
    },
    {
      title: "FTP & TFTP — moving IOS images and configs",
      html: `
<table>
<tr><th></th><th>TFTP</th><th>FTP</th></tr>
<tr><td>Transport</td><td>UDP <b>69</b></td><td>TCP <b>21</b> control / <b>20</b> data</td></tr>
<tr><td>Auth</td><td>None</td><td>Username/password</td></tr>
<tr><td>Fit</td><td>Quick LAN copies of configs/images</td><td>Larger/authenticated transfers</td></tr>
</table>
<pre><span class="p">R1#</span> <span class="k">copy running-config tftp:</span>        <span class="c">! back up a config</span>
<span class="p">R1#</span> <span class="k">copy tftp: flash:</span>                <span class="c">! pull a new IOS image</span>
<span class="p">R1(config)#</span> <span class="k">ip ftp username admin</span>    <span class="c">! credentials for ftp: copies</span>
<span class="p">R1(config)#</span> <span class="k">ip ftp password Cisco123</span>
<span class="p">R1#</span> <span class="k">show flash:</span>                      <span class="c">! verify space and the copied image</span>
<span class="p">R1(config)#</span> <span class="k">boot system flash:isr4300-universalk9.17.03.05.SPA.bin</span></pre>
<p>Upgrade discipline: check flash space → copy the image → verify (IOS auto-checks the hash) → set the boot system statement → save → reload in a window. Keep the old image until the new one has booted cleanly.</p>`,
    },
  ],
  lab: {
    title: "A managed network: time, logs, backups",
    steps: [
      "Topology: R1, SW1, and a server (10.0.0.50) with NTP, Syslog and TFTP services enabled in Packet Tracer.",
      "Point R1 and SW1 at the server with <code>ntp server 10.0.0.50</code>; verify with <code>show ntp status</code> (synchronized, note the stratum) and <code>show clock</code>.",
      "Configure <code>logging host 10.0.0.50</code> and <code>service timestamps log datetime msec</code> on both. Bounce an interface (shut/no shut) and find the %LINEPROTO-5-UPDOWN message in the server's Syslog service tab — note its level (5).",
      "Back up both configs: <code>copy running-config tftp:</code> to 10.0.0.50. Then check the server's TFTP file list.",
      "Set <code>logging trap warnings</code> and bounce the interface again — the level-5 message no longer reaches the server (console still shows it). Explain why.",
    ],
  },
  quiz: [
    { q: "An NTP device at stratum 4 gets its time from a device at stratum:", choices: ["5", "3", "0", "Any stratum"], answer: 1, explain: "Stratum = distance from the reference; you sit one level below (numerically above) your source. A stratum-4 device syncs to stratum 3." },
    { q: "Which port/protocol carries NTP?", choices: ["TCP 123", "UDP 123", "UDP 161", "TCP 514"], answer: 1, explain: "NTP is UDP 123. (161 is SNMP; 514 is syslog.)" },
    { q: "In SNMP, unsolicited alerts sent by a device to the monitoring server are called:", choices: ["Gets", "Sets", "Traps", "Polls"], answer: 2, explain: "Traps (UDP 162) are agent-initiated notifications; Get/Set are manager-initiated (UDP 161)." },
    { q: "What critical improvement does SNMPv3 bring over v2c?", choices: ["Faster polling", "Authentication and encryption instead of cleartext community strings", "More MIB variables", "TCP transport"], answer: 1, explain: "v2c 'secures' access with cleartext community strings; v3 adds real auth and privacy." },
    { q: "Syslog severity 0 to 7 in order — which is level 5?", choices: ["Warning", "Notification", "Informational", "Error"], answer: 1, explain: "Emergency(0) Alert(1) Critical(2) Error(3) Warning(4) Notification(5) Informational(6) Debugging(7). Link up/down = 5." },
    { q: "'logging trap 3' sends which messages to the syslog server?", choices: ["Level 3 only", "Levels 3–7", "Levels 0–3", "All levels"], answer: 2, explain: "Setting a level includes everything at that severity or more severe — 0 through 3." },
    { q: "Which transfer protocol needs no authentication and runs on UDP 69?", choices: ["FTP", "SFTP", "TFTP", "SCP"], answer: 2, explain: "TFTP: trivial, UDP 69, no login — the quick LAN copy tool." },
    { q: "Which discovery protocol is an open standard suitable for multivendor networks?", choices: ["CDP", "LLDP", "NTP", "SNMP"], answer: 1, explain: "LLDP is the IEEE open standard. CDP is Cisco proprietary; both discover directly connected Layer 2 neighbors." },
  ],
  cards: [
    { f: "NTP port and purpose", b: "UDP 123 — synchronizes device clocks; essential for meaningful logs and certificates." },
    { f: "NTP stratum", b: "Hops from the reference clock: 1 = attached to the source, 15 max, 16 = unsynchronized. Lower is better." },
    { f: "SNMP components", b: "Manager (NMS) ↔ Agent (on device) exposing the MIB of OIDs. Get/Set to 161; Traps from agent to 162." },
    { f: "SNMPv2c vs v3", b: "v2c: cleartext community strings. v3: authentication + encryption — use it." },
    { f: "Syslog levels 0–7", b: "Emergency, Alert, Critical, Error, Warning, Notification, Informational, Debugging." },
    { f: "Which level are interface up/down messages? Debug output?", b: "Up/down = 5 (notification). Debug = 7." },
    { f: "logging trap N sends…", b: "Severity N and everything more severe (0 through N) to the syslog server." },
    { f: "CDP vs LLDP", b: "Both discover directly connected Layer 2 neighbors. CDP is Cisco proprietary; LLDP is the open multivendor standard." },
    { f: "TFTP vs FTP ports", b: "TFTP UDP 69, no auth · FTP TCP 21 control / 20 data, with credentials." },
    { f: "Back up a config to a server", b: "copy running-config tftp: (supply server IP and filename)" },
  ],
});
