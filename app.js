/* ============================================
   PCBQuest 主应用
   ============================================ */

const App = {
  // 状态
  progress: {
    completed: [],     // 已完成关卡 [1, 2, 3]
    learned: [],       // 已学过理论
    quizzed: [],       // 已做过测验
    xp: 0,
    startedAt: null
  },

  currentLesson: null,
  currentQuizIndex: 0,
  quizSelected: null,
  quizAnswered: [],

  // 初始化
  init() {
    this.loadProgress();
    this.bindKeys();
    this.renderStats();
    this.renderPhaseGroups();
    this.showView('map');
  },

  // 本地存储
  loadProgress() {
    try {
      const saved = localStorage.getItem('pcbquest_progress');
      if (saved) {
        this.progress = JSON.parse(saved);
      }
    } catch(e) {}
    if (!this.progress.startedAt) {
      this.progress.startedAt = Date.now();
      this.saveProgress();
    }
  },

  saveProgress() {
    try {
      localStorage.setItem('pcbquest_progress', JSON.stringify(this.progress));
    } catch(e) {}
  },

  // 键盘
  bindKeys() {
    document.addEventListener('keydown', (e) => {
      if (this.currentLesson && PCB_Simulator) {
        PCB_Simulator.handleKey(e);
      }
      if (e.key === 'Escape') {
        if (this.currentLesson) this.goHome();
      }
    });
  },

  // ========= 视图切换 =========
  showView(name) {
    document.querySelectorAll('.view').forEach(v => v.classList.add('hidden'));
    document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));

    const viewMap = {
      'map': 'viewMap',
      'lesson': 'viewLesson',
      'ref': 'viewRef',
      'about': 'viewAbout'
    };

    const el = document.getElementById(viewMap[name]);
    if (el) el.classList.remove('hidden');

    const navMap = { 'map': 'map', 'ref': 'components', 'about': 'about' };
    const navBtn = document.querySelector(`.nav-btn[data-view="${navMap[name]}"]`);
    if (navBtn) navBtn.classList.add('active');

    window.scrollTo(0, 0);
  },

  goHome() {
    this.currentLesson = null;
    this.showView('map');
    this.renderPhaseGroups();
  },

  showReference() {
    this.showView('ref');
    this.renderReference();
  },

  showAbout() {
    this.showView('about');
  },

  // ========= 统计 =========
  renderStats() {
    const totalXP = this.progress.xp;
    const completed = this.progress.completed.length;
    document.getElementById('statXP').textContent = totalXP;
    document.getElementById('statLevels').textContent = `${completed}/12`;
    document.getElementById('miniProgress').style.width = (completed / 12 * 100) + '%';
  },

  // ========= 阶段渲染 =========
  renderPhaseGroups() {
    const container = document.getElementById('phaseGroup');
    container.innerHTML = '';

    const phases = PCB_DATA.DATA.phases;
    for (const phase of phases) {
      const phaseEl = document.createElement('div');
      phaseEl.className = 'phase';

      // 计算阶段进度
      const phaseCompleted = phase.lessons.filter(id => this.progress.completed.includes(id)).length;
      const phaseTotal = phase.lessons.length;
      const phaseProgress = phaseTotal > 0 ? (phaseCompleted / phaseTotal * 100) : 0;

      phaseEl.innerHTML = `
        <div class="phase-header">
          <span class="phase-num">PHASE ${phase.id}</span>
          <div class="phase-info">
            <h2 class="phase-title">${phase.title}</h2>
            <div class="phase-subtitle">${phase.subtitle}</div>
          </div>
          <div class="phase-progress">
            <span>${phaseCompleted}/${phaseTotal}</span>
            <div class="phase-progress-bar">
              <div class="phase-progress-fill" style="width: ${phaseProgress}%"></div>
            </div>
          </div>
        </div>
        <div class="lesson-cards">
          ${phase.lessons.map(id => this.renderLessonCard(id)).join('')}
        </div>
      `;

      container.appendChild(phaseEl);
    }
  },

  renderLessonCard(id) {
    const lesson = PCB_DATA.LESSONS['lesson' + id];
    if (!lesson) return '';

    const completed = this.progress.completed.includes(id);
    const prevDone = id === 1 || this.progress.completed.includes(id - 1);
    const current = !completed && prevDone;
    const locked = !prevDone;

    let status = '';
    let statusClass = '';
    if (completed) { status = '✓'; statusClass = 'completed'; }
    else if (current) { status = '▶'; statusClass = 'current'; }
    else if (locked) { status = '🔒'; statusClass = 'locked'; }

    return `
      <div class="lesson-card ${statusClass}" onclick="${locked ? '' : `App.openLesson(${id})`}">
        <span class="card-status">${status}</span>
        <div class="card-num">LESSON ${lesson.num}</div>
        <div class="card-title">${lesson.title}</div>
        <div class="card-desc">${lesson.subtitle}</div>
        <div class="card-meta">
          <span>${lesson.difficulty}</span>
          <span>⏱ ${lesson.time}</span>
        </div>
        <div class="card-reward">🎁 完成奖励 +${lesson.reward} XP</div>
      </div>
    `;
  },

  // ========= 打开关卡 =========
  openLesson(id) {
    const lesson = PCB_DATA.LESSONS['lesson' + id];
    if (!lesson) return;

    this.currentLesson = lesson;
    this.currentLessonId = id;
    this.currentQuizIndex = 0;
    this.quizSelected = null;
    this.quizAnswered = [];

    // UI
    document.getElementById('lessonBreadcrumb').textContent =
      `PHASE ${lesson.phase} · LESSON ${lesson.num}`;
    document.getElementById('lessonTitle').textContent = lesson.title;
    document.getElementById('lessonDifficulty').textContent = lesson.difficulty;
    document.getElementById('lessonTime').textContent = '⏱ ' + lesson.time;

    // 渲染内容
    document.getElementById('lessonContent').innerHTML = lesson.content;
    this.renderQuiz();
    this.renderSimulator();

    // Tab 状态
    const learned = this.progress.learned.includes(id);
    document.querySelectorAll('.lesson-tabs .tab').forEach(t => t.classList.remove('locked'));
    if (!learned) {
      document.getElementById('tabQuiz').classList.add('locked');
      document.getElementById('tabSim').classList.add('locked');
    }

    this.switchTab('learn');
    this.showView('lesson');
  },

  switchTab(name) {
    document.querySelectorAll('.lesson-tabs .tab').forEach(t => {
      t.classList.toggle('active', t.dataset.tab === name);
    });
    document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
    document.getElementById('panel' + name.charAt(0).toUpperCase() + name.slice(1)).classList.add('active');
  },

  markLearned() {
    if (!this.currentLesson) return;
    const id = this.currentLessonId;

    if (!this.progress.learned.includes(id)) {
      this.progress.learned.push(id);
      this.saveProgress();
    }

    // 解锁 tab
    document.getElementById('tabQuiz').classList.remove('locked');
    document.getElementById('tabSim').classList.remove('locked');

    // 给个提示
    this.showTerminal('理论已掌握！开始测验或实操吧。', () => {
      this.switchTab('quiz');
    });
  },

  // ========= 测验 =========
  renderQuiz() {
    const quiz = this.currentLesson?.quiz || [];
    const container = document.getElementById('quizContainer');

    if (quiz.length === 0) {
      container.innerHTML = '<div class="quiz-result"><p>本关暂无测验题。</p></div>';
      return;
    }

    if (this.currentQuizIndex >= quiz.length) {
      this.showQuizResult();
      return;
    }

    const q = quiz[this.currentQuizIndex];
    const letters = ['A', 'B', 'C', 'D'];

    container.innerHTML = `
      <div class="quiz-question">
        <div class="quiz-q-num">QUESTION ${this.currentQuizIndex + 1} / ${quiz.length}</div>
        <div class="quiz-q-text">${q.q}</div>
        <div class="quiz-options">
          ${q.options.map((opt, i) => `
            <div class="quiz-option" onclick="App.selectQuizOption(${i})">
              <span class="quiz-letter">${letters[i]}</span>
              <span>${opt}</span>
            </div>
          `).join('')}
        </div>
        <div class="quiz-feedback ${this.quizAnswered[this.currentQuizIndex] ? 'show' : ''} ${
          this.quizAnswered[this.currentQuizIndex]?.correct ? 'correct' : 'wrong'
        }" style="display: ${this.quizAnswered[this.currentQuizIndex] ? 'block' : 'none'}">
          ${this.quizAnswered[this.currentQuizIndex]?.expl || ''}
        </div>
      </div>
      <div style="display: flex; justify-content: space-between;">
        <button class="btn btn-ghost" onclick="App.goHome()">← 返回地图</button>
        ${this.quizAnswered[this.currentQuizIndex] ?
          `<button class="btn btn-primary" onclick="App.nextQuiz()">
            ${this.currentQuizIndex < quiz.length - 1 ? '下一题 →' : '查看结果'}
          </button>` : ''}
      </div>
    `;
  },

  selectQuizOption(index) {
    const q = this.currentLesson.quiz[this.currentQuizIndex];
    if (!q) return;

    // 如果已经回答过了，不能再选
    if (this.quizAnswered[this.currentQuizIndex]) return;

    this.quizSelected = index;
    const correct = index === q.answer;
    this.quizAnswered[this.currentQuizIndex] = { correct, expl: q.expl };

    // 更新 UI
    document.querySelectorAll('.quiz-option').forEach((el, i) => {
      el.classList.add('disabled');
      if (i === q.answer) el.classList.add('correct');
      else if (i === index && !correct) el.classList.add('wrong');
    });

    // 显示反馈
    const feedbackEl = document.querySelector('.quiz-feedback');
    if (feedbackEl) {
      feedbackEl.style.display = 'block';
      feedbackEl.textContent = (correct ? '✅ 正确！' : '❌ 答错了 — ') + q.expl;
      feedbackEl.className = 'quiz-feedback show ' + (correct ? 'correct' : 'wrong');
    }

    // 计分
    if (correct && !this.quizScore) this.quizScore = 0;
    if (correct) this.quizScore++;
  },

  nextQuiz() {
    this.currentQuizIndex++;
    this.quizSelected = null;
    if (this.currentQuizIndex < this.currentLesson.quiz.length) {
      this.renderQuiz();
    } else {
      this.showQuizResult();
    }
  },

  showQuizResult() {
    const quiz = this.currentLesson.quiz;
    const score = this.quizScore || 0;
    const percent = Math.round(score / quiz.length * 100);
    const passed = percent >= 60;

    const container = document.getElementById('quizContainer');
    container.innerHTML = `
      <div class="quiz-result">
        <div class="quiz-score-big">${score}/${quiz.length}</div>
        <div class="quiz-result-text">
          你答对了 ${percent}% 的题目
          ${passed ? ' 🎉 表现不错！' : ' 继续加油！'}
        </div>
        <div style="display: flex; justify-content: center; gap: 12px;">
          <button class="btn btn-ghost" onclick="App.openLesson(${this.currentLessonId})">重做测验</button>
          ${passed ?
            `<button class="btn btn-primary" onclick="App.completeLesson()">
              ✓ 完成本关
            </button>` :
            `<button class="btn btn-ghost" onclick="App.switchTab('learn')">回去复习理论</button>`
          }
        </div>
      </div>
    `;
  },

  completeLesson() {
    const id = this.currentLessonId;
    const lesson = this.currentLesson;

    if (!this.progress.completed.includes(id)) {
      this.progress.completed.push(id);
      this.progress.xp += lesson.reward;
      this.saveProgress();
      this.renderStats();

      this.showModal({
        title: `关卡完成！`,
        desc: `${lesson.title}\n\n🎁 获得 +${lesson.reward} XP`,
        onClose: () => this.goHome()
      });
    } else {
      this.goHome();
    }
  },

  // ========= 模拟器 =========
  renderSimulator() {
    const sim = this.currentLesson?.simulator;
    const container = document.getElementById('simContainer');
    if (!sim) {
      container.innerHTML = '<div class="sim-hint">本关暂无模拟练习。</div>';
      return;
    }

    // 先渲染任务信息
    container.innerHTML = `
      <div class="sim-task">
        <div class="sim-task-title">🛠 实操：${sim.title}</div>
        <div class="sim-task-desc">${sim.task}</div>
        ${sim.required ? `
        <div class="sim-task-checks">
          ${sim.required.map((r, i) => `
            <div class="sim-check-item" id="check-${i}">
              <span class="sim-check-icon">○</span>
              <span>需要 ${r.label || r.type} × ${r.count}</span>
            </div>
          `).join('')}
        </div>
        ` : ''}
      </div>

      <div class="sim-layout">
        <!-- 左侧工具栏 -->
        <div class="sim-sidebar">
          <h4>📦 可用元件</h4>
          <div class="comp-list" id="simCompList"></div>
        </div>

        <!-- 画布 -->
        <div class="sim-canvas-wrap" style="height: 480px;">
          <div class="sim-canvas-header">
            <span>PCB 画布</span>
            <div class="sim-tools">
              <button class="sim-tool active" data-tool="select" title="选择/拖拽">▸</button>
              <button class="sim-tool" data-tool="erase" title="删除">🗑</button>
              <button class="sim-tool" data-tool="pour" title="铺地">⊞</button>
            </div>
          </div>
          <div id="simCanvasArea" style="width:100%;height:100%;"></div>
        </div>

        <!-- 右侧 -->
        <div class="sim-sidebar right">
          <h4>💡 提示</h4>
          <div class="sim-hint">${sim.hint || '拖拽左侧元件到画布上放置'}</div>
          <div class="sim-actions">
            <button class="btn btn-sm btn-ghost" onclick="App.runSimChecks()">🔍 检查</button>
            <button class="btn btn-sm btn-ghost" onclick="App.simRun.clear()">↻ 清空画布</button>
            <button class="btn btn-sm btn-ghost" onclick="App.simRun.loadScenario('${sim.type}')">📥 加载示例</button>
          </div>
          <div class="sim-object-info" id="simInfo"></div>
        </div>
      </div>
    `;

    // 元件列表
    const compList = document.getElementById('simCompList');
    if (sim.components) {
      sim.components.forEach(type => {
        const ct = PCB_Simulator.compTypes[type];
        if (!ct) return;
        const item = document.createElement('div');
        item.className = 'comp-item';
        item.draggable = true;
        item.dataset.type = type;
        item.innerHTML = `
          <span class="comp-icon">${this.getCompIcon(type)}</span>
          <span class="comp-name">${ct.name}</span>
        `;
        item.addEventListener('dragstart', (e) => {
          e.dataTransfer.setData('compType', type);
        });
        item.addEventListener('dblclick', () => {
          // 双击放到画布中心
          if (this.simRun) {
            this.simRun.placeComponent(type, 400, 250);
          }
        });
        compList.appendChild(item);
      });
    }

    // 初始化模拟器
    setTimeout(() => {
      if (window.PCB_Simulator) {
        this.simRun = Object.create(PCB_Simulator);
        this.simRun.init(document.getElementById('simCanvasArea'), {
          width: 800, height: 480
        });

        // 拖放
        const canvasEl = this.simRun.canvas;
        canvasEl.addEventListener('dragover', (e) => e.preventDefault());
        canvasEl.addEventListener('drop', (e) => {
          e.preventDefault();
          const type = e.dataTransfer.getData('compType');
          if (type && this.simRun) {
            const rect = canvasEl.getBoundingClientRect();
            const x = (e.clientX - rect.left) * (canvasEl.width / rect.width);
            const y = (e.clientY - rect.top) * (canvasEl.height / rect.height);
            this.simRun.placeComponent(type, x, y);
          }
        });

        // 工具切换
        document.querySelectorAll('.sim-tool').forEach(btn => {
          btn.addEventListener('click', () => {
            document.querySelectorAll('.sim-tool').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
          });
        });
      }
    }, 50);
  },

  getCompIcon(type) {
    const icons = {
      resistor: '⊨', capacitor: '⊤', ic: '▦',
      battery: '⎓', led: '●', crystal: '◆',
      connector: '▤', regulator: '▢', mcu: '◈', usb: '≡'
    };
    return icons[type] || '□';
  },

  runSimChecks() {
    if (!this.simRun || !this.currentLesson?.simulator) return;
    const sim = this.currentLesson.simulator;
    const checks = sim.required || [];
    const results = this.simRun.runChecks();

    let allPass = true;
    checks.forEach((req, i) => {
      const have = results.components[req.type] || 0;
      const pass = have >= req.count;
      if (!pass) allPass = false;
      const el = document.getElementById('check-' + i);
      if (el) {
        el.classList.toggle('done', pass);
        el.querySelector('.sim-check-icon').textContent = pass ? '✓' : '○';
        el.querySelector('span').textContent =
          `${req.label || req.type}：需要 ${req.count}，已有 ${have}`;
      }
    });

    // 还检查是否都在板框内
    const outOfBounds = results.issues;
    if (outOfBounds.length > 0) {
      allPass = false;
      alert('❌ 发现问题：\n' + outOfBounds.join('\n'));
    }

    if (allPass && checks.length > 0) {
      this.showModal({
        title: '✓ 检查通过！',
        desc: '所有元件都已正确放置。',
        onClose: () => {
          if (confirm('要不要标记本关完成？')) {
            this.completeLesson();
          }
        }
      });
    } else if (checks.length > 0) {
      if (confirm('检查未通过，继续调整？')) {
        // 继续调整
      }
    } else {
      alert('元件统计：' + JSON.stringify(results.components));
    }
  },

  // ========= 元器件手册 =========
  renderReference() {
    const grid = document.getElementById('refGrid');
    grid.innerHTML = '';

    PCB_DATA.COMPONENTS.forEach(comp => {
      const card = document.createElement('div');
      card.className = 'ref-card';
      card.innerHTML = `
        <div class="ref-card-header">
          <div class="ref-card-icon">${comp.icon}</div>
          <div>
            <div class="ref-card-title">${comp.ref} · ${comp.name}</div>
            <div class="ref-card-sub">${comp.desc}</div>
          </div>
        </div>
        <div class="ref-card-body">
          ${comp.params.map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join('')}
        </div>
      `;
      grid.appendChild(card);
    });
  },

  // ========= 模态框 =========
  showModal({ title, desc, onClose }) {
    document.getElementById('achieveTitle').textContent = title;
    document.getElementById('achieveDesc').textContent = desc;
    const modal = document.getElementById('modalAchieve');
    modal.classList.remove('hidden');
    this._modalClose = onClose;
  },

  closeModal() {
    const modal = document.getElementById('modalAchieve');
    modal.classList.add('hidden');
    if (this._modalClose) this._modalClose();
    this._modalClose = null;
  },

  showTerminal(text, callback) {
    const overlay = document.getElementById('terminalOverlay');
    const tEl = document.getElementById('terminalText');
    overlay.classList.remove('hidden');
    tEl.textContent = '';

    let i = 0;
    const timer = setInterval(() => {
      tEl.textContent += text[i++];
      if (i >= text.length) {
        clearInterval(timer);
        setTimeout(() => {
          overlay.classList.add('hidden');
          if (callback) callback();
        }, 800);
      }
    }, 30);
  },

  // ========= 其他 =========
  resumeLevel() {
    // 找下一个未完成的
    const completed = this.progress.completed;
    for (let i = 1; i <= 12; i++) {
      if (!completed.includes(i)) {
        // 但前一关必须完成才能进
        if (i === 1 || completed.includes(i - 1)) {
          this.openLesson(i);
          return;
        }
      }
    }
    // 全部完成，去第1关
    this.openLesson(1);
  },

  resetProgress() {
    if (!confirm('确定要重置所有进度吗？此操作不可撤销。')) return;
    this.progress = { completed: [], learned: [], quizzed: [], xp: 0, startedAt: Date.now() };
    this.saveProgress();
    this.renderStats();
    this.renderPhaseGroups();
  }
};

// 启动
document.addEventListener('DOMContentLoaded', () => App.init());
