const state = {
  canvases: [],
  currentCanvas: null,
  snapshots: 0,
  wrongQuestions: [],
  pomodoro: {
    mode: 'focus',
    focus: 25,
    rest: 5,
    remaining: 25 * 60,
    running: false,
    timer: null,
    count: 0,
    minutes: 0,
    forest: 0,
  },
};

const el = {};

document.addEventListener('DOMContentLoaded', () => {
  cacheElements();
  bindEvents();
  renderCanvasList();
  if (state.canvases.length) {
    selectCanvas(state.currentCanvas || state.canvases[0].id);
  } else {
    renderEmptyCanvasState();
  }
  updateTopStats();
  renderForest();
});

function cacheElements() {
  el.canvasList = document.getElementById('canvasList');
  el.canvasCount = document.getElementById('canvasCount');
  el.canvasTitle = document.getElementById('canvasTitle');
  el.canvasSubtitle = document.getElementById('canvasSubtitle');
  el.canvasTags = document.getElementById('canvasTags');
  el.blockCount = document.getElementById('blockCount');
  el.progressCount = document.getElementById('progressCount');
  el.snapshotCount = document.getElementById('snapshotCount');
  el.outlineList = document.getElementById('outlineList');
  el.questionList = document.getElementById('questionList');
  el.canvasEditor = document.getElementById('canvasEditor');
  el.blockTitle = document.getElementById('blockTitle');
  el.addBlock = document.getElementById('addBlock');
  el.clearSelection = document.getElementById('clearSelection');
  el.chatInput = document.getElementById('chatInput');
  el.chatOutput = document.getElementById('chatOutput');
  el.chatSend = document.getElementById('chatSend');
  el.readingInput = document.getElementById('readingInput');
  el.readingOutput = document.getElementById('readingOutput');
  el.readingRun = document.getElementById('readingRun');
  el.paperInput = document.getElementById('paperInput');
  el.paperOutput = document.getElementById('paperOutput');
  el.paperRun = document.getElementById('paperRun');
  el.solverInput = document.getElementById('solverInput');
  el.solverOutput = document.getElementById('solverOutput');
  el.solverRun = document.getElementById('solverRun');
  el.writingInput = document.getElementById('writingInput');
  el.writingOutput = document.getElementById('writingOutput');
  el.writingRun = document.getElementById('writingRun');
  el.generateOutline = document.getElementById('generateOutline');
  el.snapshotBtn = document.getElementById('snapshotBtn');
  el.newCanvasBtn = document.getElementById('newCanvasBtn');
  el.topFocus = document.getElementById('topFocus');
  el.topForest = document.getElementById('topForest');
  el.wrongRadar = document.getElementById('wrongRadar');
  el.gotoWrong = document.getElementById('gotoWrong');

  // Modules
  el.sq3rInput = document.getElementById('sq3rInput');
  el.sq3rSurvey = document.getElementById('sq3rSurvey');
  el.sq3rQuestions = document.getElementById('sq3rQuestions');
  el.sq3rRecite = document.getElementById('sq3rRecite');
  el.sq3rReview = document.getElementById('sq3rReview');
  el.sq3rRun = document.getElementById('sq3rRun');

  el.paperModuleInput = document.getElementById('paperModuleInput');
  el.paperModuleOutput = document.getElementById('paperModuleOutput');
  el.paperModuleRun = document.getElementById('paperModuleRun');

  el.quoteTopic = document.getElementById('quoteTopic');
  el.quoteStyle = document.getElementById('quoteStyle');
  el.quoteRun = document.getElementById('quoteRun');
  el.quoteOutput = document.getElementById('quoteOutput');

  el.solveInput = document.getElementById('solveInput');
  el.solveOutput = document.getElementById('solveOutput');
  el.solveRun = document.getElementById('solveRun');

  el.pomoStart = document.getElementById('pomoStart');
  el.pomoFocus = document.getElementById('pomoFocus');
  el.pomoBreak = document.getElementById('pomoBreak');
  el.pomoTimer = document.getElementById('pomoTimer');
  el.pomoCount = document.getElementById('pomoCount');
  el.pomoMinutes = document.getElementById('pomoMinutes');
  el.pomoForest = document.getElementById('pomoForest');
  el.forestView = document.getElementById('forestView');
  el.floatingPomo = document.getElementById('floatingPomo');
  el.floatingTimer = document.getElementById('floatingTimer');
  el.floatingToggle = document.getElementById('floatingToggle');

  el.relaxInput = document.getElementById('relaxInput');
  el.relaxOutput = document.getElementById('relaxOutput');
  el.relaxRun = document.getElementById('relaxRun');

  el.wrongQuestion = document.getElementById('wrongQuestion');
  el.wrongType = document.getElementById('wrongType');
  el.wrongSubject = document.getElementById('wrongSubject');
  el.wrongAdd = document.getElementById('wrongAdd');
  el.wrongOutput = document.getElementById('wrongOutput');

  el.researchInput = document.getElementById('researchInput');
  el.researchAngle = document.getElementById('researchAngle');
  el.researchRun = document.getElementById('researchRun');
  el.researchOutput = document.getElementById('researchOutput');

  el.noteInput = document.getElementById('noteInput');
  el.noteKey = document.getElementById('noteKey');
  el.noteNotes = document.getElementById('noteNotes');
  el.noteCues = document.getElementById('noteCues');
  el.noteSummary = document.getElementById('noteSummary');
  el.noteRun = document.getElementById('noteRun');

  el.brainstormTopic = document.getElementById('brainstormTopic');
  el.brainstormOutput = document.getElementById('brainstormOutput');
  el.brainstormRun = document.getElementById('brainstormRun');
}

function bindEvents() {
  el.addBlock.addEventListener('click', addBlock);
  el.clearSelection.addEventListener('click', () => window.getSelection().removeAllRanges());
  document.querySelectorAll('.floating-actions button').forEach(btn => {
    btn.addEventListener('click', () => handleSelectionAction(btn.dataset.action));
  });

  el.chatSend.addEventListener('click', () => {
    const content = el.chatInput.value.trim();
    if (!content) return;
    const canvas = getCurrentCanvas();
    if (!canvas) {
      renderAIOutput(el.chatOutput, content, '目前还没有 Canvas，先点击右上角“新建 Canvas”以便读取上下文。');
      return;
    }
    const reply = [
      `已读取「${canvas.title}」的上下文，总结点：${(canvas.blocks[0]?.body || '').slice(0, 24)}...`,
      '我会按你的问题补充或生成内容，必要时可以调出同类模块（解题/读书/论文）。',
    ].join('\n');
    renderAIOutput(el.chatOutput, content, reply);
  });

  el.readingRun.addEventListener('click', () => {
    const text = el.readingInput.value.trim() || sampleText();
    const result = buildSQ3R(text);
    el.readingOutput.innerHTML = renderSQ3RHtml(result);
  });

  el.paperRun.addEventListener('click', () => {
    const text = el.paperInput.value.trim() || 'Transformer enables parallel training by self-attention.';
    el.paperOutput.innerHTML = renderPaperAnalysis(text);
  });

  el.solverRun.addEventListener('click', () => {
    const text = el.solverInput.value.trim() || '求函数 f(x)=x^2+2x+1 在 x=2 处的值，并分析变化率。';
    el.solverOutput.innerHTML = renderSolveGuide(text);
  });

  el.writingRun.addEventListener('click', () => {
    const text = el.writingInput.value.trim() || '这是一篇关于成长的作文开头，请帮我指出不足。';
    el.writingOutput.innerHTML = renderWritingReview(text);
  });

  el.generateOutline.addEventListener('click', rebuildOutline);
  el.snapshotBtn.addEventListener('click', addSnapshot);
  el.newCanvasBtn.addEventListener('click', createCanvas);

  el.sq3rRun.addEventListener('click', () => {
    const text = el.sq3rInput.value.trim() || sampleText();
    const result = buildSQ3R(text);
    fillChipList(el.sq3rSurvey, result.survey);
    fillChipList(el.sq3rQuestions, result.questions);
    fillChipList(el.sq3rRecite, result.recite);
    fillChipList(el.sq3rReview, result.review);
  });

  el.paperModuleRun.addEventListener('click', () => {
    const text = el.paperModuleInput.value.trim() || 'We introduce an efficient vision transformer with sparse attention.';
    el.paperModuleOutput.innerHTML = renderPaperAnalysis(text);
  });

  el.quoteRun.addEventListener('click', runQuoteGenerator);
  el.solveRun.addEventListener('click', () => {
    const text = el.solveInput.value.trim() || '在三角形 ABC 中，已知 AB=AC，求角 B 的大小并证明。';
    el.solveOutput.innerHTML = renderSolveGuide(text);
  });

  el.pomoStart.addEventListener('click', togglePomodoro);
  el.floatingToggle.addEventListener('click', togglePomodoro);

  el.relaxRun.addEventListener('click', () => {
    const text = el.relaxInput.value.trim() || '我对考试有点焦虑，总觉得时间不够。';
    el.relaxOutput.innerHTML = renderRelaxation(text);
  });

  el.wrongAdd.addEventListener('click', addWrongQuestion);
  el.researchRun.addEventListener('click', () => {
    const text = el.researchInput.value.trim() || 'AI 对高中学习的影响';
    el.researchOutput.innerHTML = renderResearch(text, el.researchAngle.value);
  });

  el.noteRun.addEventListener('click', () => {
    const text = el.noteInput.value.trim() || '牛顿第二定律：F=ma。重力加速度。力与运动状态的关系。';
    const notes = buildCornell(text);
    fillChipList(el.noteKey, notes.key);
    fillChipList(el.noteNotes, notes.notes);
    fillChipList(el.noteCues, notes.cues);
    fillChipList(el.noteSummary, [notes.summary]);
  });

  el.brainstormRun.addEventListener('click', () => {
    const topic = el.brainstormTopic.value.trim() || '生成式 AI 在高中教学中的最佳用法？';
    el.brainstormOutput.innerHTML = renderBrainstorm(topic);
  });

  el.gotoWrong.addEventListener('click', () => {
    document.getElementById('wrongModule').scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
}

function renderCanvasList() {
  el.canvasList.innerHTML = '';
  if (!state.canvases.length) {
    const hint = document.createElement('p');
    hint.className = 'empty-hint';
    hint.textContent = '暂无 Canvas，点击“新建 Canvas”开始。';
    el.canvasList.appendChild(hint);
  } else {
    state.canvases.forEach((c) => {
      const item = document.createElement('div');
      item.className = `canvas-item ${c.id === state.currentCanvas ? 'active' : ''}`;
      item.innerHTML = `<p class="name">${c.title}</p><p class="meta">${c.updated} · ${c.tags.join(' / ')}</p>`;
      item.addEventListener('click', () => selectCanvas(c.id));
      el.canvasList.appendChild(item);
    });
  }
  el.canvasCount.textContent = state.canvases.length;
}

function selectCanvas(id) {
  const canvas = state.canvases.find((c) => c.id === id);
  if (!canvas) {
    renderEmptyCanvasState();
    renderCanvasList();
    return;
  }
  state.currentCanvas = canvas.id;
  renderCanvasList();
  el.canvasTitle.textContent = canvas.title;
  el.canvasSubtitle.textContent = `${canvas.type} · ${canvas.updated}`;
  el.canvasTags.innerHTML = '';
  canvas.tags.forEach((t) => {
    const span = document.createElement('span');
    span.className = 'tag';
    span.textContent = t;
    el.canvasTags.appendChild(span);
  });
  el.blockCount.textContent = canvas.blocks.length;
  el.progressCount.textContent = `${canvas.progress}%`;
  el.snapshotCount.textContent = canvas.snapshots + state.snapshots;
  renderOutline();
  renderQuestions();
  renderBlocks();
  updateTopStats();
}

function getCurrentCanvas() {
  return state.canvases.find((c) => c.id === state.currentCanvas);
}

function renderOutline() {
  const canvas = getCurrentCanvas();
  if (!canvas) {
    el.outlineList.innerHTML = '<li class="outline-item empty-hint">暂无大纲内容</li>';
    return;
  }
  el.outlineList.innerHTML = '';
  canvas.outline.forEach((item, idx) => {
    const li = document.createElement('li');
    li.className = 'outline-item';
    li.textContent = `${idx + 1}. ${item}`;
    el.outlineList.appendChild(li);
  });
}

function renderQuestions() {
  const canvas = getCurrentCanvas();
  if (!canvas) {
    el.questionList.innerHTML = '<p class="empty-hint">暂无题目或提问</p>';
    return;
  }
  el.questionList.innerHTML = '';
  canvas.questions.forEach((q) => {
    const card = document.createElement('div');
    card.className = 'question-card';
    card.innerHTML = `<strong>题目/提问</strong><p style="margin:4px 0 0; color:#dce6ff; font-size:13px;">${q}</p>`;
    el.questionList.appendChild(card);
  });
}

function renderBlocks() {
  const canvas = getCurrentCanvas();
  if (!canvas) {
    el.canvasEditor.innerHTML = '<p class="empty-hint">暂无 Block，先新建一个 Canvas。</p>';
    return;
  }
  el.canvasEditor.innerHTML = '';
  canvas.blocks.forEach((b) => {
    const div = document.createElement('div');
    div.className = 'doc-block';
    div.innerHTML = `<p class="block-title">${b.title}</p><p class="block-body">${b.body}</p>`;
    el.canvasEditor.appendChild(div);
  });
}

function renderEmptyCanvasState() {
  state.currentCanvas = null;
  state.snapshots = 0;
  el.canvasTitle.textContent = '请新建 Canvas';
  el.canvasSubtitle.textContent = '点击“新建 Canvas”开始学习项目';
  el.canvasTags.innerHTML = '';
  el.blockCount.textContent = '0';
  el.progressCount.textContent = '0%';
  el.snapshotCount.textContent = '0';
  el.outlineList.innerHTML = '<li class="outline-item empty-hint">暂无大纲内容</li>';
  el.questionList.innerHTML = '<p class="empty-hint">暂无题目或提问</p>';
  el.canvasEditor.innerHTML = '<p class="empty-hint">暂无 Block，先新建 Canvas。</p>';
}

function addBlock() {
  const title = el.blockTitle.value.trim();
  if (!title) return;
  const block = {
    title,
    body: '新建 Block：可以在此添加内容、题目或复述。',
  };
  const canvas = getCurrentCanvas();
  if (!canvas) {
    alert('请先新建 Canvas');
    return;
  }
  canvas.blocks.push(block);
  el.canvasEditor.insertAdjacentHTML(
    'beforeend',
    `<div class="doc-block"><p class="block-title">${block.title}</p><p class="block-body">${block.body}</p></div>`
  );
  el.blockTitle.value = '';
  el.blockCount.textContent = canvas.blocks.length;
}

function handleSelectionAction(action) {
  const selection = window.getSelection();
  if (!selection || selection.toString().trim().length < 2) {
    alert('请先选中文本再执行操作');
    return;
  }
  const text = selection.toString().trim();
  let result = '';
  if (action === 'summary') result = summarizeText(text);
  if (action === 'rewrite') result = rewriteText(text);
  if (action === 'expand') result = expandText(text);
  if (action === 'quiz') result = buildQuiz(text).join('\n');
  renderAIOutput(el.chatOutput, `操作：${action}\n${text}`, result);
}

function summarizeText(text) {
  const sentences = text.replace(/。/g, '。|').split('|').filter(Boolean);
  const take = sentences.slice(0, 2).join('');
  return `摘要：${take}\n关键词：${extractKeywords(text).slice(0, 5).join('、')}`;
}

function rewriteText(text) {
  return text
    .replace(/我们/g, '读者可以')
    .replace(/需要/g, '可以考虑')
    .replace(/应该/g, '更佳的做法是')
    .concat('（重写版，突出行动与理由）');
}

function expandText(text) {
  const extra = '进一步思考：如果将它应用到实际场景，会遇到哪些边界条件？如何验证？';
  return `${text}\n${extra}`;
}

function buildQuiz(text) {
  const keys = extractKeywords(text).slice(0, 4);
  return keys.map((k, i) => `${i + 1}. ${k} 的定义或作用是什么？`);
}

function renderAIOutput(target, ask, reply) {
  const block = document.createElement('div');
  block.innerHTML = `<p style="color:#8ea4c7;">Q: ${ask}</p><p>${reply}</p>`;
  target.prepend(block);
}

function rebuildOutline() {
  const blocks = el.canvasEditor.querySelectorAll('.doc-block .block-title');
  const outline = [];
  blocks.forEach((b) => outline.push(b.textContent));
  const canvas = getCurrentCanvas();
  if (!canvas) {
    alert('请先新建 Canvas');
    return;
  }
  canvas.outline = outline;
  renderOutline();
}

function addSnapshot() {
  const canvas = getCurrentCanvas();
  if (!canvas) {
    alert('请先新建 Canvas');
    return;
  }
  state.snapshots += 1;
  el.snapshotCount.textContent = canvas.snapshots + state.snapshots;
  alert('已生成快照，记录当前 Canvas 状态。');
}

function createCanvas() {
  const name = prompt('新建 Canvas 名称（例如：高数刷题 / 论文速读）');
  if (!name) return;
  const type = prompt('类型（book_notes / paper / subject_learning / essay）', 'book_notes');
  const id = `c${Date.now()}`;
  const canvas = {
    id,
    title: name,
    type: type || 'book_notes',
    updated: '刚刚',
    progress: 0,
    snapshots: 0,
    tags: ['新建', '可自定义'],
    blocks: [{ title: '起步', body: '这是新的 Canvas，可以在这里填写内容。' }],
    outline: ['起步'],
    questions: [],
  };
  state.canvases.push(canvas);
  renderCanvasList();
  selectCanvas(id);
}

function buildSQ3R(text) {
  const keywords = extractKeywords(text).slice(0, 6);
  const sentences = text.replace(/。/g, '。|').split('|').filter(Boolean);
  return {
    survey: [
      `结构主线：${keywords.slice(0, 3).join(' / ')}`,
      `可能的难点：${keywords.slice(3).join(' / ') || '待标记'}`,
    ],
    questions: [
      `作者想解决什么问题？`,
      `核心概念 "${keywords[0] || '概念'}" 的定义是什么？`,
      `有无反例或局限？`,
    ],
    recite: sentences.slice(0, 3).map((s, i) => `复述 ${i + 1}：${s.trim()}`),
    review: [
      `总结：${sentences[0] || '梳理主线'}`,
      `行动：写下 3 个可应用场景，做一次费曼讲解。`,
    ],
  };
}

function renderSQ3RHtml(data) {
  return `
    <p><strong>Survey</strong>：${data.survey.join('； ')}</p>
    <p><strong>Question</strong>：${data.questions.join('； ')}</p>
    <p><strong>Recite</strong>：${data.recite.join('； ')}</p>
    <p><strong>Review</strong>：${data.review.join('； ')}</p>
  `;
}

function extractKeywords(text) {
  const stop = ['的', '了', '和', '与', '及', '在', '是', '为', '并', '对', '让'];
  const words = text
    .replace(/[^\u4e00-\u9fa5a-zA-Z0-9]/g, ' ')
    .split(/\s+/)
    .filter((w) => w && w.length > 1 && !stop.includes(w));
  const freq = {};
  words.forEach((w) => (freq[w] = (freq[w] || 0) + 1));
  return Object.entries(freq)
    .sort((a, b) => b[1] - a[1])
    .map(([w]) => w);
}

function renderPaperAnalysis(text) {
  const keywords = extractKeywords(text);
  return `
    <p><strong>精准翻译</strong>：${text}</p>
    <p><strong>逻辑链</strong>：背景 → 缺口（${keywords[0] || '研究问题'}）→ 方法（${keywords[1] || '提出方法'}）→ 数据/实验 → 结论</p>
    <p><strong>公式/算法解释</strong>：如果出现公式，描述变量含义、输入输出和适用场景。</p>
    <p><strong>局限性</strong>：数据分布、泛化、计算成本、可解释性。</p>
    <p><strong>未来研究</strong>：更大规模数据、跨模态、降低推理成本。</p>
  `;
}

function runQuoteGenerator() {
  const topic = el.quoteTopic.value;
  const style = el.quoteStyle.value;
  const templates = [
    `【${style}】${topic}像清晨的第一束光，温柔却足以照亮整个白天。`,
    `【${style}】当我们谈论${topic}，其实是在谈论我们愿意为之改变的尺度。`,
    `【${style}】真正的${topic}不是喧哗，而是沉静后的坚定。`,
    `【${style}】把${topic}写进日程，更要写进每一次选择。`,
    `【${style}】如果要寻找${topic}的比喻，我会想到河流：折返、绕路，却始终向海。`,
    `【${style}】当别人给出答案，${topic}提醒我们先问为什么。`,
    `【${style}】${topic}的意义不在远方，而在此刻的举手投足。`,
    `【${style}】把疑问写在纸上，把勇气写在脚下。`,
    `【${style}】与其等待灵感，不如让行动把${topic}的火点燃。`,
    `【${style}】最好的${topic}是让人想起自己的可能性。`,
  ];
  fillChipList(el.quoteOutput, templates);
}

function renderSolveGuide(text) {
  const steps = [
    '识别题型：方程/几何/计数/概率/物理公式？',
    '已知条件：列出符号、单位、隐含限制。',
    '求解目标：变量是什么，单位是什么，是否需要证明。',
    '方法路径：画图/列方程/构造辅助线/代入极端值。',
    '自检：单位一致、边界条件、是否有更简洁解法。',
  ];
  const similar = buildSimilarQuestions(text);
  return `
    <p><strong>引导拆题</strong></p>
    <ul>${steps.map((s) => `<li>${s}</li>`).join('')}</ul>
    <p><strong>你可能踩的坑</strong>：概念混淆、公式套错、单位遗漏、跳步推理。</p>
    <p><strong>同类题</strong></p>
    <ol>${similar.map((s) => `<li>${s}</li>`).join('')}</ol>
  `;
}

function buildSimilarQuestions(text) {
  const keywords = extractKeywords(text);
  const base = keywords[0] || '本题';
  return [
    `${base} 的逆向变形：把结果条件改为已知，要求构造。`,
    `同类型但增加干扰项，检验概念是否稳固。`,
    `把${base}改成极端参数，观察是否仍然成立。`,
  ];
}

function renderWritingReview(text) {
  return `
    <p><strong>总评</strong>：立意清晰，可强化叙事张力。</p>
    <p><strong>亮点</strong>：比喻生动，情绪真诚。</p>
    <p><strong>不足</strong>：段落过长，论点重复，缺少例证。</p>
    <p><strong>修改建议</strong>：每段只保留一个主旨句，补充事实或数据作为支撑，调整节奏。</p>
    <p><strong>可替换表达</strong>：${text.slice(0, 16)}… → 试试用对比句开头，突出冲突感。</p>
  `;
}

function togglePomodoro() {
  const focus = parseInt(el.pomoFocus.value, 10) || 25;
  const rest = parseInt(el.pomoBreak.value, 10) || 5;
  state.pomodoro.focus = focus;
  state.pomodoro.rest = rest;

  if (state.pomodoro.running) {
    clearInterval(state.pomodoro.timer);
    state.pomodoro.running = false;
    el.pomoStart.textContent = '继续';
    el.floatingToggle.textContent = '继续';
    return;
  }

  if (!state.pomodoro.remaining || state.pomodoro.remaining <= 0) {
    state.pomodoro.mode = 'focus';
    state.pomodoro.remaining = focus * 60;
  }

  state.pomodoro.running = true;
  el.pomoStart.textContent = '暂停';
  el.floatingToggle.textContent = '暂停';
  state.pomodoro.timer = setInterval(() => {
    state.pomodoro.remaining -= 1;
    if (state.pomodoro.remaining <= 0) {
      clearInterval(state.pomodoro.timer);
      state.pomodoro.running = false;
      if (state.pomodoro.mode === 'focus') {
        state.pomodoro.count += 1;
        state.pomodoro.minutes += focus;
        state.pomodoro.forest += 1;
        state.pomodoro.mode = 'rest';
        state.pomodoro.remaining = rest * 60;
        alert('专注完成！休息一下，再出发。');
      } else {
        state.pomodoro.mode = 'focus';
        state.pomodoro.remaining = focus * 60;
        alert('休息结束，开始新的番茄。');
      }
      renderForest();
      updatePomodoroUI();
      return;
    }
    updatePomodoroUI();
  }, 1000);
}

function updatePomodoroUI() {
  const { remaining, mode } = state.pomodoro;
  el.pomoTimer.textContent = formatTime(remaining);
  el.floatingTimer.textContent = `${mode === 'focus' ? '专注' : '休息'} ${formatTime(remaining)}`;
  el.pomoCount.textContent = state.pomodoro.count;
  el.pomoMinutes.textContent = `${state.pomodoro.minutes} 分`;
  el.pomoForest.textContent = state.pomodoro.forest;
  el.topFocus.textContent = `${state.pomodoro.minutes} 分钟`;
  el.topForest.textContent = `${state.pomodoro.forest} 棵`;
}

function formatTime(sec) {
  const m = Math.floor(sec / 60)
    .toString()
    .padStart(2, '0');
  const s = Math.floor(sec % 60)
    .toString()
    .padStart(2, '0');
  return `${m}:${s}`;
}

function renderForest() {
  el.forestView.innerHTML = '';
  const count = state.pomodoro.forest || 3;
  for (let i = 0; i < count; i += 1) {
    const tree = document.createElement('div');
    tree.className = 'tree';
    el.forestView.appendChild(tree);
  }
  el.topForest.textContent = `${state.pomodoro.forest} 棵`;
}

function renderRelaxation(text) {
  const mood = detectMood(text);
  const plan = [
    '4-7-8 呼吸：吸气 4 秒，屏息 7 秒，呼气 8 秒，循环 3 次。',
    '写下今天最小可完成的一步，并只做这一件事。',
    '设置 10 分钟无打扰计时，结束后再决定是否继续。',
  ];
  return `
    <p><strong>情绪识别</strong>：${mood}</p>
    <p><strong>分解压力</strong>：把大任务拆成 2~3 个最小步骤，先行动再评价。</p>
    <p><strong>陪伴</strong>：${plan.join('； ')}</p>
  `;
}

function detectMood(text) {
  if (text.includes('焦虑')) return '焦虑：担心结果，可先界定可控与不可控。';
  if (text.includes('疲惫') || text.includes('累')) return '疲惫：需要短暂休息与补水。';
  if (text.includes('拖延')) return '拖延：用 10 分钟起步任务打破惯性。';
  return '平静：保持节奏，轻量输出。';
}

function addWrongQuestion() {
  const q = el.wrongQuestion.value.trim();
  if (!q) return;
  const type = el.wrongType.value;
  const subject = el.wrongSubject.value;
  const entry = {
    q,
    type,
    subject,
    analysis: buildWrongAnalysis(type),
  };
  state.wrongQuestions.unshift(entry);
  el.wrongQuestion.value = '';
  renderWrongList();
  updateWrongRadar();
}

function buildWrongAnalysis(type) {
  const map = {
    概念: '概念未对齐，建议重写定义并找 2 个反例。',
    计算: '计算细节易错，检查单位、符号与中间结果。',
    粗心: '漏看条件或步骤跳跃，建议列出检验清单。',
    逻辑: '推理链断裂，补齐因果或图示。',
  };
  return map[type] || '需要复盘错误原因。';
}

function renderWrongList() {
  el.wrongOutput.innerHTML = state.wrongQuestions
    .map(
      (w) => `
      <div class="doc-block">
        <p class="block-title">${w.subject} · ${w.type}</p>
        <p class="block-body">${w.q}</p>
        <p class="block-body" style="color:#8ea4c7;">错因：${w.analysis}</p>
      </div>
    `
    )
    .join('');
}

function updateWrongRadar() {
  const counts = { concept: 0, calc: 0, careless: 0, logic: 0 };
  state.wrongQuestions.forEach((w) => {
    if (w.type === '概念') counts.concept += 1;
    if (w.type === '计算') counts.calc += 1;
    if (w.type === '粗心') counts.careless += 1;
    if (w.type === '逻辑') counts.logic += 1;
  });
  el.wrongRadar.querySelector('[data-kind="concept"]').textContent = counts.concept;
  el.wrongRadar.querySelector('[data-kind="calc"]').textContent = counts.calc;
  el.wrongRadar.querySelector('[data-kind="careless"]').textContent = counts.careless;
  el.wrongRadar.querySelector('[data-kind="logic"]').textContent = counts.logic;
}

function renderResearch(text, angle) {
  const base = extractKeywords(text).slice(0, 3).join(' / ') || text;
  const cites = [
    `张三, 2024, 对 ${base} 的背景综述, 学习研究.`,
    `Lee et al., 2023, Case study on ${base}, EduTech Journal.`,
    `Wang, 2025, Future trend of ${base}, Learning Analytics.`,
  ];
  return `
    <p><strong>检索角度</strong>：${angle}</p>
    <p><strong>摘要</strong>：围绕 ${base} 提炼 3 个可引用观点，聚焦方法、应用、影响。</p>
    <p><strong>引用格式</strong></p>
    <ul>${cites.map((c) => `<li>${c}</li>`).join('')}</ul>
  `;
}

function buildCornell(text) {
  const parts = text.split(/。|\.|；/).filter(Boolean);
  const key = parts.slice(0, 3).map((p) => p.trim());
  const notes = parts.slice(3, 8).map((p) => p.trim());
  const cues = key.map((k, i) => `如何用一句话教会五年级学生：${k || '概念'}`);
  const summary = `总结：${key.join('； ')}。下一步用费曼方法复述并生成练习。`;
  return { key, notes, cues, summary };
}

function renderBrainstorm(topic) {
  const corners = [
    { role: '支持派', angle: '强调收益与落地', color: '#0a84ff' },
    { role: '怀疑派', angle: '质疑风险与成本', color: '#ff9f0a' },
    { role: '务实派', angle: '聚焦执行与评估', color: '#34c759' },
    { role: '远见派', angle: '提出未来扩展', color: '#af52de' },
  ];
  const bullets = (role) => [
    `${role}：围绕「${topic}」给出核心观点`,
    `${role}：指出关键假设或边界条件`,
    `${role}：提出下一步行动或验证方式`,
  ];
  const summary = `共识：围绕「${topic}」先做小范围试点，明确收益与安全边界，再逐步扩展。`;
  return `
    <p class="label" style="color:${corners[0].color}; margin-top:0;">话题：${topic}</p>
    <div class="brain-grid">
      ${corners
        .map(
          (c) => `
        <div class="brain-card">
          <p class="module-title" style="color:${c.color}; margin:0 0 4px;">${c.role}</p>
          <p class="module-sub" style="margin:0 0 6px;">${c.angle}</p>
          <ul>${bullets(c.role).map((b) => `<li>${b}</li>`).join('')}</ul>
        </div>`
        )
        .join('')}
    </div>
    <p class="label" style="margin-top:8px;">主持人总结</p>
    <p class="doc-block" style="margin:0; background:var(--panel-3); border:1px solid var(--border);">${summary}</p>
  `;
}

function updateTopStats() {
  el.topFocus.textContent = `${state.pomodoro.minutes} 分钟`;
  el.topForest.textContent = `${state.pomodoro.forest} 棵`;
}

function sampleText() {
  return '刻意练习强调主动设定挑战性目标，在反馈中不断迭代。相比机械重复，刻意练习要求对薄弱点进行拆解、衡量和追踪。';
}

function fillChipList(container, items) {
  container.innerHTML = '';
  items.forEach((i) => {
    const chip = document.createElement('span');
    chip.className = 'chip';
    chip.textContent = i;
    container.appendChild(chip);
  });
}
