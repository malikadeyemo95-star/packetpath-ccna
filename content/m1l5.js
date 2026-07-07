window.CCNA_REGISTER({
  id: "1.5",
  title: "The Cisco IOS CLI",
  objectives: [
    "Move between user EXEC, privileged EXEC and configuration modes",
    "Configure hostnames, passwords, banners and interfaces",
    "Save configs and explain running-config vs startup-config",
    "Use shortcuts, ? help, and show commands like a professional",
  ],
  sections: [
    {
      title: "Modes — where you are decides what you can type",
      html: `
<p>Cisco routers and switches run <b>IOS</b>, driven by a command line with strict <b>modes</b>. The prompt always tells you where you are:</p>
<table>
<tr><th>Mode</th><th>Prompt</th><th>You can…</th><th>Enter with</th></tr>
<tr><td>User EXEC</td><td><code>Router&gt;</code></td><td>Look around (limited)</td><td>log in</td></tr>
<tr><td>Privileged EXEC</td><td><code>Router#</code></td><td>All <code>show</code>/<code>debug</code>, save, reload</td><td><code>enable</code></td></tr>
<tr><td>Global config</td><td><code>Router(config)#</code></td><td>Change device-wide settings</td><td><code>configure terminal</code></td></tr>
<tr><td>Interface config</td><td><code>Router(config-if)#</code></td><td>Change one interface</td><td><code>interface g0/0</code></td></tr>
<tr><td>Line config</td><td><code>Router(config-line)#</code></td><td>Console/VTY access settings</td><td><code>line console 0</code></td></tr>
</table>
<pre><span class="p">Router></span> <span class="k">enable</span>
<span class="p">Router#</span> <span class="k">configure terminal</span>
<span class="p">Router(config)#</span> <span class="k">hostname R1</span>
<span class="p">R1(config)#</span> <span class="k">interface g0/0</span>
<span class="p">R1(config-if)#</span> <span class="k">exit</span>        <span class="c">! up one level</span>
<span class="p">R1(config)#</span> <span class="k">end</span>              <span class="c">! straight back to privileged EXEC</span>
<span class="p">R1#</span></pre>
<div class="tip">Time-savers the exam labs reward: commands abbreviate (<code>conf t</code>, <code>int g0/0</code>, <code>sh ip int br</code>); <b>Tab</b> completes; <b>?</b> lists what can come next; and you can run privileged commands from config mode by prefixing <code>do</code> (<code>do show ip interface brief</code>).</div>`,
    },
    {
      title: "The first-five-minutes config",
      html: `
<p>The standard baseline you'll type on every new device:</p>
<pre><span class="p">R1(config)#</span> <span class="k">hostname R1</span>
<span class="p">R1(config)#</span> <span class="k">enable secret StrongPass1</span>   <span class="c">! protects privileged EXEC (hashed)</span>
<span class="p">R1(config)#</span> <span class="k">service password-encryption</span> <span class="c">! obfuscates other plaintext passwords</span>
<span class="p">R1(config)#</span> <span class="k">banner motd #Authorized access only#</span>
<span class="p">R1(config)#</span> <span class="k">no ip domain-lookup</span>          <span class="c">! stop typos hanging as DNS lookups</span>
<span class="p">R1(config)#</span> <span class="k">line console 0</span>
<span class="p">R1(config-line)#</span> <span class="k">password ConPass1</span>
<span class="p">R1(config-line)#</span> <span class="k">login</span>                   <span class="c">! actually require the password</span>
<span class="p">R1(config-line)#</span> <span class="k">exec-timeout 5 0</span>        <span class="c">! log out idle sessions after 5 min</span></pre>
<p>Key distinctions the exam probes:</p>
<ul>
<li><code>enable secret</code> stores an <b>MD5-hashed</b> password and always wins over the legacy <code>enable password</code> (plaintext). Use secret, always.</li>
<li><code>service password-encryption</code> applies weak, reversible (type 7) encryption to line passwords — better than nothing, not real security.</li>
<li><code>login</code> on a line means "ask for the line password"; without it, the password sits unused.</li>
</ul>`,
    },
    {
      title: "Interfaces & giving a router an address",
      html: `
<pre><span class="p">R1(config)#</span> <span class="k">interface gigabitEthernet 0/0</span>
<span class="p">R1(config-if)#</span> <span class="k">ip address 192.168.1.1 255.255.255.0</span>
<span class="p">R1(config-if)#</span> <span class="k">description LAN-Floor1</span>
<span class="p">R1(config-if)#</span> <span class="k">no shutdown</span>
%LINK-5-CHANGED: Interface GigabitEthernet0/0, changed state to up</pre>
<p><b>Router interfaces are shut down by default</b> — <code>no shutdown</code> is the most-forgotten command in every first lab. Switch ports, by contrast, are up by default.</p>
<p>Your #1 sanity check forever after:</p>
<pre><span class="p">R1#</span> <span class="k">show ip interface brief</span>
Interface      IP-Address    OK? Method Status                Protocol
Gig0/0         192.168.1.1   YES manual up                    up
Gig0/1         unassigned    YES unset  administratively down down</pre>
<p>Read Status/Protocol exactly as you learned in lesson 1.4. Other daily drivers: <code>show running-config</code>, <code>show interfaces</code>, <code>show version</code> (IOS version, uptime, config register).</p>`,
    },
    {
      title: "Saving your work — the two configs",
      html: `
<p>IOS keeps two configurations, and confusing them costs real marks:</p>
<ul>
<li><b>running-config</b> — lives in RAM, is what the device is doing <i>right now</i>, changes the instant you type. Lost on power-off.</li>
<li><b>startup-config</b> — lives in NVRAM, is what loads at next boot. Only changes when you save.</li>
</ul>
<pre><span class="p">R1#</span> <span class="k">copy running-config startup-config</span>
Destination filename [startup-config]?   <span class="c">! press Enter</span>
Building configuration... [OK]
<span class="c">! the old shorthand 'write memory' / 'wr' does the same thing</span></pre>
<p>To undo any config line, prefix it with <code>no</code>: <code>no ip address</code>, <code>no shutdown</code>, <code>no hostname R1</code>. To wipe a device: <code>erase startup-config</code> then <code>reload</code>.</p>
<div class="gotcha">Reload without saving = all changes gone. Exam scenarios love a device that "lost its configuration after a power cycle" — the admin never copied running to startup.</div>
<p>Memory map worth knowing: <b>RAM</b> holds running-config and routing tables; <b>NVRAM</b> holds startup-config; <b>flash</b> holds the IOS image; <b>ROM</b> holds the bootstrap/ROMMON.</p>`,
    },
  ],
  lab: {
    title: "Baseline a router and switch from scratch",
    steps: [
      "New Packet Tracer file: one 2911 router, one 2960 switch, one PC, cabled PC→SW→R1. Open R1's CLI tab (say no to the setup dialog).",
      "Apply the full first-five-minutes config from this lesson: hostname, enable secret, console password with <code>login</code>, MOTD banner, <code>no ip domain-lookup</code>.",
      "Configure G0/0 with <code>192.168.1.1 255.255.255.0</code>, a description, and <code>no shutdown</code>. Verify with <code>show ip interface brief</code>.",
      "Give the PC 192.168.1.10/24 with gateway 192.168.1.1 and ping the router.",
      "Save with <code>copy run start</code>. Then toggle R1's power (Physical tab) and confirm the config survived. Repeat the baseline on SW1 for practice — same commands, no IP needed yet.",
    ],
  },
  quiz: [
    { q: "Which prompt indicates global configuration mode?", choices: ["Router>", "Router#", "Router(config)#", "Router(config-if)#"], answer: 2, explain: "Router(config)# is global config, reached via configure terminal from privileged EXEC (#)." },
    { q: "What does the command 'enable secret Cisco123' do?", choices: ["Sets a plaintext password for user EXEC", "Sets a hashed password protecting privileged EXEC", "Encrypts all line passwords", "Creates a local user account"], answer: 1, explain: "enable secret stores an MD5 hash and gates access to privileged EXEC mode. It overrides enable password." },
    { q: "You configure an IP on a router interface but the status stays 'administratively down'. What's missing?", choices: ["copy run start", "no shutdown", "login", "service password-encryption"], answer: 1, explain: "Router interfaces are disabled by default; no shutdown enables them." },
    { q: "Which config is lost if the device powers off before saving?", choices: ["startup-config", "running-config", "The IOS image", "The config register"], answer: 1, explain: "running-config lives in RAM. copy running-config startup-config persists it to NVRAM." },
    { q: "Where is the startup-config stored?", choices: ["RAM", "Flash", "NVRAM", "ROM"], answer: 2, explain: "NVRAM holds startup-config; flash holds the IOS image; RAM holds running state; ROM holds the bootstrap." },
    { q: "A console password is configured under line console 0 but users are never prompted for it. Why?", choices: ["The password is too short", "The login command is missing", "exec-timeout is set", "enable secret overrides it"], answer: 1, explain: "The login command tells the line to actually prompt for its password." },
    { q: "From interface config mode, which command returns you directly to privileged EXEC?", choices: ["exit", "end", "quit", "disable"], answer: 1, explain: "end (or Ctrl+Z) drops straight to privileged EXEC; exit only steps up one level." },
    { q: "Which command shows a one-line status summary of every interface?", choices: ["show running-config", "show version", "show ip interface brief", "show interfaces"], answer: 2, explain: "show ip interface brief lists each interface with IP, status and protocol — the everyday health check." },
  ],
  cards: [
    { f: "IOS mode prompts: > vs # vs (config)#", b: "> user EXEC · # privileged EXEC (enable) · (config)# global config (configure terminal)" },
    { f: "enable secret vs enable password", b: "secret = hashed, always preferred, overrides password (plaintext legacy)." },
    { f: "Command to persist your configuration", b: "copy running-config startup-config (or write memory)" },
    { f: "running-config vs startup-config — where do they live?", b: "running: RAM (live, volatile). startup: NVRAM (loaded at boot)." },
    { f: "Why can't you ping a freshly configured router interface?", b: "Interfaces default to shutdown — apply no shutdown." },
    { f: "Make a line password actually prompt", b: "Add the login command under the line (console/VTY) config." },
    { f: "Stop mistyped commands hanging as DNS lookups", b: "no ip domain-lookup" },
    { f: "Run a show command from config mode", b: "Prefix it with do — e.g. do show ip interface brief" },
    { f: "What lives in flash? In ROM?", b: "Flash: the IOS image. ROM: bootstrap/ROMMON recovery code." },
    { f: "end vs exit in config modes", b: "exit = up one level. end (Ctrl+Z) = straight back to privileged EXEC." },
  ],
});
