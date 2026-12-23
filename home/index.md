# KhonsuGraph — Built for Hunters.

Follow the connections. Uncover the evidence.

KhonsuGraph is an open-source, local-first desktop app for graph investigation, built on HawDB. Import your data, query it with Cypher or SQL, find paths between records, and share the results as dashboards.

## Our approach

From following tracks to analyzing data, people have always found answers by connecting clues.

### Prehistory — Hunters followed tracks

Hunters read footprints, broken branches and other signs to work out where an animal had gone.

Connected tracks show a direction.

### Ancient Egypt — Travelers used moonlight

Khonsu is the ancient Egyptian god of the moon. His name means “traveler,” and KhonsuGraph is named after him.

Moonlight helped travelers find their way at night.

### Age of Exploration — Navigators read the stars

Navigators set their course from the position of the stars, along with winds, currents and voyage records.

Connected stars became charts for navigation.

### Today — Analysts follow data

Analysts look for clues in logs, assets, identities and transactions.

Connected data shows the full picture of an event.

KhonsuGraph applies the same approach to data analysis: Connect clues. Find the truth.

KhonsuGraph. Built for Hunters.

- **Security analysts**: Analyze attack paths and threats.
- **SREs**: Find root causes and map service dependencies.
- **Fraud investigators**: Identify unusual transactions and hidden links.
- **Researchers**: Study the structure of complex networks.

KhonsuGraph — Built for Hunters.

## Connect data sources

Import nodes and relationships from CSV, sync AWS resources, copy a Neo4j or Cartography database, or write a plugin for your own system.

[Data sources](https://khonsugraph.com/docs/data-sources)

## Query with Cypher or SQL

Browse the schema, write queries, and view the results as a table or a graph.

[Query guide](https://khonsugraph.com/docs/queries)

## Find paths

Explore from any node, filter by number of hops and relationship type, and find the shortest path to a target.

[Path exploration](https://khonsugraph.com/docs/investigations)

## Run graph algorithms

Rank nodes with PageRank and betweenness, detect communities and connected components, and compute shortest paths. Results match networkx.

[Graph analysis](https://khonsugraph.com/docs/analysis)

## Trace data sources

Every record includes its source and when it was written. Save an investigation and reopen it after the data changes to check your findings.

[Saved investigations](https://khonsugraph.com/docs/investigations#saved-investigations)

## Build dashboards

Combine graphs, charts, tables and shared filters in a plain-text .dash file that is easy to share.

[Dashboard guide](https://khonsugraph.com/docs/dashboards)

## What is KhonsuGraph?

KhonsuGraph is a free, open-source desktop app for working with local HawDB graphs. It includes Cypher and PostgreSQL-dialect SQL queries, a graph canvas, data source plugins and plain-text dashboards.

## Is my data uploaded anywhere?

KhonsuGraph stores and queries graphs on your computer. Data source plugins connect only to the systems you configure, such as AWS. If you use an external AI agent, that agent’s own privacy and data settings apply.

## Which platforms are supported?

Apple silicon Macs and 64-bit Windows. See GitHub Releases for the packages currently available. Windows packages are unsigned.

## Is this an official HawDB product?

No. KhonsuGraph is an independent project built on HawDB. It is free and open source under the Apache-2.0 license.

## Does it support all Cypher queries?

No. KhonsuGraph supports the Cypher syntax available in HawDB, which differs from other graph databases. See the query guide for supported syntax and current limitations.

## How is it different from Neo4j Browser or Bloom?

KhonsuGraph is a desktop app with an embedded graph engine, HawDB, so there is no database server to run. It also provides path exploration, record-level data sources, graph algorithms and a JSON command line for AI agents. The Neo4j plugin can copy an existing Neo4j database, including one populated by Cartography, into a local graph.

## Does it work with Claude Code and other AI agents?

Yes. Every khonsu command outputs structured JSON, so any agent that can run shell commands can use it. The app can also install an agent skill for Claude Code.

[GitHub](https://github.com/JetSquirrel/KhonsuGraph)
