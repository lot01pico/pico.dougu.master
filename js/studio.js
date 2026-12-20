/* =========================================================
   Code & File Studio + Mini Game Arcade (Dougubako.MASTER 共通)
   ========================================================= */

// 2. CODE & FILE STUDIO
(function initEditorStudio() {
  const TEMPLATES = {
    html: `<!DOCTYPE html>\n<html lang="ja">\n<head>\n  <meta charset="UTF-8">\n  <link rel="stylesheet" href="style.css">\n</head>\n<body>\n  <div class="box">\n    <h1>Hello Dougubako.MASTER!</h1>\n    <button id="btn">クリックしてテスト</button>\n    <p id="out"></p>\n  </div>\n  <script src="script.js"></script>\n</body>\n</html>`,
    css: `body {\n  font-family: sans-serif;\n  display: grid;\n  place-items: center;\n  min-height: 90vh;\n  background: #f8fafc;\n}\n.box {\n  background: #fff;\n  padding: 24px;\n  border-radius: 12px;\n  box-shadow: 0 8px 20px rgba(0,0,0,0.08);\n  text-align: center;\n}\nbutton {\n  padding: 8px 16px;\n  background: #3b82f6;\n  color: #fff;\n  border: none;\n  border-radius: 6px;\n  cursor: pointer;\n}`,
    js: `console.log("script.js が読み込まれました");\nconst btn = document.getElementById("btn");\nif (btn) {\n  btn.addEventListener("click", () => {\n    const now = new Date().toLocaleTimeString();\n    document.getElementById("out").textContent = "実行時刻: " + now;\n    console.log("Button clicked at", now);\n  });\n}`,
    py: `def greet(name: str) -> str:\n    return f"Hello, {name}!"\n\nif __name__ == "__main__":\n    for i in range(3):\n        print(i, greet("Dougubako.MASTER"))`,
    cpp: `#include <iostream>\n#include <vector>\n\nint main() {\n    std::vector<int> nums = {1, 2, 3, 4, 5};\n    for (int n : nums) {\n        std::cout << "Value: " << n << std::endl;\n    }\n    return 0;\n}`,
    txt: `テキストファイルサンプル\n作成日: ${new Date().toLocaleDateString()}`,
    json: `{\n  "app": "Dougubako.MASTER",\n  "version": "1.0.0"\n}`
  };

  const FILES_KEY = 'dougubako_master_files';
  let files = JSON.parse(localStorage.getItem(FILES_KEY) || 'null') || [
    { id: 'f1', name: 'index.html', content: TEMPLATES.html },
    { id: 'f2', name: 'style.css', content: TEMPLATES.css },
    { id: 'f3', name: 'script.js', content: TEMPLATES.js },
    { id: 'f4', name: 'main.py', content: TEMPLATES.py },
    { id: 'f5', name: 'main.cpp', content: TEMPLATES.cpp }
  ];
  let activeId = files[0]?.id || null;
  let consoleCount = 0;

  const listEl = document.getElementById('ed-file-list');
  const nameIn = document.getElementById('ed-filename');
  const codeIn = document.getElementById('ed-code');
  const statsEl = document.getElementById('ed-stats');
  const iframe = document.getElementById('ed-iframe');
  const logBox = document.getElementById('ed-console-log');
  const logCnt = document.getElementById('ed-console-count');

  function saveFiles() { localStorage.setItem(FILES_KEY, JSON.stringify(files)); }
  function currentFile() { return files.find(f => f.id === activeId); }

  function renderFileList() {
    listEl.innerHTML = '';
    files.forEach(f => {
      const li = document.createElement('li');
      li.className = f.id === activeId ? 'active' : '';
      li.innerHTML = `<span>📄 ${f.name}</span>`;
      li.addEventListener('click', () => { activeId = f.id; loadActiveFile(); });
      listEl.appendChild(li);
    });
  }

  function updateStats() {
    const v = codeIn.value;
    statsEl.textContent = `${v.split('\n').length} 行 / ${v.length} 文字`;
  }

  function loadActiveFile() {
    const f = currentFile();
    if (!f) { nameIn.value = ''; codeIn.value = ''; return; }
    nameIn.value = f.name;
    codeIn.value = f.content;
    updateStats();
    renderFileList();
  }

  function appendLog(type, args) {
    consoleCount++;
    logCnt.textContent = consoleCount;
    const div = document.createElement('div');
    div.className = type === 'error' ? 'log-err' : type === 'warn' ? 'log-warn' : '';
    div.textContent = `[${type.toUpperCase()}] ` + args.join(' ');
    logBox.appendChild(div);
    logBox.scrollTop = logBox.scrollHeight;
  }

  window.addEventListener('message', e => {
    if (e.data && e.data.__dougubako_console) appendLog(e.data.level, e.data.args);
  });

  const HOOK_SCRIPT = `<script>
    (function(){
      const send = (level, args) => parent.postMessage({
        __dougubako_console: true, level,
        args: Array.from(args).map(a => typeof a === 'object' ? JSON.stringify(a) : String(a))
      }, '*');
      ['log','warn','error'].forEach(lv => {
        const orig = console[lv];
        console[lv] = function(){ send(lv, arguments); orig.apply(console, arguments); };
      });
      window.addEventListener('error', e => send('error', [e.message]));
    })();
  <\/script>`;

  function runCode() {
    const f = currentFile();
    if (!f) return;
    const ext = f.name.split('.').pop().toLowerCase();

    if (ext === 'html' || ext === 'htm') {
      let html = f.content;
      html = html.replace(/<link[^>]+href=["']([^"']+)["'][^>]*>/gi, (m, href) => {
        const target = files.find(x => x.name === href);
        return target ? `<style>\n${target.content}\n</style>` : m;
      });
      html = html.replace(/<script[^>]+src=["']([^"']+)["'][^>]*><\/script>/gi, (m, src) => {
        const target = files.find(x => x.name === src);
        return target ? `<script>\n${target.content}\n<\/script>` : m;
      });
      iframe.srcdoc = HOOK_SCRIPT + html;
    } else if (ext === 'js') {
      iframe.srcdoc = `${HOOK_SCRIPT}<body style="font-family:sans-serif;padding:12px;"><small>JSを実行しました（コンソールタブを確認）</small><script>\n${f.content}\n<\/script></body>`;
    } else if (ext === 'css') {
      const htmlFile = files.find(x => x.name.endsWith('.html'));
      if (htmlFile) {
        const html = htmlFile.content.replace(/<link[^>]+href=["'][^"']+["'][^>]*>/gi, `<style>\n${f.content}\n</style>`);
        iframe.srcdoc = HOOK_SCRIPT + html;
      } else {
        iframe.srcdoc = `<style>${f.content}</style><body><h1>CSS Preview</h1><div class="box">サンプル</div></body>`;
      }
    } else {
      iframe.srcdoc = `<body style="font-family:sans-serif;padding:20px;"><h3>.${ext} ファイル</h3><p>ブラウザ直接実行は HTML / CSS / JS に対応しています。「ファイル保存」からダウンロードできます。</p><pre style="background:#f1f5f9;padding:12px;border-radius:8px;overflow:auto;">${f.content.replace(/</g,'&lt;')}</pre></body>`;
    }
  }

  let autoTimer;
  codeIn.addEventListener('input', () => {
    const f = currentFile();
    if (!f) return;
    f.content = codeIn.value;
    saveFiles();
    updateStats();
    if (document.getElementById('ed-autorun').checked) {
      clearTimeout(autoTimer);
      autoTimer = setTimeout(runCode, 400);
    }
  });

  codeIn.addEventListener('keydown', e => {
    if (e.key === 'Tab') {
      e.preventDefault();
      const s = codeIn.selectionStart, end = codeIn.selectionEnd;
      codeIn.value = codeIn.value.substring(0, s) + '  ' + codeIn.value.substring(end);
      codeIn.selectionStart = codeIn.selectionEnd = s + 2;
      codeIn.dispatchEvent(new Event('input'));
    }
  });

  nameIn.addEventListener('change', () => {
    const f = currentFile();
    if (!f || !nameIn.value.trim()) return;
    f.name = nameIn.value.trim();
    saveFiles();
    renderFileList();
  });

  document.getElementById('ed-run-btn').addEventListener('click', runCode);
  document.getElementById('ed-new-btn').addEventListener('click', () => {
    const name = prompt('新しいファイル名 (例: app.py, note.txt, test.html)', 'newfile.txt');
    if (!name) return;
    const nf = { id: 'f' + Date.now(), name: name.trim(), content: '' };
    files.push(nf); activeId = nf.id; saveFiles(); loadActiveFile();
  });
  document.getElementById('ed-add-tpl-btn').addEventListener('click', () => {
    const ext = document.getElementById('ed-template-select').value;
    const nf = { id: 'f' + Date.now(), name: `sample_${files.length + 1}.${ext}`, content: TEMPLATES[ext] || '' };
    files.push(nf); activeId = nf.id; saveFiles(); loadActiveFile();
  });
  document.getElementById('ed-delete-btn').addEventListener('click', () => {
    if (files.length <= 1) return showToast('最低1つのファイルが必要です');
    files = files.filter(f => f.id !== activeId); activeId = files[0].id; saveFiles(); loadActiveFile();
  });
  document.getElementById('ed-download-btn').addEventListener('click', () => {
    const f = currentFile(); if (!f) return;
    const blob = new Blob([f.content], { type: 'text/plain;charset=utf-8' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = f.name; a.click();
    URL.revokeObjectURL(a.href);
    showToast(`${f.name} をダウンロードしました`);
  });
  document.getElementById('ed-import-file').addEventListener('change', e => {
    const file = e.target.files[0]; if (!file) return;
    const reader = new FileReader();
    reader.onload = ev => {
      const nf = { id: 'f' + Date.now(), name: file.name, content: ev.target.result };
      files.push(nf); activeId = nf.id; saveFiles(); loadActiveFile();
      showToast(`${file.name} を読み込みました`);
    };
    reader.readAsText(file);
  });

  document.querySelectorAll('[data-edview]').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-edview]').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const v = btn.dataset.edview;
      document.getElementById('ed-preview-pane').classList.toggle('hidden', v !== 'preview');
      document.getElementById('ed-console-pane').classList.toggle('hidden', v !== 'console');
    });
  });
  document.getElementById('ed-clear-console').addEventListener('click', () => {
    logBox.innerHTML = ''; consoleCount = 0; logCnt.textContent = '0';
  });

  loadActiveFile();
  runCode();
})();

// 7. MINI GAME ARCADE
(function initGames() {
  let activeGame = '2048';
  document.querySelectorAll('#game-tabs .tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#game-tabs .tab-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      activeGame = btn.dataset.game;
      document.querySelectorAll('.game-pane').forEach(p => p.classList.add('hidden'));
      document.getElementById(`game-pane-${activeGame}`).classList.remove('hidden');
    });
  });

  // 2048
  const boardEl = document.getElementById('g2048-board');
  let grid = [], score2048 = 0, best2048 = +localStorage.getItem('g2048_best') || 0;
  document.getElementById('g2048-best').textContent = best2048;
  const TILE_COLORS = { 0:'#334155',2:'#64748b',4:'#475569',8:'#f59e0b',16:'#ea580c',32:'#ef4444',64:'#dc2626',128:'#eab308',256:'#10b981',512:'#06b6d4',1024:'#3b82f6',2048:'#8b5cf6' };

  function spawn2048() {
    const empty = [];
    for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) if (grid[r][c] === 0) empty.push([r, c]);
    if (empty.length) {
      const [r, c] = empty[Math.floor(Math.random() * empty.length)];
      grid[r][c] = Math.random() < 0.9 ? 2 : 4;
    }
  }
  function draw2048() {
    boardEl.innerHTML = '';
    for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) {
      const v = grid[r][c];
      const cell = document.createElement('div');
      cell.className = 'g2048-cell';
      cell.style.background = TILE_COLORS[v] || '#8b5cf6';
      cell.textContent = v || '';
      boardEl.appendChild(cell);
    }
    document.getElementById('g2048-score').textContent = score2048;
    if (score2048 > best2048) {
      best2048 = score2048; localStorage.setItem('g2048_best', best2048);
      document.getElementById('g2048-best').textContent = best2048;
    }
  }
  function start2048() { grid = Array.from({ length: 4 }, () => [0,0,0,0]); score2048 = 0; spawn2048(); spawn2048(); draw2048(); }
  function slideRow(row) {
    let arr = row.filter(v => v !== 0);
    for (let i = 0; i < arr.length - 1; i++) if (arr[i] === arr[i + 1]) { arr[i] *= 2; score2048 += arr[i]; arr[i + 1] = 0; }
    arr = arr.filter(v => v !== 0);
    while (arr.length < 4) arr.push(0);
    return arr;
  }
  function move2048(dir) {
    const prev = JSON.stringify(grid);
    if (dir === 'left') grid = grid.map(r => slideRow(r));
    else if (dir === 'right') grid = grid.map(r => slideRow([...r].reverse()).reverse());
    else if (dir === 'up') for (let c = 0; c < 4; c++) { const col = slideRow([grid[0][c],grid[1][c],grid[2][c],grid[3][c]]); for (let r=0;r<4;r++) grid[r][c]=col[r]; }
    else if (dir === 'down') for (let c = 0; c < 4; c++) { const col = slideRow([grid[3][c],grid[2][c],grid[1][c],grid[0][c]]).reverse(); for (let r=0;r<4;r++) grid[r][c]=col[r]; }
    if (JSON.stringify(grid) !== prev) { spawn2048(); draw2048(); }
  }
  let sx = 0, sy = 0;
  boardEl.addEventListener('touchstart', e => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
  boardEl.addEventListener('touchend', e => {
    const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
    if (Math.abs(dx) > Math.abs(dy)) { if (Math.abs(dx) > 25) move2048(dx > 0 ? 'right' : 'left'); }
    else { if (Math.abs(dy) > 25) move2048(dy > 0 ? 'down' : 'up'); }
  });
  document.getElementById('g2048-restart').addEventListener('click', start2048);
  start2048();

  // Snake
  const sCanvas = document.getElementById('snake-canvas');
  const sCtx = sCanvas.getContext('2d');
  const GRID = 18, CELL = sCanvas.width / GRID;
  let snake = [{x:9,y:9}], sDir = {x:1,y:0}, nextDir = {x:1,y:0}, food = {x:14,y:9}, sTimer = null, sScore = 0;
  let sBest = +localStorage.getItem('snake_best') || 0;
  document.getElementById('snake-best').textContent = sBest;

  function placeFood() { food = { x: Math.floor(Math.random() * GRID), y: Math.floor(Math.random() * GRID) }; }
  function drawSnake() {
    sCtx.fillStyle = '#090d16'; sCtx.fillRect(0, 0, sCanvas.width, sCanvas.height);
    sCtx.fillStyle = '#ef4444'; sCtx.fillRect(food.x * CELL + 2, food.y * CELL + 2, CELL - 4, CELL - 4);
    snake.forEach((seg, i) => {
      sCtx.fillStyle = i === 0 ? '#3b82f6' : '#10b981';
      sCtx.fillRect(seg.x * CELL + 1, seg.y * CELL + 1, CELL - 2, CELL - 2);
    });
  }
  function stepSnake() {
    if (window.activeToolId !== 'games') return;
    sDir = nextDir;
    let hx = snake[0].x + sDir.x, hy = snake[0].y + sDir.y;
    if (document.getElementById('snake-wrap').checked) { hx = (hx + GRID) % GRID; hy = (hy + GRID) % GRID; }
    else if (hx < 0 || hx >= GRID || hy < 0 || hy >= GRID) return gameOverSnake();
    if (snake.some(s => s.x === hx && s.y === hy)) return gameOverSnake();
    snake.unshift({ x: hx, y: hy });
    if (hx === food.x && hy === food.y) {
      sScore += 10; document.getElementById('snake-score').textContent = sScore;
      if (sScore > sBest) { sBest = sScore; localStorage.setItem('snake_best', sBest); document.getElementById('snake-best').textContent = sBest; }
      placeFood();
    } else snake.pop();
    drawSnake();
  }
  function gameOverSnake() { clearInterval(sTimer); sTimer = null; showToast(`🐍 ゲームオーバー！ スコア: ${sScore}`); }
  function startSnake() {
    clearInterval(sTimer); snake = [{x:9,y:9},{x:8,y:9},{x:7,y:9}];
    sDir = {x:1,y:0}; nextDir = {x:1,y:0}; sScore = 0; document.getElementById('snake-score').textContent = '0';
    placeFood(); drawSnake(); sTimer = setInterval(stepSnake, 120);
  }
  function setSnakeDir(d) {
    if (d === 'up' && sDir.y !== 1) nextDir = {x:0,y:-1};
    if (d === 'down' && sDir.y !== -1) nextDir = {x:0,y:1};
    if (d === 'left' && sDir.x !== 1) nextDir = {x:-1,y:0};
    if (d === 'right' && sDir.x !== -1) nextDir = {x:1,y:0};
  }
  document.querySelectorAll('[data-dir]').forEach(b => b.addEventListener('click', () => setSnakeDir(b.dataset.dir)));
  document.getElementById('snake-start').addEventListener('click', startSnake);
  drawSnake();

  window.addEventListener('keydown', e => {
    if (window.activeToolId !== 'games') return;
    if (['INPUT', 'TEXTAREA'].includes(document.activeElement.tagName)) return;
    const map = { ArrowUp:'up', w:'up', ArrowDown:'down', s:'down', ArrowLeft:'left', a:'left', ArrowRight:'right', d:'right' };
    const dir = map[e.key];
    if (!dir) return;
    e.preventDefault();
    if (activeGame === '2048') move2048(dir);
    if (activeGame === 'snake') setSnakeDir(dir);
  });

  // Typing
  const T_WORDS = ['function','const','return','async','await','promise','browser','github','canvas','array','object','filter','reduce','import','export','module','server','client','deploy','static','margin','border','radius','shadow','gradient','crypto','random','secret','local','storage'];
  let tList = [], tIdx = 0, tCorrect = 0, tTotal = 0, tTime = 30, tTimer = null;
  const tPrompt = document.getElementById('type-prompt'), tInput = document.getElementById('type-input');
  function renderTyping() {
    tPrompt.innerHTML = tList.map((w, i) => `<span class="type-word ${i === tIdx ? 'current' : i < tIdx ? 'done' : ''}">${w}</span>`).join('');
  }
  document.getElementById('type-start').addEventListener('click', () => {
    clearInterval(tTimer);
    tList = Array.from({ length: 40 }, () => T_WORDS[Math.floor(Math.random() * T_WORDS.length)]);
    tIdx = 0; tCorrect = 0; tTotal = 0; tTime = 30;
    document.getElementById('type-time').textContent = tTime;
    document.getElementById('type-wpm').textContent = '0';
    document.getElementById('type-acc').textContent = '100%';
    tInput.disabled = false; tInput.value = ''; tInput.focus(); renderTyping();
    tTimer = setInterval(() => {
      tTime--; document.getElementById('type-time').textContent = tTime;
      document.getElementById('type-wpm').textContent = Math.round(tCorrect / ((30 - tTime) / 60 || 0.01));
      if (tTime <= 0) { clearInterval(tTimer); tInput.disabled = true; showToast(`⌨️ 終了！ WPM: ${document.getElementById('type-wpm').textContent}`); }
    }, 1000);
  });
  tInput.addEventListener('keydown', e => {
    if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault();
      const val = tInput.value.trim(); if (!val) return;
      tTotal++; if (val === tList[tIdx]) tCorrect++;
      document.getElementById('type-acc').textContent = Math.round((tCorrect / tTotal) * 100) + '%';
      tIdx++; tInput.value = ''; if (tIdx >= tList.length) tList = tList.concat(tList);
      renderTyping();
    }
  });
})();