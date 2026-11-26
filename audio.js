/* ==========================================================
   AudioEngine — 纯 Web Audio 合成，无外部音频文件
   所有声音都是实时算出来的：蜂鸣、铃声、旋律、扫频、噪声
   ========================================================== */

const AudioEngine = {
  ctx: null,
  master: null,
  analyser: null,
  scopes: [],
  raf: null,
  active: [],

  ensure() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.75;
      this.analyser = this.ctx.createAnalyser();
      this.analyser.fftSize = 1024;
      this.master.connect(this.analyser);
      this.analyser.connect(this.ctx.destination);
      this.scopes.forEach(c => this.attachScope(c));
      this.loop();
    }
    if (this.ctx.state === 'suspended') this.ctx.resume();
    return this.ctx;
  },

  /* ---------- 示波器 ---------- */
  registerScope(canvas) {
    if (!canvas) return;
    if (!this.scopes.includes(canvas)) this.scopes.push(canvas);
    if (this.ctx) this.attachScope(canvas);
    // 未启动时先画基准线
    if (!this.ctx) {
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#050d0a';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      this.drawIdle(canvas);
    }
  },

  attachScope(canvas) {
    canvas._buf = new Uint8Array(this.analyser.fftSize);
  },

  drawIdle(canvas) {
    const ctx = canvas.getContext('2d');
    const w = canvas.width, h = canvas.height;
    ctx.strokeStyle = 'rgba(61,255,158,.25)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, h / 2);
    ctx.lineTo(w, h / 2);
    ctx.stroke();
  },

  loop() {
    const draw = () => {
      this.raf = requestAnimationFrame(draw);
      if (!this.analyser) return;
      for (const canvas of this.scopes) {
        if (!canvas._buf) canvas._buf = new Uint8Array(this.analyser.fftSize);
        this.analyser.getByteTimeDomainData(canvas._buf);
        this.renderScope(canvas, canvas._buf);
      }
    };
    draw();
  },

  renderScope(canvas, buf) {
    const ctx = canvas.getContext('2d');
    const w = canvas.width, h = canvas.height;

    ctx.fillStyle = '#050d0a';
    ctx.fillRect(0, 0, w, h);

    // 网格
    ctx.strokeStyle = 'rgba(61,255,158,.08)';
    ctx.lineWidth = 1;
    for (let x = 0; x < w; x += w / 8) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
    }
    for (let y = 0; y < h; y += h / 4) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
    }

    // 波形
    ctx.strokeStyle = '#3dff9e';
    ctx.lineWidth = 1.6;
    ctx.shadowColor = '#3dff9e';
    ctx.shadowBlur = 5;
    ctx.beginPath();
    const step = w / buf.length;
    for (let i = 0; i < buf.length; i++) {
      const v = (buf[i] - 128) / 128;
      const y = h / 2 - v * (h / 2 - 6);
      if (i === 0) ctx.moveTo(0, y);
      else ctx.lineTo(i * step, y);
    }
    ctx.stroke();
    ctx.shadowBlur = 0;
  },

  /* ---------- 基础工具 ---------- */
  now() { return this.ctx.currentTime; },

  tone({ freq = 440, type = 'sine', start = 0, dur = 0.3, gain = 0.18, filter = null, attack = 0.008, release = 0.06 }) {
    const c = this.ensure(); if (!c) return null;
    const t0 = this.now() + start;
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(gain, t0 + attack);
    g.gain.setValueAtTime(gain, t0 + Math.max(attack, dur - release));
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);

    let node = osc;
    if (filter) {
      const f = c.createBiquadFilter();
      f.type = filter.type || 'lowpass';
      f.frequency.value = filter.freq || 1000;
      if (filter.q) f.Q.value = filter.q;
      osc.connect(f);
      node = f;
    }
    node.connect(g);
    g.connect(this.master);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
    this.active.push(osc);
    osc.onended = () => { this.active = this.active.filter(n => n !== osc); };
    return osc;
  },

  sweep({ from = 200, to = 4000, dur = 3, gain = 0.12, filter = null }) {
    const c = this.ensure(); if (!c) return;
    const t0 = this.now();
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(from, t0);
    osc.frequency.exponentialRampToValueAtTime(to, t0 + dur);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(gain, t0 + 0.05);
    g.gain.setValueAtTime(gain, t0 + dur - 0.1);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);

    let node = osc;
    if (filter) {
      const f = c.createBiquadFilter();
      f.type = filter.type || 'lowpass';
      f.frequency.value = filter.freq || 1200;
      if (filter.q) f.Q.value = filter.q;
      osc.connect(f); node = f;
    }
    node.connect(g); g.connect(this.master);
    osc.start(t0); osc.stop(t0 + dur + 0.02);
    this.active.push(osc);
    osc.onended = () => { this.active = this.active.filter(n => n !== osc); };
  },

  noise({ dur = 1, gain = 0.03 }) {
    const c = this.ensure(); if (!c) return;
    const len = Math.floor(c.sampleRate * dur);
    const buf = c.createBuffer(1, len, c.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * 0.6;
    const src = c.createBufferSource();
    src.buffer = buf;
    const g = c.createGain();
    g.gain.value = gain;
    src.connect(g); g.connect(this.master);
    src.start();
  },

  hum({ dur = 2, gain = 0.04 }) {
    this.tone({ freq: 50, type: 'sine', dur, gain, attack: 0.05, release: 0.2 });
    this.tone({ freq: 100, type: 'sine', dur, gain: gain * 0.5, attack: 0.05, release: 0.2 });
  },

  /* ---------- 具体音效 ---------- */
  // 蜂鸣器：方波 + 轻微抖动
  buzzer() {
    const c = this.ensure(); if (!c) return;
    const t0 = this.now();
    const times = [0, 0.32, 0.64];
    times.forEach((s) => {
      const osc = c.createOscillator();
      const g = c.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(2731, t0 + s);
      if (s === 0.64) osc.frequency.setValueAtTime(2731, t0 + s);
      g.gain.setValueAtTime(0.0001, t0 + s);
      g.gain.exponentialRampToValueAtTime(0.1, t0 + s + 0.006);
      g.gain.setValueAtTime(0.1, t0 + s + 0.2);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + s + 0.26);
      osc.connect(g); g.connect(this.master);
      osc.start(t0 + s); osc.stop(t0 + s + 0.3);
      this.active.push(osc);
      osc.onended = () => { this.active = this.active.filter(n => n !== osc); };
    });
  },

  // 上电提示：短促三声 "嘀"
  beep() {
    [0, 0.16, 0.32].forEach((s, i) => {
      this.tone({ freq: 1000 + i * 200, type: 'sine', start: s, dur: 0.1, gain: 0.16 });
    });
  },

  // 门铃：E5 → C5
  chime() {
    const notes = [[659.25, 0, 0.42], [523.25, 0.28, 0.75]];
    notes.forEach(([f, s, d]) => {
      this.tone({ freq: f, type: 'triangle', start: s, dur: d, gain: 0.2, release: d * 0.7 });
      this.tone({ freq: f * 2, type: 'sine', start: s, dur: d * 0.6, gain: 0.055, release: d * 0.5 });
      this.tone({ freq: f * 3, type: 'sine', start: s, dur: d * 0.35, gain: 0.03, release: d * 0.3 });
    });
  },

  // 触摸触发：金属音 + 铃声尾
  touchBell() {
    const c = this.ensure(); if (!c) return;
    const t0 = this.now();
    const osc = c.createOscillator();
    const mod = c.createOscillator();
    const modGain = c.createGain();
    const g = c.createGain();
    osc.type = 'sine';
    osc.frequency.value = 1046.5;
    mod.frequency.value = 1568;
    modGain.gain.value = 420;
    mod.connect(modGain); modGain.connect(osc.frequency);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(0.16, t0 + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.9);
    osc.connect(g); g.connect(this.master);
    osc.start(t0); mod.start(t0);
    osc.stop(t0 + 0.95); mod.stop(t0 + 0.95);
    this.chime();
  },

  // 小星星（用方波模拟 8-bit 音色）
  melody(type = 'square', filter = null) {
    const N = {
      C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23,
      G4: 392.00, A4: 440.00, B4: 493.88, C5: 523.25
    };
    const seq = [
      ['C4', .3], ['C4', .3], ['G4', .3], ['G4', .3],
      ['A4', .3], ['A4', .3], ['G4', .62],
      ['F4', .3], ['F4', .3], ['E4', .3], ['E4', .3],
      ['D4', .3], ['D4', .3], ['C4', .7]
    ];
    let t = 0;
    seq.forEach(([n, d]) => {
      this.tone({
        freq: N[n], type, start: t, dur: d * 0.92, gain: 0.14,
        filter, attack: 0.01, release: 0.08
      });
      t += d;
    });
  },

  // 带噪声的对比版本：50Hz 哼声 + 白噪声 + 旋律
  noisyMelody() {
    this.ensure();
    this.hum({ dur: 4.2, gain: 0.05 });
    this.noise({ dur: 4.2, gain: 0.025 });
    this.melody('square');
  },

  // I2S 播放：双音和声
  i2sMelody() {
    const N = { C4: 261.63, E4: 329.63, G4: 392.00, C5: 523.25 };
    const seq = [['C4', .35], ['E4', .35], ['G4', .35], ['C5', .9]];
    let t = 0;
    seq.forEach(([n, d]) => {
      this.tone({ freq: N[n], type: 'triangle', start: t, dur: d * .95, gain: 0.15 });
      this.tone({ freq: N[n] * 1.5, type: 'sine', start: t, dur: d * .9, gain: 0.06 });
      this.tone({ freq: N[n] / 2, type: 'sine', start: t, dur: d * .95, gain: 0.05 });
      t += d;
    });
  },

  // 播放任意音名（实验室用）
  playNote(freq, wave, dur, vol) {
    this.tone({ freq, type: wave, dur, gain: vol, attack: 0.012, release: 0.09 });
  },

  stopAll() {
    if (!this.ctx) return;
    this.active.forEach(n => { try { n.stop(); } catch (e) {} });
    this.active = [];
  }
};

window.AudioEngine = AudioEngine;
