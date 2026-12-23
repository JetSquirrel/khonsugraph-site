# KhonsuGraph — Für Jäger gebaut.

Den Verbindungen folgen. Die Beweise aufdecken.

KhonsuGraph ist eine quelloffene Desktop-App für Graphuntersuchungen auf Basis von HawDB. Importieren Sie Daten, fragen Sie sie mit Cypher oder SQL ab, finden Sie Pfade zwischen Datensätzen und teilen Sie die Ergebnisse als Dashboards.

## Unser Ansatz

Vom Fährtenlesen bis zur Datenanalyse: Antworten finden sich, wenn man Hinweise miteinander verbindet.

### Urzeit — Jäger folgten Fährten

Jäger deuteten Fußspuren, abgebrochene Äste und andere Zeichen, um zu erkennen, wohin ein Tier gezogen war.

Verbundene Spuren zeigen eine Richtung.

### Altes Ägypten — Reisende nutzten das Mondlicht

Chons ist der altägyptische Mondgott. Sein Name bedeutet „Reisender“; nach ihm ist KhonsuGraph benannt.

Mondlicht half Reisenden, nachts den Weg zu finden.

### Zeitalter der Entdeckungen — Seefahrer lasen die Sterne

Seefahrer bestimmten ihren Kurs nach dem Stand der Sterne sowie nach Wind, Strömung und Logbüchern.

Aus verbundenen Sternen entstanden Karten für die Navigation.

### Heute — Analysten folgen Daten

Analysten suchen Hinweise in Logs, Assets, Identitäten und Transaktionen.

Verbundene Daten zeigen das ganze Bild eines Vorfalls.

KhonsuGraph überträgt diesen Ansatz auf die Datenanalyse: Hinweise verbinden, Wahrheit finden

KhonsuGraph. Für Jäger gebaut.

- **Sicherheitsanalysten**: Angriffspfade und Bedrohungen analysieren.
- **SREs**: Ursachen finden und Dienstabhängigkeiten erfassen.
- **Betrugsermittler**: Ungewöhnliche Transaktionen und versteckte Verbindungen erkennen.
- **Forschende**: Die Struktur komplexer Netzwerke untersuchen.

KhonsuGraph — Built for Hunters. Für Jäger gebaut.

## Datenquellen verbinden

Importieren Sie Knoten und Beziehungen aus CSV, synchronisieren Sie AWS-Ressourcen, kopieren Sie eine Neo4j- oder Cartography-Datenbank oder schreiben Sie ein Plugin für Ihr eigenes System.

[Datenquellen](https://khonsugraph.com/docs/de/data-sources)

## Abfragen mit Cypher und SQL

Durchsuchen Sie das Schema, schreiben Sie Abfragen und zeigen Sie die Ergebnisse als Tabelle oder Graph an.

[Abfrage-Leitfaden](https://khonsugraph.com/docs/de/queries)

## Pfade finden

Erkunden Sie den Graphen von einem beliebigen Knoten aus, filtern Sie nach Hops und Beziehungstyp und finden Sie den kürzesten Pfad zu einem Ziel.

[Pfadexploration](https://khonsugraph.com/docs/de/investigations)

## Graphalgorithmen

Bewerten Sie Knoten mit PageRank und Betweenness, erkennen Sie Communitys und Zusammenhangskomponenten und berechnen Sie kürzeste Pfade. Die Ergebnisse stimmen mit networkx überein.

[Graphanalyse](https://khonsugraph.com/docs/de/analysis)

## Datenherkunft prüfen

Jeder Datensatz enthält seine Quelle und den Zeitpunkt der Speicherung. Speichern Sie eine Untersuchung und öffnen Sie sie nach Datenänderungen erneut, um Ihre Ergebnisse zu prüfen.

[Gespeicherte Untersuchungen](https://khonsugraph.com/docs/de/investigations#saved-investigations)

## Dashboards erstellen

Kombinieren Sie Graphen, Diagramme, Tabellen und gemeinsame Filter in einer .dash-Textdatei, die sich leicht teilen lässt.

[Dashboard-Leitfaden](https://khonsugraph.com/docs/de/dashboards)

## Was ist KhonsuGraph?

KhonsuGraph ist eine kostenlose, quelloffene Desktop-App für lokale HawDB-Graphen. Sie bietet Cypher- und SQL-Abfragen im PostgreSQL-Dialekt, eine Graph-Zeichenfläche, Datenquellen-Plugins und Dashboards als Textdateien.

## Verlässt mein Graph meinen Rechner?

Speicherung und Abfragen laufen auf Ihrem Computer. Quellen-Plugins können die von Ihnen konfigurierten Systeme kontaktieren, etwa AWS. Wenn Sie einen externen KI-Agenten verwenden, gelten dessen eigene Datenschutz- und Datenverarbeitungseinstellungen.

## Welche Plattformen werden unterstützt?

Macs mit Apple silicon und 64-Bit-Windows. Aktuell verfügbare Pakete finden Sie in den GitHub Releases. Windows-Pakete sind nicht signiert.

## Ist das ein offizielles HawDB-Produkt?

Nein. KhonsuGraph ist ein unabhängiges Projekt auf Basis von HawDB. Es ist kostenlos und quelloffen unter der Apache-2.0-Lizenz.

## Kann ich jede Cypher-Abfrage verwenden?

KhonsuGraph nutzt die von HawDB unterstützte Cypher-Syntax, die sich von anderen Graphdatenbanken unterscheidet. Unterstützte Muster und aktuelle Einschränkungen finden Sie im Abfrage-Leitfaden.

## Worin unterscheidet es sich von Neo4j Browser oder Bloom?

KhonsuGraph ist eine Desktop-App mit eigener eingebetteter Graph-Engine, HawDB, sodass kein Datenbankserver betrieben werden muss. Sie bietet Pfadexploration, Belege auf Datensatzebene, Graphalgorithmen und eine JSON-Kommandozeile für KI-Agenten. Das Neo4j-Plugin kann eine bestehende Neo4j-Datenbank, auch eine von Cartography gefüllte, in einen lokalen Graphen kopieren.

## Funktioniert es mit Claude Code und anderen KI-Agenten?

Ja. Die khonsu-Kommandozeile gibt bei jedem Befehl strukturiertes JSON aus, sodass jeder Agent mit Shell-Zugriff sie nutzen kann; die App kann zudem einen Agent-Skill für Claude Code installieren. Der Agent liest das Schema, führt Abfragen aus und schreibt Dashboards; Sie prüfen das Ergebnis im Fenster.

[GitHub](https://github.com/JetSquirrel/KhonsuGraph)
