window.CCNA_REGISTER({
  id: "7.2",
  title: "JSON, config management & AI",
  objectives: [
    "Read JSON and recognize how XML and YAML represent structured data",
    "Compare Ansible and Terraform at CCNA depth",
    "Explain how AI/ML assist network operations (new v1.1 topic)",
    "Recognize configuration drift and how automation prevents it",
  ],
  sections: [
    {
      title: "JSON — the data format of every API",
      html: `
<p><b>JSON</b> (JavaScript Object Notation) is how REST APIs exchange data. Four things to know cold:</p>
<ul>
<li><b>Objects</b> — <code>{ }</code> hold key:value pairs; keys are <b>always double-quoted strings</b>.</li>
<li><b>Arrays</b> — <code>[ ]</code> hold ordered lists of values.</li>
<li>Values can be: string ("Gi0/1"), number (1500, no quotes), boolean (true/false, no quotes), null, or nested objects/arrays.</li>
<li>Pairs are comma-separated — and a trailing comma after the last item is <b>invalid</b>.</li>
</ul>
<pre>{
  "device": "R1",
  "uptimeDays": 42,
  "isReachable": true,
  "interfaces": [
    { "name": "GigabitEthernet0/0", "status": "up", "mtu": 1500 },
    { "name": "GigabitEthernet0/1", "status": "down", "mtu": 1500 }
  ],
  "location": null
}</pre>
<p>Exam questions show a blob and ask what's valid/what a value is. Checklist: double quotes on keys and strings; numbers/booleans/null unquoted; braces vs brackets matched; commas between (not after) items.</p>
<div class="gotcha">"uptimeDays": "42" and "uptimeDays": 42 are different — one is a string, one a number. And single quotes are not valid JSON, however normal they look in Python.</div>`,
    },
    {
      title: "Configuration management — Ansible & Terraform",
      html: `
<p>The disease being cured: <b>configuration drift</b> — 500 hand-typed device configs slowly diverging until no two match and nobody knows why. Config management tools define the desired state <i>once</i>, in files, and push/enforce it everywhere. The files live in <b>version control (Git)</b>: history, review, rollback — "infrastructure as code".</p>
<table>
<tr><th></th><th>Ansible</th><th>Terraform</th></tr>
<tr><td>Style</td><td>Procedural-ish tasks → desired state</td><td>Declarative desired state</td></tr>
<tr><td>Files</td><td><b>Playbooks</b> (YAML) + inventory</td><td>Configuration files (HCL)</td></tr>
<tr><td>Agent?</td><td><b>Agentless</b> — pushes over SSH/API</td><td>Agentless — talks to provider APIs</td></tr>
<tr><td>Sweet spot</td><td>Configuring existing devices/servers</td><td>Provisioning infrastructure (cloud, VMs)</td></tr>
</table>
<p>(You may also see Chef and Puppet named — older agent-based server tools; for the exam, Ansible = agentless + YAML playbooks is the headline fact.) YAML, JSON's indentation-based cousin, is human-friendlier and is what Ansible playbooks are written in.</p>
<pre><span class="c"># a taste of YAML — same data as a JSON object</span>
device: R1
interfaces:
  - name: GigabitEthernet0/0
  status: up</pre>`,
    },
    {
      title: "JSON, XML & YAML — same data, different syntax",
      html: `
<p>Network APIs and automation files commonly use three structured-data formats. The exam asks you to <b>recognize</b> them and read simple values:</p>
<table>
<tr><th>Format</th><th>How to recognize it</th><th>Common network use</th></tr>
<tr><td><b>JSON</b></td><td>Braces, brackets, quoted keys</td><td>REST API request and response bodies</td></tr>
<tr><td><b>XML</b></td><td>Opening and closing tags such as <code>&lt;hostname&gt;</code></td><td>NETCONF data and older APIs</td></tr>
<tr><td><b>YAML</b></td><td>Indentation and <code>key: value</code> lines</td><td>Ansible playbooks and human-edited config</td></tr>
</table>
<pre><span class="c">&lt;!-- XML --&gt;</span>
&lt;device&gt;
  &lt;hostname&gt;R1&lt;/hostname&gt;
  &lt;reachable&gt;true&lt;/reachable&gt;
&lt;/device&gt;</pre>
<p>They can describe the same nested data. JSON and XML are explicit and machine-friendly; YAML is compact and readable but indentation is meaningful.</p>`,
    },
    {
      title: "AI & machine learning in operations (v1.1's new topic)",
      html: `
<p>The 200-301 v1.1 blueprint added AI awareness. What you need:</p>
<ul>
<li><b>Machine learning</b> — systems learn patterns from data rather than following hand-written rules. Two flavors to name: <b>supervised</b> (trained on labeled examples) and <b>unsupervised</b> (finds structure/anomalies in unlabeled data).</li>
<li><b>Predictive analytics</b> — ML on telemetry forecasts problems: "this AP's client count and retries trend toward saturation"; "this optic's light levels degrade like ones that failed."</li>
<li><b>Generative AI</b> — LLM assistants that draft configs, explain logs, and answer questions in natural language (Cisco is embedding these in Catalyst Center/Meraki dashboards).</li>
<li>Where it lives: controller platforms aggregate telemetry from the whole network — exactly the data ML needs. <b>AI ops doesn't replace the fundamentals</b>: someone still has to understand why the recommendation makes sense (that's the whole CCNA).</li>
</ul>
<div class="tip">Exam-level depth here is recognition, not math: match "labeled training data" → supervised, "anomaly detection on unlabeled telemetry" → unsupervised, "drafts a config from a prompt" → generative AI, "forecasts failures from trends" → predictive analytics.</div>`,
    },
  ],
  lab: {
    title: "JSON reps",
    steps: [
      "Without running anything: write, by hand, a valid JSON object describing your Module 4 lab — device name, an array of three interface objects (name, IP, up/down boolean), and an OSPF object (process ID number, router-id string).",
      "Validate your JSON by pasting it into any JSON validator (or a browser console with JSON.parse). Fix every complaint — each one is an exam question you just got wrong safely.",
      "Convert the same data to YAML by hand, then compare readability.",
      "Take this REST scenario and write the call: 'fetch all devices from Catalyst Center' → verb? URI? auth header? expected status code?",
      "Reflect: which three repetitive tasks from your labs would you automate first with Ansible, and what would the playbook's desired state say?",
    ],
  },
  quiz: [
    { q: "Which JSON snippet is valid?", choices: ["{ name: \"R1\" }", "{ \"name\": 'R1' }", "{ \"name\": \"R1\" }", "{ \"name\" = \"R1\" }"], answer: 2, explain: "Keys and strings need double quotes, separated by a colon. Unquoted keys, single quotes and = are all invalid." },
    { q: "In JSON, square brackets [ ] denote:", choices: ["An object of key:value pairs", "An ordered array of values", "A comment", "A string"], answer: 1, explain: "[ ] = array (ordered list); { } = object (key:value pairs)." },
    { q: "\"mtu\": 1500 versus \"mtu\": \"1500\" — the difference is:", choices: ["None — JSON treats them identically", "The first is a number, the second a string", "The second is invalid", "The first is invalid"], answer: 1, explain: "Quotes make it a string. Both are valid JSON but different data types — a favorite trick question." },
    { q: "Ansible is best described as:", choices: ["An agent-based compiler", "An agentless automation tool using YAML playbooks over SSH/APIs", "A hypervisor", "A routing protocol"], answer: 1, explain: "Ansible pushes configuration from playbooks with no agent on the managed device." },
    { q: "The problem where device configurations gradually diverge from the standard is called:", choices: ["Route flapping", "Configuration drift", "Split-brain", "Convergence"], answer: 1, explain: "Config drift — the core disease that declarative config management plus version control cures." },
    { q: "Which data format is identified by paired tags such as &lt;hostname&gt;R1&lt;/hostname&gt;?", choices: ["JSON", "XML", "YAML", "CSV"], answer: 1, explain: "XML encloses values in opening and closing tags. JSON uses braces/brackets; YAML relies on indentation and key: value lines." },
    { q: "An ML system flags 'unusual' traffic patterns without ever being shown labeled attack examples. This is:", choices: ["Supervised learning", "Unsupervised learning", "Generative AI", "A REST API"], answer: 1, explain: "Learning structure/anomalies from unlabeled data = unsupervised. Labeled training = supervised." },
    { q: "An assistant in a network dashboard drafts a VLAN configuration from a plain-English request. This is an example of:", choices: ["Predictive analytics", "Generative AI", "Unsupervised learning", "SNMP polling"], answer: 1, explain: "Producing new content (configs, text) from prompts is generative AI — new on the v1.1 blueprint." },
  ],
  cards: [
    { f: "JSON object vs array", b: "{ } object = key:value pairs (keys double-quoted) · [ ] array = ordered values." },
    { f: "JSON value types", b: "string, number, boolean (true/false), null, object, array — only strings take quotes." },
    { f: "Three classic JSON validity traps", b: "Single quotes, unquoted keys, trailing commas — all invalid." },
    { f: "Ansible — three facts", b: "Agentless (SSH/API push) · playbooks in YAML · great for configuring existing devices." },
    { f: "Terraform — two facts", b: "Declarative infrastructure-as-code (HCL); sweet spot is provisioning cloud/VM infrastructure." },
    { f: "Configuration drift", b: "Hand-managed configs diverging over time — cured by desired-state automation + version control." },
    { f: "Recognize JSON / XML / YAML", b: "JSON: braces and quoted keys · XML: paired tags · YAML: indentation and key: value lines." },
    { f: "Supervised vs unsupervised ML", b: "Supervised: learns from labeled examples. Unsupervised: finds patterns/anomalies in unlabeled data." },
    { f: "Predictive analytics vs generative AI", b: "Predictive: forecasts issues from telemetry trends. Generative: creates content (configs, explanations) from prompts." },
    { f: "YAML", b: "Indentation-based data format, human-friendly; the language of Ansible playbooks." },
  ],
});
