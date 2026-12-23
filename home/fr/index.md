# KhonsuGraph — Conçu pour les chasseurs.

Suivez les connexions. Découvrez les preuves.

KhonsuGraph est une application de bureau open source d’investigation par graphe, construite sur HawDB. Importez vos données, interrogez-les en Cypher ou en SQL, trouvez les chemins entre les enregistrements et partagez les résultats sous forme de tableaux de bord.

## Notre approche

Du suivi des traces à l’analyse de données, on a toujours trouvé des réponses en reliant des indices.

### Préhistoire — Les chasseurs suivaient les traces

Les chasseurs observaient les empreintes, les branches cassées et d’autres signes pour savoir où l’animal était allé.

Des traces reliées indiquent une direction.

### Égypte antique — Les voyageurs s’aidaient de la lune

Khonsou est le dieu de la lune dans l’Égypte antique. Son nom signifie « voyageur » et a inspiré celui de KhonsuGraph.

Le clair de lune aidait les voyageurs à trouver leur chemin la nuit.

### Grandes découvertes — Les navigateurs observaient les étoiles

Les navigateurs fixaient leur cap d’après la position des étoiles, les vents, les courants et les journaux de bord.

Les étoiles reliées ont formé des cartes pour naviguer.

### Aujourd’hui — Les analystes suivent les données

Les analystes cherchent des indices dans les journaux, les actifs, les identités et les transactions.

Des données reliées donnent une vue complète d’un événement.

KhonsuGraph applique la même méthode à l’analyse de données : Relier les indices, trouver la vérité

KhonsuGraph. Conçu pour les chasseurs.

- **Analystes sécurité**: Analyser les chemins d’attaque et les menaces.
- **SRE**: Trouver les causes racines et cartographier les dépendances.
- **Enquêteurs fraude**: Repérer les transactions inhabituelles et les liens cachés.
- **Chercheurs**: Étudier la structure des réseaux complexes.

KhonsuGraph — Built for Hunters. Conçu pour les chasseurs.

## Sources de données

Importez des nœuds et des relations depuis un CSV, synchronisez vos ressources AWS, copiez une base Neo4j ou Cartography, ou écrivez un plugin pour votre propre système.

[Documentation des sources](https://khonsugraph.com/docs/fr/data-sources)

## Requêtes Cypher et SQL

Parcourez le schéma, écrivez des requêtes et affichez les résultats sous forme de tableau ou de graphe.

[Guide des requêtes](https://khonsugraph.com/docs/fr/queries)

## Recherche de chemins

Explorez à partir de n’importe quel nœud, filtrez par nombre de sauts et par type de relation, et trouvez le plus court chemin vers une cible.

[Exploration de chemins](https://khonsugraph.com/docs/fr/investigations)

## Algorithmes de graphe

Classez les nœuds avec PageRank et la centralité d’intermédiarité, détectez les communautés et les composantes connexes, et calculez les plus courts chemins. Les résultats concordent avec networkx.

[Analyse de graphe](https://khonsugraph.com/docs/fr/analysis)

## Origine des données

Chaque enregistrement indique sa source et sa date d’écriture. Enregistrez une investigation, puis rouvrez-la après une mise à jour des données pour vérifier vos conclusions.

[Investigations enregistrées](https://khonsugraph.com/docs/fr/investigations#saved-investigations)

## Tableaux de bord

Réunissez graphes, graphiques, tableaux et filtres partagés dans un fichier .dash en texte brut, facile à partager.

[Guide des tableaux de bord](https://khonsugraph.com/docs/fr/dashboards)

## Qu’est-ce que KhonsuGraph ?

KhonsuGraph est une application de bureau gratuite et open source pour travailler avec des graphes HawDB locaux. Elle réunit des requêtes Cypher et SQL au dialecte PostgreSQL, un canevas de graphe, des plugins de sources de données et des tableaux de bord en texte brut.

## Mon graphe quitte-t-il ma machine ?

Le stockage et les requêtes restent sur votre ordinateur. Les plugins de sources peuvent contacter les systèmes que vous configurez, comme AWS. Si vous utilisez un agent IA externe, ses propres paramètres de données et de confidentialité s’appliquent.

## Quelles plateformes sont prises en charge ?

Les Mac avec Apple silicon et Windows 64 bits. Consultez GitHub Releases pour les paquets actuellement disponibles. Les paquets Windows ne sont pas signés.

## S’agit-il d’un produit officiel HawDB ?

Non. KhonsuGraph est un projet indépendant construit sur HawDB. Il est gratuit et open source sous licence Apache-2.0.

## Puis-je utiliser n’importe quelle requête Cypher ?

KhonsuGraph utilise la syntaxe Cypher prise en charge par HawDB, qui diffère des autres bases de données de graphes. Consultez le guide des requêtes pour les motifs pris en charge et les limites actuelles.

## Quelle différence avec Neo4j Browser ou Bloom ?

KhonsuGraph est une application de bureau dotée de son propre moteur de graphe embarqué, HawDB : aucun serveur de base de données à exploiter. Elle ajoute l’exploration de chemins, des preuves au niveau des enregistrements, des algorithmes de graphe et une ligne de commande JSON pour les agents IA. Son plugin Neo4j peut copier une base Neo4j existante, y compris une base remplie par Cartography, dans un graphe local.

## Fonctionne-t-il avec Claude Code et d’autres agents IA ?

Oui. La ligne de commande khonsu imprime du JSON structuré pour chaque commande ; tout agent capable d’exécuter des commandes shell peut donc l’utiliser, et l’application peut installer une compétence d’agent pour Claude Code. L’agent lit le schéma, exécute des requêtes et rédige des tableaux de bord ; vous vérifiez le résultat dans la fenêtre.

[GitHub](https://github.com/JetSquirrel/KhonsuGraph)
