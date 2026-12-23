# KhonsuGraph — Creado para cazadores.

Sigue las conexiones. Descubre la evidencia.

KhonsuGraph es una aplicación de escritorio open source para investigar con grafos, construida sobre HawDB. Importa tus datos, consúltalos con Cypher o SQL, encuentra rutas entre registros y comparte los resultados en paneles.

## Nuestro enfoque

Desde seguir huellas hasta analizar datos, siempre hemos encontrado respuestas conectando pistas.

### Prehistoria — Los cazadores seguían huellas

Los cazadores interpretaban pisadas, ramas rotas y otras señales para saber hacia dónde había ido un animal.

Las huellas conectadas muestran una dirección.

### Antiguo Egipto — Los viajeros usaban la luz de la luna

Jonsu es el dios de la luna del antiguo Egipto. Su nombre significa «viajero» y de él procede el nombre de KhonsuGraph.

La luz de la luna ayudaba a los viajeros a orientarse de noche.

### Era de los descubrimientos — Los navegantes leían las estrellas

Los navegantes fijaban el rumbo según la posición de las estrellas, los vientos, las corrientes y los cuadernos de bitácora.

Las estrellas conectadas formaron cartas para navegar.

### Hoy — Los analistas siguen datos

Los analistas buscan pistas en registros, activos, identidades y transacciones.

Los datos conectados muestran el panorama completo de un incidente.

KhonsuGraph aplica el mismo método al análisis de datos: Conecta pistas, encuentra la verdad

KhonsuGraph. Creado para cazadores.

- **Analistas de seguridad**: Analizan rutas de ataque y amenazas.
- **SRE**: Encuentran causas raíz y dependencias entre servicios.
- **Investigadores de fraude**: Detectan transacciones inusuales y vínculos ocultos.
- **Investigadores**: Estudian la estructura de redes complejas.

KhonsuGraph — Built for Hunters. Creado para cazadores.

## Conexión de fuentes de datos

Importa nodos y relaciones desde CSV, sincroniza recursos de AWS, copia una base de datos Neo4j o Cartography, o escribe un plugin para tu propio sistema.

[Fuentes de datos](https://khonsugraph.com/docs/es/data-sources)

## Consultas en Cypher y SQL

Explora el esquema, escribe consultas y consulta los resultados como tabla o como grafo.

[Guía de consultas](https://khonsugraph.com/docs/es/queries)

## Búsqueda de rutas

Explora desde cualquier nodo, filtra por número de saltos y tipo de relación, y encuentra la ruta más corta hasta un objetivo.

[Exploración de rutas](https://khonsugraph.com/docs/es/investigations)

## Algoritmos de grafos

Clasifica nodos con PageRank e intermediación, detecta comunidades y componentes conexas, y calcula las rutas más cortas. Los resultados coinciden con networkx.

[Análisis de grafos](https://khonsugraph.com/docs/es/analysis)

## Origen de los datos

Cada registro indica su fuente y cuándo se escribió. Guarda una investigación y vuelve a abrirla cuando cambien los datos para comprobar tus conclusiones.

[Investigaciones guardadas](https://khonsugraph.com/docs/es/investigations#saved-investigations)

## Paneles

Combina grafos, gráficos, tablas y filtros compartidos en un archivo .dash de texto plano, fácil de compartir.

[Guía de paneles](https://khonsugraph.com/docs/es/dashboards)

## ¿Qué es KhonsuGraph?

KhonsuGraph es una app de escritorio gratuita y open source para trabajar con grafos HawDB locales. Incluye consultas Cypher y SQL con dialecto PostgreSQL, un lienzo de grafo, plugins de fuentes de datos y paneles en texto plano.

## ¿Mi grafo sale de mi equipo?

El almacenamiento y las consultas se quedan en tu ordenador. Los plugins de fuentes pueden contactar con los sistemas que configures, como AWS. Si usas un agente de IA externo, se aplican sus propios ajustes de datos y privacidad.

## ¿Qué plataformas son compatibles?

Mac con Apple silicon y Windows de 64 bits. Consulta GitHub Releases para ver los paquetes disponibles. Los paquetes de Windows no están firmados.

## ¿Es un producto oficial de HawDB?

No. KhonsuGraph es un proyecto independiente construido sobre HawDB. Es gratuito y open source bajo la licencia Apache-2.0.

## ¿Puedo usar cualquier consulta Cypher?

KhonsuGraph usa la sintaxis Cypher compatible con HawDB, que difiere de la de otras bases de datos de grafos. Consulta la guía de consultas para ver los patrones compatibles y las limitaciones actuales.

## ¿En qué se diferencia de Neo4j Browser o Bloom?

KhonsuGraph es una app de escritorio con su propio motor de grafo integrado, HawDB, así que no hay que ejecutar un servidor de base de datos. Añade exploración de rutas, evidencia a nivel de registro, algoritmos de grafos y una línea de comandos JSON para agentes de IA. Su plugin de Neo4j puede copiar una base de datos Neo4j existente, incluida una que Cartography rellene, a un grafo local.

## ¿Funciona con Claude Code y otros agentes de IA?

Sí. La línea de comandos khonsu imprime JSON estructurado en cada comando, así que cualquier agente que pueda ejecutar comandos de shell puede usarla, y la app puede instalar una habilidad de agente para Claude Code. El agente lee el esquema, ejecuta consultas y escribe paneles; tú revisas el resultado en la ventana.

[GitHub](https://github.com/JetSquirrel/KhonsuGraph)
