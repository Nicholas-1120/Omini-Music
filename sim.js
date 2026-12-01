/* ==========================================================
   PCBSim — 焊盘级 PCB 连线模拟器
   - 拖动元件 / 手动连线（信号线 0.15mm、电源线 0.5mm）
   - 连通性校验 + 短路检测 + 线宽检查（DRC）
   - 分区布局校验
   ========================================================== */

const C = {
  board: '#0f3a2b',
  boardEdge: '#ffcc00',
  grid: 'rgba(255,255,255,.035)',
  body: '#12362a',
  bodyEdge: '#2f6d57',
  text: '#d8efe4',
  textDim: '#78a997',
  pad: '#e6b84f',
  padEdge: '#8a6220',
  sig: '#ffd54f',
  pw: '#ff9f1c',
  ok: '#3dff9e',
  err: '#ff5a3c'
};

// 每条走线一个颜色，互相区分
const NET_COLORS = ['#ffd54f', '#4dd0e1', '#7ee787', '#ff8ad8', '#ffb26b', '#a8a2ff', '#ffe066'];
// 走线"车道"偏移候选，避免多条线叠成同一条
const LANES = [-30, -18, -6, 6, 18, 30];

function rr(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

/* 字号补偿：画布被缩小显示时，把字反向放大，保证屏幕上可读 */
function fnt(ctx, size, weight) {
  const ts = ctx._ts || 1;
  const px = Math.round(size * ts);
  ctx.font = (weight ? weight + ' ' : '') + px + 'px "JetBrains Mono", Consolas, monospace';
}

const PARTS = {
  power: {
    label: '电源', w: 100, h: 88,
    pads: [{ id: 'VCC', x: 0, y: -42, show: true }, { id: 'GND', x: 0, y: 42, show: true }],
    draw(ctx, p) {
      rr(ctx, -44, -34, 88, 68, 6);
      ctx.fillStyle = '#0c2b20'; ctx.fill();
      ctx.strokeStyle = C.bodyEdge; ctx.lineWidth = 1.5; ctx.stroke();
      ctx.fillStyle = '#ff5a3c'; fnt(ctx, 14, 'bold'); ctx.textAlign = 'center';
      ctx.fillText('+', 0, -14);
      ctx.fillStyle = C.text; fnt(ctx, 13, 'bold');
      ctx.fillText('5V', 0, 4);
      ctx.fillStyle = C.textDim; fnt(ctx, 11);
      ctx.fillText('DC IN', 0, 18);
    }
  },
  resistor: {
    label: '电阻 R', w: 80, h: 34,
    pads: [{ id: 'A', x: -38, y: 0, show: false }, { id: 'B', x: 38, y: 0, show: false }],
    draw(ctx) {
      ctx.fillStyle = C.body; rr(ctx, -26, -11, 52, 22, 3); ctx.fill();
      ctx.strokeStyle = C.bodyEdge; ctx.lineWidth = 1.2; ctx.stroke();
      ctx.strokeStyle = '#c9b27a'; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.moveTo(-38, 0); ctx.lineTo(-26, 0);
      for (let i = 0; i < 5; i++) ctx.lineTo(-22 + i * 11, i % 2 ? 5 : -5);
      ctx.lineTo(26, 0); ctx.lineTo(38, 0); ctx.stroke();
    }
  },
  capacitor: {
    label: '电容 C', w: 58, h: 44,
    pads: [{ id: 'A', x: -26, y: 0, show: false }, { id: 'B', x: 26, y: 0, show: false }],
    draw(ctx) {
      ctx.fillStyle = C.body; rr(ctx, -13, -16, 26, 32, 3); ctx.fill();
      ctx.strokeStyle = C.bodyEdge; ctx.stroke();
      ctx.strokeStyle = '#c9b27a'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(-5, -13); ctx.lineTo(-5, 13); ctx.moveTo(5, -13); ctx.lineTo(5, 13); ctx.stroke();
      ctx.fillStyle = C.textDim; fnt(ctx, 10); ctx.textAlign = 'center';
      ctx.fillText('0.1µ', 0, 24);
    }
  },
  inductor: {
    label: '电感 L', w: 68, h: 34,
    pads: [{ id: 'A', x: -32, y: 0, show: false }, { id: 'B', x: 32, y: 0, show: false }],
    draw(ctx) {
      ctx.strokeStyle = '#c9b27a'; ctx.lineWidth = 1.6;
      ctx.beginPath();
      for (let i = 0; i < 4; i++) ctx.arc(-18 + i * 12, 0, 6, Math.PI, 0, false);
      ctx.stroke();
      ctx.fillStyle = C.textDim; fnt(ctx, 10); ctx.textAlign = 'center';
      ctx.fillText('L', 0, 16);
    }
  },
  buzzer: {
    label: '蜂鸣器 BZ', w: 76, h: 76,
    pads: [{ id: 'P', x: 0, y: -38, show: true }, { id: 'N', x: 0, y: 38, show: true }],
    draw(ctx) {
      ctx.beginPath(); ctx.arc(0, 0, 30, 0, Math.PI * 2);
      ctx.fillStyle = '#12362a'; ctx.fill();
      ctx.strokeStyle = C.bodyEdge; ctx.lineWidth = 1.5; ctx.stroke();
      ctx.fillStyle = '#0a1f18';
      ctx.beginPath(); ctx.arc(0, 0, 6, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = C.text; fnt(ctx, 12, 'bold'); ctx.textAlign = 'center';
      ctx.fillText('BZ', 0, -12);
      ctx.fillStyle = '#ff9f1c'; fnt(ctx, 11);
      ctx.fillText('+', 10, 22);
    }
  },
  speaker: {
    label: '扬声器 SPK', w: 92, h: 74,
    pads: [{ id: 'P', x: -40, y: 0, show: true }, { id: 'N', x: 40, y: 0, show: true }],
    draw(ctx) {
      ctx.fillStyle = '#12362a';
      ctx.beginPath();
      ctx.moveTo(-30, -16); ctx.lineTo(-10, -25); ctx.lineTo(-10, 25); ctx.lineTo(-30, 16);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = C.bodyEdge; ctx.lineWidth = 1.4; ctx.stroke();
      ctx.beginPath(); ctx.arc(2, 0, 16, -Math.PI / 3, Math.PI / 3); ctx.stroke();
      ctx.beginPath(); ctx.arc(2, 0, 24, -Math.PI / 3.2, Math.PI / 3.2); ctx.stroke();
      ctx.fillStyle = C.textDim; fnt(ctx, 10); ctx.textAlign = 'center';
      ctx.fillText('8Ω', -4, 34);
    }
  },
  mic: {
    label: '麦克风 MIC', w: 72, h: 72,
    pads: [{ id: 'SIG', x: 36, y: 0, show: true }, { id: 'GND', x: 0, y: 36, show: true }],
    draw(ctx) {
      ctx.beginPath(); ctx.arc(0, 0, 24, 0, Math.PI * 2);
      ctx.fillStyle = '#12362a'; ctx.fill();
      ctx.strokeStyle = C.bodyEdge; ctx.lineWidth = 1.4; ctx.stroke();
      ctx.fillStyle = '#0a1f18';
      for (let a = 0; a < 6; a++) for (let b = 0; b < 6; b++) {
        const x = -10 + a * 4, y = -10 + b * 4;
        if (x * x + y * y < 190) { ctx.beginPath(); ctx.arc(x, y, 1.1, 0, 7); ctx.fill(); }
      }
      ctx.fillStyle = C.textDim; fnt(ctx, 10); ctx.textAlign = 'center';
      ctx.fillText('MIC', 0, 30);
    }
  },
  opamp: {
    label: '运放 U', w: 104, h: 96,
    pads: [
      { id: 'INP', x: -50, y: -18, show: true }, { id: 'INN', x: -50, y: 18, show: true },
      { id: 'OUT', x: 50, y: 0, show: true },
      { id: 'VP', x: 0, y: -46, show: true }, { id: 'VN', x: 0, y: 46, show: true }
    ],
    draw(ctx) {
      ctx.beginPath();
      ctx.moveTo(-34, -32); ctx.lineTo(34, 0); ctx.lineTo(-34, 32); ctx.closePath();
      ctx.fillStyle = '#12362a'; ctx.fill();
      ctx.strokeStyle = C.bodyEdge; ctx.lineWidth = 1.4; ctx.stroke();
      ctx.fillStyle = C.textDim; fnt(ctx, 11); ctx.textAlign = 'left';
      ctx.fillText('+', -28, -14);
      ctx.fillText('−', -28, 22);
      ctx.fillStyle = C.text; fnt(ctx, 11, 'bold'); ctx.textAlign = 'center';
      ctx.fillText('OP', -4, 2);
    }
  },
  amp: {
    label: '功放 AMP', w: 124, h: 100,
    pads: [
      { id: 'IN', x: -54, y: 0, show: true },
      { id: 'OUTP', x: 54, y: -16, show: true }, { id: 'OUTN', x: 54, y: 16, show: true },
      { id: 'VCC', x: 0, y: -46, show: true }, { id: 'GND', x: 0, y: 46, show: true }
    ],
    draw(ctx) {
      rr(ctx, -40, -34, 80, 68, 5);
      ctx.fillStyle = '#12362a'; ctx.fill();
      ctx.strokeStyle = C.bodyEdge; ctx.lineWidth = 1.4; ctx.stroke();
      ctx.fillStyle = '#0a1f18'; ctx.fillRect(-34, -28, 14, 56);
      ctx.fillStyle = C.text; fnt(ctx, 12, 'bold'); ctx.textAlign = 'center';
      ctx.fillText('AMP', 8, 0);
      ctx.fillStyle = C.textDim; fnt(ctx, 10);
      ctx.fillText('Class-D', 8, 14);
      ctx.save(); ctx.translate(-40, 0);
      ctx.strokeStyle = '#c9b27a'; ctx.lineWidth = 1.4; ctx.beginPath();
      for (let i = 0; i < 4; i++) ctx.arc(-2, -20 + i * 3, 3, Math.PI * 1.5, Math.PI * .5); ctx.stroke();
      ctx.restore();
    }
  },
  pot: {
    label: '电位器 RV', w: 104, h: 72,
    pads: [
      { id: 'P1', x: -44, y: -20, show: true }, { id: 'P3', x: -44, y: 20, show: true },
      { id: 'W', x: 46, y: 0, show: true }
    ],
    draw(ctx) {
      rr(ctx, -30, -22, 60, 44, 4);
      ctx.fillStyle = '#12362a'; ctx.fill();
      ctx.strokeStyle = C.bodyEdge; ctx.lineWidth = 1.4; ctx.stroke();
      ctx.strokeStyle = '#c9b27a'; ctx.lineWidth = 1.3;
      ctx.beginPath(); ctx.moveTo(-20, 0); ctx.lineTo(8, 0);
      ctx.moveTo(8, 0); ctx.lineTo(14, -5); ctx.moveTo(8, 0); ctx.lineTo(14, 5);
      ctx.stroke();
      ctx.fillStyle = C.textDim; fnt(ctx, 10); ctx.textAlign = 'center';
      ctx.fillText('VOL', -6, 16);
    }
  },
  timer: {
    label: '555 定时器', w: 112, h: 100,
    pads: [
      { id: 'VCC', x: 0, y: -48, show: true }, { id: 'GND', x: 0, y: 48, show: true },
      { id: 'TRIG', x: -54, y: 16, show: true }, { id: 'OUT', x: 54, y: 0, show: true }
    ],
    draw(ctx) {
      rr(ctx, -38, -36, 76, 72, 4);
      ctx.fillStyle = '#0d2a20'; ctx.fill();
      ctx.strokeStyle = C.bodyEdge; ctx.lineWidth = 1.4; ctx.stroke();
      ctx.fillStyle = C.text; fnt(ctx, 18, 'bold'); ctx.textAlign = 'center';
      ctx.fillText('555', 0, 0);
      ctx.fillStyle = C.textDim; fnt(ctx, 10);
      ctx.fillText('TIMER', 0, 14);
      ctx.beginPath(); ctx.arc(-30, -28, 3, 0, 7); ctx.fillStyle = '#ffcc00'; ctx.fill();
    }
  },
  touch: {
    label: '触摸焊盘 T', w: 92, h: 76,
    pads: [{ id: 'SIG', x: 40, y: 0, show: true }, { id: 'GND', x: 0, y: 38, show: true }],
    draw(ctx) {
      for (let i = 3; i >= 1; i--) {
        ctx.beginPath(); ctx.arc(0, 0, i * 8, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(255,204,0,' + (0.9 - i * 0.22) + ')';
        ctx.lineWidth = 1.6; ctx.stroke();
      }
      ctx.beginPath(); ctx.arc(0, 0, 5, 0, Math.PI * 2);
      ctx.fillStyle = '#ffcc00'; ctx.fill();
      ctx.fillStyle = C.textDim; fnt(ctx, 10); ctx.textAlign = 'center';
      ctx.fillText('TOUCH', 0, 34);
    }
  },
  jack: {
    label: '耳机座 J', w: 96, h: 84,
    pads: [
      { id: 'L', x: -42, y: -20, show: true }, { id: 'R', x: -42, y: 0, show: true },
      { id: 'GND', x: -42, y: 20, show: true }
    ],
    draw(ctx) {
      rr(ctx, -22, -28, 44, 56, 5);
      ctx.fillStyle = '#12362a'; ctx.fill();
      ctx.strokeStyle = C.bodyEdge; ctx.lineWidth = 1.4; ctx.stroke();
      ctx.beginPath(); ctx.arc(0, 0, 12, 0, Math.PI * 2);
      ctx.strokeStyle = '#c9b27a'; ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle = C.textDim; fnt(ctx, 10); ctx.textAlign = 'center';
      ctx.fillText('3.5mm', 0, 26);
    }
  },
  via: {
    label: '过孔', w: 52, h: 66,
    pads: [{ id: 'TOP', x: 0, y: -26, show: true }, { id: 'BOT', x: 0, y: 26, show: true }],
    draw(ctx) {
      ctx.fillStyle = '#1a4a38';
      ctx.beginPath(); ctx.arc(0, -14, 7, 0, 7); ctx.fill();
      ctx.fillStyle = C.pad;
      ctx.beginPath(); ctx.arc(0, -14, 4.2, 0, 7); ctx.fill();
      ctx.fillStyle = '#07130f';
      ctx.beginPath(); ctx.arc(0, -14, 1.8, 0, 7); ctx.fill();
      ctx.strokeStyle = 'rgba(255,204,0,.35)'; ctx.setLineDash([3, 3]); ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(0, -7); ctx.lineTo(0, 14); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = C.textDim; fnt(ctx, 9); ctx.textAlign = 'center';
      ctx.fillText('VIA', 0, 34);
    }
  },
  mcu: {
    label: 'MCU', w: 136, h: 104,
    pads: [
      { id: 'VDD', x: -64, y: -30, show: true }, { id: 'GND', x: -64, y: -10, show: true },
      { id: 'BCLK', x: -64, y: 10, show: true }, { id: 'LRCLK', x: -64, y: 30, show: true },
      { id: 'DIN', x: 64, y: -10, show: true }, { id: 'DOUT', x: 64, y: 10, show: true }
    ],
    draw(ctx) {
      rr(ctx, -50, -38, 100, 76, 4);
      ctx.fillStyle = '#0d241c'; ctx.fill();
      ctx.strokeStyle = C.bodyEdge; ctx.lineWidth = 1.4; ctx.stroke();
      ctx.fillStyle = C.text; fnt(ctx, 12, 'bold'); ctx.textAlign = 'center';
      ctx.fillText('MCU', 0, -2);
      ctx.fillStyle = C.textDim; fnt(ctx, 10);
      ctx.fillText('I2S MASTER', 0, 13);
      ctx.fillStyle = '#ffcc00';
      ctx.beginPath(); ctx.arc(-44, -32, 3, 0, 7); ctx.fill();
    }
  },
  codec: {
    label: 'DAC/Codec', w: 136, h: 104,
    pads: [
      { id: 'VDD', x: -64, y: -30, show: true }, { id: 'GND', x: -64, y: -10, show: true },
      { id: 'BCLK', x: -64, y: 10, show: true }, { id: 'LRCLK', x: -64, y: 30, show: true },
      { id: 'DIN', x: 64, y: -10, show: true }, { id: 'OUT', x: 64, y: 10, show: true }
    ],
    draw(ctx) {
      rr(ctx, -50, -38, 100, 76, 4);
      ctx.fillStyle = '#0d241c'; ctx.fill();
      ctx.strokeStyle = C.bodyEdge; ctx.lineWidth = 1.4; ctx.stroke();
      ctx.fillStyle = C.text; fnt(ctx, 12, 'bold'); ctx.textAlign = 'center';
      ctx.fillText('DAC', 0, -2);
      ctx.fillStyle = C.textDim; fnt(ctx, 10);
      ctx.fillText('I2S SLAVE', 0, 13);
      ctx.fillStyle = '#ffcc00';
      ctx.beginPath(); ctx.arc(-44, -32, 3, 0, 7); ctx.fill();
    }
  },
  sig: {
    label: '信号源', w: 76, h: 68,
    pads: [{ id: 'OUT', x: 32, y: 0, show: true }, { id: 'GND', x: 0, y: 32, show: true }],
    draw(ctx) {
      ctx.beginPath(); ctx.arc(0, 0, 20, 0, Math.PI * 2);
      ctx.fillStyle = '#12362a'; ctx.fill();
      ctx.strokeStyle = C.bodyEdge; ctx.lineWidth = 1.4; ctx.stroke();
      ctx.strokeStyle = '#00e5ff'; ctx.lineWidth = 1.5;
      ctx.beginPath();
      for (let x = -12; x <= 12; x += 1) {
        const y = -Math.sin((x + 12) / 24 * Math.PI * 2) * 5;
        if (x === -12) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.fillStyle = C.textDim; fnt(ctx, 10); ctx.textAlign = 'center';
      ctx.fillText('SIG', 0, 30);
    }
  },
  star: {
    label: '接地点', w: 64, h: 64,
    pads: [{ id: 'S', x: 0, y: 0, show: false }],
    draw(ctx) {
      ctx.beginPath(); ctx.arc(0, 0, 18, 0, Math.PI * 2);
      ctx.fillStyle = '#12362a'; ctx.fill();
      ctx.strokeStyle = '#ffcc00'; ctx.lineWidth = 1.6; ctx.stroke();
      ctx.fillStyle = '#ffcc00'; fnt(ctx, 14, 'bold'); ctx.textAlign = 'center';
      ctx.fillText('★', 0, 5);
      ctx.fillStyle = C.textDim; fnt(ctx, 10);
      ctx.fillText('GND', 0, 31);
    }
  },
  led: {
    label: 'LED', w: 62, h: 38,
    pads: [{ id: 'A', x: -28, y: 0, show: false }, { id: 'K', x: 28, y: 0, show: false }],
    draw(ctx) {
      ctx.beginPath(); ctx.arc(0, 0, 12, 0, Math.PI * 2);
      ctx.fillStyle = '#e03c1f'; ctx.fill();
      ctx.strokeStyle = '#ff8f78'; ctx.lineWidth = 1; ctx.stroke();
      ctx.strokeStyle = '#00e5ff'; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(6, -8); ctx.lineTo(14, -14); ctx.moveTo(10, -6); ctx.lineTo(18, -10); ctx.stroke();
      ctx.fillStyle = C.textDim; fnt(ctx, 10); ctx.textAlign = 'center';
      ctx.fillText('LED', 0, 24);
    }
  }
};

class PCBSim {
  constructor(host, cfg, opts = {}) {
    this.host = host;
    this.cfg = cfg;
    this.opts = opts;
    this.W = 880;
    this.H = 560;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);

    this.parts = (cfg.parts || []).map(p => ({ ...p }));
    this.zones = cfg.zones || [];
    this.traces = [];
    this.traceSeq = 0;
    (cfg.preset || []).forEach(([a, b, w]) => this.traces.push(this.makeTrace(a, b, w || 'signal', true)));

    this.tool = cfg.type === 'layout' ? 'move' : 'wire';
    this.lineWidthKind = 'signal';
    this.selected = null;      // 选中待连线的焊盘 key
    this.dragPart = null;
    this.dragOffset = { x: 0, y: 0 };
    this.hoverPad = null;
    this.passed = false;
    this.ts = 1;
    this.zoom = 1;
    this.panX = 0;
    this.panY = 0;
    this.panning = null;
    this.mouse = { x: 0, y: 0 };

    this.mount();
  }

  /* ---------- 挂载 ---------- */
  mount() {
    this.host.innerHTML = `
      <div class="sim-shell">
        <div class="sim-panel left">
          <h4>工具</h4>
          <div class="tool-row">
            <button class="tool-btn ${this.tool === 'wire' ? 'active' : ''}" data-tool="wire">✏️ 连线</button>
            <button class="tool-btn ${this.tool === 'move' ? 'active' : ''}" data-tool="move">✋ 移动</button>
            <button class="tool-btn" data-tool="erase">🗑 删除</button>
          </div>
          <h4>线宽</h4>
          <div class="width-row">
            <button class="width-btn w-sig ${this.lineWidthKind === 'signal' ? 'active' : ''}" data-w="signal">
              <i></i> 信号 0.15mm
            </button>
            <button class="width-btn w-pw ${this.lineWidthKind === 'power' ? 'active' : ''}" data-w="power">
              <i></i> 电源 0.5mm
            </button>
          </div>
          <h4>视图</h4>
          <div class="zoom-row">
            <button class="tool-btn" data-z="-">−</button>
            <span class="zoom-label" id="zoomLabel">100%</span>
            <button class="tool-btn" data-z="+">+</button>
          </div>
          <button class="width-btn" data-z="reset" style="margin-top:6px;width:100%;justify-content:center">⤢ 复位视图</button>
          <h4>引导</h4>
          <div class="width-row">
            <button class="width-btn active" id="coachToggle">💡 显示下一步</button>
          </div>
          <h4>怎么玩</h4>
          <div class="drc-empty" style="line-height:1.7">
            1. 「连线」模式下点一下焊盘<br>
            2. 再点另一个焊盘 → 生成铜线<br>
            3. 跟着底部蓝色提示走<br>
            4. 点「⚡ 通电测试」听声音<br>
            5. 滚轮缩放，中键拖动平移
          </div>
        </div>

        <div class="canvas-box">
          <canvas id="simCanvas"></canvas>
          <div class="canvas-badge">PCB · 2 LAYER · 1.6mm · FR-4</div>
          <button class="canvas-help" id="simHelp" title="本关任务与提示">?</button>
          <div class="coach" id="coachBar"><span class="coach-dot"></span><span id="coachText"></span></div>
          <div class="sim-overlay" id="simOverlay"></div>
        </div>

        <div class="sim-panel right">
          <div class="scope-wrap">
            <h4>示波器</h4>
            <canvas id="scopeCanvas" width="480" height="148"></canvas>
          </div>
          <div>
            <h4>DRC 检查</h4>
            <div class="drc" id="drcBox"></div>
          </div>
          <div class="sim-actions">
            <button class="btn btn-primary btn-sm" id="btnTest">⚡ 通电测试</button>
            <button class="btn btn-ghost btn-sm" id="btnClear">↻ 清除走线</button>
          </div>
        </div>
      </div>
    `;

    this.canvas = this.host.querySelector('#simCanvas');
    this.ctx2d = this.canvas.getContext('2d');
    this.canvas.width = this.W * this.dpr;
    this.canvas.height = this.H * this.dpr;
    this.canvas.style.aspectRatio = this.W + ' / ' + this.H;
    this.ctx2d.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);

    this.drcBox = this.host.querySelector('#drcBox');
    this.hintBox = this.host.querySelector('#simHint');
    this.coachBar = this.host.querySelector('#coachBar');
    this.coachText = this.host.querySelector('#coachText');
    this.overlay = this.host.querySelector('#simOverlay');
    this.zoomLabel = this.host.querySelector('#zoomLabel');
    this.coachOn = true;
    this.testCount = 0;
    if (this.cfg.hint && this.hintBox) this.hintBox.textContent = this.cfg.hint;

    AudioEngine.registerScope(this.host.querySelector('#scopeCanvas'));
    this.scopeCanvas = this.host.querySelector('#scopeCanvas');

    this.bind();
    this.renderDrc([{ level: 'info', text: '点「通电测试」检查电路是否连通' }]);
    this.render();
  }

  bind() {
    this._down = e => this.onDown(e);
    this._move = e => this.onMove(e);
    this._up = e => this.onUp(e);
    this.canvas.addEventListener('pointerdown', this._down);
    this.canvas.addEventListener('pointermove', this._move);
    window.addEventListener('pointerup', this._up);

    // 滚轮缩放（以光标为中心）
    this._wheel = e => {
      e.preventDefault();
      const p = this.localPt(e);
      this.zoomAt(Math.exp(-e.deltaY * 0.0016), p.x, p.y);
      this.render();
    };
    this.canvas.addEventListener('wheel', this._wheel, { passive: false });

    // 阻止中键的自动滚动
    this._mdown = e => { if (e.button === 1) e.preventDefault(); };
    this.canvas.addEventListener('mousedown', this._mdown);
    this.canvas.addEventListener('auxclick', e => e.preventDefault());

    // 视图按钮
    this.host.querySelectorAll('[data-z]').forEach(b => {
      b.addEventListener('click', () => {
        const z = b.dataset.z;
        if (z === 'reset') { this.zoom = 1; this.panX = 0; this.panY = 0; }
        else if (z === '+') this.zoomAt(1.25);
        else this.zoomAt(0.8);
        this.render();
      });
    });

    // 窗口尺寸变化时重绘，重新计算字号补偿
    this._resize = () => this.render();
    window.addEventListener('resize', this._resize);

    this.host.querySelectorAll('.tool-btn[data-tool]').forEach(b => {
      b.addEventListener('click', () => {
        this.tool = b.dataset.tool;
        this.host.querySelectorAll('.tool-btn[data-tool]').forEach(x => x.classList.toggle('active', x === b));
        this.canvas.style.cursor = this.tool === 'move' ? 'grab' : this.tool === 'erase' ? 'not-allowed' : 'crosshair';
        this.selected = null;
        this.render();
      });
    });

    this.host.querySelectorAll('.width-btn').forEach(b => {
      b.addEventListener('click', () => {
        this.lineWidthKind = b.dataset.w;
        this.host.querySelectorAll('.width-btn').forEach(x => x.classList.toggle('active', x === b));
        this.render();
      });
    });

    this.host.querySelector('#btnTest').addEventListener('click', () => this.test());

    const helpBtn = this.host.querySelector('#simHelp');
    if (helpBtn) helpBtn.addEventListener('click', () => this.showHelp());

    const coachBtn = this.host.querySelector('#coachToggle');
    if (coachBtn) coachBtn.addEventListener('click', () => {
      this.coachOn = !this.coachOn;
      coachBtn.classList.toggle('active', this.coachOn);
      coachBtn.textContent = this.coachOn ? '💡 显示下一步' : '💡 已关闭';
      this.render();
    });

    this.host.querySelector('#btnClear').addEventListener('click', () => {
      this.traceSeq = 0;
      this.traces = [];
      (this.cfg.preset || []).forEach(([a, b, w]) => this.traces.push(this.makeTrace(a, b, w || 'signal', true)));
      this.selected = null;
      this.passed = false;
      this.render();
      this.renderDrc([{ level: 'info', text: '已清除走线，重新开始吧' }]);
      if (this.opts.onReset) this.opts.onReset();
    });
  }

  destroy() {
    if (this._animT) { clearInterval(this._animT); this._animT = null; }
    if (this._resize) { window.removeEventListener('resize', this._resize); this._resize = null; }
    if (this._wheel) { this.canvas.removeEventListener('wheel', this._wheel); this._wheel = null; }
    if (this._mdown) { this.canvas.removeEventListener('mousedown', this._mdown); this._mdown = null; }
    if (this.scopeCanvas) {
      const i = AudioEngine.scopes.indexOf(this.scopeCanvas);
      if (i >= 0) AudioEngine.scopes.splice(i, 1);
      this.scopeCanvas = null;
    }
    this.canvas.removeEventListener('pointerdown', this._down);
    this.canvas.removeEventListener('pointermove', this._move);
    window.removeEventListener('pointerup', this._up);
  }

  /* ---------- 坐标 ---------- */
  // 画布被 CSS 缩小显示时，算出文字需要反向放大的倍数
  computeTs() {
    const rect = this.canvas.getBoundingClientRect();
    const cw = rect.width || this.W;
    return Math.min(2.2, Math.max(1, this.W / cw));
  }

  pt(e) {
    const r = this.canvas.getBoundingClientRect();
    const lx = (e.clientX - r.left) * (this.W / r.width);
    const ly = (e.clientY - r.top) * (this.H / r.height);
    return {
      x: (lx - this.panX) / this.zoom,
      y: (ly - this.panY) / this.zoom
    };
  }

  // 鼠标在画布内的逻辑坐标（未去平移缩放，用于缩放锚点）
  localPt(e) {
    const r = this.canvas.getBoundingClientRect();
    return {
      x: (e.clientX - r.left) * (this.W / r.width),
      y: (e.clientY - r.top) * (this.H / r.height)
    };
  }

  clampPan() {
    const W = this.W, H = this.H;
    this.panX = Math.min(W * 0.5, Math.max(W * 0.5 - W * this.zoom, this.panX));
    this.panY = Math.min(H * 0.5, Math.max(H * 0.5 - H * this.zoom, this.panY));
  }

  zoomAt(factor, ax, ay) {
    const cx = ax === undefined ? this.W / 2 : ax;
    const cy = ay === undefined ? this.H / 2 : ay;
    const wx = (cx - this.panX) / this.zoom;
    const wy = (cy - this.panY) / this.zoom;
    this.zoom = Math.max(0.6, Math.min(4, this.zoom * factor));
    this.panX = cx - wx * this.zoom;
    this.panY = cy - wy * this.zoom;
    this.clampPan();
  }

  padPos(part, pad) {
    return { x: part.x + pad.x, y: part.y + pad.y };
  }

  findPad(x, y) {
    const hit = 12 + Math.min(8, (this.ts - 1) * 6);
    for (let i = this.parts.length - 1; i >= 0; i--) {
      const p = this.parts[i];
      const def = PARTS[p.type];
      if (!def) continue;
      for (const pad of def.pads) {
        const pos = this.padPos(p, pad);
        if ((x - pos.x) ** 2 + (y - pos.y) ** 2 < hit * hit) {
          return { part: p, pad, key: p.id + '.' + pad.id, x: pos.x, y: pos.y };
        }
      }
    }
    return null;
  }

  findPartBody(x, y) {
    for (let i = this.parts.length - 1; i >= 0; i--) {
      const p = this.parts[i];
      const d = PARTS[p.type];
      if (!d) continue;
      if (Math.abs(x - p.x) < d.w / 2 && Math.abs(y - p.y) < d.h / 2) return p;
    }
    return null;
  }

  /* ---------- 交互 ---------- */
  onDown(e) {
    e.preventDefault();
    if (e.button === 1) {
      this.panning = { x: e.clientX, y: e.clientY };
      this.canvas.style.cursor = 'grabbing';
      return;
    }
    if (e.button !== 0) return;
    const { x, y } = this.pt(e);

    // 通关后可点触发元件再响一次
    if (this.cfg.triggerPart && this.passed) {
      const body = this.findPartBody(x, y);
      if (body && body.id === this.cfg.triggerPart) {
        playSound(this.cfg.sound || 'touch');
        if (this.opts.onTrigger) this.opts.onTrigger();
        return;
      }
    }

    if (this.tool === 'erase') {
      const pad = this.findPad(x, y);
      if (pad) {
        const n = this.traces.length;
        this.traces = this.traces.filter(t => t.preset || (t.a !== pad.key && t.b !== pad.key));
        if (this.traces.length !== n) {
          this.passed = false;
          this.render();
          if (this.opts.onChange) this.opts.onChange();
        }
        return;
      }
      const idx = this.traceAt(x, y);
      if (idx >= 0) {
        this.traces.splice(idx, 1);
        this.passed = false;
        this.render();
        if (this.opts.onChange) this.opts.onChange();
      }
      return;
    }

    if (this.tool === 'wire') {
      const pad = this.findPad(x, y);
      if (!pad) { this.selected = null; this.render(); return; }
      if (!this.selected) {
        this.selected = pad;
        this.render();
        return;
      }
      if (this.selected.key === pad.key) { this.selected = null; this.render(); return; }
      this.addTrace(this.selected.key, pad.key, this.lineWidthKind);
      this.selected = null;
      this.passed = false;
      this.render();
      if (this.opts.onChange) this.opts.onChange();
      return;
    }

    // move
    const part = this.findPartBody(x, y);
    if (part && !part.locked) {
      this.dragPart = part;
      this.dragOffset = { x: x - part.x, y: y - part.y };
      this.canvas.style.cursor = 'grabbing';
      this.passed = false;
    }
  }

  onMove(e) {
    if (this.panning) {
      const r = this.canvas.getBoundingClientRect();
      this.panX += (e.clientX - this.panning.x) * (this.W / r.width);
      this.panY += (e.clientY - this.panning.y) * (this.H / r.height);
      this.panning = { x: e.clientX, y: e.clientY };
      this.clampPan();
      this.render();
      return;
    }
    const { x, y } = this.pt(e);
    this.mouse = { x, y };
    if (this.dragPart) {
      this.dragPart.x = x - this.dragOffset.x;
      this.dragPart.y = y - this.dragOffset.y;
      this.render();
      return;
    }
    const pad = this.tool === 'wire' ? this.findPad(x, y) : null;
    const key = pad ? pad.key : null;
    if (key !== this.hoverPad) {
      this.hoverPad = key;
      this.render();
    } else if (this.selected) {
      this.render();
    }
  }

  onUp() {
    if (this.panning) {
      this.panning = null;
      this.canvas.style.cursor = this.tool === 'move' ? 'grab' : this.tool === 'erase' ? 'not-allowed' : 'crosshair';
      return;
    }
    if (this.dragPart) {
      this.dragPart = null;
      this.canvas.style.cursor = this.tool === 'move' ? 'grab' : 'crosshair';
      if (this.opts.onChange) this.opts.onChange();
    }
  }

  makeTrace(a, b, width, preset) {
    const lane = this.pickLane(a, b);
    const color = NET_COLORS[this.traceSeq++ % NET_COLORS.length];
    return { a, b, width, lane, color, preset: !!preset };
  }

  // 选一条和已有走线重叠最少的路由车道
  pickLane(a, b) {
    const A = this.keyPos(a), B = this.keyPos(b);
    if (!A || !B) return 0;
    let best = 0, bestScore = Infinity;
    for (const k of LANES) {
      const pts = this.routePoints(A, B, k);
      let score = Math.abs(k) * 0.6;      // 轻微偏好小偏移
      for (const t of this.traces) {
        const A2 = this.keyPos(t.a), B2 = this.keyPos(t.b);
        if (!A2 || !B2) continue;
        score += this.overlapScore(pts, this.routePoints(A2, B2, t.lane || 0));
      }
      if (score < bestScore - 0.01) { bestScore = score; best = k; }
    }
    return best;
  }

  // 两条折线中"共线且贴近"的部分总长度
  overlapScore(p1, p2) {
    let total = 0;
    for (let i = 0; i < p1.length - 1; i++) {
      const a1 = p1[i], b1 = p1[i + 1];
      const h1 = Math.abs(a1.y - b1.y) < 0.5, v1 = Math.abs(a1.x - b1.x) < 0.5;
      for (let j = 0; j < p2.length - 1; j++) {
        const a2 = p2[j], b2 = p2[j + 1];
        const h2 = Math.abs(a2.y - b2.y) < 0.5, v2 = Math.abs(a2.x - b2.x) < 0.5;
        if (h1 && h2 && Math.abs(a1.y - a2.y) < 7) {
          const lo = Math.max(Math.min(a1.x, b1.x), Math.min(a2.x, b2.x));
          const hi = Math.min(Math.max(a1.x, b1.x), Math.max(a2.x, b2.x));
          if (hi > lo) total += hi - lo;
        } else if (v1 && v2 && Math.abs(a1.x - a2.x) < 7) {
          const lo = Math.max(Math.min(a1.y, b1.y), Math.min(a2.y, b2.y));
          const hi = Math.min(Math.max(a1.y, b1.y), Math.max(a2.y, b2.y));
          if (hi > lo) total += hi - lo;
        }
      }
    }
    return total;
  }

  addTrace(a, b, width) {
    // 已存在同一条则提升线宽而不是重复画
    const exist = this.traces.find(t => (t.a === a && t.b === b) || (t.a === b && t.b === a));
    if (exist) {
      if (exist.width !== 'power' && width === 'power') exist.width = 'power';
      return;
    }
    this.traces.push(this.makeTrace(a, b, width, false));
  }

  traceAt(x, y) {
    for (let i = this.traces.length - 1; i >= 0; i--) {
      const t = this.traces[i];
      if (t.preset) continue;
      const A = this.keyPos(t.a), B = this.keyPos(t.b);
      if (!A || !B) continue;
      const pts = this.routePoints(A, B, t.lane || 0);
      const tol = t.width === 'power' ? 8 : 5;
      for (let k = 0; k < pts.length - 1; k++) {
        if (distToSeg(x, y, pts[k], pts[k + 1]) < tol) return i;
      }
    }
    return -1;
  }

  keyPos(key) {
    const [pid, padId] = key.split('.');
    const p = this.parts.find(x => x.id === pid);
    if (!p) return null;
    const d = PARTS[p.type];
    const pad = d && d.pads.find(pp => pp.id === padId);
    if (!pad) return null;
    return this.padPos(p, pad);
  }

  // 折线走线：起点和终点各让开一点，两端都走独立"车道"，避免叠线
  routePoints(A, B, lane) {
    const k = lane || 0;
    if (Math.abs(k) < 0.5) {
      if (Math.abs(B.x - A.x) >= Math.abs(B.y - A.y)) return [A, { x: B.x, y: A.y }, B];
      return [A, { x: A.x, y: B.y }, B];
    }
    if (Math.abs(B.x - A.x) >= Math.abs(B.y - A.y)) {
      return [
        A,
        { x: A.x, y: A.y + k },
        { x: B.x + k, y: A.y + k },
        { x: B.x + k, y: B.y },
        B
      ];
    }
    return [
      A,
      { x: A.x + k, y: A.y },
      { x: A.x + k, y: B.y + k },
      { x: B.x, y: B.y + k },
      B
    ];
  }

  /* ---------- 渲染 ---------- */
  render() {
    const ctx = this.ctx2d;

    // 先在设备坐标清屏，避免缩放后清不干净
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    ctx.fillStyle = '#08160f';
    ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

    // 应用 缩放 + 平移
    const s = this.dpr * this.zoom;
    ctx.setTransform(s, 0, 0, s, this.dpr * this.panX, this.dpr * this.panY);

    ctx._ts = this.computeTs();
    this.updateCoach();
    if (this.zoomLabel) this.zoomLabel.textContent = Math.round(this.zoom * 100) + '%';

    // 板子
    const bx = 18, by = 18, bw = this.W - 36, bh = this.H - 36;
    rr(ctx, bx, by, bw, bh, 8);
    ctx.fillStyle = C.board; ctx.fill();
    ctx.strokeStyle = 'rgba(255,204,0,.55)'; ctx.lineWidth = 2; ctx.stroke();

    // 网格
    ctx.strokeStyle = C.grid; ctx.lineWidth = 1;
    for (let x = bx; x < bx + bw; x += 20) { ctx.beginPath(); ctx.moveTo(x, by); ctx.lineTo(x, by + bh); ctx.stroke(); }
    for (let y = by; y < by + bh; y += 20) { ctx.beginPath(); ctx.moveTo(bx, y); ctx.lineTo(bx + bw, y); ctx.stroke(); }

    // 四个角定位孔
    ctx.fillStyle = 'rgba(0,0,0,.4)';
    [[bx + 22, by + 22], [bx + bw - 22, by + 22], [bx + 22, by + bh - 22], [bx + bw - 22, by + bh - 22]]
      .forEach(([x, y]) => { ctx.beginPath(); ctx.arc(x, y, 7, 0, 7); ctx.fill(); });

    // 分区
    for (const z of this.zones) {
      rr(ctx, z.x, z.y, z.w, z.h, 6);
      ctx.fillStyle = z.color || 'rgba(0,229,255,.05)';
      ctx.fill();
      ctx.setLineDash([6, 5]);
      ctx.strokeStyle = z.stroke || 'rgba(0,229,255,.35)';
      ctx.lineWidth = 1.4;
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = z.labelColor || 'rgba(0,229,255,.75)';
      fnt(ctx, 13, 'bold');
      ctx.textAlign = 'left';
      ctx.fillText(z.label, z.x + 12, z.y + 22);
    }

    // 走线：先画深色描边，再画铜线，交叉处也能分清
    for (let i = 0; i < this.traces.length; i++) {
      const t = this.traces[i];
      const A = this.keyPos(t.a), B = this.keyPos(t.b);
      if (!A || !B) continue;
      const pts = this.routePoints(A, B, t.lane || 0);
      const w = t.width === 'power' ? 7 : 3;
      const col = t.color || NET_COLORS[i % NET_COLORS.length];

      const path = () => {
        ctx.beginPath();
        ctx.moveTo(pts[0].x, pts[0].y);
        for (let k = 1; k < pts.length; k++) ctx.lineTo(pts[k].x, pts[k].y);
        ctx.stroke();
      };

      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.globalAlpha = t.preset ? 0.5 : 0.92;

      ctx.strokeStyle = '#04140e';
      ctx.lineWidth = w + 3;
      path();

      ctx.strokeStyle = col;
      ctx.lineWidth = w;
      path();

      ctx.globalAlpha = 1;
    }

    // 待连线的橡皮筋
    if (this.selected) {
      const A = this.keyPos(this.selected.key);
      if (A) {
        ctx.strokeStyle = 'rgba(0,229,255,.75)';
        ctx.lineWidth = 2;
        ctx.setLineDash([5, 4]);
        ctx.beginPath();
        ctx.moveTo(A.x, A.y);
        ctx.lineTo(this.mouse.x, this.mouse.y);
        ctx.stroke();
        ctx.setLineDash([]);
      }
    }

    // 元件
    for (const p of this.parts) {
      const d = PARTS[p.type];
      if (!d) continue;
      ctx.save();
      ctx.translate(p.x, p.y);

      // 元件框（选中/悬停）
      if (this.dragPart === p) {
        ctx.strokeStyle = 'rgba(0,229,255,.6)';
        ctx.setLineDash([4, 4]);
        rr(ctx, -d.w / 2 - 4, -d.h / 2 - 4, d.w + 8, d.h + 8, 6);
        ctx.stroke();
        ctx.setLineDash([]);
      }

      d.draw(ctx, p);

      // 通关后的触发元件脉冲提示
      if (this.passed && this.cfg.triggerPart === p.id) {
        const t = Date.now() / 400;
        const a = 0.35 + 0.35 * Math.sin(t);
        ctx.beginPath();
        ctx.arc(0, 0, d.w / 2 + 6, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(61,255,158,' + a.toFixed(2) + ')';
        ctx.lineWidth = 2;
        ctx.setLineDash([5, 5]);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = 'rgba(61,255,158,.9)';
        fnt(ctx, 11, 'bold');
        ctx.textAlign = 'center';
        ctx.fillText('点我', 0, -d.h / 2 - 8);
      }

      // 位号
      ctx.fillStyle = 'rgba(216,239,228,.55)';
      fnt(ctx, 11);
      ctx.textAlign = 'center';
      ctx.fillText(p.id, 0, -d.h / 2 + 10);

      // 焊盘
      const grow = Math.min(3.5, (this.ts - 1) * 3);
      for (const pad of d.pads) {
        const isSel = this.selected && this.selected.key === p.id + '.' + pad.id;
        const isHover = this.hoverPad === p.id + '.' + pad.id;
        const r = (isSel ? 8 : isHover ? 7 : 5.5) + grow;
        ctx.beginPath();
        ctx.arc(pad.x, pad.y, r, 0, Math.PI * 2);
        ctx.fillStyle = isSel ? '#00e5ff' : isHover ? '#fff2b8' : C.pad;
        ctx.fill();
        ctx.strokeStyle = C.padEdge; ctx.lineWidth = 1.2; ctx.stroke();
        if (isSel) {
          ctx.beginPath(); ctx.arc(pad.x, pad.y, r + 5, 0, Math.PI * 2);
          ctx.strokeStyle = 'rgba(0,229,255,.55)'; ctx.lineWidth = 1.5; ctx.stroke();
        }
        if (pad.show) {
          ctx.fillStyle = 'rgba(255,235,170,.92)';
          fnt(ctx, 10);
          const ts = this.ts || 1;
          ctx.textAlign = pad.x < 0 ? 'right' : pad.x > 0 ? 'left' : 'center';
          const offX = (pad.x < 0 ? -9 : pad.x > 0 ? 9 : 0) * ts;
          const offY = (pad.y > 0 ? 14 : pad.y < 0 ? -8 : 4) * ts;
          ctx.fillText(pad.id, pad.x + offX, pad.y + offY);
        }
      }
      ctx.restore();
    }

    // 引导：高亮下一步要点的焊盘
    if (this.coachOn && this.targetKeys && this.targetKeys.length) {
      const t = Date.now() / 350;
      const r = 13 + Math.sin(t) * 3;
      for (const k of this.targetKeys) {
        const pos = this.keyPos(k);
        if (!pos) continue;
        ctx.beginPath(); ctx.arc(pos.x, pos.y, r, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(0,229,255,.9)'; ctx.lineWidth = 2; ctx.stroke();
        ctx.beginPath(); ctx.arc(pos.x, pos.y, r + 7, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(0,229,255,.25)'; ctx.lineWidth = 1; ctx.stroke();
      }
    }

    this.updateCoach();
    this.syncAnim();
  }

  /* ---------- 引导 ---------- */
  nextNet() {
    if (!this.cfg.nets) return null;
    const g = this.graph(null);
    for (const n of this.cfg.nets) if (!this.connected(g, n.a, n.b)) return n;
    return null;
  }

  updateCoach() {
    if (!this.coachBar) return;
    if (!this.coachOn) { this.coachBar.style.display = 'none'; this.targetKeys = []; return; }
    this.coachBar.style.display = 'flex';

    if (this.cfg.type === 'layout') {
      this.targetKeys = [];
      const bad = this.parts.find(p => {
        if (!p.zone) return false;
        const z = this.zones.find(zz => zz.id === p.zone);
        if (!z) return false;
        return !(p.x > z.x && p.x < z.x + z.w && p.y > z.y && p.y < z.y + z.h);
      });
      if (!bad) { this.coachText.innerHTML = '都放好了！点 <b>⚡ 通电测试</b>'; return; }
      const def = PARTS[bad.type] || {};
      const z = this.zones.find(zz => zz.id === bad.zone);
      this.coachText.innerHTML = `用「✋ 移动」把 <b>${def.label || bad.id}</b> 拖进 <b>${z.label}</b>`;
      return;
    }

    // 如果已经选中了某个必需网络的焊盘，提示另一端
    if (this.selected) {
      const n = (this.cfg.nets || []).find(x => x.a === this.selected.key || x.b === this.selected.key);
      if (n) {
        const other = n.a === this.selected.key ? n.b : n.a;
        this.targetKeys = [other];
        this.coachText.innerHTML = `很好！接着点 <b>${other}</b>`;
        return;
      }
    }

    const next = this.nextNet();
    if (!next) {
      this.targetKeys = [];
      this.coachText.innerHTML = '全部连通！点 <b>⚡ 通电测试</b> 听声音';
      return;
    }
    this.targetKeys = [next.a, next.b];
    this.coachText.innerHTML = `点 <b>${next.a}</b> → 再点 <b>${next.b}</b>`;
  }

  syncAnim() {
    const need = (this.coachOn && this.targetKeys && this.targetKeys.length) ||
                 (this.passed && this.cfg.triggerPart);
    if (need && !this._animT) {
      this._animT = setInterval(() => this.render(), 110);
    } else if (!need && this._animT) {
      clearInterval(this._animT);
      this._animT = null;
    }
  }

  /* ---------- 浮层 ---------- */
  hideOverlay() {
    if (this.overlay) this.overlay.classList.remove('show');
  }

  showHelp() {
    if (!this.overlay) return;
    this.overlay.innerHTML = `
      <div class="so-card">
        <div class="so-icon">💡</div>
        <div class="so-title">本关任务</div>
        <div class="so-sub">${this.cfg.task || '按提示连线'}</div>
        <div class="so-sub" style="color:var(--signal)">${this.cfg.hint || ''}</div>
        <button class="btn btn-primary" id="soClose">知道了</button>
      </div>`;
    this.overlay.classList.add('show');
    this.overlay.querySelector('#soClose').onclick = () => this.hideOverlay();
  }

  showSuccess(stars) {
    if (!this.overlay) return;
    const s = stars || 3;
    this.overlay.innerHTML = `
      <div class="so-card">
        <div class="so-icon">🔊</div>
        <div class="so-title">电路通了！</div>
        <div class="so-sub">${
          this.cfg.type === 'layout'
            ? '元件都放对位置了，这块板的布局就站得住。'
            : '仔细听 —— 这就是你连出来的电路发出的声音。'
        }${this.cfg.triggerPart ? '<br>再点一下触摸焊盘，它还会响。' : ''}</div>
        <div class="so-stars">${'★'.repeat(s)}${'☆'.repeat(3 - s)}</div>
        <button class="btn btn-primary" id="soClose">Got it!</button>
      </div>`;
    this.overlay.classList.add('show');
    this.overlay.querySelector('#soClose').onclick = () => this.hideOverlay();
  }

  /* ---------- 校验 ---------- */
  graph(widthFilter) {
    const parent = new Map();
    const find = k => {
      if (!parent.has(k)) { parent.set(k, k); return k; }
      let p = parent.get(k);
      while (p !== parent.get(p)) p = parent.get(p);
      parent.set(k, p);
      return p;
    };
    const union = (a, b) => { const ra = find(a), rb = find(b); if (ra !== rb) parent.set(ra, rb); };
    for (const t of this.traces) {
      if (widthFilter && t.width !== widthFilter) continue;
      union(t.a, t.b);
    }
    return { find };
  }

  connected(g, a, b) { return g.find(a) === g.find(b); }

  test() {
    let items = [];
    this.testCount = (this.testCount || 0) + 1;

    if (this.cfg.type === 'layout') {
      let ok = true;
      for (const p of this.parts) {
        if (!p.zone) continue;
        const z = this.zones.find(z => z.id === p.zone);
        if (!z) continue;
        const inside = p.x > z.x && p.x < z.x + z.w && p.y > z.y && p.y < z.y + z.h;
        const label = (PARTS[p.type] || {}).label || p.type;
        items.push({
          level: inside ? 'pass' : 'err',
          text: `${label}（${p.id}）→ ${z.label} ${inside ? '✓ 正确' : '✗ 位置不对'}`
        });
        if (!inside) ok = false;
      }
      this.passed = ok;
      this.renderDrc(items);
      if (ok) this.success();
      else if (this.opts.onFail) this.opts.onFail();
      return ok;
    }

    // wiring
    const all = this.graph(null);
    const power = this.graph('power');
    let ok = true;

    (this.cfg.nets || []).forEach(n => {
      const a = n.a, b = n.b;
      const conn = this.connected(all, a, b);
      let msg = `${netName(a)} ↔ ${netName(b)}`;
      if (!conn) {
        items.push({ level: 'err', text: `${msg} 未连通` });
        ok = false;
      } else if (n.width === 'power' && !this.connected(power, a, b)) {
        items.push({ level: 'err', text: `${msg} 连通了，但电流大要用 <b>0.5mm 电源线</b>` });
        ok = false;
      } else {
        items.push({ level: 'pass', text: `${msg} ✓` });
      }
    });

    (this.cfg.forbid || []).forEach(([a, b]) => {
      if (this.connected(all, a, b)) {
        items.push({ level: 'err', text: `⚠ 短路：${netName(a)} 与 ${netName(b)} 直接相连了` });
        ok = false;
      }
    });

    if (!ok && items.filter(i => i.level === 'err').length === 0) {
      items.push({ level: 'err', text: '还有未完成的连接' });
    }

    this.passed = ok;
    this.renderDrc(items);
    if (ok) this.success();
    else if (this.opts.onFail) this.opts.onFail();
    return ok;
  }

  success() {
    const stars = this.testCount <= 1 ? 3 : this.testCount <= 3 ? 2 : 1;
    playSound(this.cfg.sound || 'beep');
    this.showSuccess(stars);
    if (this.opts.onSuccess) this.opts.onSuccess(stars);
  }

  renderDrc(items) {
    if (!this.drcBox) return;
    if (!items.length) { this.drcBox.innerHTML = '<div class="drc-empty">没有检查项</div>'; return; }
    this.drcBox.innerHTML = items.map(i =>
      `<div class="drc-item ${i.level}"><span>${{ err: '✗', pass: '✓', info: 'i' }[i.level] || '·'}</span><span>${i.text}</span></div>`
    ).join('');
  }
}

/* ---------- 工具函数 ---------- */
function distToSeg(px, py, A, B) {
  const dx = B.x - A.x, dy = B.y - A.y;
  const l2 = dx * dx + dy * dy;
  if (l2 === 0) return Math.hypot(px - A.x, py - A.y);
  let t = ((px - A.x) * dx + (py - A.y) * dy) / l2;
  t = Math.max(0, Math.min(1, t));
  return Math.hypot(px - (A.x + t * dx), py - (A.y + t * dy));
}

function netName(key) {
  const [pid, pad] = key.split('.');
  return `${pid}.${pad}`;
}

function playSound(name) {
  switch (name) {
    case 'buzzer': AudioEngine.buzzer(); break;
    case 'beep': AudioEngine.beep(); break;
    case 'chime': AudioEngine.chime(); break;
    case 'melody': AudioEngine.melody('square'); break;
    case 'melody-soft': AudioEngine.melody('triangle'); break;
    case 'i2s': AudioEngine.i2sMelody(); break;
    case 'touch': AudioEngine.touchBell(); break;
    case 'filtered': AudioEngine.melody('square', { type: 'lowpass', freq: 900 }); break;
    default: AudioEngine.beep();
  }
}

window.PCBSim = PCBSim;
window.PARTS = PARTS;
window.playSound = playSound;
