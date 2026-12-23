# KhonsuGraph — Feito para caçadores.

Siga as conexões. Descubra as evidências.

O KhonsuGraph é um aplicativo de desktop open source para investigação com grafos, construído sobre o HawDB. Importe seus dados, consulte-os com Cypher ou SQL, encontre caminhos entre registros e compartilhe os resultados em painéis.

## Nossa abordagem

De seguir pegadas a analisar dados, sempre encontramos respostas conectando pistas.

### Pré-história — Caçadores seguiam pegadas

Os caçadores observavam pegadas, galhos quebrados e outros sinais para saber para onde um animal tinha ido.

Pegadas conectadas mostram uma direção.

### Egito Antigo — Viajantes usavam a luz da lua

Khonsu é o deus da lua do Egito Antigo. Seu nome significa “viajante” e deu origem ao nome KhonsuGraph.

A luz da lua ajudava os viajantes a encontrar o caminho à noite.

### Era das Navegações — Navegadores observavam as estrelas

Os navegadores definiam o rumo pela posição das estrelas, pelos ventos, pelas correntes e pelos diários de bordo.

Estrelas conectadas formaram mapas para a navegação.

### Hoje — Analistas seguem dados

Os analistas buscam pistas em logs, ativos, identidades e transações.

Dados conectados mostram o quadro completo de um evento.

O KhonsuGraph aplica o mesmo método à análise de dados: Conecte pistas, encontre a verdade

KhonsuGraph. Feito para caçadores.

- **Analistas de segurança**: Analisam caminhos de ataque e ameaças.
- **SREs**: Encontram causas raiz e dependências entre serviços.
- **Investigadores de fraude**: Identificam transações incomuns e vínculos ocultos.
- **Pesquisadores**: Estudam a estrutura de redes complexas.

KhonsuGraph — Built for Hunters. Feito para caçadores.

## Conexão de fontes de dados

Importe nós e relacionamentos de um CSV, sincronize recursos da AWS, copie um banco Neo4j ou Cartography, ou escreva um plugin para o seu próprio sistema.

[Fontes de dados](https://khonsugraph.com/docs/pt/data-sources)

## Consultas em Cypher e SQL

Explore o esquema, escreva consultas e veja os resultados como tabela ou grafo.

[Guia de consultas](https://khonsugraph.com/docs/pt/queries)

## Busca de caminhos

Explore a partir de qualquer nó, filtre por número de saltos e tipo de relacionamento e encontre o caminho mais curto até um alvo.

[Exploração de caminhos](https://khonsugraph.com/docs/pt/investigations)

## Algoritmos de grafos

Classifique nós com PageRank e intermediação, detecte comunidades e componentes conexos e calcule os caminhos mais curtos. Os resultados coincidem com o networkx.

[Análise de grafos](https://khonsugraph.com/docs/pt/analysis)

## Origem dos dados

Cada registro informa a fonte e quando foi gravado. Salve uma investigação e reabra-a depois que os dados mudarem para conferir suas conclusões.

[Investigações salvas](https://khonsugraph.com/docs/pt/investigations#saved-investigations)

## Painéis

Combine grafos, gráficos, tabelas e filtros compartilhados em um arquivo .dash de texto simples, fácil de compartilhar.

[Guia de painéis](https://khonsugraph.com/docs/pt/dashboards)

## O que é o KhonsuGraph?

O KhonsuGraph é um aplicativo de desktop gratuito e open source para trabalhar com grafos HawDB locais. Ele inclui consultas Cypher e SQL no dialeto PostgreSQL, uma tela de grafo, plugins de fontes de dados e painéis em texto simples.

## Meu grafo sai da minha máquina?

O armazenamento e as consultas ficam no seu computador. Os plugins de fontes podem acessar os sistemas que você configurar, como a AWS. Se você usar um agente de IA externo, valem as configurações de dados e privacidade dele.

## Quais plataformas são compatíveis?

Macs com Apple silicon e Windows de 64 bits. Consulte o GitHub Releases para ver os pacotes disponíveis. Os pacotes para Windows não são assinados.

## Este é um produto oficial do HawDB?

Não. O KhonsuGraph é um projeto independente construído sobre o HawDB. É gratuito e open source sob a licença Apache-2.0.

## Posso usar qualquer consulta Cypher?

O KhonsuGraph usa a sintaxe Cypher compatível com o HawDB, que difere de outros bancos de dados de grafos. Consulte o guia de consultas para ver os padrões compatíveis e as limitações atuais.

## Qual é a diferença em relação ao Neo4j Browser ou ao Bloom?

O KhonsuGraph é um aplicativo de desktop com seu próprio mecanismo de grafo embutido, o HawDB, então não há servidor de banco de dados para executar. Ele adiciona exploração de caminhos, evidências no nível do registro, algoritmos de grafos e uma linha de comando JSON para agentes de IA. Seu plugin Neo4j pode copiar um banco Neo4j existente, inclusive um preenchido pelo Cartography, para um grafo local.

## Funciona com o Claude Code e outros agentes de IA?

Sim. A linha de comando khonsu imprime JSON estruturado em cada comando, então qualquer agente que consiga executar comandos de shell pode usá-la, e o aplicativo pode instalar uma skill de agente para o Claude Code. O agente lê o esquema, executa consultas e escreve painéis; você revisa o resultado na janela.

[GitHub](https://github.com/JetSquirrel/KhonsuGraph)
