/* =========================================================
   dougu.box (一般公開版) - ローカル専用複数メモ帳（クラウド保存不可）
   ========================================================= */
(function initBoxMemo() {
  document.title = 'dougu.box — 多機能オールインワンツール箱';
  const footer = document.getElementById('site-footer');
  if (footer) {
    footer.className = 'site-footer';
    footer.innerHTML = '🧰 <strong>dougu.box</strong> — Public Edition（メモデータはご利用のブラウザ内にのみ保存されます）';
  }

  const root = document.getElementById('memo-app-root');
  if (!root) return;

  root.innerHTML = `
    <div class="section-header">
      <div>
        <h1>📝 メモ帳（ローカル保存専用）</h1>
        <p class="subtitle">お使いのブラウザ内に自動保存されます（※ 一般公開版のためクラウド保存はできません）</p>
      </div>
      <button class="btn btn-primary" id="memo-add-btn">＋ メモを追加</button>
    </div>

    <div class="memo-quick-tabs" id="memo-quick-tabs"></div>

    <div class="memo-layout">
      <div class="card memo-list-pane">
        <div class="flex-between mb-1">
          <input type="text" id="memo-search" placeholder="メモを検索..." />
        </div>
        <ul id="memo-list" class="file-list"></ul>
      </div>

      <div class="card memo-editor-pane">
        <div class="editor-toolbar">
          <input type="text" id="memo-title" class="filename-input" placeholder="メモのタイトル" />
          <button class="btn btn-sm btn-secondary" id="memo-preview-toggle">👁️ プレビュー</button>
          <button class="btn btn-sm btn-danger" id="memo-delete-btn">削除</button>
        </div>
        <textarea id="memo-body" class="memo-textarea" placeholder="ここにメモを入力（ブラウザ内に自動保存）..."></textarea>
        <div id="memo-markdown-view" class="memo-markdown-view hidden"></div>
        <div class="editor-meta">
          <span id="memo-status">💾 ローカル保存済み（クラウド保存不可）</span>
          <span id="memo-updated">-</span>
        </div>
      </div>
    </div>
  `;

  let memos = JSON.parse(localStorage.getItem('dougubox_memos') || 'null') || [
    { id: 'm1', title: 'メモ1', body: 'ここにメモ1の内容を書けます。', updatedAt: new Date().toISOString() },
    { id: 'm2', title: 'メモ2', body: '', updatedAt: new Date().toISOString() },
    { id: 'm3', title: 'メモ3', body: '', updatedAt: new Date().toISOString() }
  ];
  let activeId = memos[0]?.id || null;
  let previewMode = false;

  const tabsEl = document.getElementById('memo-quick-tabs');
  const listEl = document.getElementById('memo-list');
  const titleIn = document.getElementById('memo-title');
  const bodyIn = document.getElementById('memo-body');
  const mdView = document.getElementById('memo-markdown-view');
  const updEl = document.getElementById('memo-updated');
  const searchIn = document.getElementById('memo-search');

  function saveLocal() { localStorage.setItem('dougubox_memos', JSON.stringify(memos)); }

  function simpleMarkdown(md) {
    return md
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/^### (.*$)/gm, '<h3>$1</h3>')
      .replace(/^## (.*$)/gm, '<h2>$1</h2>')
      .replace(/^# (.*$)/gm, '<h1>$1</h1>')
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      .replace(/`([^`]+)`/g, '<code>$1</code>')
      .replace(/^- (.*$)/gm, '<li>$1</li>')
      .replace(/\n/g, '<br>');
  }

  function renderNav() {
    tabsEl.innerHTML = '';
    memos.forEach(m => {
      const b = document.createElement('button');
      b.className = `memo-tab ${m.id === activeId ? 'active' : ''}`;
      b.textContent = m.title || '(無題)';
      b.addEventListener('click', () => { activeId = m.id; loadMemo(); });
      tabsEl.appendChild(b);
    });

    const q = searchIn.value.toLowerCase();
    listEl.innerHTML = '';
    memos.filter(m => m.title.toLowerCase().includes(q) || m.body.toLowerCase().includes(q)).forEach(m => {
      const li = document.createElement('li');
      li.className = m.id === activeId ? 'active' : '';
      li.textContent = m.title || '(無題)';
      li.addEventListener('click', () => { activeId = m.id; loadMemo(); });
      listEl.appendChild(li);
    });
  }

  function loadMemo() {
    const m = memos.find(x => x.id === activeId);
    if (!m) { titleIn.value = ''; bodyIn.value = ''; return; }
    titleIn.value = m.title;
    bodyIn.value = m.body;
    updEl.textContent = '更新: ' + new Date(m.updatedAt).toLocaleString();
    if (previewMode) mdView.innerHTML = simpleMarkdown(m.body);
    renderNav();
  }

  function updateActive() {
    const m = memos.find(x => x.id === activeId);
    if (!m) return;
    m.title = titleIn.value;
    m.body = bodyIn.value;
    m.updatedAt = new Date().toISOString();
    saveLocal();
    updEl.textContent = '更新: ' + new Date(m.updatedAt).toLocaleString();
    renderNav();
  }

  titleIn.addEventListener('input', updateActive);
  bodyIn.addEventListener('input', updateActive);
  searchIn.addEventListener('input', renderNav);

  document.getElementById('memo-add-btn').addEventListener('click', () => {
    const nm = { id: 'm' + Date.now(), title: `メモ${memos.length + 1}`, body: '', updatedAt: new Date().toISOString() };
    memos.push(nm); activeId = nm.id; saveLocal(); loadMemo();
  });

  document.getElementById('memo-delete-btn').addEventListener('click', () => {
    if (memos.length <= 1) return showToast('最後のメモは削除できません');
    memos = memos.filter(m => m.id !== activeId); activeId = memos[0].id; saveLocal(); loadMemo();
  });

  document.getElementById('memo-preview-toggle').addEventListener('click', () => {
    previewMode = !previewMode;
    bodyIn.classList.toggle('hidden', previewMode);
    mdView.classList.toggle('hidden', !previewMode);
    if (previewMode) mdView.innerHTML = simpleMarkdown(bodyIn.value);
  });

  loadMemo();
})();