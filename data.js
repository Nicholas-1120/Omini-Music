/* ==========================================================
   PCBQuest Audio — 课程数据
   12 关，全部围绕音频硬件
   ========================================================== */

const DATA = {
  phases: [
    { id: 1, title: '声音与电 · 入门', subtitle: 'Week 1-2 · 先听懂，再画板', lessons: [1, 2, 3] },
    { id: 2, title: 'PCB 结构 · 基础', subtitle: 'Week 3-4 · 板子怎么叠、线怎么走', lessons: [4, 5, 6] },
    { id: 3, title: '音频布局 · 实战', subtitle: 'Week 5-6 · 分区、接地、I2S', lessons: [7, 8, 9] },
    { id: 4, title: '出板 · 综合项目', subtitle: 'Week 7-8 · DRC、哼声、触摸发声板', lessons: [10, 11, 12] }
  ]
};

const COMPONENTS = [
  {
    icon: '⊨', ref: 'R', name: '电阻', desc: '限流、分压、偏置',
    params: [
      ['常用封装', '0603 / 0805'], ['阻值读法', '102 = 1kΩ，473 = 47kΩ'],
      ['音频用途', '运放偏置、LED 限流、分压'],
      ['要点', '麦克风偏置电阻常用 2.2k~10k']
    ]
  },
  {
    icon: '⊤', ref: 'C', name: '电容', desc: '隔直通交，耦合与滤波',
    params: [
      ['常用封装', '0603 / 0805'], ['读法', '104 = 0.1µF，103 = 10nF'],
      ['耦合电容', '音频输入串 1µF~10µF'],
      ['去耦电容', '每个电源脚 0.1µF，必须贴近']
    ]
  },
  {
    icon: '⌇', ref: 'L', name: '电感/磁珠', desc: '扼流、滤波、分频',
    params: [
      ['音频用途', '电源滤波、LC 分频器'],
      ['磁珠', '抑制高频噪声，常串在电源入口'],
      ['要点', '注意额定电流，别让磁珠饱和']
    ]
  },
  {
    icon: '🎤', ref: 'MK', name: '驻极体麦克风', desc: '声转电，输出毫伏级',
    params: [
      ['引脚', 'SIG / GND（部分有偏置脚）'],
      ['偏置', '需要 2.2k~10k 上拉电阻供电'],
      ['输出幅度', '约 10mV 级，必须放大'],
      ['布局', '远离电源、远离时钟，开孔对准外壳']
    ]
  },
  {
    icon: '🔊', ref: 'SPK', name: '扬声器', desc: '电转声，8Ω 常见',
    params: [
      ['阻抗', '4Ω / 8Ω（耳机 32Ω）'],
      ['功率', 'P = V² / R，5V 驱动 8Ω 约 3W 峰值'],
      ['走线', '必须用粗线，电流可达安培级'],
      ['要点', '输出两端不要接地，否则会烧功放']
    ]
  },
  {
    icon: '🎧', ref: 'J', name: '3.5mm 耳机座', desc: 'TRS / TRRS 输出口',
    params: [
      ['TRS', 'Tip 左声道 / Ring 右声道 / Sleeve 地'],
      ['封装', 'PJ-320 系列，5~6 个焊盘'],
      ['要点', '焊盘小，走线要留够间距'],
      ['布局', '放板边，方便插拔']
    ]
  },
  {
    icon: '◐', ref: 'RV', name: '电位器', desc: '音量调节，分压器',
    params: [
      ['三脚', '1 端 / 2 中间抽头(wiper) / 3 端'],
      ['接法', '上端接信号，下端接地，中间抽头输出'],
      ['常见值', '10kΩ / 50kΩ / 100kΩ'],
      ['注意', '接反了音量方向会反']
    ]
  },
  {
    icon: '△', ref: 'U', name: '运放 / 功放', desc: '放大弱信号',
    params: [
      ['运放', 'LM358 / NE5532，做前级放大'],
      ['功放', 'LM386 / PAM8403，直接推喇叭'],
      ['LM386 增益', '默认 20 倍，1-8 脚加电容可到 200'],
      ['要点', '输入要加耦合电容，输出要加 RC 网络']
    ]
  },
  {
    icon: '▦', ref: 'U', name: '555 定时器', desc: '方波发生器，驱动蜂鸣器',
    params: [
      ['公式', 'f = 1.44 / ((R1 + 2R2) × C)'],
      ['输出', '方波，推蜂鸣器/喇叭'],
      ['供电', '4.5V ~ 15V'],
      ['要点', '7 脚是放电脚，不要接错']
    ]
  },
  {
    icon: '✋', ref: 'U', name: '触摸检测 IC', desc: 'TTP223 等电容触摸',
    params: [
      ['原理', '检测焊盘电容变化'],
      ['输出', '高/低电平，可直接触发 555'],
      ['封装', 'SOT-23-6'],
      ['要点', '触摸焊盘面积 8~15mm，上面盖阻焊']
    ]
  },
  {
    icon: '◆', ref: 'Y', name: '晶振', desc: '给 MCU / Codec 提供时钟',
    params: [
      ['常见频率', '8MHz / 12.288MHz（音频专用）'],
      ['布局', '紧贴芯片，走线短且等长'],
      ['要点', '下方不要铺铜，避免寄生电容']
    ]
  },
  {
    icon: '▤', ref: 'J', name: '电源座 / USB', desc: '供电入口',
    params: [
      ['DC 座', '5.5×2.1mm 常见，注意正负极'],
      ['USB', '5V 供电 + 数据，D+/D- 要等长'],
      ['要点', '入口处放 100µF 电解 + 0.1µF 陶瓷']
    ]
  }
];

const LESSONS = {

/* ================= PHASE 1 ================= */
lesson1: {
  id: 1, phase: 1, num: '01', title: '声音是电的震动', subtitle: '频率、振幅、波形 —— 三个词听懂声音',
  difficulty: '★☆☆', time: '20min', reward: 50, sound: '音调',
  content: `
    <h3>声音到底是什么</h3>
    <p>喇叭纸盆前后推动空气，空气密度一密一疏地传到你耳朵里 —— 这就是<strong>声波</strong>。在电路里，它就是一个<b>随时间上下变化的电压</b>。</p>
    <p>所以「画音频板」的本质是：<em>让电压按正确的方式抖动，再把这个抖动放大到能推动喇叭</em>。</p>

    <h3>描述声音的三个参数</h3>
    <table>
      <tr><th>参数</th><th>物理量</th><th>听觉感受</th><th>举例</th></tr>
      <tr><td>频率 f</td><td>每秒振动次数 (Hz)</td><td>音调高低</td><td>440Hz = 标准音 A</td></tr>
      <tr><td>振幅 A</td><td>电压摆幅 (V)</td><td>响度大小</td><td>摆幅越大越响</td></tr>
      <tr><td>波形</td><td>电压变化的形状</td><td>音色</td><td>正弦=纯音，方波=8-bit</td></tr>
    </table>
    <pre><code>周期与频率互为倒数：
  T = 1 / f
  440Hz → 一个周期 2.27 毫秒

人耳听觉范围：
  20Hz ～ 20kHz
  &lt; 20Hz   次声波（听不到）
  &gt; 20kHz  超声波（听不到）</code></pre>

    <h3>波形长什么样</h3>
    <pre><code>正弦波 sine      方波 square
   ╱╲╱╲╱╲         ┌─┐  ┌─┐
  ╱      ╲       ┘ └──┘ └──
纯音、测试信号    8-bit 游戏音、蜂鸣器

锯齿波 saw      三角波 triangle
  ╱│ ╱│          ╱╲  ╱╲
 ╱ │╱ │         ╱  ╲╱  ╲
弦乐的泛音感      柔和的笛声</code></pre>
    <div class="tip-box">方波听起来「刺、硬」，正弦听起来「纯净」。方波的谐波丰富 —— 这既是 8-bit 音色的来源，也是 EMI 干扰的来源。</div>

    <h3>数字化：采样率与位深</h3>
    <p>MP3、蓝牙、I2S 传输的都是<strong>数字音频</strong>，就是把连续波形切成一个个点：</p>
    <pre><code>采样率 fs：每秒取多少个点
  CD      44.1kHz
  蓝牙/手机 48kHz

奈奎斯特定理：fs 必须 &gt; 2 × 最高频率
  要还原 20kHz → 至少 40kHz 采样
  → 这就是为什么用 44.1kHz

位深：每个点用多少 bit 表示幅度
  16bit → 96dB 动态范围（CD）
  24bit → 144dB（录音棚）</code></pre>

    <h3>响度的单位：dB</h3>
    <p>人耳对响度的感知是对数的，所以用分贝：</p>
    <pre><code>+6dB  ≈ 电压翻一倍
+20dB ≈ 电压翻 10 倍

常见参考：
  0dB  最大不削波
  -6dB 留 6dB 余量（工程习惯）
  -60dB 基本听不见</code></pre>

    <div class="note-box">下一关开始，你就要在 PCB 上把这些「抖动」接起来了。但在这之前，先在实验室里<b>亲耳听一遍</b> 20Hz / 440Hz / 15kHz 的区别 —— 这比看十页书有用。</div>
  `,
  quiz: [
    { q: '440Hz 代表什么？', options: ['每秒振动 440 次，是标准音 A', '电压 440 伏', '每周期 440 毫秒', '响度 440 分贝'], answer: 0, expl: 'Hz 是频率单位，440Hz 即每秒 440 个周期，对应音乐中的标准音 A。' },
    { q: '要还原 20kHz 的声音，采样率至少要多高？', options: ['20kHz', '22.05kHz', '40kHz 以上', '10kHz'], answer: 2, expl: '奈奎斯特定理：采样率必须大于最高频率的 2 倍，所以至少 40kHz，CD 用 44.1kHz。' },
    { q: '同样频率下，什么决定了「响不响」？', options: ['频率', '振幅', '波形', '采样率'], answer: 1, expl: '振幅（电压摆幅）决定响度，频率决定音调，波形决定音色。' },
    { q: '为什么方波听起来比正弦波「刺」？', options: ['因为频率更高', '因为含有丰富的奇次谐波', '因为振幅更大', '因为相位不同'], answer: 1, expl: '方波由基频 + 大量奇次谐波叠加而成，谐波丰富所以音色硬、也更易产生 EMI。' }
  ],
  sim: {
    type: 'lab',
    title: '音效实验室',
    task: '把频率调到 <b>440Hz</b>（标准音 A）后点播放，亲耳听一次',
    hint: '440Hz 就是乐队调音用的那个 A'
  }
},

lesson2: {
  id: 2, phase: 1, num: '02', title: '音频元件图鉴', subtitle: '一颗信号从麦克风走到喇叭，要经过谁',
  difficulty: '★☆☆', time: '25min', reward: 50, sound: '提示音',
  content: `
    <h3>一条完整的音频链路</h3>
    <pre><code>声音 → [麦克风] → [前级放大] → [音量] → [功放] → [喇叭] → 声音

  MIC        运放/前置      电位器      LM386     8Ω 喇叭
  10mV  ───→ 200mV ───→ 0~200mV ───→ 2V ───→ 声压</code></pre>
    <p>PCB 上的每个元件都在为这条链路服务。<b>看懂链路，就知道元件该摆哪里</b>。</p>

    <h3>① 电阻 R —— 最不起眼但最多</h3>
    <ul>
      <li><strong>限流</strong>：LED 串 1kΩ</li>
      <li><strong>偏置</strong>：驻极体麦克风需要 2.2k~10k 上拉到 VCC 才能工作</li>
      <li><strong>分压</strong>：把 5V 分成 2.5V 给运放做虚拟地</li>
    </ul>
    <div class="tip-box">贴片电阻读法：<code>102</code> = 10 × 10² = 1kΩ；<code>473</code> = 47kΩ；<code>0R</code> = 0Ω 跳线（用来跨接两条网络）。</div>

    <h3>② 电容 C —— 音频里最重要的配角</h3>
    <table>
      <tr><th>用途</th><th>典型值</th><th>作用</th></tr>
      <tr><td>耦合电容</td><td>1µF ~ 10µF</td><td>隔直流、通交流信号</td></tr>
      <tr><td>去耦电容</td><td>0.1µF (104)</td><td>每个 IC 电源脚旁，滤高频噪声</td></tr>
      <tr><td>滤波电容</td><td>10nF ~ 100nF</td><td>和电阻组成 RC 低通，削高频</td></tr>
      <tr><td>储能电容</td><td>100µF ~ 1000µF</td><td>电源入口，扛大电流冲击</td></tr>
    </table>
    <pre><code>耦合电容为什么必须加？
  运放输入偏置在 2.5V（直流）
  如果直接接麦克风，直流会串过去
  串一个电容 → 直流被挡住，交流声音通过
  这就叫「隔直通交」</code></pre>
    <div class="warn-box">电解电容有极性！<b>负极（带白条/短脚）接低电位</b>，接反会鼓包甚至炸。</div>

    <h3>③ 扬声器 —— 终极负载</h3>
    <pre><code>阻抗：4Ω / 8Ω（耳机 32Ω）
功率：P = V² / R
  5V 驱动 8Ω → 峰值功率 ≈ 3.1W
  所以功放输出电流可达 0.6A 以上！
  → 走线必须粗（0.5mm 以上）
  → 绝不能把它接到 GND（会短路烧功放）</code></pre>

    <h3>④ 驻极体麦克风</h3>
    <pre><code>内部是一个「电容 + JFET」
需要外部偏置才能工作：

  VCC ──[ 2.2kΩ ]──┬── MIC.SIG
                   │
                 [MIC]
                   │
                  GND

输出只有 10mV 级，必须放大 20~200 倍</code></pre>

    <h3>⑤ 电位器 —— 音量怎么调</h3>
    <pre><code>        1 端（接信号）
          │
  信号 ──┤ 2 中间抽头（输出）
          │
        3 端（接 GND）

转到一端 → 输出=全信号
转到另一端 → 输出=0
本质就是个可调分压器</code></pre>

    <h3>⑥ 功放 IC</h3>
    <p>运放只能输出几十毫安，推不动喇叭。功放（LM386 / PAM8403）能把电流放大到安培级。</p>
    <div class="warn-box">功放的输出是 <b>BTL 桥接</b> 或 <b>半桥</b>，输出端绝对不能接地或并联，否则瞬间烧毁。</div>
  `,
  quiz: [
    { q: '音频输入串联电容的主要作用是？', options: ['放大信号', '隔直流、通交流', '滤波降噪', '提高阻抗'], answer: 1, expl: '耦合电容隔断直流偏置，只让交流音频信号通过。' },
    { q: '驻极体麦克风为什么需要偏置电阻？', options: ['为了限流保护', '内部 JFET 需要供电才能工作', '为了调音量', '为了滤波'], answer: 1, expl: '驻极体内部有 JFET 放大管，必须通过偏置电阻从 VCC 取电才能工作。' },
    { q: '8Ω 喇叭用 5V 供电，峰值电流大约？', options: ['6mA', '60mA', '0.6A', '6A'], answer: 2, expl: 'I = V/R = 5/8 ≈ 0.625A，所以功放输出走线必须粗。' },
    { q: '电位器中间的抽头（wiper）作用是什么？', options: ['接地', '输出可调的电压', '提供电源', '滤波'], answer: 1, expl: '抽头位置决定分压比例，输出可调的信号幅度，即音量。' }
  ],
  sim: {
    type: 'wiring',
    title: '接一条音频信号链',
    task: '把 <b>MIC → 运放 → 喇叭</b> 串起来。电源线已预接好，你连两根信号线。',
    hint: '信号必须从 MIC 进运放的 + 输入（INP），再从运放输出（OUT）到喇叭 +（P）',
    sound: 'beep',
    parts: [
      { id: 'PWR', type: 'power', x: 90, y: 110, locked: true },
      { id: 'MIC', type: 'mic', x: 110, y: 350, locked: true },
      { id: 'U1', type: 'opamp', x: 400, y: 340, locked: true },
      { id: 'SPK', type: 'speaker', x: 700, y: 340, locked: true }
    ],
    preset: [
      ['PWR.VCC', 'U1.VP', 'power'],
      ['U1.VN', 'PWR.GND', 'power'],
      ['SPK.N', 'PWR.GND', 'power']
    ],
    nets: [
      { a: 'MIC.SIG', b: 'U1.INP' },
      { a: 'U1.OUT', b: 'SPK.P', width: 'power' }
    ]
  }
},

lesson3: {
  id: 3, phase: 1, num: '03', title: '电源、地与去耦', subtitle: '一根电源线毁掉整块音频板',
  difficulty: '★★☆', time: '25min', reward: 60, sound: '上电提示',
  content: `
    <h3>PCB 上只有三种线</h3>
    <pre><code>🔴 电源线 VCC / 5V / 3.3V
   电流从这里流向每个芯片

⚪ 地线 GND
   所有电流的"回家路"，通常是整片铜箔

🔵 信号线
   音频信号、I2S、控制信号</code></pre>

    <h3>去耦电容：音频板的生命线</h3>
    <p>芯片工作时电流是<strong>脉动</strong>的（尤其是功放、数字芯片）。电流突变 → 电源线上产生压降 → 这个压降会串进音频信号 → 变成<strong>噪声</strong>。</p>
    <pre><code>正确做法（每个电源脚都要）：

   VCC ────┬──── IC.VCC
           │
        [0.1µF]   ← 贴近引脚，走线 &lt; 5mm
           │
          GND

再在电源入口加一颗大的：
   VCC ──[100µF 电解]── GND
   负责扛低频冲击（比如喇叭一响）</code></pre>
    <div class="warn-box">去耦电容离芯片超过 5mm，基本等于没装。宁可在布局上挤一挤，也不要把它放远。</div>

    <h3>地线：铺铜，不是走线</h3>
    <table>
      <tr><th>做法</th><th>效果</th></tr>
      <tr><td>一根一根走细地线</td><td>地阻大，电流一过就有压降 → 串扰、哼声 ❌</td></tr>
      <tr><td>铺一整片铜箔（地平面）</td><td>地阻极小，天然屏蔽 ✅</td></tr>
    </table>

    <h3>电源顺序：树状，不是环路</h3>
    <pre><code>✅ 树状分发：
       VCC
        ├──── U1.VCC
        ├──── U2.VCC
        └──── U3.VCC

❌ 环路：
      VCC ── U1 ── U2 ──┐
       └────────────────┘
   形成闭合回路 → 像天线一样收/发干扰</code></pre>

    <h3>为什么电源脏了会「嗡」</h3>
    <p>市电 50Hz，整流后残留 100Hz 纹波。如果电源滤波不足，这个纹波会叠加到音频输出，喇叭里就是低频<strong>嗡嗡声</strong>。</p>
    <pre><code>解决方法（从易到难）：
  ✅ 加大电源滤波电容（100µF → 1000µF）
  ✅ 每个 IC 加 0.1µF 去耦
  ✅ 使用 LDO 稳压器（抑制纹波）
  ✅ 功放电源单独走线，不要和前级共用一段</code></pre>

    <div class="note-box">音频板有个不成文规矩：<b>前级（麦克风、运放）和末级（功放）的电源要分开走</b>，最后在电源入口处汇合。这样喇叭的大电流不会去污染微弱的麦克风信号。</div>
  `,
  quiz: [
    { q: '去耦电容应该放在哪里？', options: ['板子角落', '尽量贴近 IC 电源引脚', '靠近电源座', '靠近喇叭'], answer: 1, expl: '去耦电容必须紧贴电源引脚，走线越短越有效，一般要求 5mm 以内。' },
    { q: '地线的最佳做法是？', options: ['走一根很细的地线', '铺整片铜箔作为地平面', '不用接地', '用电阻接地'], answer: 1, expl: '地平面地阻最小，还能起到屏蔽作用。' },
    { q: '喇叭里出现 100Hz 嗡嗡声，最可能的原因是？', options: ['喇叭坏了', '电源纹波串入音频通路', '走线太粗', '电容太少'], answer: 1, expl: '50Hz 市电整流后是 100Hz 纹波，滤波不足就会变成可听的哼声。' },
    { q: '电源走线应该采用什么结构？', options: ['环形闭合', '树状分发', '随便走', '全铺铜'], answer: 1, expl: '树状分发避免形成大电流环路，减少干扰。' }
  ],
  sim: {
    type: 'wiring',
    title: '给运放供电 + 去耦',
    task: '把电源接到运放，并给运放加一颗去耦电容。注意电源线要用 <b>0.5mm</b> 粗线。',
    hint: '先连电容的两端，再给运放供电。粗线要在左侧「线宽」里切换。',
    sound: 'beep',
    parts: [
      { id: 'PWR', type: 'power', x: 90, y: 120, locked: true },
      { id: 'C1', type: 'capacitor', x: 300, y: 140, locked: true },
      { id: 'U1', type: 'opamp', x: 620, y: 330, locked: true }
    ],
    nets: [
      { a: 'PWR.VCC', b: 'C1.A' },
      { a: 'C1.B', b: 'PWR.GND' },
      { a: 'PWR.VCC', b: 'U1.VP', width: 'power' },
      { a: 'U1.VN', b: 'PWR.GND', width: 'power' }
    ],
    forbid: [['PWR.VCC', 'PWR.GND']]
  }
},

/* ================= PHASE 2 ================= */
lesson4: {
  id: 4, phase: 2, num: '04', title: 'PCB 板是怎么叠出来的', subtitle: '阻焊、丝印、铜箔、过孔',
  difficulty: '★★☆', time: '25min', reward: 60, sound: '铃声',
  content: `
    <h3>把板子切一刀</h3>
    <pre><code>  🔴 阻焊层 Solder Mask   ← 你看到的绿色
  ─────────────────────
  🟡 铜箔层 Copper (顶层)  ← 走线在这里
  ⬛ 基材 FR-4            ← 1.6mm 玻璃纤维
  🟡 铜箔层 Copper (底层)
  ─────────────────────
  🔴 阻焊层 Solder Mask

  表面白字 = 丝印 Silkscreen</code></pre>

    <h3>每一层干什么</h3>
    <table>
      <tr><th>层</th><th>作用</th><th>新手注意</th></tr>
      <tr><td>铜箔</td><td>导电、走线</td><td>1oz = 35µm 厚</td></tr>
      <tr><td>阻焊</td><td>防焊锡乱流、防氧化</td><td>不要压在焊盘上</td></tr>
      <tr><td>丝印</td><td>印位号、极性、LOGO</td><td>不能压焊盘，字高 ≥ 0.8mm</td></tr>
      <tr><td>基材</td><td>结构支撑</td><td>厚度通常 1.6mm</td></tr>
    </table>

    <h3>过孔 Via 是什么</h3>
    <pre><code>顶层走线 ────┐
             ●  ← 过孔（孔壁镀铜）
             │
底层走线 ────┘

标准尺寸：
  钻孔 0.4mm / 焊盘 0.8mm  ← 最保险
  更小的 0.3/0.6 也可以，但打样要问厂家</code></pre>

    <h3>2 层还是 4 层</h3>
    <table>
      <tr><th>层数</th><th>结构</th><th>适用</th></tr>
      <tr><td>2 层</td><td>顶信号 + 底地平面</td><td><b>新手首选</b>，5 元打样</td></tr>
      <tr><td>4 层</td><td>信号 / 地 / 电源 / 信号</td><td>I2S + 大功率，噪声更小</td></tr>
    </table>
    <div class="tip-box">音频板能上 4 层就上 4 层 —— 中间一层完整地平面，对抑制噪声的帮助远超你的想象。但第一块板建议还是 2 层，先把流程跑通。</div>

    <h3>下单要给厂家什么</h3>
    <ol>
      <li><b>Gerber</b>（RS-274X）：每层图形</li>
      <li><b>钻孔文件</b>（Excellon）</li>
      <li>板厚 1.6mm / 铜厚 1oz / 阻焊颜色</li>
      <li>板框（外形）必须在机械层画闭合</li>
    </ol>
  `,
  quiz: [
    { q: 'PCB 上看到的绿色是什么？', options: ['铜箔', '阻焊层', '丝印', '基材'], answer: 1, expl: '绿色是阻焊层 Solder Mask，作用是防焊锡乱流和氧化。' },
    { q: '过孔 Via 的作用是？', options: ['焊元件', '连接不同层的铜箔', '散热孔', '定位孔'], answer: 1, expl: '过孔孔壁镀铜，把顶层和底层的走线在电气上连起来。' },
    { q: '丝印为什么不能压在焊盘上？', options: ['会短路', '焊接后字被焊锡盖住看不清', '会增加成本', '会影响阻抗'], answer: 1, expl: '丝印在焊盘上会被焊锡覆盖，位号和极性标记就看不见了。' },
    { q: '音频板 4 层相比 2 层最大优势是？', options: ['更便宜', '有完整地平面，噪声更低', '更薄', '更好看'], answer: 1, expl: '中间完整地平面提供最短回流路径，显著降低噪声和串扰。' }
  ],
  sim: {
    type: 'wiring',
    title: '过孔连接底层耳机座',
    task: '功放输出要走到底层耳机座，必须经过<b>过孔</b>。连 3 根线。',
    hint: '顺序：功放 OUTP → 过孔 TOP，过孔 BOT → 耳机座 L，耳机座 GND → 电源 GND',
    sound: 'chime',
    parts: [
      { id: 'PWR', type: 'power', x: 85, y: 110, locked: true },
      { id: 'AMP', type: 'amp', x: 330, y: 380, locked: true },
      { id: 'VIA', type: 'via', x: 590, y: 160, locked: true },
      { id: 'J', type: 'jack', x: 770, y: 390, locked: true }
    ],
    preset: [
      ['PWR.VCC', 'AMP.VCC', 'power'],
      ['AMP.GND', 'PWR.GND', 'power']
    ],
    nets: [
      { a: 'AMP.OUTP', b: 'VIA.TOP' },
      { a: 'VIA.BOT', b: 'J.L' },
      { a: 'J.GND', b: 'PWR.GND' }
    ]
  }
},

lesson5: {
  id: 5, phase: 2, num: '05', title: '线宽、电流与音频功率', subtitle: '功放输出为什么必须用粗线',
  difficulty: '★★☆', time: '25min', reward: 60, sound: '旋律',
  content: `
    <h3>铜线就是电阻</h3>
    <pre><code>走线电阻（近似）：
  R ≈ 0.005 × L / W    (mm, 1oz 铜)

0.15mm 宽、50mm 长 → 约 1.7Ω
看起来很小？如果电流 0.6A：
  压降 = 0.6 × 1.7 ≈ 1V   ← 5V 里掉了 1V！
  发热 = I²R ≈ 0.6W      ← 小元件功耗级别了</code></pre>

    <h3>线宽与载流能力</h3>
    <table>
      <tr><th>线宽</th><th>安全电流（1oz 铜）</th><th>用途</th></tr>
      <tr><td>0.15mm (6mil)</td><td>≈ 0.5A</td><td>音频信号线</td></tr>
      <tr><td>0.25mm (10mil)</td><td>≈ 1A</td><td>小电流电源</td></tr>
      <tr><td>0.5mm (20mil)</td><td>≈ 2.5A</td><td><b>功放电源 / 喇叭线</b></td></tr>
      <tr><td>1.0mm (40mil)</td><td>≈ 5A</td><td>大功率</td></tr>
    </table>

    <h3>音频板的三档线宽就够了</h3>
    <pre><code>信号线    0.15mm   MIC、运放输入输出、I2S
电源线    0.5mm    5V 主干、功放供电
喇叭线    0.5~1mm  功放 → 喇叭（电流最大）

地          不单独走，直接铺铜！</code></pre>

    <div class="warn-box">功放输出到喇叭的两根线，是整块板上电流最大的地方（8Ω 5V 约 0.6A）。用 0.15mm 细线会发热、压降、甚至烧断。</div>

    <h3>线间距 Clearance</h3>
    <table>
      <tr><th>电压</th><th>最小间距</th></tr>
      <tr><td>≤ 12V（大部分音频板）</td><td>0.15mm</td></tr>
      <tr><td>12 ~ 50V</td><td>0.3mm</td></tr>
      <tr><td>&gt; 50V</td><td>0.5mm 以上</td></tr>
    </table>

    <h3>走线小规矩</h3>
    <ul>
      <li>拐角用 <b>45°</b> 或圆弧，不要直角（直角有寄生电容、酸性蚀刻残留）</li>
      <li>能短就短，音频大电流线尤其</li>
      <li>两根线不要长距离平行（串扰）</li>
      <li>喇叭线不要和麦克风线平行走</li>
    </ul>
    <div class="tip-box">记住一句话：<b>信号走细、电源走粗、地铺铜</b>。仅这一条就能解决 80% 的新手走线问题。</div>
  `,
  quiz: [
    { q: '功放到喇叭的走线应该用多宽？', options: ['0.1mm', '0.15mm', '0.5mm 以上', '随便'], answer: 2, expl: '喇叭电流可达 0.6A 以上，必须用 0.5mm 以上的粗线。' },
    { q: '音频信号线（如麦克风信号）建议用？', options: ['越粗越好', '0.15mm 左右即可', '1mm', '不用走线'], answer: 1, expl: '信号线电流极小，0.15mm 足够，还能给布局留出空间。' },
    { q: '走线拐角最好用？', options: ['90° 直角', '45° 或圆弧', '任意锐角', '锯齿'], answer: 1, expl: '45°/圆弧拐角寄生效应小，蚀刻也更均匀。' },
    { q: '地线一般不单独走线，而是？', options: ['用最细的线连', '铺整片铜箔', '不接', '用跳线'], answer: 1, expl: '铺铜平面地阻最小，且起屏蔽作用。' }
  ],
  sim: {
    type: 'wiring',
    title: '用粗线接功放输出',
    task: '这 4 根线全部是<b>电源/功率</b>线，请全部用 <b>0.5mm 电源线</b> 连接。',
    hint: '先在左侧「线宽」切到 0.5mm 电源线，否则 DRC 会报线宽不足',
    sound: 'melody',
    parts: [
      { id: 'PWR', type: 'power', x: 90, y: 110, locked: true },
      { id: 'AMP', type: 'amp', x: 330, y: 330, locked: true },
      { id: 'SPK', type: 'speaker', x: 720, y: 330, locked: true }
    ],
    nets: [
      { a: 'PWR.VCC', b: 'AMP.VCC', width: 'power' },
      { a: 'AMP.GND', b: 'PWR.GND', width: 'power' },
      { a: 'AMP.OUTP', b: 'SPK.P', width: 'power' },
      { a: 'SPK.N', b: 'PWR.GND', width: 'power' }
    ]
  }
},

lesson6: {
  id: 6, phase: 2, num: '06', title: '焊盘、封装与电位器', subtitle: '元件能不能焊上去，全看这一步',
  difficulty: '★★☆', time: '25min', reward: 60, sound: '提示音',
  content: `
    <h3>焊盘尺寸的常识</h3>
    <pre><code>0603 电阻/电容：
  ┌───────────────┐
  │  ▌  1.6×0.8  ▌ │  ← 元件本体
  └───────────────┘
   焊盘 1.0×0.8mm，两焊盘间距 0.5mm
   焊盘比本体稍长一点，方便吃锡</code></pre>

    <h3>封装怎么选（音频板）</h3>
    <table>
      <tr><th>元件</th><th>推荐封装</th><th>原因</th></tr>
      <tr><td>电阻/电容</td><td>0603</td><td>大小适中，新手能焊</td></tr>
      <tr><td>运放</td><td>SOP-8 / DIP-8</td><td>DIP 可插面包板，好调试</td></tr>
      <tr><td>功放</td><td>MSOP-8 / DIP</td><td>LM386 有 DIP 版本，更适合第一块板</td></tr>
      <tr><td>耳机座</td><td>PJ-320A</td><td>直插，机械强度好</td></tr>
      <tr><td>电位器</td><td>RV09 / 3296</td><td>注意旋钮方向</td></tr>
    </table>
    <div class="warn-box">不要一上来就用 0402 和 QFN。焊不上去，你会怀疑人生。</div>

    <h3>电位器三个脚怎么接</h3>
    <pre><code>        信号输入 ── 脚1
                      │
                      ├── 脚2 (抽头) ── 输出到功放
                      │
        GND      ── 脚3

脚1、脚3 接两端，脚2 是中间抽头
接反了：音量旋钮方向相反（能用但别扭）</code></pre>

    <h3>3.5mm 耳机座（TRS）</h3>
    <pre><code>Tip    ── 左声道 L
Ring   ── 右声道 R
Sleeve ── 地 GND

封装 PJ-320 通常有 5~6 个焊盘
其中 2 个是「插入检测」开关脚
画原理图时如果不确定，先只接 L / R / GND</code></pre>

    <h3>机械层不能忘</h3>
    <ul>
      <li><b>板框</b>：闭合的一条外形线，必须在机械层</li>
      <li><b>安装孔</b>：M3 螺丝 → 3.2mm 孔，周围留 6mm 禁布</li>
      <li><b>定位孔</b>：SMT 贴片用的 Mark 点，小板可以不加</li>
      <li><b>禁布区</b>：外壳、电池、排线经过的地方</li>
    </ul>

    <h3>丝印规范</h3>
    <pre><code>✅ 位号靠近元件：R1 / C3 / U2
✅ 极性标记：电解电容 + / LED 方向 / IC 第一脚圆点
✅ 板名 + 版本 + 日期：AUDIO-AMP V1.0 2026-11
❌ 丝印压焊盘
❌ 位号重叠看不清</code></pre>
  `,
  quiz: [
    { q: '电位器的中间抽头（脚2）应该接？', options: ['电源', '地', '输出到下一级', '悬空'], answer: 2, expl: '脚1、脚3 接信号两端，脚2 是分压输出，接到下一级输入。' },
    { q: '3.5mm 耳机座的 Sleeve 是？', options: ['左声道', '右声道', '地', '麦克风'], answer: 2, expl: 'Tip 左、Ring 右、Sleeve 地。' },
    { q: 'M3 螺丝的安装孔直径一般用？', options: ['2.0mm', '3.2mm', '5mm', '1mm'], answer: 1, expl: 'M3 螺丝过孔用 3.2mm，留出装配余量。' },
    { q: '音频板新手推荐用哪种封装的运放？', options: ['BGA', 'QFN', 'DIP-8 / SOP-8', '0201'], answer: 2, expl: 'DIP-8 可插面包板方便调试，SOP-8 好焊，都是新手友好封装。' }
  ],
  sim: {
    type: 'wiring',
    title: '接一个音量电位器',
    task: '电位器的两端已经接好，你把 <b>中间抽头</b> 接到功放输入，再把功放输出接到喇叭。',
    hint: '抽头是 W 这个焊盘；功放输出用粗线',
    sound: 'beep',
    parts: [
      { id: 'PWR', type: 'power', x: 85, y: 110, locked: true },
      { id: 'RV', type: 'pot', x: 300, y: 150, locked: true },
      { id: 'AMP', type: 'amp', x: 330, y: 390, locked: true },
      { id: 'SPK', type: 'speaker', x: 720, y: 390, locked: true }
    ],
    preset: [
      ['PWR.VCC', 'RV.P1'],
      ['RV.P3', 'PWR.GND'],
      ['PWR.VCC', 'AMP.VCC', 'power'],
      ['AMP.GND', 'PWR.GND', 'power']
    ],
    nets: [
      { a: 'RV.W', b: 'AMP.IN' },
      { a: 'AMP.OUTP', b: 'SPK.P', width: 'power' },
      { a: 'SPK.N', b: 'PWR.GND', width: 'power' }
    ]
  }
},

/* ================= PHASE 3 ================= */
lesson7: {
  id: 7, phase: 3, num: '07', title: '布局：音频板要分区', subtitle: '模拟、数字、功率，井水不犯河水',
  difficulty: '★★★', time: '30min', reward: 70, sound: '门铃',
  content: `
    <h3>先布局，再布线</h3>
    <p>布局决定了 80% 的结果。布完线才发现位置不对，就得推倒重来。</p>

    <h3>音频板的三区划分</h3>
    <pre><code>┌──────────────┬──────────────┬────────────┐
│  模拟区      │  数字区      │  功率区    │
│  麦克风      │  MCU / DSP   │  电源座    │
│  前级运放    │  晶振        │  LDO       │
│  耦合电容    │  Codec       │  功放      │
└──────────────┴──────────────┴────────────┘
     微弱信号        高速开关       大电流
     最怕干扰        干扰源         发热</code></pre>

    <h3>为什么必须分区</h3>
    <table>
      <tr><th>干扰源</th><th>受害者</th><th>后果</th></tr>
      <tr><td>功放大电流</td><td>麦克风 10mV 信号</td><td>底噪、嗡嗡声</td></tr>
      <tr><td>MCU 时钟</td><td>模拟输入</td><td>高频啸叫、哒哒声</td></tr>
      <tr><td>电源开关</td><td>整板</td><td>上电「啪」的爆音</td></tr>
    </table>

    <h3>布局的 6 条铁律</h3>
    <ol>
      <li><b>连接器先定</b>：电源座、耳机座、USB 都在板边，方向要方便插</li>
      <li><b>麦克风开孔对准外壳</b>，且远离电源和时钟</li>
      <li><b>前级靠近麦克风</b>：信号还没放大时最脆弱，线越短越好</li>
      <li><b>功放靠近喇叭和电源</b>：大电流路径短，压降小</li>
      <li><b>去耦电容紧贴 IC 电源脚</b>（这条永远排第一）</li>
      <li><b>晶振贴 MCU</b>，下方不铺铜</li>
    </ol>

    <h3>信号流向要顺</h3>
    <pre><code>✅ 一条线走到底：
  MIC →→ 前级 →→ 音量 →→ 功放 →→ 喇叭

❌ 来回折返：
  MIC →→ 前级 ←← 功放 →→ 喇叭
        （走线交叉，形成大环路）</code></pre>

    <h3>布局检查清单</h3>
    <pre><code>✅ 三类电路分块，界限清楚
✅ 连接器都在板边
✅ 麦克风远离电源/晶振
✅ 功放靠近电源入口
✅ 去耦电容都在电源脚 5mm 内
✅ 元件间距 ≥ 1mm（贴片），插件 ≥ 2mm
✅ 没有元件超出板框</code></pre>
    <div class="tip-box">布局时先把「大件」摆好（连接器、IC、喇叭端子），再填小件。小件是用来服务大件的。</div>
  `,
  quiz: [
    { q: '麦克风最适合放在哪里？', options: ['电源座旁边', '功放旁边', '远离电源和时钟的模拟区', '晶振下面'], answer: 2, expl: '麦克风输出只有 10mV，最怕电源和时钟干扰，必须放在安静的模拟区。' },
    { q: '功放应该靠近什么放置？', options: ['麦克风', '电源入口和喇叭输出', '晶振', '板子中心'], answer: 1, expl: '功放电流大，靠近电源入口和输出端子可以缩短大电流路径、减少压降。' },
    { q: '布局时最先摆放的是什么？', options: ['电阻电容', '连接器和安装孔', 'IC', '丝印'], answer: 1, expl: '连接器和结构件位置由外壳决定，先固定它们，其余元件再围绕它们排布。' },
    { q: '下面哪种布局最糟？', options: ['三区分离', '连接器靠边', '麦克风紧挨功放输出', '功放靠近电源'], answer: 2, expl: '麦克风紧挨功放输出会把大电流噪声直接注入最脆弱的信号源。' }
  ],
  sim: {
    type: 'layout',
    title: '给音频板划分区',
    task: '把 5 个元件拖到正确的分区里：<b>模拟区</b>放麦克风和前级，<b>数字区</b>放 MCU，<b>功率区</b>放电源和功放。',
    hint: '用「✋ 移动」工具拖动元件，全部放对后点「通电测试」',
    hint2: '',
    sound: 'chime',
    zones: [
      { id: 'analog', label: '模拟区 · 微弱信号', x: 26, y: 70, w: 340, h: 380, color: 'rgba(0,229,255,.05)', stroke: 'rgba(0,229,255,.35)', labelColor: 'rgba(0,229,255,.8)' },
      { id: 'digital', label: '数字区 · MCU/时钟', x: 372, y: 70, w: 260, h: 380, color: 'rgba(255,204,0,.035)', stroke: 'rgba(255,204,0,.3)', labelColor: 'rgba(255,204,0,.8)' },
      { id: 'power', label: '功率区 · 大电流', x: 640, y: 70, w: 214, h: 380, color: 'rgba(255,90,60,.045)', stroke: 'rgba(255,90,60,.35)', labelColor: 'rgba(255,90,60,.85)' }
    ],
    parts: [
      { id: 'MK', type: 'mic', x: 300, y: 480, zone: 'analog' },
      { id: 'U1', type: 'opamp', x: 480, y: 460, zone: 'analog' },
      { id: 'U2', type: 'mcu', x: 150, y: 150, zone: 'digital' },
      { id: 'PWR', type: 'power', x: 280, y: 260, zone: 'power' },
      { id: 'AMP', type: 'amp', x: 500, y: 180, zone: 'power' }
    ]
  }
},

lesson8: {
  id: 8, phase: 3, num: '08', title: '接地：星形接地与地环路', subtitle: '嗡嗡声 90% 来自这里',
  difficulty: '★★★', time: '30min', reward: 70, sound: '干净铃声',
  content: `
    <h3>电流一定要「回家」</h3>
    <p>信号从 VCC 流出，经过元件，再从 GND 流回电源。<b>去和回的路径围成的面积越大，越像一根天线</b>，越容易接收和发射干扰。</p>

    <h3>地环路：嗡嗡声的元凶</h3>
    <pre><code>❌ 串联接地（菊花链）

  MIC ──gnd── AMP ──gnd── PWR
        ↑          ↑
   MIC 的回流要经过 AMP 的地
   AMP 的大电流在共用段产生压降
   这个压降直接叠加到 MIC 信号上
   → 嗡嗡声 + 底噪

✅ 星形接地

        ┌── MIC ──┐
        ├── AMP ──┤
        ├── SPK ──┼── ★ 单点接地点 ── PWR.GND
        └── DAC ──┘
   每个模块各自拉一根地线到同一个点
   互不影响</code></pre>

    <h3>三种地，怎么处理</h3>
    <table>
      <tr><th>类型</th><th>特点</th><th>处理</th></tr>
      <tr><td>数字地</td><td>电流跳变快，噪声大</td><td>整片铺铜</td></tr>
      <tr><td>模拟地</td><td>信号微弱，最怕噪声</td><td>单独一块，单点连到主地</td></tr>
      <tr><td>功率地</td><td>电流大</td><td>单独走粗线，单点汇合</td></tr>
    </table>
    <div class="tip-box">新手最实用的做法：<b>整板铺一个完整地平面</b>，然后让每个模块的地都就近打过孔接到地平面 —— 这就等效于一个「面状星形接地」，比手工拉线靠谱得多。</div>

    <h3>地平面被割开就废了</h3>
    <pre><code>❌ 地平面被一条走线割成两半：
   信号跨过裂缝时，回流被迫绕远路
   环路面积突然变大 → 干扰暴增

✅ 正确：
   保持地平面完整
   需要跨区连接时，在信号线旁边补过孔
   （让回流有伴行路径）</code></pre>

    <h3>常见接地错误</h3>
    <ul>
      <li>只用一根细线把模拟地和数字地连起来 ❌（地阻大）</li>
      <li>功放地和小信号地共用一段走线 ❌（大电流污染小信号）</li>
      <li>耳机座的地单独一根线绕一大圈回到电源 ❌（形成大环路）</li>
      <li>整板铺铜但没打过孔阵列 ❌（顶底两层地没真正连上）</li>
    </ul>
    <div class="warn-box">铺完铜一定要在空白区域<b>打一圈地过孔</b>（间距 5~10mm），否则顶层和底层地平面之间只有零星几个连接点，等于没铺。</div>
  `,
  quiz: [
    { q: '音频板出现嗡嗡声，最可能的原因是？', options: ['喇叭功率太大', '地环路或接地不当', '电容太大', '线太粗'], answer: 1, expl: '地环路会让大电流在共用地线段产生压降，叠加到音频信号上形成哼声。' },
    { q: '星形接地的核心思想是？', options: ['所有地串成一串', '每个模块独立走地线到同一个点', '不接地', '只用一个过孔'], answer: 1, expl: '各模块地线互不共用，避免大电流压降污染小信号。' },
    { q: '铺铜后为什么要打地过孔阵列？', options: ['为了好看', '让顶层和底层地平面真正连通', '为了散热', '为了省铜'], answer: 1, expl: '过孔把各层地平面在电气上连成一体，降低地阻。' },
    { q: '地平面被走线割裂会怎样？', options: ['没影响', '回流路径变长，环路变大，干扰增加', '板子更结实', '电阻变小'], answer: 1, expl: '跨裂缝的信号回流必须绕行，形成大环路，成为天线。' }
  ],
  sim: {
    type: 'wiring',
    title: '星形接地练习',
    task: '把 <b>麦克风、功放、电源、喇叭</b> 的地都接到中间那个 ★ 接地点上，不要互相串接。',
    hint: '四个模块的地各拉一根线到 ★，彼此之间不要直接相连',
    sound: 'chime',
    parts: [
      { id: 'PWR', type: 'power', x: 85, y: 110, locked: true },
      { id: 'MIC', type: 'mic', x: 130, y: 400, locked: true },
      { id: 'AMP', type: 'amp', x: 400, y: 420, locked: true },
      { id: 'SPK', type: 'speaker', x: 760, y: 420, locked: true },
      { id: 'STAR', type: 'star', x: 430, y: 150, locked: true }
    ],
    nets: [
      { a: 'MIC.GND', b: 'STAR.S' },
      { a: 'AMP.GND', b: 'STAR.S' },
      { a: 'PWR.GND', b: 'STAR.S' },
      { a: 'SPK.N', b: 'STAR.S' }
    ]
  }
},

lesson9: {
  id: 9, phase: 3, num: '09', title: 'I2S 与音频时钟', subtitle: '数字音频的三根线怎么走',
  difficulty: '★★★', time: '30min', reward: 80, sound: 'I2S 乐章',
  content: `
    <h3>I2S 是什么</h3>
    <p>MCU 内部是数字的，喇叭要的是模拟电压。中间需要一个 <b>DAC</b>。MCU 通过 <b>I2S</b> 总线把数字音频送给 DAC。</p>

    <h3>三根信号线</h3>
    <pre><code>BCLK  (Bit Clock)   位时钟，每个 bit 一个脉冲
LRCLK (Word Select) 左右声道选择，一个周期一个声道
DIN   (Data In)     真正的音频数据

时序关系：
  BCLK = 64 × fs   （32bit × 2 声道）
  LRCLK = fs       （采样率）

  48kHz 采样 → BCLK = 3.072MHz
  44.1kHz   → BCLK = 2.8224MHz</code></pre>

    <h3>PCB 上的要求</h3>
    <table>
      <tr><th>信号</th><th>频率</th><th>要求</th></tr>
      <tr><td>BCLK</td><td>~3MHz</td><td>走线短、尽量少过孔</td></tr>
      <tr><td>LRCLK</td><td>~48kHz</td><td>和 BCLK 一起走，可并行</td></tr>
      <tr><td>DIN</td><td>~1.5Mbps</td><td>靠近地平面</td></tr>
      <tr><td>MCLK</td><td>12.288MHz</td><td>最短、最优先，必要时包地</td></tr>
    </table>

    <h3>实践原则</h3>
    <ol>
      <li><b>把 MCU 和 DAC 放近</b>，I2S 走线控制在 20mm 内最好</li>
      <li><b>三根线并排走</b>，旁边伴随地线或地平面</li>
      <li><b>不要让 I2S 走线穿过模拟区</b>（尤其是麦克风附近）</li>
      <li>I2S 常用 <b>22Ω 串联电阻</b>抑制振铃（靠 MCU 端放）</li>
      <li>MCLK 是板上最高频的信号，<b>远离模拟输入</b></li>
    </ol>

    <h3>为什么不用等长</h3>
    <pre><code>USB / HDMI 的差分对要等长，因为它们是「同一路信号的互补」
I2S 的三根线是「不同信号」，不需要互相等长
但每根线自己都要短、要完整回流

例外：如果 BCLK 频率很高（&gt; 10MHz）
      可以做长度匹配来保证建立/保持时间
      一般消费级音频不需要</code></pre>

    <div class="tip-box">很多新手把 I2S 三根线走成三条大弯，长度差好几厘米 —— 在 3MHz 下通常还能工作，但会明显增加 EMI。能走直线就别拐弯。</div>

    <h3>常见故障</h3>
    <table>
      <tr><th>现象</th><th>可能原因</th></tr>
      <tr><td>完全没声</td><td>LRCLK 或 BCLK 没接 / 接反</td></tr>
      <tr><td>只有一边声道</td><td>LRCLK 接错或 DAC 声道映射错</td></tr>
      <tr><td>哒哒声 / 破音</td><td>MCLK 缺失或抖动大，去耦不足</td></tr>
      <tr><td>底噪大</td><td>I2S 走线靠近模拟区</td></tr>
    </table>
  `,
  quiz: [
    { q: 'I2S 的 LRCLK 作用是什么？', options: ['位时钟', '选择左右声道', '复位', '供电'], answer: 1, expl: 'LRCLK（Word Select）用高低电平区分左右声道，频率等于采样率。' },
    { q: '48kHz 采样率下，BCLK 典型频率是？', options: ['48kHz', '3.072MHz', '12.288MHz', '480kHz'], answer: 1, expl: 'BCLK = 64 × fs = 64 × 48k = 3.072MHz（32bit × 2 声道）。' },
    { q: 'I2S 走线最好的处理是？', options: ['尽量长以减小阻抗', '短、并排、靠近地平面', '穿过模拟区', '走成环形'], answer: 1, expl: '短走线、伴随地平面可以有效控制 EMI 和串扰。' },
    { q: '只有一边声道有声音，最可能是？', options: ['电源不足', 'LRCLK 接错', '喇叭坏了', '电容太大'], answer: 1, expl: 'LRCLK 决定左右声道切换，接错或缺失会导致单声道/无输出。' }
  ],
  sim: {
    type: 'wiring',
    title: '连接 I2S 三根线',
    task: '把 MCU 的 <b>BCLK / LRCLK / DIN</b> 分别接到 DAC 对应的脚。电源已预接好。',
    hint: '同名对同名：BCLK→BCLK，LRCLK→LRCLK，DIN→DIN，别接反',
    sound: 'i2s',
    parts: [
      { id: 'PWR', type: 'power', x: 80, y: 480, locked: true },
      { id: 'U1', type: 'mcu', x: 250, y: 250, locked: true },
      { id: 'U2', type: 'codec', x: 640, y: 250, locked: true }
    ],
    preset: [
      ['PWR.VCC', 'U1.VDD', 'power'],
      ['U1.GND', 'PWR.GND', 'power'],
      ['PWR.VCC', 'U2.VDD', 'power'],
      ['U2.GND', 'PWR.GND', 'power']
    ],
    nets: [
      { a: 'U1.BCLK', b: 'U2.BCLK' },
      { a: 'U1.LRCLK', b: 'U2.LRCLK' },
      { a: 'U1.DIN', b: 'U2.DIN' }
    ]
  }
},

/* ================= PHASE 4 ================= */
lesson10: {
  id: 10, phase: 4, num: '10', title: 'DRC 与 DFM 检查', subtitle: '画完不等于能生产',
  difficulty: '★★★', time: '30min', reward: 80, sound: '旋律',
  content: `
    <h3>DFM = 可制造性设计</h3>
    <p>你画的板子，工厂得能做出来。超出工艺能力的图形，要么被拒，要么做出来是坏的。</p>

    <h3>常见工艺能力</h3>
    <table>
      <tr><th>参数</th><th>普通厂</th><th>好厂</th><th>新手安全值</th></tr>
      <tr><td>最小线宽</td><td>6mil (0.15mm)</td><td>4mil</td><td><b>0.2mm</b></td></tr>
      <tr><td>最小间距</td><td>6mil</td><td>4mil</td><td><b>0.2mm</b></td></tr>
      <tr><td>最小过孔</td><td>0.3mm</td><td>0.2mm</td><td><b>0.4/0.8mm</b></td></tr>
      <tr><td>丝印字高</td><td>0.8mm</td><td>0.6mm</td><td><b>1.0mm</b></td></tr>
      <tr><td>阻焊桥</td><td>4mil</td><td>3mil</td><td>注意密脚 IC</td></tr>
    </table>

    <h3>DRC 会报什么错</h3>
    <pre><code>❌ Clearance Violation  两根线/铜皮离太近
❌ Short Circuit        不该连的连上了
❌ Unconnected Net      该连的没连
❌ Minimum Width        线太细
❌ Minimum Hole         孔太小
❌ Silk over Pad        丝印压焊盘
❌ Courtyard Overlap    元件外形重叠（装不下）</code></pre>
    <div class="warn-box">DRC 必须跑到 <b>零错误零警告</b>。忽略警告的板子，大概率就是那块不响的板。</div>

    <h3>出板前的完整检查</h3>
    <h4>电气</h4>
    <pre><code>✅ DRC 零错误
✅ VCC 与 GND 之间没有短路（万用表量过）
✅ 每个 IC 电源脚都有去耦电容
✅ 电解电容极性正确
✅ 功放输出没有接地</code></pre>
    <h4>机械</h4>
    <pre><code>✅ 板框闭合
✅ 安装孔 3.2mm（M3），周围无铜
✅ 连接器不超出板边
✅ 元件高度不会顶到外壳</code></pre>
    <h4>制造</h4>
    <pre><code>✅ 线宽线距不低于厂家的最小值
✅ 丝印不压焊盘
✅ 没有孤立的小铜点（蚀刻不净）
✅ Gerber 用查看器过一遍</code></pre>

    <h3>Gerber 导出清单（2 层板）</h3>
    <pre><code>1. Top Copper      顶层铜
2. Bottom Copper   底层铜
3. Top Silk        顶层丝印
4. Top Mask        顶层阻焊
5. Bottom Mask     底层阻焊
6. Board Outline   板框（机械层）
7. Drill           钻孔
8. Map             钻孔图（可选）</code></pre>

    <h3>打样流程</h3>
    <ol>
      <li>导出 Gerber → 打包 zip</li>
      <li>用 <b>Gerbv</b> 或在线查看器确认每层都对</li>
      <li>下单：2 层 / 1.6mm / 1oz / 绿色</li>
      <li>5 元左右，3~5 天到货</li>
      <li>收到后先目视 + 万用表量电源短路，再上电</li>
    </ol>
  `,
  quiz: [
    { q: 'DRC 是什么的缩写？', options: ['Design Rule Check', 'Digital Right Control', 'Direct Current', 'Data Rate Control'], answer: 0, expl: 'DRC = Design Rule Check，设计规则检查。' },
    { q: '新手安全线宽建议不低于？', options: ['0.05mm', '0.1mm', '0.2mm', '1mm'], answer: 2, expl: '0.2mm 几乎所有工厂都能稳定生产，留足余量。' },
    { q: 'DRC 报告里出现 Short Circuit 意味着？', options: ['线太细', '有两个不该连的网络连上了', '孔太小', '丝印压焊盘'], answer: 1, expl: 'Short Circuit 是短路，通常是走线或铜皮意外连到别的网络。' },
    { q: '导出 Gerber 后必须做什么？', options: ['直接下单', '用查看器逐层检查', '删掉钻孔文件', '压缩到 10MB'], answer: 1, expl: 'Gerber 查看器能发现漏层、镜像、板框缺失等问题，必须确认后再下单。' }
  ],
  sim: {
    type: 'wiring',
    title: '功放板完整连线 + DRC',
    task: '给这块功放板连好 6 根线：电源用粗线，信号用细线。<b>千万别把 VCC 和 GND 连到一起！</b>',
    hint: '电容两端算两个独立网络，可以放心连接 —— 但如果把 PWR.VCC 直接接到 PWR.GND 就会短路',
    sound: 'melody',
    parts: [
      { id: 'PWR', type: 'power', x: 85, y: 110, locked: true },
      { id: 'C1', type: 'capacitor', x: 300, y: 150, locked: true },
      { id: 'AMP', type: 'amp', x: 330, y: 400, locked: true },
      { id: 'SPK', type: 'speaker', x: 730, y: 400, locked: true }
    ],
    nets: [
      { a: 'PWR.VCC', b: 'AMP.VCC', width: 'power' },
      { a: 'AMP.GND', b: 'PWR.GND', width: 'power' },
      { a: 'PWR.VCC', b: 'C1.A' },
      { a: 'C1.B', b: 'PWR.GND' },
      { a: 'AMP.OUTP', b: 'SPK.P', width: 'power' },
      { a: 'SPK.N', b: 'PWR.GND', width: 'power' }
    ],
    forbid: [['PWR.VCC', 'PWR.GND']]
  }
},

lesson11: {
  id: 11, phase: 4, num: '11', title: '噪声、哼声与 EMC', subtitle: '底噪、爆音、啸叫从哪来',
  difficulty: '★★★★', time: '30min', reward: 80, sound: '滤波后旋律',
  content: `
    <h3>音频板四大噪声</h3>
    <table>
      <tr><th>现象</th><th>频率特征</th><th>来源</th></tr>
      <tr><td>嗡嗡声 hum</td><td>50 / 100Hz</td><td>电源纹波、地环路</td></tr>
      <tr><td>嘶声 hiss</td><td>宽带高频</td><td>前级增益过高、电阻热噪声</td></tr>
      <tr><td>哒哒声</td><td>周期性脉冲</td><td>数字时钟、WiFi 突发</td></tr>
      <tr><td>爆音 pop</td><td>瞬态冲击</td><td>上电/关机时电容充放电</td></tr>
    </table>

    <h3>RC 低通滤波：最便宜的降噪</h3>
    <pre><code>信号 ──[ R ]──┬── 输出
              │
            [ C ]
              │
             GND

截止频率：
  fc = 1 / (2πRC)

  R=1kΩ, C=100nF → fc ≈ 1.6kHz
  R=1kΩ, C=10nF  → fc ≈ 16kHz

低频通过，高频被衰减
→ 削掉高频嘶声和 RF 干扰</code></pre>
    <div class="warn-box">fc 设太低会把音乐的高音也削掉，声音发闷。一般前级滤波取 15~30kHz，只在射频干扰严重时才降到更低。</div>

    <h3>爆音怎么治</h3>
    <pre><code>上电「啪」一声的原因：
  耦合电容瞬间充电 → 输出端电压突变

解法：
  ✅ 功放加软启动 / 静音脚（Shutdown）
  ✅ 输出串小电阻 + 对地小电容
  ✅ 电源加 RC 缓启动
  ✅ 先上电，再插喇叭（手动）</code></pre>

    <h3>EMC：不干扰别人，也不被别人干扰</h3>
    <pre><code>发射源（EMI）：
  时钟、开关电源、功放 PWM
  → 走线就是天线，环路越大辐射越强

敏感体（EMS）：
  麦克风输入、运放输入
  → 电压只有 mV 级，极易被干扰

对策：
  ✅ 完整地平面（最重要）
  ✅ 去耦电容贴近 IC
  ✅ 高速信号串 22~33Ω 电阻
  ✅ 输入输出接口加磁珠 + 电容
  ✅ 大电流环路面积最小化</code></pre>

    <h3>实测思路</h3>
    <ul>
      <li><b>断开法</b>：拔掉麦克风，还有哼声 → 问题在电源或功放</li>
      <li><b>短接法</b>：把功放输入短接到地，还有声 → 是功放自身或电源问题</li>
      <li><b>加大电容法</b>：并在电源上，噪声变小 → 电源滤波不足</li>
      <li><b>改地法</b>：把地线改星形，哼声变化 → 地环路问题</li>
    </ul>
    <div class="tip-box">先定位「噪声从哪一段进来」，再改板。盲目换电容是最低效的调试方式。</div>
  `,
  quiz: [
    { q: '50Hz/100Hz 的嗡嗡声最可能来自？', options: ['喇叭失真', '电源纹波或地环路', '采样率不足', '电容太大'], answer: 1, expl: '市电 50Hz 整流后是 100Hz 纹波，通过电源或地环路串入音频通路。' },
    { q: 'RC 低通的截止频率公式是？', options: ['fc = 2πRC', 'fc = 1/(2πRC)', 'fc = RC', 'fc = 1/RC²'], answer: 1, expl: 'fc = 1/(2πRC)，R 单位 Ω，C 单位 F。' },
    { q: '降低 EMI 最有效的一条措施是？', options: ['加很多电阻', '完整地平面 + 减小环路面积', '用更粗的线', '去掉所有电容'], answer: 1, expl: '环路面积决定了天线效应，完整地平面让回流紧贴信号，环路最小。' },
    { q: '功放输入短接到地后仍有噪声，说明？', options: ['麦克风有问题', '噪声来自功放自身或电源', '喇叭坏了', '音量太大'], answer: 1, expl: '输入短接排除前级，仍有余噪说明噪声在功放级或电源。' }
  ],
  sim: {
    type: 'wiring',
    title: '给功放输入加 RC 低通',
    task: '信号源 → 电阻 → 功放输入，再从电阻输出端接一个电容到地。连好后会播放<b>滤波后的旋律</b>。',
    hint: '电容是并联到地（shunt）：一端接 R 与 AMP.IN 的节点，另一端接 GND',
    sound: 'filtered',
    compareSound: 'noisy',
    parts: [
      { id: 'SIG', type: 'sig', x: 110, y: 140, locked: true },
      { id: 'R1', type: 'resistor', x: 330, y: 140, locked: true },
      { id: 'C1', type: 'capacitor', x: 330, y: 330, locked: true },
      { id: 'PWR', type: 'power', x: 90, y: 450, locked: true },
      { id: 'AMP', type: 'amp', x: 600, y: 330, locked: true },
      { id: 'SPK', type: 'speaker', x: 790, y: 470, locked: true }
    ],
    preset: [
      ['AMP.OUTP', 'SPK.P', 'power'],
      ['SPK.N', 'PWR.GND', 'power'],
      ['PWR.VCC', 'AMP.VCC', 'power'],
      ['AMP.GND', 'PWR.GND', 'power']
    ],
    nets: [
      { a: 'SIG.OUT', b: 'R1.A' },
      { a: 'R1.B', b: 'AMP.IN' },
      { a: 'R1.B', b: 'C1.A' },
      { a: 'C1.B', b: 'PWR.GND' }
    ]
  }
},

lesson12: {
  id: 12, phase: 4, num: '12', title: '综合项目：触摸触发发声板', subtitle: '摸一下就响 —— 完整走一遍出板流程',
  difficulty: '★★★★', time: '60min', reward: 100, sound: '触摸铃声',
  content: `
    <h3>恭喜，最后一关</h3>
    <p>我们来画一块真正能玩的板：<b>手指一碰就响</b>的触摸门铃/发声板。它包含了你学过的全部内容：电源、去耦、上拉、触发、蜂鸣器、粗线。</p>

    <h3>系统框图</h3>
    <pre><code>  [触摸焊盘]  →  [检测/触发]  →  [555 方波]  →  [蜂鸣器]
     手一碰        电平变化        产生频率        发声

实际简化电路（本关要连的）：

  5V ──┬──[ R1 1MΩ ]──┬── 触摸焊盘 T
       │              │
       │              └── 555.TRIG
       │
       └── 555.VCC
  GND ─── 555.GND
  555.OUT ── 蜂鸣器 +
  蜂鸣器 − ── GND</code></pre>

    <h3>关键参数</h3>
    <h4>555 无稳态频率</h4>
    <pre><code>f = 1.44 / ( (R1 + 2×R2) × C )

例：R1=1kΩ, R2=68kΩ, C=10nF
  f = 1.44 / ((1k + 136k) × 10n)
    ≈ 1.05 kHz   ← 好听的蜂鸣声

C 太大 → 频率低，像"哒哒"
C 太小 → 频率高，刺耳</code></pre>

    <h4>触摸检测</h4>
    <pre><code>方案 A：555 直接触发（本关）
  人体感应 50Hz 工频 → 在 TRIG 上产生微小扰动
  配合 1MΩ 高阻上拉就能触发

方案 B：专用触摸 IC（TTP223）
  更稳定，输出干净的高低电平
  量产方案推荐这个

触摸焊盘设计：
  面积 8×8mm ~ 15×15mm
  表面盖阻焊（不喷锡），只在旁边露出测试点
  周围一圈地，间距 0.5mm 以上</code></pre>

    <h3>PCB 布局要点</h3>
    <ol>
      <li>触摸焊盘放板边/面板对应位置，<b>背面不要走线</b></li>
      <li>触摸线要短，不与其他信号平行</li>
      <li>555 靠近触摸点和蜂鸣器</li>
      <li>蜂鸣器驱动线用 0.5mm 粗线</li>
      <li>去耦：555 电源脚旁 0.1µF + 电源入口 100µF</li>
      <li>整板铺地，触摸焊盘下方挖空</li>
    </ol>

    <h3>完整出板 8 步</h3>
    <pre><code>① 原理图（可交给 AI 生成）→ 检查网络
② 载入网表到 PCB，看到飞线
③ 布局：连接器 → 触摸盘 → 555 → 蜂鸣器
④ 连电源（粗线）
⑤ 铺地铜 + 打地过孔阵列
⑥ 连信号线（细线）
⑦ DRC 跑到零错误
⑧ 导出 Gerber → 检查 → 下单</code></pre>

    <h3>收到板子后</h3>
    <ol>
      <li>目视：有没有短路、断线、焊盘破损</li>
      <li>万用表量 VCC-GND 是否短路（<b>必做</b>）</li>
      <li>不焊芯片，先上电测 5V</li>
      <li>焊 555 和蜂鸣器 → 触摸测试</li>
      <li>不响就查：555 供电、TRIG 电平、蜂鸣器极性</li>
    </ol>

    <div class="tip-box">
      <b>你的第一个真实项目就做这个。</b><br>
      BOM 不到 10 个元件，2 层板 5 元打样，做好了真的能用。<br>
      做完这块，你已经具备独立画简单音频板的能力了。
    </div>
  `,
  quiz: [
    { q: '555 无稳态电路中，增大电容 C 会？', options: ['频率升高', '频率降低', '不影响', '停振'], answer: 1, expl: 'f = 1.44/((R1+2R2)C)，C 越大频率越低。' },
    { q: '触摸焊盘的设计要求是？', options: ['越小越灵敏', '面积 8~15mm，背面不走线', '必须喷锡', '放在板子正中'], answer: 1, expl: '足够面积保证灵敏度，背面不走线避免寄生电容影响检测。' },
    { q: '收到 PCB 板后第一件事是？', options: ['直接焊芯片', '万用表量 VCC-GND 是否短路', '上电', '下载程序'], answer: 1, expl: '上电前必须确认电源没有短路，否则一上电就烧。' },
    { q: '驱动蜂鸣器的走线应该？', options: ['用最细的线', '用 0.5mm 粗线', '不接', '走成环'], answer: 1, expl: '蜂鸣器有一定电流，用粗线减少压降和发热。' }
  ],
  sim: {
    type: 'wiring',
    title: '触摸触发发声板 · 终局',
    task: '连好 6 根线，让板子能响。成功后<b>点击触摸焊盘</b>还能再响一次。',
    hint: '顺序：VCC→R1，R1→触摸盘，触摸盘→555.TRIG，触摸盘 GND→GND，555.OUT→蜂鸣器 +，蜂鸣器 −→GND',
    sound: 'touch',
    triggerPart: 'TOUCH',
    parts: [
      { id: 'PWR', type: 'power', x: 80, y: 470, locked: true },
      { id: 'TOUCH', type: 'touch', x: 220, y: 320, locked: true },
      { id: 'R1', type: 'resistor', x: 330, y: 500, locked: true },
      { id: 'T1', type: 'timer', x: 520, y: 300, locked: true },
      { id: 'BZ', type: 'buzzer', x: 780, y: 180, locked: true }
    ],
    preset: [
      ['PWR.VCC', 'T1.VCC', 'power'],
      ['T1.GND', 'PWR.GND', 'power']
    ],
    nets: [
      { a: 'PWR.VCC', b: 'R1.A' },
      { a: 'R1.B', b: 'TOUCH.SIG' },
      { a: 'TOUCH.SIG', b: 'T1.TRIG' },
      { a: 'TOUCH.GND', b: 'PWR.GND' },
      { a: 'T1.OUT', b: 'BZ.P', width: 'power' },
      { a: 'BZ.N', b: 'PWR.GND' }
    ]
  }
}

};

/* ============ 每关绑定的题目生成器（随机出题） ============ */
const GEN_MAP = {
  1:  ['wavePeriod', 'db', 'nyquist', 'ohm'],
  2:  ['ledR', 'capCode', 'resCode', 'speakerPower'],
  3:  ['ripple', 'decoupleCount', 'ledR', 'ohm'],
  4:  ['viaSize', 'capCode', 'resCode'],
  5:  ['traceWidth', 'speakerPower', 'ohm'],
  6:  ['potPin', 'trsPin', 'resCode', 'capCode'],
  7:  ['zoneAssign', 'decoupleCount', 'traceWidth'],
  8:  ['groundIssue', 'ripple', 'spacing'],
  9:  ['i2sBclk', 'viaSize', 'db'],
  10: ['drcError', 'spacing', 'traceWidth', 'viaSize'],
  11: ['rcCutoff', 'noiseType', 'ripple', 'db'],
  12: ['timer555', 'touchPad', 'traceWidth', 'drcError']
};

Object.keys(GEN_MAP).forEach(id => {
  const L = LESSONS['lesson' + id];
  if (L) L.gen = GEN_MAP[id];
});

window.PCB_DATA = { DATA, COMPONENTS, LESSONS };
