// The four panels of the original artwork, cut and enlarged by artifacts/story-panels.mjs.
// `views` is where each one sits in the 1536 × 1024 sheet.
const views = [[20, 24, 738, 470], [777, 20, 738, 475], [20, 518, 738, 476], [777, 517, 738, 477]];
// The hunter's tracks, print by print, up to the deer. The other three panels already carry
// their own gold line; this gives the first one the same thread.
const tracks = [[382, 459], [467, 419], [522, 390], [491, 367], [451, 351], [427, 338], [417, 323], [508, 292], [577, 286], [650, 269]];

const sizes = '(max-width: 900px) 100vw, 53vw';
export const artwork = (panel, label) => {
  const [x, y, w, h] = views[panel], src = `/assets/story-${panel + 1}`;
  const line = panel ? '' : `<svg viewBox="${x} ${y} ${w} ${h}" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><polyline points="${tracks.join(' ')}"/>${tracks.map(([a, b], i) => `<circle cx="${a}" cy="${b}" r="${(6 - i * .4).toFixed(1)}"/>`).join('')}</svg>`;
  return `<div class="panel"><picture><source type="image/avif" srcset="${src}-1107.avif 1107w, ${src}.avif 2214w" sizes="${sizes}"><img src="${src}.webp" srcset="${src}-1107.webp 1107w, ${src}.webp 2214w" sizes="${sizes}" width="${w * 3}" height="${h * 3}" loading="lazy" decoding="async" alt="${label}"></picture>${line}</div>`;
};

export const stories = {
  en: {
    eyebrow: 'Our approach',
    title: 'From clues to conclusions',
    intro: 'From following tracks to analyzing data, people have always found answers by connecting clues.',
    chapters: [
      { era: 'Prehistory', title: 'Hunters followed tracks', alt: 'A hunter follows animal tracks through the wilderness', paragraphs: ['Hunters read footprints, broken branches and other signs to work out where an animal had gone.'], insight: 'Connected tracks show a direction.' },
      { era: 'Ancient Egypt', title: 'Travelers used moonlight', alt: 'Khonsu beneath a golden moon, with moonlight illuminating a river and distant city', paragraphs: ['Khonsu is the ancient Egyptian god of the moon. His name means “traveler,” and KhonsuGraph is named after him.'], insight: 'Moonlight helped travelers find their way at night.' },
      { era: 'Age of Exploration', title: 'Navigators read the stars', alt: 'A navigator uses a sextant and a constellation of golden stars to find a course at sea', paragraphs: ['Navigators set their course from the position of the stars, along with winds, currents and voyage records.'], insight: 'Connected stars became charts for navigation.' },
      { era: 'Today', title: 'Analysts follow data', alt: 'An analyst looks at a network of connected golden nodes on a screen', paragraphs: ['Analysts look for clues in logs, assets, identities and transactions.'], insight: 'Connected data shows the full picture of an event.' }
    ],
    bridge: 'KhonsuGraph applies the same approach to data analysis:',
    conclusion: 'Connect clues. Find the truth.',
    product: 'KhonsuGraph. Built for Hunters.',
    hunters: [
      ['Security analysts', 'Analyze attack paths and threats.'],
      ['SREs', 'Find root causes and map service dependencies.'],
      ['Fraud investigators', 'Identify unusual transactions and hidden links.'],
      ['Researchers', 'Study the structure of complex networks.']
    ],
    read: 'Learn more'
  },
  zh: {
    eyebrow: '产品理念',
    title: '从线索到结论',
    intro: '从追踪足迹到分析数据，人们一直在通过线索之间的联系寻找答案。',
    chapters: [
      { era: '远古时代', title: '猎人追踪足迹', alt: '荒野中的猎人沿着地上的足迹寻找猎物', paragraphs: ['猎人根据脚印、折断的树枝和其他痕迹，判断猎物的去向。'], insight: '把足迹连起来，就能看出方向。' },
      { era: '古埃及时期', title: '旅行者借助月光', alt: '月神 Khonsu 站在月光下，金色的月亮照亮河流与远方的城市', paragraphs: ['Khonsu 是古埃及神话中的月神，名字意为“旅行者”，也是 KhonsuGraph 名称的由来。'], insight: '月光帮助旅行者在夜间辨认道路。' },
      { era: '大航海时代', title: '航海者观测星辰', alt: '航海者手持六分仪，以连成星图的金色星辰确定航向', paragraphs: ['航海者观测星辰的位置，并结合风向、洋流和航海记录确定航向。'], insight: '把星辰连成星图，就能用来导航。' },
      { era: '今天', title: '分析师追踪数据', alt: '分析师在屏幕前查看相互连接的金色节点', paragraphs: ['分析师从日志、资产、身份和交易记录中查找线索。'], insight: '把分散的数据关联起来，才能看清事件的全貌。' }
    ],
    bridge: 'KhonsuGraph 将同样的方法用于数据分析：',
    conclusion: '连接线索，发现真相',
    product: 'KhonsuGraph，为猎手而造。',
    hunters: [
      ['安全分析师', '分析攻击路径和安全威胁。'],
      ['SRE', '定位故障根因，梳理服务依赖。'],
      ['反欺诈人员', '识别异常交易和隐藏关联。'],
      ['研究人员', '分析复杂网络的结构和规律。']
    ],
    read: '了解更多'
  },
  ja: {
    eyebrow: 'KhonsuGraph の考え方',
    title: '手がかりから結論へ',
    intro: '足跡の追跡からデータの分析まで、人は手がかりのつながりから答えを見つけてきました。',
    bridge: 'KhonsuGraph は、同じ方法をデータ分析に活用します。',
    conclusion: '手がかりをつなぎ、真実を見つける',
    product: 'KhonsuGraph。狩人たちのために。',
    hunters: [
      ['セキュリティアナリスト', '攻撃経路と脅威を分析します。'],
      ['SRE', '根本原因を特定し、サービスの依存関係を把握します。'],
      ['不正調査担当者', '異常な取引と隠れたつながりを見つけます。'],
      ['研究者', '複雑なネットワークの構造を分析します。']
    ],
    read: '詳しく見る',
    chapters: [
      { era: '先史時代', title: '足跡を追う狩人', alt: '荒野で地面に残る動物の足跡をたどる狩人', paragraphs: ['狩人は足跡や折れた枝などの痕跡から、獲物の行き先を判断しました。'], insight: '足跡をつなげると、進んだ方向がわかります。' },
      { era: '古代エジプト', title: '月明かりを頼る旅人', alt: '黄金の月の下に立つ月神コンス、月光が川と遠くの都市を照らす', paragraphs: ['コンスは古代エジプトの月の神で、その名は「旅人」を意味します。KhonsuGraph の名前の由来です。'], insight: '月明かりは、夜道を進む旅人の助けになりました。' },
      { era: '大航海時代', title: '星を読む航海者', alt: '六分儀を手に、金の星々の星座から海上の針路を定める航海者', paragraphs: ['航海者は星の位置に加え、風、海流、航海記録をもとに針路を決めました。'], insight: '星をつないだ星図は、航海に使われました。' },
      { era: '現在', title: 'データを追うアナリスト', alt: '画面の前で、金色につながるノードのネットワークを探索する現代の脅威ハンター', paragraphs: ['アナリストは、ログ、資産、ID、取引記録から手がかりを探します。'], insight: 'データを関連付けると、出来事の全体像が見えてきます。' }
    ]
  },
  ko: {
    eyebrow: '제품 철학',
    title: '단서에서 결론까지',
    intro: '발자국을 추적하는 일부터 데이터를 분석하는 일까지, 사람들은 단서를 연결해 답을 찾아 왔습니다.',
    bridge: 'KhonsuGraph는 같은 방법을 데이터 분석에 적용합니다.',
    conclusion: '단서를 연결해 진실을 찾으세요',
    product: 'KhonsuGraph. 사냥꾼을 위해 만들었습니다.',
    hunters: [
      ['보안 분석가', '공격 경로와 위협을 분석합니다.'],
      ['SRE', '근본 원인을 찾고 서비스 의존성을 파악합니다.'],
      ['사기 조사관', '이상 거래와 숨은 연결을 찾아냅니다.'],
      ['연구자', '복잡한 네트워크의 구조를 분석합니다.']
    ],
    read: '자세히 보기',
    chapters: [
      { era: '선사 시대', title: '발자국을 추적한 사냥꾼', alt: '야생에서 땅에 남은 동물의 발자국을 따라가는 사냥꾼', paragraphs: ['사냥꾼은 발자국, 부러진 나뭇가지 등의 흔적을 보고 사냥감이 간 방향을 판단했습니다.'], insight: '발자국을 이으면 방향이 보입니다.' },
      { era: '고대 이집트', title: '달빛을 이용한 여행자', alt: '황금빛 달 아래 서 있는 달의 신 콘수, 달빛이 강과 먼 도시를 비춥니다', paragraphs: ['콘수는 고대 이집트의 달의 신으로, 이름은 ‘여행자’를 뜻합니다. KhonsuGraph의 이름도 여기에서 왔습니다.'], insight: '달빛은 여행자가 밤길을 찾는 데 도움이 되었습니다.' },
      { era: '대항해 시대', title: '별을 관측한 항해자', alt: '육분의를 들고 황금빛 별자리로 바다 위 항로를 정하는 항해자', paragraphs: ['항해자는 별의 위치와 바람, 해류, 항해 기록을 바탕으로 항로를 정했습니다.'], insight: '별을 이은 성도는 항해에 쓰였습니다.' },
      { era: '오늘날', title: '데이터를 추적하는 분석가', alt: '화면 앞에서 황금빛으로 연결된 노드 네트워크를 탐색하는 현대의 위협 사냥꾼', paragraphs: ['분석가는 로그, 자산, 계정, 거래 기록에서 단서를 찾습니다.'], insight: '데이터를 연결하면 사건의 전체 모습을 볼 수 있습니다.' }
    ]
  },
  fr: {
    eyebrow: 'Notre approche',
    title: 'Des indices aux conclusions',
    intro: 'Du suivi des traces à l’analyse de données, on a toujours trouvé des réponses en reliant des indices.',
    bridge: 'KhonsuGraph applique la même méthode à l’analyse de données :',
    conclusion: 'Relier les indices, trouver la vérité',
    product: 'KhonsuGraph. Conçu pour les chasseurs.',
    hunters: [
      ['Analystes sécurité', 'Analyser les chemins d’attaque et les menaces.'],
      ['SRE', 'Trouver les causes racines et cartographier les dépendances.'],
      ['Enquêteurs fraude', 'Repérer les transactions inhabituelles et les liens cachés.'],
      ['Chercheurs', 'Étudier la structure des réseaux complexes.']
    ],
    read: 'En savoir plus',
    chapters: [
      { era: 'Préhistoire', title: 'Les chasseurs suivaient les traces', alt: 'Un chasseur suit des traces d’animaux dans la nature sauvage', paragraphs: ['Les chasseurs observaient les empreintes, les branches cassées et d’autres signes pour savoir où l’animal était allé.'], insight: 'Des traces reliées indiquent une direction.' },
      { era: 'Égypte antique', title: 'Les voyageurs s’aidaient de la lune', alt: 'Khonsu sous une lune dorée, son clair de lune éclairant un fleuve et une ville lointaine', paragraphs: ['Khonsou est le dieu de la lune dans l’Égypte antique. Son nom signifie « voyageur » et a inspiré celui de KhonsuGraph.'], insight: 'Le clair de lune aidait les voyageurs à trouver leur chemin la nuit.' },
      { era: 'Grandes découvertes', title: 'Les navigateurs observaient les étoiles', alt: 'Un navigateur utilise un sextant et une constellation d’étoiles dorées pour trouver sa route en mer', paragraphs: ['Les navigateurs fixaient leur cap d’après la position des étoiles, les vents, les courants et les journaux de bord.'], insight: 'Les étoiles reliées ont formé des cartes pour naviguer.' },
      { era: 'Aujourd’hui', title: 'Les analystes suivent les données', alt: 'Un chasseur de menaces moderne explore un réseau de nœuds dorés connectés sur un écran', paragraphs: ['Les analystes cherchent des indices dans les journaux, les actifs, les identités et les transactions.'], insight: 'Des données reliées donnent une vue complète d’un événement.' }
    ]
  },
  de: {
    eyebrow: 'Unser Ansatz',
    title: 'Von Hinweisen zu Ergebnissen',
    intro: 'Vom Fährtenlesen bis zur Datenanalyse: Antworten finden sich, wenn man Hinweise miteinander verbindet.',
    bridge: 'KhonsuGraph überträgt diesen Ansatz auf die Datenanalyse:',
    conclusion: 'Hinweise verbinden, Wahrheit finden',
    product: 'KhonsuGraph. Für Jäger gebaut.',
    hunters: [
      ['Sicherheitsanalysten', 'Angriffspfade und Bedrohungen analysieren.'],
      ['SREs', 'Ursachen finden und Dienstabhängigkeiten erfassen.'],
      ['Betrugsermittler', 'Ungewöhnliche Transaktionen und versteckte Verbindungen erkennen.'],
      ['Forschende', 'Die Struktur komplexer Netzwerke untersuchen.']
    ],
    read: 'Mehr erfahren',
    chapters: [
      { era: 'Urzeit', title: 'Jäger folgten Fährten', alt: 'Ein Jäger folgt Tierspuren durch die Wildnis', paragraphs: ['Jäger deuteten Fußspuren, abgebrochene Äste und andere Zeichen, um zu erkennen, wohin ein Tier gezogen war.'], insight: 'Verbundene Spuren zeigen eine Richtung.' },
      { era: 'Altes Ägypten', title: 'Reisende nutzten das Mondlicht', alt: 'Khonsu unter einem goldenen Mond, dessen Licht einen Fluss und eine ferne Stadt erhellt', paragraphs: ['Chons ist der altägyptische Mondgott. Sein Name bedeutet „Reisender“; nach ihm ist KhonsuGraph benannt.'], insight: 'Mondlicht half Reisenden, nachts den Weg zu finden.' },
      { era: 'Zeitalter der Entdeckungen', title: 'Seefahrer lasen die Sterne', alt: 'Ein Navigator bestimmt mit einem Sextanten und einem Sternbild goldener Sterne den Kurs auf See', paragraphs: ['Seefahrer bestimmten ihren Kurs nach dem Stand der Sterne sowie nach Wind, Strömung und Logbüchern.'], insight: 'Aus verbundenen Sternen entstanden Karten für die Navigation.' },
      { era: 'Heute', title: 'Analysten folgen Daten', alt: 'Ein moderner Threat Hunter erkundet auf einem Bildschirm ein Netzwerk verbundener goldener Knoten', paragraphs: ['Analysten suchen Hinweise in Logs, Assets, Identitäten und Transaktionen.'], insight: 'Verbundene Daten zeigen das ganze Bild eines Vorfalls.' }
    ]
  },
  es: {
    eyebrow: 'Nuestro enfoque',
    title: 'De las pistas a las conclusiones',
    intro: 'Desde seguir huellas hasta analizar datos, siempre hemos encontrado respuestas conectando pistas.',
    bridge: 'KhonsuGraph aplica el mismo método al análisis de datos:',
    conclusion: 'Conecta pistas, encuentra la verdad',
    product: 'KhonsuGraph. Creado para cazadores.',
    hunters: [
      ['Analistas de seguridad', 'Analizan rutas de ataque y amenazas.'],
      ['SRE', 'Encuentran causas raíz y dependencias entre servicios.'],
      ['Investigadores de fraude', 'Detectan transacciones inusuales y vínculos ocultos.'],
      ['Investigadores', 'Estudian la estructura de redes complejas.']
    ],
    read: 'Más información',
    chapters: [
      { era: 'Prehistoria', title: 'Los cazadores seguían huellas', alt: 'Un cazador sigue huellas de animales por la naturaleza salvaje', paragraphs: ['Los cazadores interpretaban pisadas, ramas rotas y otras señales para saber hacia dónde había ido un animal.'], insight: 'Las huellas conectadas muestran una dirección.' },
      { era: 'Antiguo Egipto', title: 'Los viajeros usaban la luz de la luna', alt: 'Khonsu bajo una luna dorada, cuya luz ilumina un río y una ciudad lejana', paragraphs: ['Jonsu es el dios de la luna del antiguo Egipto. Su nombre significa «viajero» y de él procede el nombre de KhonsuGraph.'], insight: 'La luz de la luna ayudaba a los viajeros a orientarse de noche.' },
      { era: 'Era de los descubrimientos', title: 'Los navegantes leían las estrellas', alt: 'Un navegante usa un sextante y una constelación de estrellas doradas para trazar su rumbo en el mar', paragraphs: ['Los navegantes fijaban el rumbo según la posición de las estrellas, los vientos, las corrientes y los cuadernos de bitácora.'], insight: 'Las estrellas conectadas formaron cartas para navegar.' },
      { era: 'Hoy', title: 'Los analistas siguen datos', alt: 'Un cazador de amenazas moderno explora en una pantalla una red de nodos dorados conectados', paragraphs: ['Los analistas buscan pistas en registros, activos, identidades y transacciones.'], insight: 'Los datos conectados muestran el panorama completo de un incidente.' }
    ]
  },
  pt: {
    eyebrow: 'Nossa abordagem',
    title: 'Das pistas às conclusões',
    intro: 'De seguir pegadas a analisar dados, sempre encontramos respostas conectando pistas.',
    bridge: 'O KhonsuGraph aplica o mesmo método à análise de dados:',
    conclusion: 'Conecte pistas, encontre a verdade',
    product: 'KhonsuGraph. Feito para caçadores.',
    hunters: [
      ['Analistas de segurança', 'Analisam caminhos de ataque e ameaças.'],
      ['SREs', 'Encontram causas raiz e dependências entre serviços.'],
      ['Investigadores de fraude', 'Identificam transações incomuns e vínculos ocultos.'],
      ['Pesquisadores', 'Estudam a estrutura de redes complexas.']
    ],
    read: 'Saiba mais',
    chapters: [
      { era: 'Pré-história', title: 'Caçadores seguiam pegadas', alt: 'Um caçador segue rastros de animais pela natureza selvagem', paragraphs: ['Os caçadores observavam pegadas, galhos quebrados e outros sinais para saber para onde um animal tinha ido.'], insight: 'Pegadas conectadas mostram uma direção.' },
      { era: 'Egito Antigo', title: 'Viajantes usavam a luz da lua', alt: 'Khonsu sob uma lua dourada, cuja luz ilumina um rio e uma cidade distante', paragraphs: ['Khonsu é o deus da lua do Egito Antigo. Seu nome significa “viajante” e deu origem ao nome KhonsuGraph.'], insight: 'A luz da lua ajudava os viajantes a encontrar o caminho à noite.' },
      { era: 'Era das Navegações', title: 'Navegadores observavam as estrelas', alt: 'Um navegador usa um sextante e uma constelação de estrelas douradas para traçar o rumo no mar', paragraphs: ['Os navegadores definiam o rumo pela posição das estrelas, pelos ventos, pelas correntes e pelos diários de bordo.'], insight: 'Estrelas conectadas formaram mapas para a navegação.' },
      { era: 'Hoje', title: 'Analistas seguem dados', alt: 'Um caçador de ameaças moderno explora numa tela uma rede de nós dourados conectados', paragraphs: ['Os analistas buscam pistas em logs, ativos, identidades e transações.'], insight: 'Dados conectados mostram o quadro completo de um evento.' }
    ]
  },
  ru: {
    eyebrow: 'Наш подход',
    title: 'От улик к выводам',
    intro: 'От чтения следов до анализа данных люди всегда находили ответы, связывая улики между собой.',
    bridge: 'KhonsuGraph применяет тот же подход к анализу данных:',
    conclusion: 'Связывайте улики, находите истину',
    product: 'KhonsuGraph. Создано для охотников.',
    hunters: [
      ['Аналитики безопасности', 'Анализируют пути атак и угрозы.'],
      ['SRE', 'Находят первопричины и зависимости сервисов.'],
      ['Специалисты по борьбе с мошенничеством', 'Выявляют необычные транзакции и скрытые связи.'],
      ['Исследователи', 'Изучают структуру сложных сетей.']
    ],
    read: 'Подробнее',
    chapters: [
      { era: 'Первобытная эпоха', title: 'Охотники шли по следам', alt: 'Охотник идёт по следам животных в дикой природе', paragraphs: ['По отпечаткам, сломанным веткам и другим признакам охотники определяли, куда ушёл зверь.'], insight: 'Связанные следы показывают направление.' },
      { era: 'Древний Египет', title: 'Путникам помогал лунный свет', alt: 'Хонсу под золотой луной, свет которой освещает реку и далёкий город', paragraphs: ['Хонсу — древнеегипетский бог луны. Его имя означает «путник», в честь него назван KhonsuGraph.'], insight: 'Лунный свет помогал путникам находить дорогу ночью.' },
      { era: 'Эпоха географических открытий', title: 'Мореплаватели читали звёзды', alt: 'Навигатор с секстантом и созвездием золотых звёзд определяет курс в море', paragraphs: ['Мореплаватели прокладывали курс по положению звёзд, ветрам, течениям и судовым журналам.'], insight: 'Соединённые звёзды стали картами для навигации.' },
      { era: 'Сегодня', title: 'Аналитики изучают данные', alt: 'Современный охотник за угрозами исследует на экране сеть связанных золотых узлов', paragraphs: ['Аналитики ищут улики в журналах, активах, учётных записях и транзакциях.'], insight: 'Связанные данные дают полную картину события.' }
    ]
  }
};
