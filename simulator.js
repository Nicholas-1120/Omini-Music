/* ============================================
   PCB 实操模拟器
   简化版 PCB 画布，支持：
   - 元器件拖拽
   - 走线（铜箔）
   - 铺地
   - 基本验证检查
   ============================================ */

const PCB_Simulator = {
  canvas: null,
  ctx: null,
  width: 800,
  height: 500,
  gridSize: 10,

  // 状态
  components: [],  // 放在板子上的元件
  traces: [],      // 走线 [{points: [{x,y}], type: 'signal'|'power'|'gnd'}]
  groundPour: null,// 地平面 {enabled: true, clearance: 3}
  selectedComp: null,
  tool: 'select',  // select | route | place | pour | erase

  // 画布偏移
  offsetX: 0,
  offsetY: 0,
  scale: 1,

  // 连线模式
  routing: false,
  currentRoute: [],
  routeType: 'signal',
  startPad: null,

  // 元器件模板
  compTypes: {
    resistor: {
      name: '电阻',
      pads: [{x: -20, y: 0}, {x: 20, y: 0}],
      size: {w: 50, h: 20},
      draw(ctx, x, y, rot) {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(rot * Math.PI / 180);
        // 本体
        ctx.fillStyle = '#333';
        ctx.fillRect(-22, -8, 44, 16);
        ctx.strokeStyle = '#666';
        ctx.lineWidth = 1;
        ctx.strokeRect(-22, -8, 44, 16);
        // 电阻符号
        ctx.strokeStyle = '#aaa';
        ctx.beginPath();
        ctx.moveTo(-22, 0);
        ctx.lineTo(-18, 0);
        for (let i = 0; i < 4; i++) {
          ctx.lineTo(-14 + i * 8, i % 2 === 0 ? -4 : 4);
        }
        ctx.lineTo(22, 0);
        ctx.stroke();
        ctx.restore();
      }
    },
    capacitor: {
      name: '电容',
      pads: [{x: -15, y: 0}, {x: 15, y: 0}],
      size: {w: 36, h: 30},
      draw(ctx, x, y, rot) {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(rot * Math.PI / 180);
        ctx.fillStyle = '#445';
        ctx.fillRect(-18, -15, 36, 30);
        ctx.strokeStyle = '#667';
        ctx.strokeRect(-18, -15, 36, 30);
        ctx.fillStyle = '#88a';
        ctx.font = '8px monospace';
        ctx.textAlign = 'center';
        ctx.fillText('C', 0, 3);
        ctx.restore();
      }
    },
    ic: {
      name: 'IC',
      pads: [
        {x: -40, y: -20}, {x: -40, y: -10}, {x: -40, y: 0}, {x: -40, y: 10}, {x: -40, y: 20},
        {x: 40, y: -20}, {x: 40, y: -10}, {x: 40, y: 0}, {x: 40, y: 10}, {x: 40, y: 20},
        {x: -20, y: -30}, {x: 0, y: -30}, {x: 20, y: -30},
        {x: -20, y: 30}, {x: 0, y: 30}, {x: 20, y: 30}
      ],
      size: {w: 100, h: 70},
      draw(ctx, x, y, rot) {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(rot * Math.PI / 180);
        // 本体
        ctx.fillStyle = '#111';
        ctx.fillRect(-45, -32, 90, 64);
        ctx.strokeStyle = '#444';
        ctx.lineWidth = 1;
        ctx.strokeRect(-45, -32, 90, 64);
        // Pin 1 标记
        ctx.fillStyle = '#ffcc00';
        ctx.beginPath();
        ctx.moveTo(-45, -32);
        ctx.lineTo(-38, -32);
        ctx.lineTo(-45, -25);
        ctx.fill();
        // 文字
        ctx.fillStyle = '#eee';
        ctx.font = 'bold 10px monospace';
        ctx.textAlign = 'center';
        ctx.fillText('IC', 0, 4);
        ctx.font = '7px monospace';
        ctx.fillStyle = '#888';
        ctx.fillText('U1', 0, 16);
        ctx.restore();
      }
    },
    battery: {
      name: '电源',
      pads: [{x: -18, y: 0}, {x: 18, y: 0}],
      size: {w: 40, h: 28},
      draw(ctx, x, y, rot) {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(rot * Math.PI / 180);
        ctx.fillStyle = '#2a4';
        ctx.fillRect(-20, -14, 40, 28);
        ctx.strokeStyle = '#3d6';
        ctx.lineWidth = 2;
        ctx.strokeRect(-20, -14, 40, 28);
        ctx.fillStyle = '#fff';
        ctx.font = 'bold 10px monospace';
        ctx.textAlign = 'center';
        ctx.fillText('5V', 0, 4);
        ctx.restore();
      }
    },
    led: {
      name: 'LED',
      pads: [{x: -12, y: 0}, {x: 12, y: 0}],
      size: {w: 30, h: 20},
      draw(ctx, x, y, rot) {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(rot * Math.PI / 180);
        ctx.fillStyle = '#f33';
        ctx.beginPath();
        ctx.arc(0, 0, 10, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(-6, -3); ctx.lineTo(6, 0); ctx.lineTo(-6, 3);
        ctx.stroke();
        ctx.restore();
      }
    },
    crystal: {
      name: '晶振',
      pads: [{x: -20, y: 0}, {x: 20, y: 0}],
      size: {w: 45, h: 25},
      draw(ctx, x, y, rot) {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(rot * Math.PI / 180);
        ctx.fillStyle = '#ddd';
        ctx.fillRect(-22, -12, 44, 24);
        ctx.strokeStyle = '#888';
        ctx.strokeRect(-22, -12, 44, 24);
        ctx.fillStyle = '#333';
        ctx.font = '7px monospace';
        ctx.textAlign = 'center';
        ctx.fillText('8MHz', 0, 3);
        ctx.restore();
      }
    },
    connector: {
      name: '连接器',
      pads: [{x: -25, y: 0}, {x: -8, y: 0}, {x: 8, y: 0}, {x: 25, y: 0}],
      size: {w: 60, h: 25},
      draw(ctx, x, y, rot) {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(rot * Math.PI / 180);
        ctx.fillStyle = '#222';
        ctx.fillRect(-30, -12, 60, 24);
        ctx.strokeStyle = '#666';
        ctx.strokeRect(-30, -12, 60, 24);
        for (let i = 0; i < 4; i++) {
          ctx.fillStyle = '#888';
          ctx.beginPath();
          ctx.arc(-22 + i * 15, 0, 3, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
    },
    regulator: {
      name: '稳压器',
      pads: [{x: -20, y: -15}, {x: -20, y: 0}, {x: -20, y: 15}, {x: 20, y: 0}],
      size: {w: 50, h: 40},
      draw(ctx, x, y, rot) {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(rot * Math.PI / 180);
        ctx.fillStyle = '#333';
        ctx.fillRect(-25, -20, 50, 40);
        ctx.fillStyle = '#888';
        ctx.fillRect(-20, -18, 8, 36);
        ctx.fillRect(12, -18, 14, 36);
        ctx.fillStyle = '#f66';
        ctx.font = 'bold 8px monospace';
        ctx.textAlign = 'center';
        ctx.fillText('LDO', 2, 3);
        ctx.restore();
      }
    },
    mcu: {
      name: 'MCU',
      pads: [
        {x: -50, y: -25}, {x: -50, y: -15}, {x: -50, y: -5}, {x: -50, y: 5}, {x: -50, y: 15}, {x: -50, y: 25},
        {x: 50, y: -25}, {x: 50, y: -15}, {x: 50, y: -5}, {x: 50, y: 5}, {x: 50, y: 15}, {x: 50, y: 25},
        {x: -25, y: -35}, {x: 0, y: -35}, {x: 25, y: -35},
        {x: -25, y: 35}, {x: 0, y: 35}, {x: 25, y: 35}
      ],
      size: {w: 110, h: 80},
      draw(ctx, x, y, rot) {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(rot * Math.PI / 180);
        ctx.fillStyle = '#0a0a0a';
        ctx.fillRect(-55, -37, 110, 74);
        ctx.strokeStyle = '#333';
        ctx.lineWidth = 1;
        ctx.strokeRect(-55, -37, 110, 74);
        // Pin 1
        ctx.fillStyle = '#ffcc00';
        ctx.beginPath();
        ctx.moveTo(-55, -37); ctx.lineTo(-47, -37); ctx.lineTo(-55, -29); ctx.fill();
        ctx.fillStyle = '#fff';
        ctx.font = 'bold 12px monospace';
        ctx.textAlign = 'center';
        ctx.fillText('STM32', 0, 0);
        ctx.fillStyle = '#888';
        ctx.font = '8px monospace';
        ctx.fillText('F103C8T6', 0, 14);
        ctx.restore();
      }
    },
    usb: {
      name: 'USB',
      pads: [{x: -20, y: -8}, {x: -20, y: -3}, {x: -20, y: 3}, {x: -20, y: 8}, {x: 15, y: 0}],
      size: {w: 45, h: 22},
      draw(ctx, x, y, rot) {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(rot * Math.PI / 180);
        ctx.fillStyle = '#555';
        ctx.fillRect(-22, -11, 44, 22);
        ctx.strokeStyle = '#888';
        ctx.strokeRect(-22, -11, 44, 22);
        ctx.fillStyle = '#4ac';
        ctx.font = 'bold 8px monospace';
        ctx.textAlign = 'center';
        ctx.fillText('USB', 0, 3);
        ctx.restore();
      }
    }
  },

  init(container, opts = {}) {
    this.width = opts.width || 800;
    this.height = opts.height || 500;
    this.compTypes = opts.componentTypes || this.compTypes;

    container.innerHTML = '';
    this.canvas = document.createElement('canvas');
    this.canvas.width = this.width;
    this.canvas.height = this.height;
    this.canvas.className = 'sim-canvas';
    container.appendChild(this.canvas);

    this.ctx = this.canvas.getContext('2d');

    // 事件
    this.canvas.addEventListener('mousedown', (e) => this.onMouseDown(e));
    this.canvas.addEventListener('mousemove', (e) => this.onMouseMove(e));
    this.canvas.addEventListener('mouseup', (e) => this.onMouseUp(e));
    this.canvas.addEventListener('mouseleave', () => this.onMouseUp());

    this.render();
    return this;
  },

  // 设置任务和验证
  setTask(taskConfig) {
    this.task = taskConfig;
    this.checks = [];
    return this;
  },

  // 放置元件
  placeComponent(type, x, y) {
    if (!this.compTypes[type]) return null;
    const comp = {
      id: Date.now() + Math.random(),
      type,
      x, y,
      rot: 0
    };
    this.components.push(comp);
    this.render();
    return comp;
  },

  // 删除
  deleteSelected() {
    if (this.selectedComp) {
      this.components = this.components.filter(c => c.id !== this.selectedComp.id);
      this.selectedComp = null;
      this.render();
    }
  },

  // 清空
  clear() {
    this.components = [];
    this.traces = [];
    this.selectedComp = null;
    this.render();
  },

  // 渲染
  render() {
    const ctx = this.ctx;
    const w = this.width, h = this.height;

    // 清屏
    ctx.fillStyle = '#0a1a14';
    ctx.fillRect(0, 0, w, h);

    // PCB 板背景
    ctx.fillStyle = '#16523f';
    ctx.fillRect(30, 30, w - 60, h - 60);

    // 网格
    ctx.strokeStyle = 'rgba(255,255,255,0.04)';
    ctx.lineWidth = 0.5;
    for (let x = 30; x < w - 30; x += this.gridSize) {
      ctx.beginPath();
      ctx.moveTo(x, 30); ctx.lineTo(x, h - 30); ctx.stroke();
    }
    for (let y = 30; y < h - 30; y += this.gridSize) {
      ctx.beginPath();
      ctx.moveTo(30, y); ctx.lineTo(w - 30, y); ctx.stroke();
    }

    // 板框
    ctx.strokeStyle = '#ffcc00';
    ctx.lineWidth = 2;
    ctx.setLineDash([5, 5]);
    ctx.strokeRect(30, 30, w - 60, h - 60);
    ctx.setLineDash([]);

    // 地平面
    if (this.groundPour && this.groundPour.enabled) {
      ctx.fillStyle = 'rgba(100, 100, 100, 0.15)';
      ctx.fillRect(30, 30, w - 60, h - 60);
      ctx.strokeStyle = 'rgba(150,150,150,0.5)';
      ctx.lineWidth = 1;
      ctx.setLineDash([3, 3]);
      ctx.strokeRect(35, 35, w - 70, h - 70);
      ctx.setLineDash([]);
    }

    // 走线
    for (const trace of this.traces) {
      if (trace.points.length < 2) continue;
      ctx.beginPath();
      ctx.strokeStyle = trace.color || '#ffcc00';
      ctx.lineWidth = trace.width || 3;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.moveTo(trace.points[0].x, trace.points[0].y);
      for (let i = 1; i < trace.points.length; i++) {
        ctx.lineTo(trace.points[i].x, trace.points[i].y);
      }
      ctx.stroke();
    }

    // 当前正在画的线
    if (this.routing && this.currentRoute.length > 0) {
      ctx.beginPath();
      ctx.strokeStyle = this.routeColor || '#00e5ff';
      ctx.lineWidth = 2;
      ctx.globalAlpha = 0.7;
      ctx.moveTo(this.currentRoute[0].x, this.currentRoute[0].y);
      for (let i = 1; i < this.currentRoute.length; i++) {
        ctx.lineTo(this.currentRoute[i].x, this.currentRoute[i].y);
      }
      ctx.stroke();
      ctx.globalAlpha = 1;
    }

    // 元件
    for (const comp of this.components) {
      const ct = this.compTypes[comp.type];
      if (!ct) continue;

      // 绘制焊盘
      ctx.fillStyle = '#ffcc00';
      for (const pad of ct.pads) {
        const px = comp.x + pad.x * Math.cos(comp.rot * Math.PI / 180) - pad.y * Math.sin(comp.rot * Math.PI / 180);
        const py = comp.y + pad.x * Math.sin(comp.rot * Math.PI / 180) + pad.y * Math.cos(comp.rot * Math.PI / 180);
        ctx.beginPath();
        ctx.arc(px, py, 3.5, 0, Math.PI * 2);
        ctx.fill();
      }

      // 选中高亮
      if (this.selectedComp && this.selectedComp.id === comp.id) {
        const s = ct.size;
        ctx.strokeStyle = '#00e5ff';
        ctx.lineWidth = 2;
        ctx.setLineDash([4, 4]);
        ctx.strokeRect(comp.x - s.w/2 - 3, comp.y - s.h/2 - 3, s.w + 6, s.h + 6);
        ctx.setLineDash([]);
      }

      // 绘制本体
      ct.draw(ctx, comp.x, comp.y, comp.rot);
    }

    // 工具栏提示
    ctx.fillStyle = 'rgba(255,255,255,0.4)';
    ctx.font = '10px monospace';
    ctx.fillText(`PCB 模拟器 · 点击元件可拖拽 · Delete 删除`, 40, 50);
  },

  // 鼠标事件
  getMousePos(e) {
    const rect = this.canvas.getBoundingClientRect();
    return {
      x: (e.clientX - rect.left) * (this.canvas.width / rect.width),
      y: (e.clientY - rect.top) * (this.canvas.height / rect.height)
    };
  },

  findComponentAt(x, y) {
    for (let i = this.components.length - 1; i >= 0; i--) {
      const c = this.components[i];
      const ct = this.compTypes[c.type];
      if (!ct) continue;
      const s = ct.size;
      if (Math.abs(x - c.x) < s.w / 2 + 5 && Math.abs(y - c.y) < s.h / 2 + 5) {
        return c;
      }
    }
    return null;
  },

  onMouseDown(e) {
    const pos = this.getMousePos(e);
    const comp = this.findComponentAt(pos.x, pos.y);

    if (comp) {
      this.selectedComp = comp;
      this.dragging = { offsetX: pos.x - comp.x, offsetY: pos.y - comp.y };
    } else {
      this.selectedComp = null;
    }
    this.render();
  },

  onMouseMove(e) {
    if (!this.selectedComp || !this.dragging) return;
    const pos = this.getMousePos(e);
    this.selectedComp.x = pos.x - this.dragging.offsetX;
    this.selectedComp.y = pos.y - this.dragging.offsetY;
    this.render();
  },

  onMouseUp() {
    this.dragging = null;
  },

  // 键盘事件
  handleKey(e) {
    if (e.key === 'Delete' || e.key === 'Backspace') {
      this.deleteSelected();
    }
    if (this.selectedComp && (e.key === 'r' || e.key === 'R')) {
      this.selectedComp.rot = (this.selectedComp.rot + 90) % 360;
      this.render();
    }
  },

  // 预设任务场景
  loadScenario(type) {
    this.clear();

    switch(type) {
      case 'led':
        // 简单 LED 电路
        this.placeComponent('battery', 100, 250);
        this.placeComponent('resistor', 300, 250);
        this.placeComponent('led', 500, 250);
        break;
      case 'stm32-minimal':
        this.placeComponent('connector', 80, 120);      // USB
        this.placeComponent('regulator', 200, 120);     // LDO
        this.placeComponent('capacitor', 150, 220);
        this.placeComponent('capacitor', 250, 220);
        this.placeComponent('mcu', 500, 280);           // STM32
        this.placeComponent('crystal', 500, 120);       // 晶振
        this.placeComponent('capacitor', 400, 380);
        this.placeComponent('capacitor', 600, 380);
        this.placeComponent('connector', 720, 400);     // 下载口
        break;
      case 'decoupling':
        this.placeComponent('ic', 400, 250);
        // 预设一些电容位置
        this.placeComponent('capacitor', 280, 220);
        this.placeComponent('capacitor', 280, 280);
        break;
      case 'layout':
        this.placeComponent('mcu', 450, 300);
        this.placeComponent('crystal', 450, 120);
        this.placeComponent('connector', 100, 120);
        this.placeComponent('regulator', 100, 280);
        this.placeComponent('capacitor', 200, 200);
        this.placeComponent('capacitor', 250, 350);
        break;
      default:
        break;
    }

    // 开启地平面
    this.groundPour = { enabled: true };
    this.render();
  },

  // 简单的验证检查
  runChecks() {
    const results = {
      components: {},
      issues: []
    };

    // 统计每种元件数量
    for (const comp of this.components) {
      results.components[comp.type] = (results.components[comp.type] || 0) + 1;
    }

    // 检查元件是否在板框内
    for (const comp of this.components) {
      if (comp.x < 30 || comp.x > this.width - 30 || comp.y < 30 || comp.y > this.height - 30) {
        results.issues.push(`元件 ${this.compTypes[comp.type]?.name || comp.type} 超出板框！`);
      }
    }

    return results;
  }
};

window.PCB_Simulator = PCB_Simulator;
