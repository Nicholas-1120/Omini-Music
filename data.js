/* ============================================
   PCBQuest 学习数据
   4个阶段 × 3个关卡 = 12关
   ============================================ */

const DATA = {
  phases: [
    {
      id: 1,
      title: "电路基础 · 认识元件",
      subtitle: "Week 1-2 · 先搞懂电是什么、元件长啥样",
      lessons: [1, 2, 3]
    },
    {
      id: 2,
      title: "PCB入门 · 结构与基础",
      subtitle: "Week 3-4 · PCB板长什么样、走线怎么画",
      lessons: [4, 5, 6]
    },
    {
      id: 3,
      title: "布局布线 · 实战技巧",
      subtitle: "Week 5-6 · 电源、地线、时钟怎么处理",
      lessons: [7, 8, 9]
    },
    {
      id: 4,
      title: "进阶与综合 · 出板实战",
      subtitle: "Week 7-8 · DFM检查 + 完整项目",
      lessons: [10, 11, 12]
    }
  ]
};

/* ============ 元器件手册 ============ */
const COMPONENTS = [
  {
    id: 'resistor',
    icon: '⊨',
    name: '电阻',
    ref: 'R',
    desc: '阻碍电流流动的元件',
    params: [
      ['阻值范围', '1Ω ~ 10MΩ'],
      ['常用封装', '0603 / 0805 / 1206'],
      ['功耗等级', '1/8W / 1/4W / 1/2W / 1W'],
      ['精度', '±5% / ±1% / ±0.1%'],
      ['作用', '限流、分压、匹配、上拉/下拉']
    ]
  },
  {
    id: 'capacitor',
    icon: '⊤',
    name: '电容',
    ref: 'C',
    desc: '储存电荷的元件，通交流隔直流',
    params: [
      ['容值范围', '1pF ~ 10000μF'],
      ['常用类型', '陶瓷电容 / 电解电容 / 钽电容'],
      ['常用封装', '0402 / 0603 / 0805'],
      ['额定电压', '6.3V / 16V / 25V / 50V'],
      ['作用', '去耦、滤波、储能、耦合']
    ]
  },
  {
    id: 'inductor',
    icon: '⌇',
    name: '电感',
    ref: 'L',
    desc: '储存磁场能量，通直流阻交流',
    params: [
      ['电感量', '1nH ~ 100mH'],
      ['常用封装', '0805 / 1210 / 屏蔽电感'],
      ['作用', '滤波、扼流、谐振、DC-DC转换'],
      ['注意', '大电感占空间，注意电流饱和']
    ]
  },
  {
    id: 'diode',
    icon: '◀',
    name: '二极管',
    ref: 'D',
    desc: '单向导电性，只允许电流一个方向流',
    params: [
      ['常用类型', '整流 / 肖特基 / 稳压 / LED'],
      ['封装', 'SOD-323 / SOT-23 / DO-41'],
      ['作用', '整流、续流、钳位、指示'],
      ['选型要点', '正向压降、反向耐压、电流']
    ]
  },
  {
    id: 'transistor',
    icon: '⊤',
    name: '三极管/MOS管',
    ref: 'Q',
    desc: '电流/电压控制器件，用于放大和开关',
    params: [
      ['BJT类型', 'NPN / PNP'],
      ['MOS类型', 'NMOS / PMOS'],
      ['封装', 'SOT-23 / SOT-223 / DFN'],
      ['作用', '开关控制、驱动、放大'],
      ['注意', 'MOS管栅极要加驱动电阻']
    ]
  },
  {
    id: 'ic',
    icon: '▦',
    name: '集成电路(IC)',
    ref: 'U',
    desc: '把很多晶体管做在一起的芯片',
    params: [
      ['常见类型', 'MCU / 运放 / 电源管理 / 接口'],
      ['封装', 'QFP / QFN / BGA / SOP'],
      ['关键', '去耦电容要紧挨引脚放'],
      ['注意', 'BGA封装布线难度大，新手先学QFP']
    ]
  },
  {
    id: 'crystal',
    icon: '◆',
    name: '晶振',
    ref: 'Y',
    desc: '产生稳定时钟频率的压电元件',
    params: [
      ['常用频率', '8MHz / 16MHz / 32.768kHz'],
      ['封装', 'HC-49S / 贴片晶振'],
      ['作用', '给MCU、IC提供时钟'],
      ['注意', '靠近IC放置，走线要短且对称']
    ]
  },
  {
    id: 'connector',
    icon: '▤',
    name: '连接器',
    ref: 'J',
    desc: '板与板、板与外部的连接接口',
    params: [
      ['常见类型', '排针 / USB / DC座 / 端子台'],
      ['选型要点', '电流、电压、插拔次数'],
      ['极性标记', '注意正负极防接反'],
      ['位置', '放板边，方便插拔']
    ]
  }
];

/* ============ 关卡数据 ============ */
const LESSONS = {

/* ============ Phase 1: Week 1-2 ============ */

lesson1: {
  id: 1,
  phase: 1,
  num: "01",
  title: "电是什么？电路基础",
  subtitle: "电压、电流、电阻、欧姆定律",
  difficulty: "★☆☆",
  time: "20min",
  reward: 50,
  content: `
    <h3>先搞懂三个基本概念</h3>
    <p>画PCB之前，你得明白PCB上跑的是什么。</p>

    <h4>⚡ 电压 (Voltage)</h4>
    <p>电压就像"水压"，是推动电流流动的"动力"。单位是<strong>伏特 (V)</strong>。</p>
    <div class="tip-box">电池1.5V、USB 5V、手机充电器通常9V/12V —— 这些都是电压。</div>

    <h4>🌊 电流 (Current)</h4>
    <p>电流就像"水流"，是电子在导体里流动的量。单位是<strong>安培 (A)</strong>。</p>
    <div class="warning-box">电流大了导线会发热甚至烧毁！这就是为什么我们要算线宽。</div>

    <h4>🧱 电阻 (Resistance)</h4>
    <p>电阻就像"水管里的障碍物"，阻碍电流流动。单位是<strong>欧姆 (Ω)</strong>。</p>

    <h3>欧姆定律 —— 最重要的公式</h3>
    <pre><code>V = I × R

V = 电压 (伏特)
I = 电流 (安培)
R = 电阻 (欧姆)</code></pre>

    <p>变形一下：</p>
    <pre><code>I = V / R
R = V / I</code></pre>

    <div class="tip-box">
      <strong>举个例子：</strong><br>
      一个 LED 接 5V 电源，LED 正常工作需要 20mA 电流，需要串联多大的电阻？<br>
      R = V / I = 5V / 0.02A = 250Ω<br>
      实际选 <strong>220Ω</strong> 或 <strong>330Ω</strong> 都可以。
    </div>

    <h3>电路通路、断路、短路</h3>
    <ul>
      <li><strong>通路</strong>：电路完整，电流能正常流动 ✅</li>
      <li><strong>断路</strong>：电路断开了，电流流不通 ❌（比如线没连上）</li>
      <li><strong>短路</strong>：电源正负极直接相连，电流巨大，会烧东西 💥</li>
    </ul>

    <div class="warning-box">画PCB最害怕的就是短路！所以要确保电源线和地线不要碰到。</div>

    <h3>串联 vs 并联</h3>
    <pre><code>串联：元件首尾相连
  ─── R1 ─── R2 ───
  电流处处相等
  总电阻 = R1 + R2

并联：元件两端分别相连
  ───┬── R1 ──┬───
     └── R2 ──┘
  电压处处相等
  1/总电阻 = 1/R1 + 1/R2</code></pre>

    <h3>功率 P = V × I</h3>
    <p>元件能承受的功率是有限的。比如一个电阻标着 "1/4W"，意思是它最多能承受 0.25 瓦的功率，超过就会烧。</p>
  `,
  quiz: [
    {
      q: "如果一个电路电压是 12V，电阻是 4Ω，电流是多少？",
      options: ["3A", "48A", "0.33A", "16A"],
      answer: 0,
      expl: "根据欧姆定律 I = V/R = 12/4 = 3A"
    },
    {
      q: "电阻的单位是？",
      options: ["伏特 V", "安培 A", "欧姆 Ω", "瓦特 W"],
      answer: 2,
      expl: "电阻单位是欧姆 (Ω)"
    },
    {
      q: "下面哪种情况会烧毁电路？",
      options: ["通路", "断路", "短路", "开路"],
      answer: 2,
      expl: "短路时电流极大，会烧毁电源或导线"
    },
    {
      q: "两个相同的电阻并联后，总电阻变成原来的多少？",
      options: ["2倍", "1倍（不变）", "1/2", "1/4"],
      answer: 2,
      expl: "两个相同电阻并联，总电阻 = R/2"
    }
  ],
  simulator: {
    type: 'tutorial',
    title: "实验：点亮一个 LED",
    task: "用电池、电阻、LED 组成一个简单电路",
    hint: "还记得欧姆定律吗？5V 电源，LED 要 20mA，串联电阻要多大？",
    components: ['battery', 'resistor', 'led'],
    required: [
      { type: 'battery', count: 1, label: '电源' },
      { type: 'resistor', count: 1, label: '限流电阻' },
      { type: 'led', count: 1, label: 'LED' }
    ]
  }
},

lesson2: {
  id: 2,
  phase: 1,
  num: "02",
  title: "常用元器件认识",
  subtitle: "电阻、电容、电感、二极管长啥样",
  difficulty: "★☆☆",
  time: "25min",
  reward: 50,
  content: `
    <h3>PCB上最常见的5种元件</h3>
    <p>你每天画PCB都会和它们打交道，必须一眼认出来。</p>

    <h4>1️⃣ 电阻 (Resistor) — 代号 R</h4>
    <div class="component-diagram">
      贴片电阻：一条长条形，两端焊盘<br>
      颜色：黑色、蓝色、米色<br>
      数字印在表面：如 "102" = 1kΩ
    </div>
    <p>贴片电阻上面印的数字是<strong>三位数码</strong>：前两位是有效数字，第三位是 10 的几次方。</p>
    <pre><code>102 = 10 × 10² = 1000Ω = 1kΩ
470 = 47 × 10⁰ = 47Ω
223 = 22 × 10³ = 22000Ω = 22kΩ</code></pre>

    <h4>2️⃣ 电容 (Capacitor) — 代号 C</h4>
    <div class="component-diagram">
      陶瓷电容：方形，一端一个焊盘，像"小沙包"<br>
      电解电容：圆柱形，有正负极（+号长脚）<br>
      钽电容：方形，有极性，+号在一端
    </div>
    <p>电容的参数要看清楚：</p>
    <ul>
      <li><strong>容值</strong>：104 = 10×10⁴ pF = 0.1μF（常见去耦电容）</li>
      <li><strong>额定电压</strong>：6.3V / 16V / 25V —— 必须大于实际工作电压</li>
      <li><strong>介质类型</strong>：X5R、X7R 是常用的（稳定性好）</li>
    </ul>
    <div class="warning-box">电解电容有正负极！+ 号接高电压，接反会爆炸 💥</div>

    <h4>3️⃣ 电感 (Inductor) — 代号 L</h4>
    <div class="component-diagram">
      外观像小电阻但通常是圆形或方形线圈<br>
      有些有金属屏蔽罩
    </div>
    <p>电感在<strong>电源电路</strong>里很常见（DC-DC 转换器），也用于滤波。</p>

    <h4>4️⃣ 二极管 (Diode) — 代号 D</h4>
    <div class="component-diagram">
      小黑色管子，一端有银色环（负极）<br>
      LED 就是发光二极管，长脚是 +
    </div>
    <p>二极管<strong>只允许电流从 + 流向 -</strong>（单向导通）。银色环标记的一端是负极。</p>

    <h4>5️⃣ 集成电路 IC — 代号 U</h4>
    <div class="component-diagram">
      黑色方块/长方形，很多引脚<br>
      表面印着型号（如 STM32F103、74HC595）
    </div>
    <p>IC 是 PCB 上最核心的元件，可能是单片机、运放、电源芯片、通信芯片……</p>

    <h3>元件封装尺寸 — 很重要！</h3>
    <p>同样是电阻/电容，大小差很多：</p>
    <table>
      <tr><th>封装</th><th>尺寸 (mm)</th><th>用途</th></tr>
      <tr><td>0402</td><td>1.0 × 0.5</td><td>超小型，手机等</td></tr>
      <tr><td>0603</td><td>1.6 × 0.8</td><td><strong>最常用</strong>，新手推荐</td></tr>
      <tr><td>0805</td><td>2.0 × 1.2</td><td>稍大，功率稍高</td></tr>
      <tr><td>1206</td><td>3.2 × 1.6</td><td>大功率</td></tr>
    </table>

    <div class="tip-box">新手建议用 <strong>0603</strong> 封装 —— 大小适中，容易焊接，PCB厂也不容易出错。</div>
  `,
  quiz: [
    {
      q: "一个电阻表面印着 \"104\"，它的阻值是？",
      options: ["104Ω", "10.4kΩ", "100kΩ", "10MΩ"],
      answer: 2,
      expl: "104 = 10 × 10⁴ = 100000Ω = 100kΩ"
    },
    {
      q: "电解电容有银色 \"—\" 标记的一端应该接？",
      options: ["接正极（高电压）", "接负极（低电压）", "随便接都可以", "悬空"],
      answer: 1,
      expl: "电解电容有极性，- 端必须接低电位"
    },
    {
      q: "代号 \"U\" 的元件是？",
      options: ["电阻", "电容", "二极管", "集成电路"],
      answer: 3,
      expl: "U 是 IC (Integrated Circuit) 的代号"
    },
    {
      q: "新手入门，电阻/电容选什么封装最合适？",
      options: ["0402", "0603", "1206", "QFN"],
      answer: 1,
      expl: "0603 是最均衡的选择，大小适中好焊接"
    }
  ],
  simulator: {
    type: 'identify',
    title: "识别元件",
    task: "把每个元件拖到正确的位置",
    hint: "观察颜色和形状：黑色长条=电阻，方块=电容，黑色管子=二极管",
    components: ['resistor', 'capacitor', 'diode', 'ic'],
    matching: true
  }
},

lesson3: {
  id: 3,
  phase: 1,
  num: "03",
  title: "电源与信号",
  subtitle: "VCC/GND 是什么？数字信号怎么跑",
  difficulty: "★★☆",
  time: "25min",
  reward: 60,
  content: `
    <h3>PCB上的三种"线"</h3>
    <p>PCB上的走线虽然看起来都是铜，但各自有不同的使命：</p>

    <h4>🔴 电源线 (Power) — VCC / VDD / 3.3V / 5V</h4>
    <p>给芯片供电的线。通常比较粗，因为要流大电流。</p>
    <pre><code>VCC = 集电极电源 (BJT时代沿用至今)
VDD = 漏极电源 (MOS时代)
两者现在基本通用，都指正电源

常见电压：
  5V  — 老电路、USB供电
  3.3V — 现在的主流 (STM32、ESP32)
  1.8V — 更低功耗的核心电压</code></pre>

    <h4>⚪ 地线 (Ground) — GND</h4>
    <p>所有电路的"参考零点"。电流从电源正极流出，经过所有元件，最后从 GND 流回电源负极。</p>
    <div class="tip-box">地线通常铺成<strong>一整块铜皮</strong>（地平面），这样比单独走线好得多！</div>

    <h4>🔵 信号线 (Signal)</h4>
    <p>传送数据和控制信号的线，比如 I2C、SPI、UART、USB。要求走线短、干扰小。</p>

    <h3>去耦电容 —— 新手最容易忽略的！</h3>
    <div class="warning-box">每个 IC 的<strong>每个电源引脚</strong>旁边都要放一个小电容 (0.1μF / 104)！</div>
    <p>为什么？因为芯片工作时电流在快速变化（开关动作），电源线上会产生噪声。电容就像"蓄水池"，在芯片需要瞬间大电流时供电，稳定电压。</p>
    <pre><code>正确做法：
  IC 的 VCC 引脚 ── 0.1μF电容 ── GND
                  ↑ 这个电容要尽量靠近引脚！

标准搭配：
  0.1μF (104) × N   —— 每个电源脚一个
  10μF        × 1   —— 整块板放1-2个，滤低频</code></pre>

    <h3>数字信号基础</h3>
    <p>现在大部分PCB都是数字电路，信号只有两种状态：</p>
    <ul>
      <li><strong>高电平 (HIGH / 1)</strong>：电压接近 VCC (比如 3.3V)</li>
      <li><strong>低电平 (LOW / 0)</strong>：电压接近 GND (0V)</li>
    </ul>

    <h3>常见通信接口</h3>
    <table>
      <tr><th>接口</th><th>引脚数</th><th>特点</th></tr>
      <tr><td>UART (串口)</td><td>2 (TX/RX)</td><td>最简单，全双工</td></tr>
      <tr><td>I²C</td><td>2 (SCL/SDA)</td><td>一主多从，省引脚</td></tr>
      <tr><td>SPI</td><td>4+ (SCK/MOSI/MISO/CS)</td><td>速度快，全双工</td></tr>
      <tr><td>USB 2.0</td><td>4</td><td>差分信号，要等长！</td></tr>
    </table>

    <h3>电流走向图 — 记住这个直觉</h3>
    <pre><code>电流从电源+流出
    │
    ├──→ 芯片VCC引脚 ──→ 芯片内部工作
    │
    └──→ 芯片GND引脚 ──→ 回到电源负极
         ↑
      去耦电容就在这里附近</code></pre>
  `,
  quiz: [
    {
      q: "GND 是什么的缩写？",
      options: ["Generate", "Ground", "Gate", "Gain"],
      answer: 1,
      expl: "GND = Ground，地线/地电位"
    },
    {
      q: "IC 的去耦电容应该放在哪里？",
      options: ["板子角落", "尽量靠近电源引脚", "尽量靠近 GND", "随便放"],
      answer: 1,
      expl: "去耦电容必须紧邻电源引脚，走线越短越好"
    },
    {
      q: "高电平 (HIGH) 的电压最接近？",
      options: ["0V", "VCC", "VCC/2", "不确定"],
      answer: 1,
      expl: "数字电路中 HIGH = 接近 VCC，LOW = 接近 GND"
    },
    {
      q: "常用去耦电容的容值是？",
      options: ["10μF", "0.1μF (104)", "100μF", "1nF"],
      answer: 1,
      expl: "0.1μF (104) 是标准去耦电容"
    }
  ],
  simulator: {
    type: 'decoupling',
    title: "去耦电容练习",
    task: "给这个 8 脚 IC 的每个电源引脚都配上去耦电容",
    hint: "IC 中间那个 VCC 脚需要一个 0.1μF 电容，右边两个是 GND",
    components: ['ic', 'capacitor']
  }
},

/* ============ Phase 2: Week 3-4 ============ */

lesson4: {
  id: 4,
  phase: 2,
  num: "04",
  title: "PCB 板长什么样",
  subtitle: "层叠结构、丝印、阻焊、铜箔",
  difficulty: "★★☆",
  time: "25min",
  reward: 60,
  content: `
    <h3>把 PCB 板切开看看</h3>
    <p>一块PCB板不是只有一层铜，而是多层结构叠起来的：</p>
    <pre><code>🔴 阻焊层 (Solder Mask)   — 绿色/红色/蓝色，防焊锡乱流
─── 铜箔层 (Copper)        — 走线就在这里
⬛ 基材 (Core)             — 玻纤板 FR-4
─── 铜箔层 (Copper)        — 内层或底层
🔴 阻焊层 (Solder Mask)

表面还有：
  丝印层 (Silkscreen) — 白色字符，印元件编号和LOGO</code></pre>

    <h3>各层的作用</h3>

    <h4>🟢 阻焊层 (Solder Mask)</h4>
    <p>你看到的绿色就是阻焊层。它的作用是：</p>
    <ul>
      <li>防止焊锡在焊接时流到不该去的地方</li>
      <li>保护铜箔不被氧化</li>
      <li>防止相邻焊点短路</li>
    </ul>
    <p>常见颜色：<strong>绿</strong>（最常见）、蓝、红、黑、白、紫 —— 颜色对电气性能没有影响，纯粹好看。</p>

    <h4>⚪ 丝印层 (Silkscreen)</h4>
    <p>白色的字符，印在阻焊层上面。用来标识：</p>
    <ul>
      <li>元件编号：R1, C3, U5</li>
      <li>元件数值：10kΩ, 100μF</li>
      <li>极性标记：+ / - / △</li>
      <li>板子名称、版本号、LOGO</li>
    </ul>
    <div class="warning-box">丝印<strong>不要压在焊盘上</strong>！否则焊接时焊锡会把字符盖住，看不清。</div>

    <h4>🟤 基材 (Core / Prepreg)</h4>
    <p>电路板的"骨架"，通常是 FR-4 玻璃纤维环氧树脂板。厚度常见 1.6mm。</p>

    <h3>层叠设计 —— 新手怎么选</h3>
    <table>
      <tr><th>层数</th><th>结构</th><th>适用场景</th></tr>
      <tr><td><strong>2层板</strong></td><td>顶层信号 + 底层地/电源</td><td><strong>新手推荐</strong>！成本低</td></tr>
      <tr><td>4层板</td><td>顶(信号) + 内1(地) + 内2(电源) + 底(信号)</td><td>抗干扰好，稍贵</td></tr>
      <tr><td>6层板</td><td>更多信号层</td><td>复杂电路、高密度</td></tr>
    </table>
    <div class="tip-box">新手从 <strong>2 层板</strong> 开始。大部分简单项目用 2 层板完全够了，打样也便宜。</div>

    <h3>焊盘 (Pad) 和过孔 (Via)</h3>
    <pre><code>焊盘 Pad：元件引脚焊接的铜箔区域
  ┌──┐  贴片元件的焊盘在表面
  │  │  插件元件的焊盘是通孔（孔壁镀铜）
  └──┘

过孔 Via：连接不同层的铜箔
  就是一个小铜柱，把顶层和底层连起来</code></pre>

    <h3>PCB 下单时要给厂家什么</h3>
    <ol>
      <li><strong>Gerber 文件</strong> —— 每层的图形（EDA软件导出）</li>
      <li><strong>钻孔文件</strong> —— 哪些位置打什么尺寸的孔</li>
      <li><strong>厚度要求</strong> —— 通常 1.6mm</li>
      <li><strong>阻焊颜色</strong> —— 默认绿色</li>
      <li><strong>铜厚</strong> —— 通常 1oz (1盎司 ≈ 35μm)</li>
    </ol>
  `,
  quiz: [
    {
      q: "你看到的 PCB 板绿色部分是什么？",
      options: ["铜箔层", "阻焊层", "丝印层", "基材"],
      answer: 1,
      expl: "绿色是阻焊层 Solder Mask"
    },
    {
      q: "丝印层应该放在哪里？",
      options: ["焊盘上", "元件本体上", "空白处，不压焊盘", "铜箔上"],
      answer: 2,
      expl: "丝印不能压焊盘，否则焊接后看不清"
    },
    {
      q: "新手推荐用几层板？",
      options: ["1层", "2层", "4层", "6层"],
      answer: 1,
      expl: "2层板成本低、够用，新手最佳选择"
    },
    {
      q: "Via (过孔) 的作用是？",
      options: ["焊接元件引脚", "连接不同层的铜箔", "固定螺丝", "让板子散热"],
      answer: 1,
      expl: "过孔是层与层之间的电气连接"
    }
  ],
  simulator: {
    type: 'structure',
    title: "认识 PCB 各层",
    task: "点击每层查看详情",
    hint: "从上到下：阻焊→铜箔→基材→铜箔→阻焊，表面还有丝印",
    components: ['layer-diagram']
  }
},

lesson5: {
  id: 5,
  phase: 2,
  num: "05",
  title: "走线基础：线宽与过孔",
  subtitle: "走多粗？打多大的孔？",
  difficulty: "★★☆",
  time: "25min",
  reward: 60,
  content: `
    <h3>铜线 = 电阻！</h3>
    <p>PCB 上的走线本质就是铜导线，它也有电阻：</p>
    <pre><code>铜线电阻公式（简化）：
  R = 0.005 × L / W

L = 走线长度 (mm)
W = 走线宽度 (mm)
铜厚默认 1oz (35μm)</code></pre>
    <p>虽然很短的走线电阻很小，但<strong>电流大了就会发热</strong>，甚至烧断！</p>

    <h3>线宽怎么选？</h3>
    <table>
      <tr><th>线宽</th><th>能过的电流 (1oz铜)</th><th>典型用途</th></tr>
      <tr><td>0.15mm (6mil)</td><td>~0.5A</td><td><strong>信号线</strong></td></tr>
      <tr><td>0.25mm (10mil)</td><td>~1A</td><td>小电流电源</td></tr>
      <tr><td>0.5mm (20mil)</td><td>~2.5A</td><td><strong>电源线</strong></td></tr>
      <tr><td>1.0mm (40mil)</td><td>~5A</td><td>大电流电源</td></tr>
    </table>

    <div class="tip-box">
      <strong>新手简单记：</strong><br>
      信号线用 <strong>0.15mm (6mil)</strong><br>
      电源线用 <strong>0.5mm (20mil)</strong><br>
      地线用 <strong>铜箔平面</strong>（不单独走线）
    </div>

    <h3>线间距 (Clearance)</h3>
    <p>两根线之间要有足够距离，防止短路和串扰：</p>
    <table>
      <tr><th>电压</th><th>最小间距</th></tr>
      <tr><td>≤ 12V</td><td>0.1mm (4mil)</td></tr>
      <tr><td>12-50V</td><td>0.2mm (8mil)</td></tr>
      <tr><td>> 50V</td><td>0.5mm+</td></tr>
    </table>
    <div class="warning-box">线宽和间距不能小于 PCB 厂的最小工艺限制！现在大部分厂支持 4mil，但保险起见设计时用 6mil 以上。</div>

    <h3>过孔 (Via) 尺寸</h3>
    <p>过孔也有大小之分：</p>
    <table>
      <tr><th>类型</th><th>钻孔</th><th>焊盘</th><th>用途</th></tr>
      <tr><td>普通过孔</td><td>0.4mm</td><td>0.8mm</td><td><strong>通用</strong></td></tr>
      <tr><td>小孔</td><td>0.2mm</td><td>0.4mm</td><td>高密度区</td></tr>
      <tr><td>插件孔</td><td>0.6-1.0mm</td><td>1.2-2.0mm</td><td>排针、端子</td></tr>
    </table>
    <div class="tip-box">普通过孔用 <strong>0.4mm 钻孔 / 0.8mm 焊盘</strong>，打样绝不会出问题。</div>

    <h3>走线的基本规则</h3>
    <ol>
      <li><strong>短线优先</strong>：走线越短，电阻越小，干扰越少</li>
      <li><strong>拐角用 45°</strong>：不要走直角，会产生信号反射
        <pre>❌ 直角：   ──┐
                 │
                 └──
✅ 45°：   ──╱
            ╲──
        （或者直接拐弯也没事，普通电路不必太纠结）</pre>
      </li>
      <li><strong>避免过长平行线</strong>：平行长距离会产生串扰</li>
      <li><strong>电源线加粗</strong>：宁可粗一点不要省空间</li>
      <li><strong>地线铺铜</strong>：不要一根一根走地线，直接铺一整块铜皮！</li>
    </ol>

    <h3>地线铺铜 (Copper Pour)</h3>
    <pre><code>好处：
  ✅ 降低地线电阻
  ✅ 屏蔽干扰
  ✅ 散热
  ✅ 节省铜（不需要单独走地线）

做法：
  选 GND 网络 → 铺铜 → 设置 0.3mm 间距 → 确认
  铺铜会自动避让所有信号线和焊盘</code></pre>
    <div class="warning-box">铺完铜一定要跑 DRC 检查！有时候铜箔会意外短路到信号线。</div>
  `,
  quiz: [
    {
      q: "普通信号线推荐多粗？",
      options: ["0.05mm", "0.15mm (6mil)", "0.5mm", "1mm"],
      answer: 1,
      expl: "0.15mm (6mil) 是信号线的标准宽度"
    },
    {
      q: "电源线推荐走多粗？",
      options: ["0.15mm", "0.25mm", "0.5mm", "2mm"],
      answer: 2,
      expl: "电源线电流大，用 0.5mm (20mil) 比较安全"
    },
    {
      q: "地线最推荐的做法是？",
      options: ["一根一根走细线", "全部铺成铜箔平面", "完全不接地", "用很细的线"],
      answer: 1,
      expl: "铺铜平面是地线的最佳方案，电阻小且抗干扰"
    },
    {
      q: "走线拐角最好用什么角度？",
      options: ["90° 直角", "45° 或圆弧", "锐角", "随便什么角"],
      answer: 1,
      expl: "45°/圆弧拐角减少信号反射和寄生电容"
    }
  ],
  simulator: {
    type: 'routing',
    title: "走线练习",
    task: "把 5V 电源用粗线连到 IC 的 VCC，信号线用细线",
    hint: "注意：电源线要粗 (0.5mm)，信号线可以细 (0.15mm)，拐角尽量圆润",
    components: ['ic', 'connector']
  }
},

lesson6: {
  id: 6,
  phase: 2,
  num: "06",
  title: "焊盘与元件封装",
  subtitle: "贴片焊盘怎么画？封装从哪来？",
  difficulty: "★★☆",
  time: "25min",
  reward: 60,
  content: `
    <h3>焊盘尺寸很讲究</h3>
    <p>焊盘就是元件引脚在 PCB 上对应的那个铜箔方块/圆形。焊盘太小焊不上，太大浪费空间。</p>

    <h3>常见元件焊盘标准</h3>

    <h4>贴片电阻/电容 (0603)</h4>
    <pre><code>┌──────────┐
│  pad     │  焊盘宽度 = 0.8mm
│   ■■■    │  两个焊盘间距 = 0.5mm
│  pad     │  元件本体在中间 1.6×0.8mm
└──────────┘

标准尺寸（0603）：
  焊盘尺寸：1.0 × 0.8mm
  焊盘间距：0.5mm</code></pre>

    <h4>IC (QFP/QFN)</h4>
    <pre><code>引脚中心距 (Pitch) 通常是：
  1.27mm —— 老的，好焊
  0.8mm  —— 常用
  0.5mm  —— 密脚，新手难焊
  
焊盘长度：1.5~2倍引脚宽度</code></pre>

    <h4>插件元件 (排针等)</h4>
    <pre><code>排针焊盘：
  孔直径：0.8mm (插 0.6mm 针)
  焊盘外径：1.5mm
  间距：2.54mm (标准排距)</code></pre>

    <h3>封装库从哪来</h3>
    <div class="tip-box">不用自己画封装！现在的 EDA 软件都有现成的库。</div>
    <ul>
      <li><strong>KiCad</strong>：自带官方库，还有社区的 Kicad-Library</li>
      <li><strong>立创EDA</strong>：国内最大的元件库，全部中文</li>
      <li><strong>Snapeda</strong> (snapeda.com)：可以下载 3D 模型和封装</li>
      <li><strong>厂家官网</strong>：大厂的芯片会提供封装文件</li>
    </ul>

    <h3>新手选封装的原则</h3>
    <ol>
      <li><strong>优先选贴片 (SMD)</strong> —— 焊接效率高，成本低</li>
      <li><strong>引脚中心距 ≥ 0.8mm</strong> —— 好焊，不容易连锡</li>
      <li><strong>电阻电容 0603</strong> —— 不要用 0402 太小了</li>
      <li><strong>不要 BGA 封装</strong> —— 新手焊不了</li>
    </ol>

    <h3>机械层 (Mechanical Layer)</h3>
    <p>画 PCB 除了电气层还要画机械层：</p>
    <pre><code>❶ 板框 (Board Outline) —— PCB 的外形轮廓
❷ 安装孔 (Mounting Holes) —— 螺丝固定孔
❸ 定位孔 (Fiducials) —— SMT 贴片定位用
❹ 禁布区 (Keepout) —— 禁止走线/放元件的区域</code></pre>

    <h3>丝印层标注规范</h3>
    <pre><code>✅ 正确：
  - R1 / C3 / U5 —— 编号靠近元件
  - 元件值 (可选) —— R1: 10kΩ
  - 极性标记 —— 电解电容 + / LED +
  - Pin 1 标记 —— IC 第一脚要标三角或圆点
  - 版本号 / 日期 —— V1.0 2026-11

❌ 错误：
  - 丝印压在焊盘上
  - 编号看不清或重叠
  - 极性标记缺失</code></pre>

    <div class="warning-box">IC 的 <strong>Pin 1 标记</strong> 非常重要！没有它焊接时很容易方向焊反。</div>
  `,
  quiz: [
    {
      q: "新手画封装，电阻电容推荐什么尺寸？",
      options: ["0402", "0603", "1206", "BGA"],
      answer: 1,
      expl: "0603 大小适中，好焊好用"
    },
    {
      q: "IC 封装的 Pitch 是什么？",
      options: ["芯片厚度", "引脚中心间距", "焊盘大小", "引脚长度"],
      answer: 1,
      expl: "Pitch 就是两个相邻引脚中心的距离"
    },
    {
      q: "下面哪个是 PCB 的板框？",
      options: ["Board Outline", "Solder Mask", "Silkscreen", "Copper"],
      answer: 0,
      expl: "Board Outline 是 PCB 的外形轮廓线"
    },
    {
      q: "IC 第一脚必须标记的原因是？",
      options: ["好看", "焊接时容易方向反了", "厂家要求", "方便计量"],
      answer: 1,
      expl: "没有 Pin1 标记很容易把芯片焊反"
    }
  ],
  simulator: {
    type: 'pad',
    title: "焊盘摆放练习",
    task: "在这个 0603 电阻封装上画正确大小的焊盘",
    hint: "0603 焊盘约 1.0×0.8mm，间距 0.5mm",
    components: ['resistor-package']
  }
},

/* ============ Phase 3: Week 5-6 ============ */

lesson7: {
  id: 7,
  phase: 3,
  num: "07",
  title: "布局原则：先放大件再放小件",
  subtitle: "模块化布局、信号流向、就近原则",
  difficulty: "★★★",
  time: "30min",
  reward: 70,
  content: `
    <h3>布局 = 把元件摆在板子上</h3>
    <p>布线前必须先布局，布局好不好直接决定了板子能不能跑。</p>

    <h3>布局的黄金法则（按优先级排序）</h3>

    <h4>① 先放结构件</h4>
    <pre><code>┌─────────────────────────┐
│                         │
│  [USB口]        [DC座]  │ ← 连接器靠边
│                         │
│        [螺丝孔]          │ ← 安装孔先定
│                         │
│  [排针]                 │
│                         │
└─────────────────────────┘</code></pre>

    <h4>② 按功能模块分组</h4>
    <p>把功能相关的元件放一起，形成"模块"：</p>
    <pre><code>模块划分示例：
┌──────────┐  ┌──────────┐  ┌──────────┐
│ 电源模块 │  │ MCU模块  │  │ 接口模块 │
│ DC座     │  │ STM32    │  │ USB/串口 │
│ 稳压器   │  │ 晶振     │  │ 电平转换 │
│ 电容     │  │ 去耦电容 │  │          │
└──────────┘  └──────────┘  └──────────┘</code></pre>

    <h4>③ 信号流向要顺</h4>
    <pre><code>输入 → 处理 → 输出

典型数据流：
┌──────┐    ┌──────┐    ┌──────┐
│ USB  │ →→ │ MCU  │ →→ │ 电机 │
│ 输入 │    │ 处理 │    │ 输出 │
└──────┘    └──────┘    └──────┘

不要交叉！不要绕路！</code></pre>

    <h4>④ 去耦电容紧挨 IC</h4>
    <p>这条再强调一遍 —— 去耦电容离电源引脚 <strong>越近越好</strong>，最好在同一面，走线不要超过 5mm。</p>

    <h4>⑤ 晶振靠近 IC</h4>
    <pre><code>┌────┐
│晶振│──→→──┐
└────┘      │ ← 走线要短！
        ┌───┴───┐
        │  MCU  │
        └───────┘</code></pre>
    <p>晶振的两条线要<strong>一样长</strong>（对称），下面不要铺铜。</p>

    <h3>布局常见错误</h3>
    <table>
      <tr><th>错误</th><th>后果</th><th>正确做法</th></tr>
      <tr><td>去耦电容放远了</td><td>电源噪声大，芯片不稳</td><td>紧挨 IC 引脚</td></tr>
      <tr><td>晶振走线太长</td><td>时钟不准，EMI 超标</td><td>< 10mm，且等长</td></tr>
      <tr><td>连接器放板子中间</td><td>没法插拔</td><td>放板边</td></tr>
      <tr><td>元件堆叠</td><td>没法焊接</td><td>保持 2mm 以上间距</td></tr>
      <tr><td>发热元件挤在一起</td><td>过热保护频繁触发</td><td>留散热空间</td></tr>
    </table>

    <h3>布局检查清单</h3>
    <pre><code>✅ 连接器都在板边，方便插拔
✅ 安装孔位置合理，没有撞元件
✅ 去耦电容都在 IC 电源脚旁边
✅ 晶振靠近 MCU，走线短
✅ 功能模块划分清晰
✅ 元件间距 ≥ 2mm (贴片)
✅ 极性元件方向一致（好看好焊）
✅ 没有元件越到板框外面</code></pre>

    <div class="tip-box">
      <strong>实战练习：</strong><br>
      拿到一张原理图，先不看芯片型号，先看电源在哪、USB在哪、MCU在哪。<br>
      在脑子里先画一个"模块框图"，然后一个一个模块搬上去。
    </div>
  `,
  quiz: [
    {
      q: "布局时最先放的元件是？",
      options: ["电阻电容", "MCU", "连接器和安装孔", "晶振"],
      answer: 2,
      expl: "连接器和结构件位置固定，先放好再摆其他元件"
    },
    {
      q: "去耦电容应该离 IC 电源脚多近？",
      options: ["随便放", "< 5mm，越近越好", "10mm 以上", "板子另一面"],
      answer: 1,
      expl: "去耦电容越近越好，走线越短越有效"
    },
    {
      q: "晶振走线有什么特殊要求？",
      options: ["越长越好", "两根线等长且短", "在铜皮上", "无所谓"],
      answer: 1,
      expl: "晶振走线要短且两根对称等长"
    },
    {
      q: "下面哪个是布局错误？",
      options: ["模块清晰分组", "连接器放板边", "去耦电容离芯片很远", "晶振靠近MCU"],
      answer: 2,
      expl: "去耦电容远离芯片会失去作用"
    }
  ],
  simulator: {
    type: 'layout',
    title: "布局练习：STM32 最小系统",
    task: "把元件按正确原则摆好位置",
    hint: "USB 靠边，晶振靠近 MCU，去耦电容紧挨电源脚",
    components: ['mcu', 'crystal', 'capacitor', 'connector', 'resistor']
  }
},

lesson8: {
  id: 8,
  phase: 3,
  num: "08",
  title: "电源与接地设计",
  subtitle: "电源怎么走？地怎么铺？回流路径",
  difficulty: "★★★",
  time: "30min",
  reward: 70,
  content: `
    <h3>电源的核心要求：稳！</h3>
    <p>电源电路的目标是给每个 IC 提供干净稳定的电压。</p>

    <h3>典型电源电路结构</h3>
    <pre><code>外部输入 (如 DC 5V)
    │
    ├──→ 电源指示 (LED + 电阻)
    │
    ├──→ 大电解电容 (储能，滤低频)
    │      │
    │      ▼
    │   稳压器/DC-DC ──→ 输出 3.3V
    │                        │
    │                        ├──→ 3.3V 去耦电容 (每IC旁)
    │                        └──→ 所有 IC 的 VCC 引脚
    │
    └──→ GND (铺铜平面)</code></pre>

    <h3>电源线设计要点</h3>
    <ul>
      <li><strong>够粗</strong> —— 要能过最大电流（公式 I²R ≤ 压降）</li>
      <li><strong>从电源点 "树状" 分发</strong> —— 不要并联回路
        <pre>✅ 树状分发：        ❌ 回路并联：
   电源               电源
   ├──→ U1             ╱  ╲
   ├──→ U2           U1    U2
   └──→ U3           ╲  ╱
                      地
                  （会形成回路干扰）</pre>
      </li>
      <li><strong>电源输入端加大电容</strong> —— 100μF 电解 + 0.1μF 陶瓷</li>
      <li><strong>稳压器前后都放电容</strong> —— 输入侧和输出侧各一个</li>
    </ul>

    <h3>地线 —— 最重要但最容易被忽视</h3>

    <h4>原则一：铺铜平面</h4>
    <p>顶层或底层用一整块铜箔当地线，好处：</p>
    <ul>
      <li>电阻极小（比细线好 100 倍）</li>
      <li>天然屏蔽层，减少干扰</li>
      <li>散热</li>
      <li>省铜线</li>
    </ul>

    <h4>原则二：回路要闭合</h4>
    <p>每个电流信号都有去有回 —— 从 VCC 流出，经过元件，从 GND 流回。<strong>去和回的路径尽量对称、就近</strong>。</p>
    <pre><code>❌ 错误的回流：
  信号从 U1 走长线到 U2
  但地线绕了一大圈
  （形成大环路，易受干扰）

✅ 正确的回流：
  信号线下面就是地平面
  回流直接从地平面最短路径回来
  （环路最小，抗干扰好）</code></pre>

    <h4>原则三：模拟地 vs 数字地</h4>
    <p>如果板子上有模拟电路（比如运放、ADC），需要注意：</p>
    <pre><code>简单做法（新手推荐）：
  全板统一一个地平面，不分数字地模拟地
  在 ADC/DAC 芯片下面就近单点连接

复杂做法（高级）：
  分数字地和模拟地
  在 AD 转换器处单点共地
  （但对新手容易画错，先统一地就好）</code></pre>

    <h3>电源完整性检查清单</h3>
    <pre><code>✅ 每个 IC 电源脚都有 0.1μF 去耦
✅ 电源入口有 ≥ 10μF 大电容
✅ 电源线够粗（≥ 0.5mm）
✅ GND 铺了铜，没有被完全割裂
✅ 稳压器输入输出都有电容
✅ 没有明显的地线大环路</code></pre>

    <h3>地线割裂 —— 新手容易犯的错</h3>
    <pre><code>❌ 不要在地平面上割大缝：
  
  ┌─────────────────────────┐
  │  GND 平面                 │
  │ ┌─────────────────────┐ │
  │ │ 这里完全切断了！     │ │
  │ └─────────────────────┘ │
  └─────────────────────────┘
  
  信号跨过这个缝时，回流路径被迫绕远
  环路变大 → 干扰严重！

✅ 正确做法：保留地平面完整，让回流就近</code></pre>
  `,
  quiz: [
    {
      q: "地线最好的处理方式是？",
      options: ["一根一根细线走", "铺成整块铜箔平面", "完全不接地", "只在电源处接"],
      answer: 1,
      expl: "铺铜平面是地线最佳方案"
    },
    {
      q: "电源入口通常要加大电容，目的是？",
      options: ["好看", "储能和滤低频干扰", "提高电压", "降低电流"],
      answer: 1,
      expl: "大电容储能并滤低频纹波"
    },
    {
      q: "新手处理模拟地和数字地，推荐做法是？",
      options: ["完全分开不要连", "统一一个地平面", "用0Ω电阻分开", "用磁珠分开"],
      answer: 1,
      expl: "新手先统一地平面，不容易出错"
    },
    {
      q: "地平面被完全割开会有什么后果？",
      options: ["没有影响", "信号回流路径变长，干扰变大", "板子更轻", "更容易散热"],
      answer: 1,
      expl: "地缝会强迫回流绕远，形成大环路干扰"
    }
  ],
  simulator: {
    type: 'ground',
    title: "电源与地练习",
    task: "给这个板子正确布电源线和铺地",
    hint: "电源线从电源入口分发，地要铺成完整铜箔平面，不要割缝",
    components: ['mcu', 'regulator', 'capacitor', 'connector']
  }
},

lesson9: {
  id: 9,
  phase: 3,
  num: "09",
  title: "时钟、高速与差分信号",
  subtitle: "什么时候要等长？什么时候要考虑阻抗？",
  difficulty: "★★★",
  time: "30min",
  reward: 80,
  content: `
    <h3>什么时候是"高速"？</h3>
    <p>现代电路里的"高速"比你想象的 <strong>低得多</strong>：</p>
    <pre><code>信号上升沿时间 < 走线延迟的 2 倍
就是需要考虑高速效应的信号

经验值：
  ≥ 10MHz 的时钟    → 注意走线
  ≥ 50MHz 的信号    → 要考虑阻抗匹配
  ≥ 200MHz          → 严格控制等长和阻抗
  USB 2.0 (480Mbps) → 差分对必须等长！
  DDR3/DDR4         → 必须做等长和阻抗</code></pre>

    <h3>时钟线怎么跑</h3>
    <p>MCU 晶振的两条线（通常叫 XTAL 和 XTALB）：</p>
    <ul>
      <li><strong>必须等长</strong> —— 长度差 ≤ 50mil (1.27mm)</li>
      <li><strong>必须短</strong> —— 尽量 < 10mm</li>
      <li><strong>下方不要铺铜</strong> —— 挖空一个区域</li>
      <li><strong>远离其他信号线</strong> —— 避免串扰</li>
    </ul>

    <h3>差分信号 (Differential Pair)</h3>
    <p>USB、HDMI、LVDS、以太网都用差分信号 —— 两条线一起传，相互抵消干扰。</p>
    <pre><code>差分对的三条铁律：
  ① 必须等长！！！长度差 ≤ 5mil
  ② 必须靠近走，间距一致
  ③ 必须平行，不要交叉
  
典型应用：
  USB 2.0: D+ 和 D-
  USB 3.0: SSRX± 和 SSTX±
  HDMI: TMDS±</code></pre>

    <h3>等长怎么检查</h3>
    <p>EDA 软件里都有等长功能（Tune Length / 蛇形走线）：</p>
    <pre><code>当实际长度略短时，用蛇形线绕一下：
  ┌───┐
  │   │
  └───┘
这样增加长度达到等长目标

⚠️ 蛇形线也不要太夸张！
  绕太多会增加损耗</code></pre>

    <h3>阻抗匹配 —— 简单了解</h3>
    <p>高速信号需要"阻抗连续"，否则信号会反射，产生振铃。</p>
    <pre><code>PCB 上的特征阻抗由这几个因素决定：
  - 线宽 W
  - 介质厚度 H (走线到地平面的距离)
  - 板材介电常数 εr

常用目标阻抗：
  单端：50Ω
  差分：100Ω (USB/HDMI) / 90Ω (DDR)</code></pre>

    <div class="tip-box">新手阶段 <strong>不用太纠结阻抗</strong>。只要用 4 层板（有完整地平面），线宽 ≥ 0.15mm，大部分情况够用。真正需要精确控制阻抗时，PCB 厂会告诉你用什么线宽。</div>

    <h3>串扰与避免方法</h3>
    <p>两根平行走线距离太近时，会互相"看见"对方的信号 —— 串扰。</p>
    <pre><code>避免串扰的方法：
  ✅ 加大线间距（≥ 2倍线宽）
  ✅ 不要长距离平行
  ✅ 走正交方向（一层横走，一层竖走）
  ✅ 高速线旁边加地线屏蔽
  ✅ 高速线下方有完整地平面</code></pre>

    <h3>新手高速设计检查清单</h3>
    <pre><code>✅ 晶振线等长且短
✅ USB D+/D- 等长
✅ DDR 地址线等长（如果用DDR）
✅ 高速线下方有地平面
✅ 没有过长的平行线
✅ 差分对没有交叉</code></pre>
  `,
  quiz: [
    {
      q: "USB D+ 和 D- 必须满足什么条件？",
      options: ["随便走", "等长且平行", "距离越远越好", "长度差 10mm 以上"],
      answer: 1,
      expl: "USB 差分对必须严格等长和平行"
    },
    {
      q: "晶振走线下面为什么不能铺铜？",
      options: ["好看", "防止寄生电容影响时钟", "节省成本", "方便钻孔"],
      answer: 1,
      expl: "铜箔会增加寄生电容，影响晶振起振"
    },
    {
      q: "减少两根线之间串扰的有效方法是？",
      options: ["靠得越近越好", "线间距 ≥ 2倍线宽", "让它们交叉", "走完全一样长"],
      answer: 1,
      expl: "加大线间距是最直接的减少串扰的方法"
    },
    {
      q: "新手设计时，阻抗匹配需要精确控制吗？",
      options: ["必须严格控制", "大部分情况不用，保持完整地平面即可", "完全不需要考虑", "阻抗越高越好"],
      answer: 1,
      expl: "新手阶段不用精确算阻抗，只要有完整地平面就够了"
    }
  ],
  simulator: {
    type: 'length',
    title: "等长练习：USB 差分对",
    task: "把 D+ 和 D- 两根线走成一样长",
    hint: "可以用蛇形走线来加长短的那根",
    components: ['usb', 'mcu']
  }
},

/* ============ Phase 4: Week 7-8 ============ */

lesson10: {
  id: 10,
  phase: 4,
  num: "10",
  title: "DFM 与 DRC 检查",
  subtitle: "可制造性设计 + 自动检查规则",
  difficulty: "★★★",
  time: "30min",
  reward: 80,
  content: `
    <h3>DFM = Design For Manufacture</h3>
    <p>意思是"设计时要考虑工厂能不能做出来"。你画的板子再漂亮，工厂做不出来也是白搭。</p>

    <h3>PCB 厂的工艺能力</h3>
    <table>
      <tr><th>参数</th><th>普通工厂</th><th>好一点的</th><th>说明</th></tr>
      <tr><td>最小线宽</td><td>6mil (0.15mm)</td><td>4mil (0.1mm)</td><td>不要超</td></tr>
      <tr><td>最小间距</td><td>6mil (0.15mm)</td><td>4mil (0.1mm)</td><td>线之间要留够</td></tr>
      <tr><td>最小过孔</td><td>0.3mm</td><td>0.2mm</td><td>不要太小</td></tr>
      <tr><td>最小焊盘</td><td>0.6mm</td><td>0.4mm</td><td>配合元件封装</td></tr>
      <tr><td>阻焊桥</td><td>4mil</td><td>3mil</td><td>阻焊层能做到的最小间隙</td></tr>
      <tr><td>字符高度</td><td>0.8mm</td><td>0.6mm</td><td>丝印不要太小</td></tr>
    </table>

    <div class="tip-box">
      <strong>新手安全值（所有厂都能做）：</strong><br>
      线宽 ≥ 0.2mm (8mil)<br>
      间距 ≥ 0.2mm (8mil)<br>
      过孔 0.4mm / 焊盘 0.8mm<br>
      丝印 ≥ 0.8mm
    </div>

    <h3>DRC = Design Rule Check</h3>
    <p>EDA 软件里的<strong>自动检查</strong>，帮你找错误。画完一定要跑！</p>
    <pre><code>最常见的 DRC 错误：
  ❌ Clearance Violation —— 两根线/铜皮太近
  ❌ Short Circuit      —— 不该连的地方连上了
  ❌ Unconnected Net    —— 该连的没连上
  ❌ Minimum Width       —— 线太细
  ❌ Minimum Hole Size   —— 孔太小
  ❌ Silk over Pad      —— 丝印压在焊盘上</code></pre>

    <h3>DFM 完整检查清单</h3>

    <h4>电气检查：</h4>
    <pre><code>✅ DRC 零错误零警告
✅ 没有开路 (Open Circuit)
✅ 没有短路 (Short Circuit)
✅ 每个 IC 电源脚都有去耦
✅ 电源极性正确
✅ 去耦电容极性正确（电解/钽）</code></pre>

    <h4>机械检查：</h4>
    <pre><code>✅ 板框闭合，没有缺口
✅ 安装孔大小正确（常见 3.2mm 放 M3）
✅ 孔周围没有铜箔（孔环 ≥ 0.1mm）
✅ 连接器不会超出板边
✅ 元件高度合理（不会装不上外壳）</code></pre>

    <h4>制造检查：</h4>
    <pre><code>✅ 线宽 ≥ 最小要求
✅ 间距 ≥ 最小要求
✅ 过孔都有足够大的焊盘
✅ 丝印字符大小正确
✅ 丝印不压焊盘
✅ 阻焊覆盖完整（没有露铜）
✅ 没有小于 0.3mm 的孤立焊盘（天线效应）</code></pre>

    <h3>Gerber 文件导出</h3>
    <p>PCB 厂接收 Gerber RS-274X 格式文件。导出时要选这些层：</p>
    <pre><code>标准导出层（2层板）：
  1. Top Copper      — 顶层走线
  2. Bottom Copper   — 底层走线
  3. Top Mask        — 顶层阻焊
  4. Bottom Mask     — 底层阻焊
  5. Top Silk        — 顶层丝印
  6. Board Outline   — 板框 (机械层)
  7. Drill Files     — 钻孔
  8. Mount Holes     — 安装孔</code></pre>

    <div class="warning-box">导出 Gerber 后，一定要用 <strong>Gerbv</strong>（免费开源软件）或在线 Gerber 查看器检查一遍！</div>
  `,
  quiz: [
    {
      q: "DFM 的意思是？",
      options: ["Design For Money", "Design For Manufacture", "Design For Marketing", "Draw Fast Method"],
      answer: 1,
      expl: "DFM = Design For Manufacture 可制造性设计"
    },
    {
      q: "画完 PCB 后必须做的自动检查叫？",
      options: ["ERC", "DRC", "LVS", "GDS"],
      answer: 1,
      expl: "DRC = Design Rule Check 设计规则检查"
    },
    {
      q: "新手安全线宽建议不低于多少？",
      options: ["0.05mm", "0.1mm", "0.2mm (8mil)", "1mm"],
      answer: 2,
      expl: "0.2mm 以上几乎所有厂都能做"
    },
    {
      q: "导出 Gerber 后应该做什么？",
      options: ["直接下单", "用 Gerber 查看器检查一遍", "不用检查", "等工厂检查"],
      answer: 1,
      expl: "一定要自己用 Gerber 查看器确认文件没问题"
    }
  ],
  simulator: {
    type: 'drc',
    title: "DRC 检查练习",
    task: "用检查工具找出这个板子的所有违规",
    hint: "看看有没有：线太细、间距不够、丝印压焊盘",
    components: ['broken-board']
  }
},

lesson11: {
  id: 11,
  phase: 4,
  num: "11",
  title: "信号完整性与 EMC 基础",
  subtitle: "振铃、过冲、EMI —— 了解但不害怕",
  difficulty: "★★★★",
  time: "30min",
  reward: 80,
  content: `
    <h3>信号完整性 (SI)</h3>
    <p>信号完整性 = 信号在传输过程中保持"干净"的程度。如果信号被搞得乱七八糟，芯片就会读错数据。</p>

    <h3>三大信号问题</h3>

    <h4>1️⃣ 反射 (Reflection) → 振铃 (Ringing)</h4>
    <pre><code>正常信号：    有反射的信号：
  ┌──┐          ┌─╲╱─┐
  │  │          │     ╲╱ 振铃
──┘  └──       ─┘

原因：阻抗不连续
解决：阻抗匹配 / 加终端电阻</code></pre>

    <h4>2️⃣ 过冲/下冲 (Overshoot/Undershoot)</h4>
    <pre><code>         过冲 ↗
        ┌──┐
        │  │   ↗ 正常高电平
        │  │
  ──┐   │  │
    │   │  │
    └─╲│  │
       ╲─┘
        ↘ 下冲</code></pre>

    <h4>3️⃣ 串扰 (Crosstalk)</h4>
    <p>相邻线互相干扰。解决方法是加大间距（≥ 2 倍线宽）和缩短平行长度。</p>

    <h3>EMC / EMI —— 电磁兼容</h3>
    <pre><code>EMI (Electromagnetic Interference)
  = 板子向外发射的电磁波（噪声）
  太多会影响其他设备，也可能过不了认证

EMS (Electromagnetic Susceptibility)
  = 板子对外界电磁干扰的抗扰度
  太差会被其他设备干扰

EMC = EMI + EMS —— 既要不骚扰别人，也要不被骚扰</code></pre>

    <h3>降低 EMI 的实用方法</h3>
    <ol>
      <li><strong>完整地平面</strong> —— 最重要！减少大环路</li>
      <li><strong>去耦电容</strong> —— 每个 IC 都要有</li>
      <li><strong>高速信号加串联电阻</strong> —— 22~33Ω，抑制振铃
        <pre><code>IC 输出 ── 22Ω ── 高速线 ── IC 输入
              ↑ 抑制过冲和振铃</pre>
      </li>
      <li><strong>晶振远离连接器</strong> —— 时钟辐射强</li>
      <li><strong>I/O 口加滤波</strong> —— 磁珠 + 电容</li>
      <li><strong>连接器处加金属壳</strong> —— 屏蔽</li>
      <li><strong>不要让电流形成大环路</strong> —— 环路面积越小越好</li>
    </ol>

    <h3>什么时候需要考虑这些</h3>
    <table>
      <tr><th>场景</th><th>需要程度</th></tr>
      <tr><td>低速电路 (≤ 1MHz)</td><td>几乎不用管，好的布局布线足够</td></tr>
      <tr><td>中速 (1-50MHz)</td><td>注意地平面和去耦</td></tr>
      <tr><td>高速 (> 50MHz)</td><td>必须考虑阻抗、等长、终端</td></tr>
      <tr><td>要过 EMC 认证</td><td>严格控制</td></tr>
      <tr><td>RF/无线电路</td><td>高频 PCB 技术</td></tr>
    </table>

    <div class="tip-box">
      <strong>新手的心态：</strong><br>
      先学会把板子 <strong>画对、能跑</strong>。EMC 优化是进阶话题，画对基础东西（完整地平面 + 去耦 + 短线）已经能覆盖 90% 的情况。
    </div>
  `,
  quiz: [
    {
      q: "信号反射的主要原因是？",
      options: ["线太长", "阻抗不连续", "电压太高", "电流太大"],
      answer: 1,
      expl: "反射主要来自阻抗突变"
    },
    {
      q: "减少 EMI 最重要的措施是？",
      options: ["加很多电容", "完整地平面，减少大环路", "加粗所有线", "完全铺铜"],
      answer: 1,
      expl: "完整地平面能有效减小环路面积"
    },
    {
      q: "高速信号线串联 22Ω 电阻的作用是？",
      options: ["分压", "限流", "抑制振铃和过冲", "没有作用"],
      answer: 2,
      expl: "串联小电阻是抑制反射振铃的经典方法"
    },
    {
      q: "新手画低速电路 (STM32最小系统)，EMC 需要做到什么程度？",
      options: ["严格阻抗控制", "完整地平面 + 去耦电容足够", "完全不用考虑", "需要3D仿真"],
      answer: 1,
      expl: "低速电路只要做好基本布局布线就够了"
    }
  ],
  simulator: {
    type: 'emc',
    title: "EMC 意识培养",
    task: "对比两种布局的环路大小",
    hint: "电流环路越小，EMI 越低。让回流路径和信号路径靠在一起",
    components: ['signal-loop-demo']
  }
},

lesson12: {
  id: 12,
  phase: 4,
  num: "12",
  title: "综合实战：完成一块小系统板",
  subtitle: "从零画到下单 —— 完整流程回顾",
  difficulty: "★★★★",
  time: "60min",
  reward: 100,
  content: `
    <h3>恭喜你！来到最后一关 🎉</h3>
    <p>我们把学到的东西整合起来，画一个 <strong>STM32F103C8T6 最小系统板</strong>。</p>

    <h3>综合实战的 8 步流程</h3>

    <h4>Step 1: 准备原理图（交给 AI）</h4>
    <p>你可以用 AI 帮你生成原理图，也可以用现成的参考设计。STM32 最小系统需要：</p>
    <ul>
      <li>STM32F103C8T6 (LQFP48)</li>
      <li>8MHz 晶振 + 2个 22pF 电容</li>
      <li>32.768kHz RTC 晶振 + 2个 12pF 电容</li>
      <li>复位电路 (10kΩ + 100nF)</li>
      <li>BOOT 选择 (10kΩ)</li>
      <li>电源部分 (5V→3.3V LDO + 电容)</li>
      <li>SWD 下载口</li>
      <li>USB 或 DC 电源口</li>
      <li>若干去耦电容</li>
    </ul>

    <h4>Step 2: 切换到 PCB 模式，载入原理图网表</h4>
    <pre><code>原理图编译通过 → Update PCB → 飞线就出来了
飞线 = 告诉你哪根线要连哪根线</code></pre>

    <h4>Step 3: 布局 —— 按模块摆</h4>
    <pre><code>┌─────────────────────────────────┐
│ [DC座]  [稳压器] [电解电容]      │ ← 电源模块（上方）
│                                 │
│     ┌─────┐                     │
│     │STM32│ ← 晶振紧挨它        │
│     │     │   去耦电容紧挨它    │
│     └──┬──┘                     │
│        │                        │
│   [SWD下载口] [串口排针]        │ ← 接口靠边
│        [LED]                    │
└─────────────────────────────────┘</code></pre>

    <h4>Step 4: 先连电源</h4>
    <ul>
      <li>从 DC 座 → 稳压器输入</li>
      <li>稳压器输出 → 3.3V 主线</li>
      <li>从 3.3V 主线分发到每个 IC</li>
      <li>电源线够粗 (≥ 0.5mm)</li>
    </ul>

    <h4>Step 5: 铺地铜</h4>
    <ul>
      <li>选 GND 网络</li>
      <li>顶层铺铜 + 底层铺铜</li>
      <li>设置避让间隙 0.3mm</li>
      <li>设置过孔阵列（连接顶层地和底层地）</li>
    </ul>

    <h4>Step 6: 走信号线</h4>
    <ul>
      <li>飞线密集的地方先走</li>
      <li>晶振线最短且等长</li>
      <li>USB/D+/D- 等长</li>
      <li>信号线用 0.15mm</li>
    </ul>

    <h4>Step 7: DRC 检查</h4>
    <pre><code>按 Run DRC → 看有没有报错
  ❌ 全红 = 有问题，逐个解决
  ✅ 没有 = 没问题

常见问题：
  - 某根线太短，连上就好
  - 两个焊盘间距不够，调整一下位置
  - 丝印压焊盘，挪一下丝印</code></pre>

    <h4>Step 8: 导出 Gerber，打样</h4>
    <ul>
      <li>导出所有层</li>
      <li>Gerbv 再检查一遍</li>
      <li>打包 zip 发给 PCB 厂</li>
      <li>参数：2层、1.6mm、绿色阻焊、1oz 铜厚</li>
    </ul>

    <h3>推荐的 PCB 打样厂</h3>
    <table>
      <tr><th>厂家</th><th>特点</th><th>费用参考</th></tr>
      <tr><td>嘉立创 PCB</td><td>国内最便宜，经常 5 元打样</td><td>5元起</td></tr>
      <tr><td>PCBWay</td><td>外贸大厂，质量好</td><td>$5 起</td></tr>
      <tr><td>华秋/深圳快捷</td><td>国内也不错</td><td>便宜</td></tr>
      <tr><td>JLCPCB</td><td>立创旗下</td><td>便宜</td></tr>
    </table>

    <h3>打完样收到板子后</h3>
    <ol>
      <li><strong>目视检查</strong>：有没有短路、断线、元件方向</li>
      <li><strong>万用表测电源</strong>：VCC 和 GND 之间有没有短路</li>
      <li><strong>先不插 IC，通电测电压</strong>：确认 3.3V/5V 正常</li>
      <li><strong>再插 IC 测试</strong></li>
      <li><strong>SWD 下载程序</strong></li>
      <li><strong>LED 能亮 = 成功！</strong></li>
    </ol>

    <div class="tip-box">
      <strong>你的第一个项目建议：</strong><br>
      先画一个最简单的 —— <strong>STM32 + 一个 LED + 一个按键</strong>，能跑就行。<br>
      成功的感觉比什么都重要！
    </div>
  `,
  quiz: [
    {
      q: "布局时，哪个模块应该放在板子上方？",
      options: ["MCU", "电源模块", "下载口", "晶振"],
      answer: 1,
      expl: "电源模块放在方便接电源的位置（板边）"
    },
    {
      q: "走 PCB 的正确顺序是？",
      options: ["先走信号，再连电源", "先连电源，再铺地，最后信号", "随便走", "先铺铜"],
      answer: 1,
      expl: "先连电源确保供电，再铺地，最后走信号"
    },
    {
      q: "收到 PCB 板子后第一件事是？",
      options: ["直接焊元件", "用万用表测 VCC 和 GND 有没有短路", "下载程序", "烧录"],
      answer: 1,
      expl: "通电前一定要先测电源是否短路！"
    },
    {
      q: "新手第一个 PCB 项目推荐？",
      options: ["复杂的多路电源", "STM32 最小系统 + LED + 按键", "16 层高速板", "BGA 封装大芯片"],
      answer: 1,
      expl: "从小项目开始，成功的感觉很重要"
    }
  ],
  simulator: {
    type: 'fullboard',
    title: "综合项目：STM32 最小系统",
    task: "完成布局布线，让这块板子能跑起来",
    hint: "按8步流程来：电源→地→晶振→信号线→DRC→导出",
    components: ['mcu', 'crystal', 'capacitor', 'regulator', 'connector', 'resistor', 'led']
  }
}

/* ============ 导出 ============ */
window.PCB_DATA = { DATA, COMPONENTS, LESSONS };
