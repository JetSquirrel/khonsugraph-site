# A MITRE ATT&CK knowledge graph you can query in your own words

Put ATT&CK techniques, groups and software in one local graph with the processes, hosts and accounts from your logs. An ontology says what each label means, so you, or an AI agent, can check whether the graph can answer a question before writing a query, and then ask it as "which techniques ran on which devices".

## Join ATT&CK with your logs

The example builds techniques, tactics, mitigations, groups and software from the ATT&CK STIX bundle, and processes, hosts, users and addresses from two OTRF Sysmon recordings: 1,838 nodes and 20,591 relationships, with INDICATES from a process to each technique a rule matches.

[Attack chain example](https://khonsugraph.com/docs/examples#attack-chain)

## Say what the labels mean

A mapping file says Host is a Device and User an Account; an ATT&CK pack adds Technique, Tactic and Mitigation. About twenty core concepts ship with the app, and nothing is written into the graph.

[Concepts and mappings](https://khonsugraph.com/docs/ontology#files)

## Check before you query

khonsu graph ontology check says, for each thing a question is about, whether the graph holds records of it. When something is missing it exits 3 with not_investigable and says why: unknown_term, no_mapping or not_in_graph.

[Ask before you query](https://khonsugraph.com/docs/ontology#commands)

## Ask in the ontology's words

With --semantic, (d:Device) becomes the labels mapped to Device in this graph and [:indicates] the types mapped to indicates. The result shows the statement that ran and the unreviewed drafts it rests on.

[Semantic queries](https://khonsugraph.com/docs/ontology#semantic)

## Credential dumping in public Sysmon data.

The application repository builds this graph from public data and ships the ATT&CK pack and the mapping in examples/security/ontology. Run it from a repository checkout with KhonsuGraph 0.4.0 or later.

```sh
# 01 — Build the graph from ATT&CK and two Sysmon recordings
$ sh examples/datasets/fetch.sh scratch/datasets/raw
$ node examples/datasets/build.mjs security scratch/datasets/raw scratch/datasets/security
$ khonsu graph init graphs/security
$ khonsu source add --db graphs/security --plugin csv --name "security data" \
    -c 'nodes=[{"path":"'"$PWD"'/scratch/datasets/security/nodes.csv","label_column":"label","id_column":"id"}]' \
    -c 'edges=[{"path":"'"$PWD"'/scratch/datasets/security/edges.csv","type_column":"type","source_column":"source","target_column":"target","id_column":"id"}]'
$ khonsu plugin sync --source security-data

# 02 — Can this graph answer for accounts, devices and techniques?
$ khonsu graph ontology check -d graphs/security \
    --entities account,device,technique --ontology examples/security/ontology

# 03 — How do accounts reach techniques in this graph?
$ khonsu graph ontology path --from Account --to Technique \
    -d graphs/security --ontology examples/security/ontology

# 04 — Ask in the ontology's words
$ khonsu query -d graphs/security --semantic --ontology examples/security/ontology \
    --cypher "MATCH (t:Technique)<-[:indicates]-(:Process)-[:runs_on]->(:Device) RETURN t.name, count(*) AS n"
```

- Step 03 returns the Cypher pattern (a:User)-[:STARTED]->(:Process)-[:INDICATES]->(b:Technique), ready for MATCH.
- Step 04 runs as MATCH (t:Technique)<-[:INDICATES]-(:Process)-[:RAN_ON]->(:Host) … and counts LSASS Memory 23 times, Account Discovery once and Windows Remote Management once: the credential dumping and PowerShell remoting the two recordings captured.
- The example mapping is a draft, so every answer lists it under drafts; an agent says so when it reports a finding.

## What it does not claim

- An INDICATES relationship means a process matched a rule for a technique. It is a lead, not proof the technique was used.
- The rules come from the example's dataset script. KhonsuGraph joins the data you bring; it ships no detection rules of its own.
- Ontology packs and mappings are files that you, a plugin or an agent write. Until a person sets "status": "certified", answers list them under drafts.
- The query checks read patterns with a scanner, not a parser. What they cannot read they leave alone rather than guess.
- ATT&CK® is a registered trademark of The MITRE Corporation. KhonsuGraph is an independent project, not affiliated with MITRE.

## What is an ontology in KhonsuGraph?

A set of JSON files that says what a graph's labels and relationship types are: a Host label is a Device, a RAN_ON relationship is runs_on. About twenty core concepts ship with the app, such as Account, Device, Process and IPAddress, and domain packs such as the ATT&CK pack extend them.

## Do I have to change my graph?

No. The ontology lives in files, never in the graph, so a graph rebuilt from its sources means the same thing. Pass a file or folder with --ontology PATH, or put files in the ontology folder of your config folder; plugins can ship their own.

## Can an AI agent use it?

Yes. khonsu graph ontology resolve host tells an agent which labels a word means in this graph, check tells it when the graph cannot answer, and query --semantic reports the statement that actually ran, so a person can review it.

## Does KhonsuGraph detect attacks?

No. It is a workbench for investigating data you bring. In the example, the links from processes to techniques come from rules in the dataset script, and each is a lead to check against the records behind it.

## Which version has the ontology commands?

KhonsuGraph 0.4.0 and later, together with --semantic and --validate-only. Run khonsu --version to see what you have.

## Is it free?

Yes. KhonsuGraph is open source under the Apache-2.0 license, with release packaging for Apple silicon macOS and 64-bit Windows.

[Download](https://github.com/JetSquirrel/KhonsuGraph/releases) · [Documentation](https://khonsugraph.com/docs/)
