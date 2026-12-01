/* ==========================================================
   App — 路由 / 进度 / 关卡流程 / 音效实验室
   ========================================================== */

const App = {
  progress: { completed: [], learned: [], quizPassed: [], simPassed: [], stars: {}, xp: 0, startedAt: 0 },
  currentLessonId: null,
  currentLesson: null,
  quizIndex: 0,
  quizScore: 0,
  quizDone: [],
  quizSet: [],
  quizPoolSize: 0,
  sim: null,
  lab: null,
  compareBtnAdded: false,

  /* ---------------- 初始化 ---------------- */
  init() {
    this.load();
    this.renderStats();
    this.renderMap();
    this.show('map');
    this.heroWave();
    if (!this.progress.seenWelcome) {
      document.getElementById('welcome').classList.remove('hidden');
    }
  },

  startFromWelcome() {
    document.getElementById('welcome').classList.add('hidden');
    this.progress.seenWelcome = true;
    this.save();
  },

  load() {
    try {
      const raw = localStorage.getItem('pcbquest_audio');
      if (raw) this.progress = Object.assign(this.progress, JSON.parse(raw));
    } catch (e) {}
    if (!this.progress.startedAt) {
      this.progress.startedAt = Date.now();
      this.save();
    }
  },

  save() {
    try { localStorage.setItem('pcbquest_audio', JSON.stringify(this.progress)); } catch (e) {}
  },

  /* ---------------- 视图 ---------------- */
  show(name) {
    ['map', 'lesson', 'lab', 'ref', 'about'].forEach(v => {
      const el = document.getElementById('view' + v.charAt(0).toUpperCase() + v.slice(1));
      if (el) el.classList.add('hidden');
    });
    const target = document.getElementById('view' + name.charAt(0).toUpperCase() + name.slice(1));
    if (target) target.classList.remove('hidden');

    document.querySelectorAll('.nav-btn').forEach(b => b.classList.toggle('active', b.dataset.view === name));
    window.scrollTo(0, 0);
  },

  goHome() {
    this.destroySim();
    this.destroyLab();
    this.currentLesson = null;
    this.currentLessonId = null;
    this.renderMap();
    this.show('map');
  },

  showLab() {
    this.destroyLab();
    this.show('lab');
    this.lab = createLab(document.getElementById('labContainer'), {});
  },

  showReference() {
    this.show('ref');
    const grid = document.getElementById('refGrid');
    grid.innerHTML = PCB_DATA.COMPONENTS.map(c => `
      <div class="ref-card">
        <div class="ref-head">
          <div class="ref-icon">${c.icon}</div>
          <div>
            <div class="ref-name">${c.ref} · ${c.name}</div>
            <div class="ref-sub">${c.desc}</div>
          </div>
        </div>
        <dl class="ref-body">
          ${c.params.map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join('')}
        </dl>
      </div>
    `).join('');
  },

  showAbout() { this.show('about'); },

  /* ---------------- 统计 ---------------- */
  renderStats() {
    const done = this.progress.completed.length;
    document.getElementById('statXP').textContent = this.progress.xp;
    document.getElementById('statLevels').textContent = done + '/12';
    document.getElementById('miniProgress').style.width = (done / 12 * 100) + '%';
  },

  /* ---------------- 地图 ---------------- */
  renderMap() {
    const host = document.getElementById('phaseGroup');
    host.innerHTML = PCB_DATA.DATA.phases.map(ph => {
      const done = ph.lessons.filter(id => this.progress.completed.includes(id)).length;
      const pct = Math.round(done / ph.lessons.length * 100);
      return `
        <div class="phase">
          <div class="phase-header">
            <div class="phase-num">P${ph.id}</div>
            <div class="phase-info">
              <div class="phase-title">${ph.title}</div>
              <div class="phase-subtitle">${ph.subtitle}</div>
            </div>
            <div class="phase-progress">
              <span>${done}/${ph.lessons.length}</span>
              <div class="phase-bar"><i style="width:${pct}%"></i></div>
            </div>
          </div>
          <div class="lesson-cards">
            ${ph.lessons.map(id => this.cardHTML(id)).join('')}
          </div>
        </div>
      `;
    }).join('');
  },

  cardHTML(id) {
    const L = PCB_DATA.LESSONS['lesson' + id];
    if (!L) return '';
    const completed = this.progress.completed.includes(id);
    const prevOk = id === 1 || this.progress.completed.includes(id - 1);
    const locked = !prevOk;
    const current = !completed && prevOk;
    const cls = completed ? 'completed' : locked ? 'locked' : current ? 'current' : '';
    const icon = completed ? '✓' : locked ? '🔒' : current ? '▶' : '○';
    const st = (this.progress.stars || {})[id] || 0;
    const starsHTML = completed
      ? `<div class="card-stars">${'★'.repeat(st)}${'<span class="off">' + '☆'.repeat(3 - st) + '</span>'}</div>`
      : '';
    return `
      <div class="lesson-card ${cls}" ${locked ? '' : `onclick="App.openLesson(${id})"`}>
        <span class="card-status">${icon}</span>
        <div class="card-num">LESSON ${L.num}</div>
        <div class="card-title">${L.title}</div>
        <div class="card-desc">${L.subtitle}</div>
        <div class="card-meta">
          <span>${L.difficulty}</span>
          <span>⏱ ${L.time}</span>
          <span class="card-sound">♪ ${L.sound}</span>
        </div>
        ${starsHTML}
        <div class="card-reward">完成 +${L.reward} XP</div>
      </div>
    `;
  },

  /* ---------------- 关卡 ---------------- */
  openLesson(id) {
    const L = PCB_DATA.LESSONS['lesson' + id];
    if (!L) return;
    this.destroySim();
    this.destroyLab();

    this.currentLessonId = id;
    this.currentLesson = L;
    this.startQuiz();
    this.compareBtnAdded = false;

    const bc = document.getElementById('lessonBreadcrumb');
    bc.innerHTML = `第 ${L.phase} 章 · 第 ${L.id} 关
      <span class="level-dots">${[1,2,3,4,5,6,7,8,9,10,11,12].map(n =>
        `<i class="${this.progress.completed.includes(n) ? 'done' : n === L.id ? 'cur' : ''}"></i>`).join('')}</span>`;
    document.getElementById('lessonTitle').textContent = L.title;
    document.getElementById('lessonTime').textContent = `⏱ ${L.time} · ${L.difficulty}`;

    this.steps = this.buildSteps(L.content);
    this.stepIndex = 0;
    this.flatMode = false;
    this.renderStep();

    this.updateTabs();
    this.updateTasks();
    this.renderQuiz();
    this.switchTab('learn');
    this.show('lesson');
  },

  /* ---------------- 分步教学 ---------------- */
  buildSteps(html) {
    const chunks = html.split(/(?=<h3>)/).map(s => s.trim()).filter(Boolean);
    return chunks.map(c => {
      const m = c.match(/<h3>([\s\S]*?)<\/h3>/);
      const title = m ? m[1].replace(/<[^>]+>/g, '').trim() : '本节导读';
      const body = m ? c.replace(m[0], '') : c;
      return { title, body };
    });
  },

  renderStep() {
    const host = document.getElementById('lessonContent');
    const L = this.currentLesson;

    if (this.flatMode) {
      host.innerHTML = `
        <div class="step-bar">
          <span class="step-idx">全文模式</span>
          <div class="step-dots"></div>
          <button class="link-btn" onclick="App.toggleFlat()">🪜 分步看</button>
        </div>
        <div class="lesson-content">${L.content}</div>
        <div class="step-nav">
          <button class="btn btn-ghost" onclick="App.goHome()">← 回地图</button>
          <button class="btn btn-primary" onclick="App.markLearned()">✓ 我明白了</button>
        </div>`;
      return;
    }

    const steps = this.steps;
    const i = this.stepIndex;
    const s = steps[i];
    const last = i === steps.length - 1;

    host.innerHTML = `
      <div class="step-bar">
        <span class="step-idx">STEP ${i + 1} / ${steps.length}</span>
        <div class="step-dots">${steps.map((_, k) =>
          `<i class="${k < i ? 'done' : k === i ? 'cur' : ''}"></i>`).join('')}</div>
        <button class="link-btn" onclick="App.toggleFlat()">📄 看全文</button>
      </div>
      <h3 class="step-title">${s.title}</h3>
      <div class="step-body lesson-content">${s.body}</div>
      <div class="step-nav">
        <button class="btn btn-ghost" ${i === 0 ? 'disabled' : ''} onclick="App.stepPrev()">← 上一步</button>
        <button class="btn btn-primary" onclick="App.stepNext()">${last ? '✓ 明白了' : '下一步 →'}</button>
      </div>`;
  },

  stepNext() {
    if (this.stepIndex >= this.steps.length - 1) { this.markLearned(); return; }
    this.stepIndex++;
    this.renderStep();
    document.getElementById('lessonContent').scrollIntoView({ behavior: 'smooth', block: 'start' });
  },

  stepPrev() {
    if (this.stepIndex <= 0) return;
    this.stepIndex--;
    this.renderStep();
    document.getElementById('lessonContent').scrollIntoView({ behavior: 'smooth', block: 'start' });
  },

  toggleFlat() {
    this.flatMode = !this.flatMode;
    this.renderStep();
  },

  learned() { return this.progress.learned.includes(this.currentLessonId); },
  quizPassed() { return this.progress.quizPassed.includes(this.currentLessonId); },
  simPassed() { return this.progress.simPassed.includes(this.currentLessonId); },

  updateTabs() {
    const locked = !this.learned();
    document.getElementById('tabQuiz').classList.toggle('locked', locked);
    document.getElementById('tabSim').classList.toggle('locked', locked);
  },

  updateTasks() {
    const host = document.getElementById('lessonTasks');
    if (!host) return;
    host.innerHTML = `
      <span class="lt ${this.learned() ? 'done' : ''}">${this.learned() ? '✓' : '○'} 理论</span>
      <span class="lt ${this.quizPassed() ? 'done' : ''}">${this.quizPassed() ? '✓' : '○'} 测验</span>
      <span class="lt ${this.simPassed() ? 'done' : ''}">${this.simPassed() ? '✓' : '○'} 实操</span>
    `;
  },

  switchTab(name) {
    if ((name === 'quiz' || name === 'sim') && !this.learned()) {
      this.toast('先点「理论已掌握」解锁后面的内容', 'err');
      return;
    }
    document.querySelectorAll('.lesson-tabs .tab').forEach(t => t.classList.toggle('active', t.dataset.tab === name));
    document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
    document.getElementById('panel' + name.charAt(0).toUpperCase() + name.slice(1)).classList.add('active');

    if (name === 'sim') this.renderSim();
  },

  markLearned() {
    const id = this.currentLessonId;
    if (!this.progress.learned.includes(id)) {
      this.progress.learned.push(id);
      this.save();
    }
    this.updateTabs();
    this.updateTasks();
    this.toast('理论已掌握，去测验或实操吧', 'ok');
    this.switchTab('quiz');
  },

  /* ---------------- 测验（随机出题） ---------------- */
  buildQuizSet(L) {
    const pool = [];
    const shuffle = a => {
      for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [a[i], a[j]] = [a[j], a[i]];
      }
      return a;
    };

    // 静态题库：每道题一个独立模板
    (L.quiz || []).forEach((q, i) => {
      pool.push({ t: 's' + i, q: q.q, options: q.options.slice(), answer: q.answer, expl: q.expl });
    });

    // 参数化生成器：每个生成 4 个随机变体，同模板每轮最多抽 1 题
    (L.gen || []).forEach(name => {
      const fn = window.QUIZ_GEN && window.QUIZ_GEN[name];
      if (!fn) return;
      for (let k = 0; k < 4; k++) {
        let item = null;
        try { item = fn(); } catch (e) { item = null; }
        if (item && item.options && item.options.length === 4) {
          pool.push({ t: 'g:' + name, q: item.q, options: item.options, answer: item.answer, expl: item.expl });
        }
      }
    });

    const groups = {};
    pool.forEach(it => { (groups[it.t] = groups[it.t] || []).push(it); });
    const temps = shuffle(Object.keys(groups));

    const picked = [];
    const used = new Set();
    for (const t of temps) {
      if (picked.length >= 4) break;
      const arr = shuffle(groups[t]);
      const hit = arr.find(x => !used.has(x.q));
      if (!hit) continue;
      used.add(hit.q);
      picked.push(hit);
    }
    if (picked.length < 4) {
      const rest = shuffle(pool.filter(p => !used.has(p.q)));
      while (picked.length < 4 && rest.length) {
        const it = rest.pop();
        used.add(it.q);
        picked.push(it);
      }
    }

    this.quizPoolSize = pool.length;
    this.quizTemplateCount = temps.length;
    return shuffle(picked).map(p => ({ q: p.q, options: p.options, answer: p.answer, expl: p.expl }));
  },

  startQuiz() {
    this.quizSet = this.buildQuizSet(this.currentLesson);
    this.quizIndex = 0;
    this.quizScore = 0;
    this.quizDone = [];
  },

  rerollQuiz() {
    this.startQuiz();
    this.renderQuiz();
    this.toast('已换一组新题，数字全部重算', 'ok');
  },

  renderQuiz() {
    const qs = this.quizSet || [];
    const host = document.getElementById('quizContainer');
    const q = qs[this.quizIndex];

    if (!q) { this.renderQuizResult(); return; }

    host.innerHTML = `
      <div class="quiz-meta">
        <span>本轮 ${qs.length} 题 · 题库 ${this.quizPoolSize} 道（数值每次重算）</span>
        <button class="link-btn" onclick="App.rerollQuiz()">🔄 换一组</button>
      </div>
      <div class="quiz-q">
        <div class="quiz-num">QUESTION ${this.quizIndex + 1} / ${qs.length}</div>
        <div class="quiz-text">${q.q}</div>
        <div class="quiz-opts" id="quizOpts">
          ${q.options.map((o, i) => `
            <button class="opt" onclick="App.pick(${i})">
              <span class="opt-letter">${'ABCD'[i]}</span><span>${o}</span>
            </button>`).join('')}
        </div>
        <div class="quiz-fb" id="quizFb"></div>
      </div>
      <div class="quiz-actions">
        <button class="btn btn-ghost" onclick="App.goHome()">← 返回地图</button>
        <span id="quizNextBox"></span>
      </div>
    `;
  },

  pick(i) {
    const qs = this.quizSet || [];
    const q = qs[this.quizIndex];
    if (!q || this.quizDone[this.quizIndex]) return;

    const ok = i === q.answer;
    this.quizDone[this.quizIndex] = true;
    if (ok) this.quizScore++;

    const opts = document.querySelectorAll('#quizOpts .opt');
    opts.forEach((el, idx) => {
      el.classList.add('dis');
      if (idx === q.answer) el.classList.add('correct');
      else if (idx === i) el.classList.add('wrong');
    });

    const fb = document.getElementById('quizFb');
    fb.className = 'quiz-fb show ' + (ok ? 'ok' : 'no');
    fb.innerHTML = (ok ? '✅ 正确 — ' : '❌ 答错了 — ') + q.expl;

    const box = document.getElementById('quizNextBox');
    box.innerHTML = `<button class="btn btn-primary" onclick="App.nextQ()">${
      this.quizIndex < qs.length - 1 ? '下一题 →' : '查看成绩'
    }</button>`;
  },

  nextQ() {
    this.quizIndex++;
    if (this.quizIndex < (this.quizSet || []).length) this.renderQuiz();
    else this.renderQuizResult();
  },

  renderQuizResult() {
    const total = (this.quizSet || []).length;
    const pct = Math.round(this.quizScore / total * 100);
    const pass = pct >= 75;

    if (pass && !this.progress.quizPassed.includes(this.currentLessonId)) {
      this.progress.quizPassed.push(this.currentLessonId);
      this.save();
      this.updateTasks();
    }

    document.getElementById('quizContainer').innerHTML = `
      <div class="quiz-result">
        <div class="quiz-big">${this.quizScore}/${total}</div>
        <p>${pct}% · ${pass ? '通过，可以去实操了 🎉' : '需要 75% 才算通过，换个角度再想想'}</p>
        <div class="quiz-btns">
          <button class="btn btn-primary" onclick="App.switchTab('${pass ? 'sim' : 'learn'}')">
            ${pass ? '▶ 去实操' : '📖 回看理论'}
          </button>
          <button class="btn btn-ghost" onclick="App.retryQuiz()">🔁 再来一组新题</button>
        </div>
      </div>
    `;
    this.checkComplete();
  },

  retryQuiz() {
    this.startQuiz();
    this.renderQuiz();
  },

  /* ---------------- 实操 ---------------- */
  renderSim() {
    const pid = this.currentLessonId;
    if (this.simLessonId === pid && (this.sim || this.lab)) return; // 已渲染
    this.destroySim();
    this.destroyLab();

    const cfg = this.currentLesson.sim;
    const host = document.getElementById('simContainer');
    this.simLessonId = pid;

    if (cfg.type === 'lab') {
      host.innerHTML = `
        <div class="sim-task">
          <div class="sim-task-title">🔊 实操：${cfg.title}</div>
          <div class="sim-task-desc">${cfg.task}</div>
        </div>
        <div id="lessonLabHost"></div>
      `;
      this.lab = createLab(document.getElementById('lessonLabHost'), {
        onTarget: () => {
          if (!this.progress.simPassed.includes(pid)) {
            this.progress.simPassed.push(pid);
            this.progress.stars = this.progress.stars || {};
            this.progress.stars[pid] = Math.max(this.progress.stars[pid] || 0, 3);
            this.save();
            this.updateTasks();
            this.toast('✓ 听到 440Hz 了吗？这就是标准音 A', 'ok');
            this.checkComplete();
          }
        }
      });
      this.sim = null;
      return;
    }

    host.innerHTML = `
      <div class="sim-task">
        <div class="sim-task-title">🛠 实操：${cfg.title}</div>
        <div class="sim-task-desc">${cfg.task}</div>
      </div>
      <div id="simHost"></div>
    `;

    this.sim = new PCBSim(document.getElementById('simHost'), cfg, {
      onSuccess: (stars) => {
        this.progress.stars = this.progress.stars || {};
        this.progress.stars[pid] = Math.max(this.progress.stars[pid] || 0, stars || 3);
        if (!this.progress.simPassed.includes(pid)) {
          this.progress.simPassed.push(pid);
          this.updateTasks();
        }
        this.save();
        this.checkComplete();
      },
      onFail: () => {
        this.toast('还没连通，看右侧 DRC 提示', 'err');
      }
    });

    // 对比按钮（L11）
    if (cfg.compareSound) {
      const actions = host.querySelector('.sim-actions');
      const b = document.createElement('button');
      b.className = 'btn btn-ghost btn-sm';
      b.textContent = '🎧 对比：没滤波';
      b.onclick = () => playSound(cfg.compareSound);
      actions.appendChild(b);
    }
  },

  destroySim() {
    if (this.sim) { try { this.sim.destroy(); } catch (e) {} this.sim = null; }
    this.simLessonId = null;
  },

  destroyLab() {
    if (this.lab) { try { this.lab.destroy(); } catch (e) {} this.lab = null; }
  },

  /* ---------------- 通关判定 ---------------- */
  checkComplete() {
    const id = this.currentLessonId;
    if (!id) return;
    if (this.progress.completed.includes(id)) return;

    const all = this.learned() && this.quizPassed() && this.simPassed();
    if (!all) return;

    this.progress.completed.push(id);
    this.progress.xp += this.currentLesson.reward;
    this.save();
    this.renderStats();
    this.updateTasks();

    const last = id === 12;
    const stars = (this.progress.stars || {})[id] || 3;

    document.getElementById('achieveTitle').textContent = last ? '全部通关！' : '关卡完成！';
    document.getElementById('achieveDesc').textContent =
      `${this.currentLesson.title}\n${'★'.repeat(stars)}${'☆'.repeat(3 - stars)}   +${this.currentLesson.reward} XP` +
      (last ? '\n\n你已经具备独立画简单音频 PCB 的能力了。\n下一步：在 KiCad / 立创EDA 里画出这块板，5 元打样。' : '');

    const nextBtn = document.getElementById('modalNext');
    if (id < 12) {
      this._nextId = id + 1;
      nextBtn.style.display = 'inline-flex';
      nextBtn.textContent = `下一关：${PCB_DATA.LESSONS['lesson' + (id + 1)].title} →`;
    } else {
      this._nextId = null;
      nextBtn.style.display = 'none';
    }

    document.getElementById('modalAchieve').classList.remove('hidden');
  },

  closeModal() {
    document.getElementById('modalAchieve').classList.add('hidden');
  },

  closeModalAndHome() {
    this.closeModal();
    this.goHome();
  },

  nextLesson() {
    const n = this._nextId;
    this.closeModal();
    if (n) this.openLesson(n);
  },

  /* ---------------- 其他 ---------------- */
  resumeLevel() {
    for (let i = 1; i <= 12; i++) {
      if (!this.progress.completed.includes(i)) { this.openLesson(i); return; }
    }
    this.toast('12 关全部完成，去画真板子吧 🎉', 'ok');
  },

  resetProgress() {
    if (!confirm('确定重置全部进度？')) return;
    this.progress = { completed: [], learned: [], quizPassed: [], simPassed: [], stars: {}, xp: 0, startedAt: Date.now(), seenWelcome: true };
    this.save();
    this.renderStats();
    this.renderMap();
    this.toast('进度已重置');
  },

  toast(msg, type) {
    const el = document.getElementById('toast');
    el.textContent = msg;
    el.className = 'toast ' + (type || '');
    el.classList.remove('hidden');
    clearTimeout(this._toastT);
    this._toastT = setTimeout(() => el.classList.add('hidden'), 2600);
  },

  /* ---------------- Hero 波形 ---------------- */
  heroWave() {
    const cv = document.getElementById('heroScope');
    if (!cv) return;
    const ctx = cv.getContext('2d');
    let t = 0;
    const draw = () => {
      requestAnimationFrame(draw);
      const w = cv.width, h = cv.height;
      ctx.clearRect(0, 0, w, h);
      ctx.strokeStyle = 'rgba(255,204,0,.55)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      for (let x = 0; x <= w; x += 2) {
        const y = h / 2
          + Math.sin((x / 46) + t) * 16 * Math.sin(x / 260)
          + Math.sin((x / 17) + t * 1.7) * 5;
        if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.strokeStyle = 'rgba(0,229,255,.3)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let x = 0; x <= w; x += 2) {
        const y = h / 2 + Math.sin((x / 29) - t * 0.8) * 10;
        if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();
      t += 0.045;
    };
    draw();
  }
};

/* ==========================================================
   音效实验室
   ========================================================== */
function createLab(host, opts = {}) {
  host.innerHTML = `
    <div class="lab-shell">
      <div class="lab-card">
        <h3>实时波形 · OSCILLOSCOPE</h3>
        <canvas class="lab-scope" id="labScope" width="960" height="420"></canvas>
        <div class="drc-empty" style="margin-top:10px;line-height:1.7">
          耳机/音箱调小一点声。这就是示波器上看到的"声音" —— 频率决定横向疏密，振幅决定纵向高度，波形形状决定音色。
        </div>
      </div>
      <div class="lab-card">
        <h3>信号发生器</h3>

        <div class="ctrl">
          <label>波形 <b id="labWaveName">正弦 sine</b></label>
          <div class="wave-row">
            <button class="wave-btn active" data-wave="sine">正弦</button>
            <button class="wave-btn" data-wave="square">方波</button>
            <button class="wave-btn" data-wave="sawtooth">锯齿</button>
            <button class="wave-btn" data-wave="triangle">三角</button>
          </div>
        </div>

        <div class="ctrl">
          <label>频率 <b id="labFreqTxt">440 Hz</b></label>
          <input type="range" id="labFreq" min="0" max="1000" value="612">
          <div class="freq-grid">
            <div class="freq-chip" data-f="100">100Hz</div>
            <div class="freq-chip" data-f="440">440Hz ♪A</div>
            <div class="freq-chip" data-f="1000">1kHz</div>
            <div class="freq-chip" data-f="4000">4kHz</div>
          </div>
        </div>

        <div class="ctrl">
          <label>音量 <b id="labVolTxt">16%</b></label>
          <input type="range" id="labVol" min="0" max="100" value="16">
        </div>

        <div class="lab-actions">
          <button class="btn btn-primary" id="labPlay">▶ 播放</button>
          <button class="btn btn-ghost" id="labStop">■ 停止</button>
        </div>
      </div>
    </div>
  `;

  const scope = host.querySelector('#labScope');
  AudioEngine.registerScope(scope);

  const st = { freq: 440, wave: 'sine', vol: 0.056, playing: false, osc: null, gain: null };
  const freqSlider = host.querySelector('#labFreq');
  const volSlider = host.querySelector('#labVol');
  const freqTxt = host.querySelector('#labFreqTxt');
  const volTxt = host.querySelector('#labVolTxt');
  const waveName = host.querySelector('#labWaveName');
  const playBtn = host.querySelector('#labPlay');

  const sliderToFreq = v => Math.round(20 * Math.pow(1000, v / 1000));
  const freqToSlider = f => Math.round(1000 * Math.log(f / 20) / Math.log(1000));
  freqSlider.value = freqToSlider(440);

  const waveNames = { sine: '正弦 sine', square: '方波 square', sawtooth: '锯齿 saw', triangle: '三角 triangle' };

  function applyFreq(f) {
    st.freq = f;
    freqTxt.textContent = f + ' Hz';
    if (st.osc) st.osc.frequency.setTargetAtTime(f, AudioEngine.ctx.currentTime, 0.02);
    if (f >= 435 && f <= 445 && st.playing && opts.onTarget) opts.onTarget();
  }

  function ensureOsc() {
    const c = AudioEngine.ensure();
    if (!c) return null;
    if (!st.osc) {
      st.osc = c.createOscillator();
      st.gain = c.createGain();
      st.osc.type = st.wave;
      st.osc.frequency.value = st.freq;
      st.gain.gain.value = 0;
      st.osc.connect(st.gain);
      st.gain.connect(AudioEngine.master);
      st.osc.start();
    }
    return c;
  }

  function play() {
    const c = ensureOsc();
    if (!c) return;
    st.playing = true;
    st.gain.gain.setTargetAtTime(st.vol, c.currentTime, 0.03);
    playBtn.textContent = '⏸ 暂停';
    playBtn.classList.remove('btn-primary');
    playBtn.classList.add('btn-hot');
    if (st.freq >= 435 && st.freq <= 445 && opts.onTarget) opts.onTarget();
  }

  function stop() {
    st.playing = false;
    if (st.gain && AudioEngine.ctx) {
      st.gain.gain.setTargetAtTime(0, AudioEngine.ctx.currentTime, 0.03);
    }
    playBtn.textContent = '▶ 播放';
    playBtn.classList.add('btn-primary');
    playBtn.classList.remove('btn-hot');
  }

  playBtn.onclick = () => (st.playing ? stop() : play());
  host.querySelector('#labStop').onclick = stop;

  host.querySelectorAll('.wave-btn').forEach(b => {
    b.onclick = () => {
      st.wave = b.dataset.wave;
      waveName.textContent = waveNames[st.wave];
      host.querySelectorAll('.wave-btn').forEach(x => x.classList.toggle('active', x === b));
      if (st.osc) st.osc.type = st.wave;
    };
  });

  freqSlider.oninput = () => applyFreq(sliderToFreq(+freqSlider.value));

  volSlider.oninput = () => {
    st.vol = +volSlider.value / 100 * 0.35;
    volTxt.textContent = volSlider.value + '%';
    if (st.gain && AudioEngine.ctx) st.gain.gain.setTargetAtTime(st.vol, AudioEngine.ctx.currentTime, 0.05);
  };

  host.querySelectorAll('.freq-chip').forEach(chip => {
    chip.onclick = () => {
      const f = +chip.dataset.f;
      freqSlider.value = freqToSlider(f);
      applyFreq(f);
    };
  });

  applyFreq(sliderToFreq(+freqSlider.value));

  return {
    destroy() {
      stop();
      setTimeout(() => {
        try { if (st.osc) st.osc.stop(); } catch (e) {}
        st.osc = null; st.gain = null;
      }, 120);
      const i = AudioEngine.scopes.indexOf(scope);
      if (i >= 0) AudioEngine.scopes.splice(i, 1);
    },
    state: st
  };
}

document.addEventListener('DOMContentLoaded', () => App.init());
