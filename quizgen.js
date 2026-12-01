/* ==========================================================
   QUIZ_GEN — 参数化题目生成器
   每次调用都重新随机数字/场景，逼你现场计算而不是背答案
   每个生成器返回：{ q, options(4), answer(index), expl }
   ========================================================== */

const QUIZ_GEN = (function () {
  const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const shuffle = a => {
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };

  const nf = (v, d = 0) => {
    const n = Number(v);
    if (!isFinite(n)) return '—';
    const p = Math.pow(10, d);
    return String(Math.round(n * p) / p);
  };
  const hz = v => v >= 1e6 ? nf(v / 1e6, 2) + ' MHz'
                 : v >= 1e3 ? nf(v / 1e3, 2) + ' kHz'
                 : nf(v) + ' Hz';

  // 组装题目：保证 4 个唯一选项，并随机打乱
  function build(q, correct, wrongs, expl) {
    const cs = String(correct);
    const opts = [cs];
    for (const w of wrongs) {
      const s = String(w);
      if (opts.indexOf(s) >= 0) continue;
      opts.push(s);
      if (opts.length === 4) break;
    }
    if (opts.length < 4) return null;
    shuffle(opts);
    return { q, options: opts, answer: opts.indexOf(cs), expl };
  }

  return {
    /* ---------- L1 声音基础 ---------- */
    ohm() {
      const mode = R(0, 2);
      if (mode === 0) {
        const V = pick([5, 9, 12, 24, 36]);
        const Rv = pick([2, 3, 4, 5, 6, 8, 10]);
        const I = V / Rv;
        return build(`${V}V 电源接在 ${Rv}Ω 电阻上，电流是多少？`,
          nf(I, 2) + ' A',
          [nf(V * Rv) + ' A', nf(V + Rv) + ' A', nf(Rv / V, 3) + ' A', nf(I / 2, 3) + ' A'],
          `I = V / R = ${V} / ${Rv} = ${nf(I, 2)} A`);
      }
      if (mode === 1) {
        const I = pick([0.02, 0.05, 0.1, 0.25, 0.5]);
        const Rv = pick([10, 20, 47, 100, 220]);
        const V = I * Rv;
        return build(`${I * 1000}mA 电流流过 ${Rv}Ω 电阻，电阻两端电压是多少？`,
          nf(V, 2) + ' V',
          [nf(I / Rv, 4) + ' V', nf(I + Rv, 2) + ' V', nf(Rv / I, 1) + ' V', nf(V / 2, 2) + ' V'],
          `V = I × R = ${I} × ${Rv} = ${nf(V, 2)} V`);
      }
      const V = pick([3.3, 5, 9, 12]);
      const I = pick([0.01, 0.02, 0.05]);
      const Rv = V / I;
      return build(`${V}V 下要得到 ${I * 1000}mA 电流，需要多大电阻？`,
        nf(Rv) + ' Ω',
        [nf(V * I, 3) + ' Ω', nf(I / V, 4) + ' Ω', nf(V + I, 2) + ' Ω', nf(Rv / 2) + ' Ω'],
        `R = V / I = ${V} / ${I} = ${nf(Rv)} Ω`);
    },

    wavePeriod() {
      const f = pick([100, 200, 250, 440, 500, 1000, 2000]);
      const T = 1000 / f;
      return build(`${f}Hz 的声音，一个周期是多少毫秒？`,
        nf(T, 2) + ' ms',
        [nf(T * 2, 2) + ' ms', nf(T / 2, 2) + ' ms', nf(f, 0) + ' ms'],
        `T = 1 / f = 1 / ${f} 秒 = ${nf(T, 2)} ms`);
    },

    db() {
      const [g, mul] = pick([[6, 2], [12, 4], [20, 10]]);
      return build(`电压增益 +${g}dB 约等于放大多少倍？`,
        `${mul} 倍`,
        [`${mul * 2} 倍`, `${mul / 2} 倍`, `${g} 倍`, `${mul * 4} 倍`],
        '+6dB ≈ 2 倍，+12dB ≈ 4 倍，+20dB = 10 倍（电压）。');
    },

    nyquist() {
      const f = pick([8000, 10000, 15000, 20000]);
      return build(`要还原最高 ${f / 1000}kHz 的声音，采样率至少要多高？`,
        `${f * 2 / 1000}kHz`,
        [`${f / 1000}kHz`, `${f * 4 / 1000}kHz`, `${f / 2 / 1000}kHz`],
        '奈奎斯特定理：采样率必须大于最高频率的 2 倍。');
    },

    /* ---------- L2 元件 ---------- */
    ledR() {
      const Vcc = pick([5, 9, 12]);
      const I = pick([0.01, 0.02]);
      const Vf = 2;
      const Rv = (Vcc - Vf) / I;
      return build(`${Vcc}V 点亮一颗 LED（正向压降 2V，工作电流 ${I * 1000}mA），串联电阻约多少？`,
        nf(Rv) + ' Ω',
        [nf(Vcc / I) + ' Ω', nf((Vcc + Vf) / I) + ' Ω', nf(Vcc * I, 2) + ' Ω'],
        `R = (V - Vf) / I = (${Vcc} - 2) / ${I} = ${nf(Rv)} Ω`);
    },

    capCode() {
      const T = [
        ['104', '0.1µF', ['0.1nF', '10µF', '104pF']],
        ['103', '10nF', ['10µF', '1nF', '103pF']],
        ['223', '22nF', ['22µF', '2.2nF', '223pF']],
        ['474', '0.47µF', ['47µF', '4.7nF', '474pF']],
        ['102', '1nF', ['1µF', '100nF', '102pF']]
      ];
      const t = pick(T);
      return build(`贴片电容印着 "${t[0]}"，容值是？`, t[1], t[2],
        '前两位是有效数字，第三位是 10 的幂，单位是 pF。');
    },

    resCode() {
      const T = [
        ['102', '1kΩ', ['100Ω', '10kΩ', '1.02kΩ']],
        ['103', '10kΩ', ['1kΩ', '100kΩ', '10.3kΩ']],
        ['472', '4.7kΩ', ['470Ω', '47kΩ', '4.72kΩ']],
        ['473', '47kΩ', ['4.7kΩ', '470kΩ', '47.3kΩ']],
        ['220', '22Ω', ['220Ω', '2.2kΩ', '22kΩ']],
        ['100', '10Ω', ['100Ω', '1kΩ', '1Ω']]
      ];
      const t = pick(T);
      return build(`贴片电阻印着 "${t[0]}"，阻值是？`, t[1], t[2],
        '前两位有效数字 × 10 的第三位次方，单位 Ω。');
    },

    speakerPower() {
      const V = pick([5, 9, 12]);
      const Z = pick([4, 8]);
      const P = V * V / Z;
      return build(`${V}V 驱动 ${Z}Ω 喇叭，峰值功率约多少？`,
        nf(P, 1) + ' W',
        [nf(V / Z, 2) + ' W', nf(V * Z) + ' W', nf(P / 2, 1) + ' W'],
        `P = V² / R = ${V * V} / ${Z} = ${nf(P, 1)} W`);
    },

    /* ---------- L3 电源与地 ---------- */
    ripple() {
      const f = pick([50, 60]);
      return build(`市电 ${f}Hz 经全波整流后，电源纹波的主要频率是？`,
        `${f * 2}Hz`,
        [`${f}Hz`, `${f / 2}Hz`, `${f * 4}Hz`],
        '全波整流把负半周翻上来，纹波频率是市电的 2 倍。');
    },

    decoupleCount() {
      const n = R(1, 3);
      return build(`一个 IC 有 ${n} 个电源引脚，至少要配几颗 0.1µF 去耦电容？`,
        `${n} 颗`,
        ['0 颗', '1 颗', `${n * 2} 颗`, `${n + 2} 颗`, `${n + 1} 颗`],
        '每个电源脚都要配一颗，并且紧贴引脚放置。');
    },

    /* ---------- L4 PCB 结构 ---------- */
    viaSize() {
      const d = pick([0.3, 0.4, 0.5]);
      return build(`过孔钻孔 ${d}mm，焊盘直径一般取多少？`,
        (d * 2).toFixed(1) + 'mm',
        [d.toFixed(1) + 'mm', (d * 3).toFixed(1) + 'mm', (d * 1.5).toFixed(1) + 'mm'],
        '焊盘约为钻孔的 2 倍；0.4 / 0.8mm 是最通用的组合。');
    },

    /* ---------- L5 线宽 ---------- */
    traceWidth() {
      const Z = pick([4, 8]);
      const V = pick([5, 9, 12]);
      const I = V / Z;
      const ans = I < 0.5 ? '0.15mm' : I <= 2 ? '0.5mm' : '1.0mm';
      return build(`${V}V 功放推 ${Z}Ω 喇叭，输出走线应该选多宽？`,
        ans,
        ['0.15mm', '0.5mm', '1.0mm', '2.0mm'],
        `I = V / R = ${V} / ${Z} ≈ ${nf(I, 2)}A，` +
        (I < 0.5 ? '不到 0.5A，0.15mm 够用' : I <= 2 ? '0.5~2A，用 0.5mm' : '超过 2A，用 1mm'));
    },

    /* ---------- L6 封装与电位器 ---------- */
    potPin() {
      const v = R(0, 2);
      if (v === 0) return build('电位器的中间抽头（脚2）应该接什么？',
        '输出到下一级（功放输入）',
        ['电源 VCC', '直接接地', '悬空不接'],
        '脚1 接信号、脚3 接地、脚2 是分压后的输出。');
      if (v === 1) return build('电位器的脚1 通常接什么？',
        '信号输入（上端）',
        ['GND', '喇叭正极', '电源 VCC'],
        '音量电位器：信号加脚1，脚3 接地，抽头取分压。');
      return build('电位器的脚3 通常接什么？',
        'GND',
        ['信号输入', '功放输出', '电源 VCC'],
        '脚1 信号、脚3 地；转到两端输出分别是全信号和 0。');
    },

    trsPin() {
      const t = pick([
        ['Tip（尖端）', '左声道 L', ['右声道 R', '地 GND', '麦克风']],
        ['Ring（环）', '右声道 R', ['左声道 L', '地 GND', '供电脚']],
        ['Sleeve（套筒）', '地 GND', ['左声道 L', '右声道 R', '检测脚']]
      ]);
      return build(`3.5mm 耳机座的 ${t[0]} 对应哪个信号？`, t[1], t[2],
        'TRS：Tip 左声道、Ring 右声道、Sleeve 地。');
    },

    /* ---------- L7 布局 ---------- */
    zoneAssign() {
      const t = pick([
        ['驻极体麦克风', '模拟区', '输出只有 10mV 级，最怕干扰'],
        ['晶振', '数字区', '高频时钟，本身就是干扰源'],
        ['功放 IC', '功率区', '大电流、发热'],
        ['DC 电源座', '功率区', '电源入口，大电流'],
        ['前级运放', '模拟区', '处理微弱小信号'],
        ['MCU', '数字区', '高速开关，噪声源']
      ]);
      return build(`${t[0]} 应该布局在哪个区？`, t[1],
        ['模拟区', '数字区', '功率区'].filter(z => z !== t[1]).concat(['随便放']), t[2]);
    },

    /* ---------- L8 接地 ---------- */
    groundIssue() {
      const t = pick([
        ['功放和麦克风共用同一段地线，最可能出现什么问题？', '嗡嗡声（地环路）', ['高音更亮', '音量变大', '完全没声']],
        ['地平面被一条走线割成两半，会怎样？', '回流绕远、干扰增加', ['地阻变小', '散热更好', '完全没影响']],
        ['铺完铜却没有打地过孔，后果是？', '顶底层的地没有真正连通', ['铜会氧化', '板子变重', '焊盘会掉']],
        ['星形接地的核心目的是？', '避免大电流压降污染小信号地', ['让走线更整齐', '节省铜箔', '提高电压']]
      ]);
      return build(t[0], t[1], t[2], '接地问题的核心都是回流路径：路径越长、环路越大，噪声越大。');
    },

    /* ---------- L9 I2S ---------- */
    i2sBclk() {
      const fs = pick([8000, 16000, 32000, 44100, 48000]);
      const bclk = fs * 64;
      return build(`${fs / 1000}kHz 采样率、32bit × 2 声道，BCLK 大约是多少？`,
        hz(bclk),
        [hz(fs * 32), hz(fs * 128), hz(fs)],
        `BCLK = 64 × fs = 64 × ${fs / 1000}kHz = ${hz(bclk)}`);
    },

    /* ---------- L10 DRC / DFM ---------- */
    drcError() {
      const t = pick([
        ['DRC 报告 "Clearance Violation"，指的是？', '两根线或铜皮间距过小', ['线太细', '丝印压焊盘', '孔太小']],
        ['DRC 报告 "Short Circuit"，指的是？', '两个不该连的网络连上了', ['线太长', '元件重叠', '焊盘太小']],
        ['DRC 报告 "Unconnected Net"，指的是？', '有网络没有连通', ['线太宽', '阻焊缺失', '板框没闭合']],
        ['DRC 报告 "Minimum Width"，指的是？', '走线宽度低于工艺下限', ['间距太小', '孔位偏移', '丝印重叠']]
      ]);
      return build(t[0], t[1], t[2], '出板前 DRC 必须跑到零错误零警告。');
    },

    spacing() {
      const V = pick([5, 9, 12, 24, 48, 100, 220]);
      const ans = V <= 12 ? '0.15mm' : V <= 50 ? '0.3mm' : '0.5mm 以上';
      return build(`${V}V 的两根走线之间，最小间距建议取？`, ans,
        ['0.05mm', '0.15mm', '0.3mm', '0.5mm 以上', '1mm'],
        '≤12V 用 0.15mm，12~50V 用 0.3mm，>50V 用 0.5mm 以上。');
    },

    /* ---------- L11 噪声与滤波 ---------- */
    rcCutoff() {
      const Rv = pick([1000, 2200, 4700, 10000]);
      const Cv = pick([10e-9, 22e-9, 47e-9, 100e-9]);
      const fc = 1 / (2 * Math.PI * Rv * Cv);
      return build(`R = ${Rv / 1000}kΩ、C = ${Cv * 1e9}nF 的 RC 低通，截止频率约是多少？`,
        hz(fc),
        [hz(fc * 2), hz(fc / 2), hz(fc * 10)],
        `fc = 1 / (2πRC) = ${hz(fc)}`);
    },

    noiseType() {
      const t = pick([
        ['喇叭里持续的 100Hz 嗡嗡声，最可能来自？', '电源纹波或地环路', ['喇叭破音', '采样率太低', '电容太大']],
        ['宽带「嘶——」的底噪，通常来自？', '前级增益过高或热噪声', ['电源短路', '板框没闭合', '走线太粗']],
        ['规律的「哒哒」声，最可能来自？', '数字时钟或无线模块突发干扰', ['电容漏电', '焊盘氧化', '丝印错误']],
        ['上电瞬间「啪」的一声，原因是？', '耦合电容充电的瞬态', ['喇叭坏了', '电源电压太高', '地线太粗']]
      ]);
      return build(t[0], t[1], t[2], '先定位噪声从哪一级进来，再改板，别盲目换电容。');
    },

    /* ---------- L12 综合 ---------- */
    timer555() {
      const R1 = pick([1000, 4700]);
      const R2 = pick([10000, 47000, 68000]);
      const Cv = pick([10e-9, 47e-9, 100e-9]);
      const f = 1.44 / ((R1 + 2 * R2) * Cv);
      return build(`555 无稳态：R1 = ${R1 / 1000}kΩ，R2 = ${R2 / 1000}kΩ，C = ${Cv * 1e9}nF，频率约多少？`,
        hz(f),
        [hz(f * 2), hz(f / 2), hz(f * 10)],
        `f = 1.44 / ((R1 + 2R2) × C) = ${hz(f)}`);
    },

    touchPad() {
      const t = pick([
        ['触摸焊盘的推荐面积大约是？', '8×8mm ~ 15×15mm', ['0.5×0.5mm', '1×1mm', '50×50mm']],
        ['触摸焊盘背面应该怎么处理？', '不要走线，保持干净', ['尽量铺满铜', '放晶振', '走电源线']],
        ['555 无稳态电路里增大电容 C，输出频率会？', '降低', ['升高', '保持不变', '立即停振']]
      ]);
      return build(t[0], t[1], t[2], '触摸检测对寄生电容敏感，焊盘背面和周围要保持干净。');
    }
  };
})();

window.QUIZ_GEN = QUIZ_GEN;
