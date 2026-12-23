# KhonsuGraph — 为猎手而造。

追踪关系，揭示证据。

KhonsuGraph 是基于 HawDB 的开源图数据调查分析工具。支持导入多种数据源，使用 Cypher 或 SQL 查询，查找记录之间的关联路径，并通过仪表盘分享结果。

## 产品理念

从追踪足迹到分析数据，人们一直在通过线索之间的联系寻找答案。

### 远古时代 — 猎人追踪足迹

猎人根据脚印、折断的树枝和其他痕迹，判断猎物的去向。

把足迹连起来，就能看出方向。

### 古埃及时期 — 旅行者借助月光

Khonsu 是古埃及神话中的月神，名字意为“旅行者”，也是 KhonsuGraph 名称的由来。

月光帮助旅行者在夜间辨认道路。

### 大航海时代 — 航海者观测星辰

航海者观测星辰的位置，并结合风向、洋流和航海记录确定航向。

把星辰连成星图，就能用来导航。

### 今天 — 分析师追踪数据

分析师从日志、资产、身份和交易记录中查找线索。

把分散的数据关联起来，才能看清事件的全貌。

KhonsuGraph 将同样的方法用于数据分析： 连接线索，发现真相

KhonsuGraph，为猎手而造。

- **安全分析师**: 分析攻击路径和安全威胁。
- **SRE**: 定位故障根因，梳理服务依赖。
- **反欺诈人员**: 识别异常交易和隐藏关联。
- **研究人员**: 分析复杂网络的结构和规律。

KhonsuGraph — Built for Hunters. 为猎手而造。

## 接入数据源

支持从 CSV 导入节点和关系、同步 AWS 资源、复制 Neo4j 或 Cartography 数据库，也可以编写插件接入自有系统。

[查看数据源文档](https://khonsugraph.com/docs/zh/data-sources)

## Cypher 和 SQL 查询

浏览 Schema、编写查询，并以表格或关系图的形式查看结果。

[查看查询文档](https://khonsugraph.com/docs/zh/queries)

## 路径查找

从任意节点开始探索，按跳数和关系类型筛选，查找到目标节点的最短路径。

[查看路径探索文档](https://khonsugraph.com/docs/zh/investigations)

## 图算法分析

使用 PageRank 和介数中心性为节点排序，识别社区和连通分量，计算最短路径。结果与 networkx 一致。

[查看图分析文档](https://khonsugraph.com/docs/zh/analysis)

## 数据溯源

每条记录都包含数据来源和写入时间。你可以保存调查，在数据更新后重新打开并核对结论。

[查看调查文档](https://khonsugraph.com/docs/zh/investigations#saved-investigations)

## 仪表盘

在纯文本 .dash 文件中组合关系图、图表、表格和联动筛选，方便分享和复用。

[查看仪表盘文档](https://khonsugraph.com/docs/zh/dashboards)

## KhonsuGraph 是什么？

KhonsuGraph 是一款免费开源的桌面应用，用于查询和分析本地 HawDB 图数据，提供 Cypher 和 PostgreSQL 方言 SQL 查询、图画布、数据源插件和纯文本仪表盘。

## 我的数据会被上传吗？

KhonsuGraph 在本机存储和查询图数据。数据源插件只会连接你配置的系统，例如 AWS。如果使用外部 AI Agent，数据处理方式以该 Agent 的隐私和数据设置为准。

## 支持哪些操作系统？

支持搭载 Apple 芯片的 Mac 和 64 位 Windows，目前可用的安装包请查看 GitHub Releases。Windows 安装包未签名。

## 这是 HawDB 的官方产品吗？

不是。KhonsuGraph 是基于 HawDB 构建的独立项目，采用 Apache-2.0 协议免费开源。

## 是否支持所有 Cypher 语法？

不支持。KhonsuGraph 支持 HawDB 提供的 Cypher 语法，与其他图数据库有所不同。支持的语法和当前限制请参阅查询文档。

## 与 Neo4j Browser 和 Bloom 有什么区别？

KhonsuGraph 是内置 HawDB 图引擎的桌面应用，无需运行数据库服务，并提供路径探索、记录级数据溯源、图算法和面向 AI Agent 的 JSON 命令行。你也可以使用 Neo4j 插件，将已有的 Neo4j 数据库（包括由 Cartography 写入的数据库）复制到本地。

## 是否支持 Claude Code 等 AI Agent？

支持。khonsu 的所有命令都输出结构化 JSON，任何能够执行 shell 命令的 Agent 都可以使用。应用还可以为 Claude Code 安装 Agent skill。

[GitHub](https://github.com/JetSquirrel/KhonsuGraph)
