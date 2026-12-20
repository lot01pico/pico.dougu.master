function showToast(msg) {
  const box = document.getElementById('toast-container');
  const el = document.createElement('div');
  el.className = 'toast';
  el.textContent = msg;
  box.appendChild(el);
  setTimeout(() => el.remove(), 2600);
}

async function copyText(text, label = 'コピーしました') {
  try {
    await navigator.clipboard.writeText(text);
    showToast(label);
  } catch {
    showToast('コピーに失敗しました');
  }
}

// Navigation & Theme
const sidebar = document.getElementById('sidebar');
const backdrop = document.getElementById('sidebar-backdrop');

function switchTool(toolId) {
  document.querySelectorAll('.tool-section').forEach(s => s.classList.remove('active'));
  document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
  const sec = document.getElementById(`tool-${toolId}`);
  const nav = document.querySelector(`.nav-item[data-tool="${toolId}"]`);
  if (sec) sec.classList.add('active');
  if (nav) nav.classList.add('active');
  sidebar.classList.remove('open');
  backdrop.classList.remove('open');
  window.activeToolId = toolId;
}

document.querySelectorAll('.nav-item').forEach(btn => {
  btn.addEventListener('click', () => switchTool(btn.dataset.tool));
});
document.querySelectorAll('.dash-card').forEach(card => {
  card.addEventListener('click', () => switchTool(card.dataset.jump));
});

document.getElementById('mobile-menu-btn').addEventListener('click', () => {
  sidebar.classList.toggle('open');
  backdrop.classList.toggle('open');
});
backdrop.addEventListener('click', () => {
  sidebar.classList.remove('open');
  backdrop.classList.remove('open');
});

function toggleTheme() {
  const root = document.documentElement;
  const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
  root.setAttribute('data-theme', next);
  localStorage.setItem('dougubox_theme', next);
}
document.getElementById('theme-toggle').addEventListener('click', toggleTheme);
document.getElementById('theme-toggle-mobile').addEventListener('click', toggleTheme);
const savedTheme = localStorage.getItem('dougubox_theme');
if (savedTheme) document.documentElement.setAttribute('data-theme', savedTheme);

// =========================================================
// 1. QR CODE STUDIO
// =========================================================
(function initQR() {
  const container = document.getElementById('qr-canvas-container');
  const errEl = document.getElementById('qr-error-msg');
  if (typeof QRCodeStyling === 'undefined') {
    errEl.textContent = 'QRライブラリの読み込みに失敗しました（ネットワーク接続を確認してください）。';
    return;
  }

  let currentMode = 'text';
  let logoDataUrl = '';
  const qr = new QRCodeStyling({ width: 300, height: 300, data: 'https://github.com/' });
  qr.append(container);

  function getQRPayload() {
    if (currentMode === 'text') return document.getElementById('qr-data').value || ' ';
    if (currentMode === 'wifi') {
      const ssid = document.getElementById('qr-wifi-ssid').value;
      const enc = document.getElementById('qr-wifi-enc').value;
      const pass = document.getElementById('qr-wifi-pass').value;
      const hid = document.getElementById('qr-wifi-hidden').checked ? 'true' : 'false';
      return `WIFI:T:${enc};S:${ssid};P:${pass};H:${hid};;`;
    }
    if (currentMode === 'vcard') {
      const n = document.getElementById('qr-vc-name').value;
      const t = document.getElementById('qr-vc-tel').value;
      const e = document.getElementById('qr-vc-email').value;
      const o = document.getElementById('qr-vc-org').value;
      return `BEGIN:VCARD\nVERSION:3.0\nFN:${n}\nORG:${o}\nTEL:${t}\nEMAIL:${e}\nEND:VCARD`;
    }
    if (currentMode === 'email') {
      const to = document.getElementById('qr-mail-to').value;
      const sub = encodeURIComponent(document.getElementById('qr-mail-sub').value);
      const body = encodeURIComponent(document.getElementById('qr-mail-body').value);
      return `mailto:${to}?subject=${sub}&body=${body}`;
    }
    return ' ';
  }

  function updateQR() {
    const size = +document.getElementById('qr-size').value;
    const margin = +document.getElementById('qr-margin').value;
    const ec = document.getElementById('qr-ec').value;
    const dotType = document.getElementById('qr-dot-type').value;
    const cornerSq = document.getElementById('qr-corner-sq').value;
    const cornerDot = document.getElementById('qr-corner-dot').value;
    const colorMode = document.getElementById('qr-color-mode').value;
    const c1 = document.getElementById('qr-color1').value;
    const c2 = document.getElementById('qr-color2').value;
    const cornerCol = document.getElementById('qr-corner-color').value;
    const rot = (+document.getElementById('qr-grad-rot').value * Math.PI) / 180;
    const bgTrans = document.getElementById('qr-bg-trans').checked;
    const bgCol = bgTrans ? 'transparent' : document.getElementById('qr-bg-color').value;
    const logoSize = +document.getElementById('qr-logo-size').value;
    const logoMargin = +document.getElementById('qr-logo-margin').value;

    document.getElementById('qr-size-val').textContent = size;
    document.getElementById('qr-margin-val').textContent = margin;
    document.getElementById('qr-grad-rot-val').textContent = document.getElementById('qr-grad-rot').value;
    document.getElementById('qr-logo-size-val').textContent = logoSize;
    document.getElementById('qr-logo-margin-val').textContent = logoMargin;

    const dotsOptions = { type: dotType };
    if (colorMode === 'single') {
      dotsOptions.color = c1;
      dotsOptions.gradient = null;
    } else {
      dotsOptions.gradient = {
        type: colorMode,
        rotation: rot,
        colorStops: [{ offset: 0, color: c1 }, { offset: 1, color: c2 }]
      };
    }

    qr.update({
      width: size, height: size, margin, data: getQRPayload(),
      qrOptions: { errorCorrectionLevel: ec },
      dotsOptions,
      cornersSquareOptions: { type: cornerSq, color: cornerCol },
      cornersDotOptions: { type: cornerDot, color: cornerCol },
      backgroundOptions: { color: bgCol },
      image: logoDataUrl || undefined,
      imageOptions: { hideBackgroundDots: true, imageSize: logoSize, margin: logoMargin }
    });
  }

  document.querySelectorAll('#qr-mode-tabs .tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#qr-mode-tabs .tab-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      currentMode = btn.dataset.qrmode;
      document.querySelectorAll('.qr-mode-panel').forEach(p => p.classList.add('hidden'));
      document.getElementById(`qr-input-${currentMode}`).classList.remove('hidden');
      updateQR();
    });
  });

  document.querySelectorAll('#tool-qr input, #tool-qr select, #tool-qr textarea').forEach(el => {
    if (el.id !== 'qr-logo-file') el.addEventListener('input', updateQR);
  });

  document.getElementById('qr-logo-file').addEventListener('change', e => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = ev => { logoDataUrl = ev.target.result; updateQR(); };
    reader.readAsDataURL(file);
  });
  document.getElementById('qr-logo-clear').addEventListener('click', () => {
    logoDataUrl = '';
    document.getElementById('qr-logo-file').value = '';
    updateQR();
  });

  document.getElementById('qr-dl-png').addEventListener('click', () => qr.download({ name: 'dougu-qr', extension: 'png' }));
  document.getElementById('qr-dl-svg').addEventListener('click', () => qr.download({ name: 'dougu-qr', extension: 'svg' }));
  document.getElementById('qr-dl-jpeg').addEventListener('click', () => qr.download({ name: 'dougu-qr', extension: 'jpeg' }));
  document.getElementById('qr-copy-img').addEventListener('click', async () => {
    try {
      const blob = await qr.getRawData('png');
      await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
      showToast('QR画像をクリップボードにコピーしました');
    } catch {
      showToast('このブラウザでは画像コピーに対応していません');
    }
  });

  updateQR();
})();

// =========================================================
// 3. MEGA UNIT CONVERTER
// =========================================================
(function initConverter() {
  const UNIT_DATA = {
    length: {
      label: '📏 長さ',
      units: {
        nm: { name: 'ナノメートル (nm)', f: 1e-9 }, um: { name: 'マイクロメートル (µm)', f: 1e-6 },
        mm: { name: 'ミリメートル (mm)', f: 0.001 }, cm: { name: 'センチメートル (cm)', f: 0.01 },
        m: { name: 'メートル (m)', f: 1 }, km: { name: 'キロメートル (km)', f: 1000 },
        inch: { name: 'インチ (in)', f: 0.0254 }, ft: { name: 'フィート (ft)', f: 0.3048 },
        yd: { name: 'ヤード (yd)', f: 0.9144 }, mile: { name: 'マイル (mi)', f: 1609.344 },
        nmi: { name: '海里 (nmi)', f: 1852 }, sun: { name: '寸', f: 0.030303 },
        shaku: { name: '尺', f: 0.30303 }, ken: { name: '間', f: 1.81818 },
        ri: { name: '里', f: 3927.27 }, ly: { name: '光年 (ly)', f: 9.4607e15 }
      }
    },
    weight: {
      label: '⚖️ 重さ',
      units: {
        ug: { name: 'マイクログラム (µg)', f: 1e-9 }, mg: { name: 'ミリグラム (mg)', f: 1e-6 },
        g: { name: 'グラム (g)', f: 0.001 }, kg: { name: 'キログラム (kg)', f: 1 },
        t: { name: 'トン (t)', f: 1000 }, oz: { name: 'オンス (oz)', f: 0.0283495231 },
        lb: { name: 'ポンド (lb)', f: 0.45359237 }, st: { name: 'ストーン (st)', f: 6.35029318 },
        ct: { name: 'カラット (ct)', f: 0.0002 }, momme: { name: '匁', f: 0.00375 },
        kan: { name: '貫', f: 3.75 }
      }
    },
    area: {
      label: '📐 面積',
      units: {
        mm2: { name: 'mm²', f: 1e-6 }, cm2: { name: 'cm²', f: 0.0001 }, m2: { name: 'm²', f: 1 },
        a: { name: 'アール (a)', f: 100 }, ha: { name: 'ヘクタール (ha)', f: 10000 },
        km2: { name: 'km²', f: 1e6 }, sqft: { name: '平方フィート', f: 0.09290304 },
        acre: { name: 'エーカー', f: 4046.8564224 }, tsubo: { name: '坪', f: 3.305785 },
        jo: { name: '畳 (中京間目安1.656m²)', f: 1.6562 }, tan: { name: '反', f: 991.7355 }
      }
    },
    volume: {
      label: '🧪 体積・料理',
      units: {
        ml: { name: 'ミリリットル (ml/cc)', f: 0.001 }, dl: { name: 'デシリットル (dL)', f: 0.1 },
        l: { name: 'リットル (L)', f: 1 }, m3: { name: '立方メートル (m³)', f: 1000 },
        tsp: { name: '小さじ (5ml)', f: 0.005 }, tbsp: { name: '大さじ (15ml)', f: 0.015 },
        cup_jp: { name: '計量カップ日本 (200ml)', f: 0.2 }, cup_us: { name: 'USカップ (236.6ml)', f: 0.236588 },
        floz: { name: '液量オンス (US fl oz)', f: 0.0295735 }, gal: { name: 'ガロン (US gal)', f: 3.78541 },
        go: { name: '合 (180.39ml)', f: 0.18039 }, sho: { name: '升 (1.8039L)', f: 1.8039 }
      }
    },
    temp: {
      label: '🌡️ 温度', special: true,
      units: { C: { name: '摂氏 (°C)' }, F: { name: '華氏 (°F)' }, K: { name: 'ケルビン (K)' }, R: { name: 'ランキン (°R)' } }
    },
    speed: {
      label: '🚀 速度',
      units: {
        ms: { name: 'm/s', f: 1 }, kmh: { name: 'km/h', f: 1 / 3.6 },
        mph: { name: 'mph (マイル/時)', f: 0.44704 }, knot: { name: 'ノット (kt)', f: 0.514444 },
        fts: { name: 'ft/s', f: 0.3048 }, mach: { name: 'マッハ (音速340.3m/s)', f: 340.29 }
      }
    },
    time: {
      label: '⏱️ 時間',
      units: {
        ns: { name: 'ナノ秒 (ns)', f: 1e-9 }, ms: { name: 'ミリ秒 (ms)', f: 0.001 },
        s: { name: '秒 (s)', f: 1 }, min: { name: '分 (min)', f: 60 },
        h: { name: '時間 (h)', f: 3600 }, d: { name: '日 (day)', f: 86400 },
        wk: { name: '週 (week)', f: 604800 }, yr: { name: '年 (365.25日)', f: 31557600 }
      }
    },
    data: {
      label: '💾 データ容量',
      units: {
        bit: { name: 'bit', f: 0.125 }, B: { name: 'Byte (B)', f: 1 },
        KB: { name: 'KB (10³ B)', f: 1e3 }, MB: { name: 'MB (10⁶ B)', f: 1e6 },
        GB: { name: 'GB (10⁹ B)', f: 1e9 }, TB: { name: 'TB (10¹² B)', f: 1e12 },
        KiB: { name: 'KiB (2¹⁰ B)', f: 1024 }, MiB: { name: 'MiB (2²⁰ B)', f: 1048576 },
        GiB: { name: 'GiB (2³⁰ B)', f: 1073741824 }, TiB: { name: 'TiB (2⁴⁰ B)', f: 1099511627776 }
      }
    },
    pressure: {
      label: '🌬️ 圧力',
      units: {
        Pa: { name: 'パスカル (Pa)', f: 1 }, hPa: { name: 'ヘクトパスカル (hPa)', f: 100 },
        kPa: { name: 'キロパスカル (kPa)', f: 1000 }, bar: { name: 'バール (bar)', f: 100000 },
        atm: { name: '気圧 (atm)', f: 101325 }, psi: { name: 'psi', f: 6894.757 },
        mmHg: { name: 'mmHg (Torr)', f: 133.322 }
      }
    },
    energy: {
      label: '⚡ エネルギー',
      units: {
        J: { name: 'ジュール (J)', f: 1 }, kJ: { name: 'キロジュール (kJ)', f: 1000 },
        cal: { name: 'カロリー (cal)', f: 4.184 }, kcal: { name: 'キロカロリー (kcal)', f: 4184 },
        Wh: { name: 'ワット時 (Wh)', f: 3600 }, kWh: { name: 'キロワット時 (kWh)', f: 3.6e6 },
        eV: { name: '電子ボルト (eV)', f: 1.602176634e-19 }
      }
    },
    power: {
      label: '🔌 仕事率',
      units: {
        W: { name: 'ワット (W)', f: 1 }, kW: { name: 'キロワット (kW)', f: 1000 },
        MW: { name: 'メガワット (MW)', f: 1e6 }, ps: { name: '仏馬力 (PS)', f: 735.49875 },
        hp: { name: '英馬力 (HP)', f: 745.69987 }
      }
    },
    angle: {
      label: '📐 角度',
      units: {
        deg: { name: '度 (deg)', f: 1 }, rad: { name: 'ラジアン (rad)', f: 180 / Math.PI },
        grad: { name: 'グラード (grad)', f: 0.9 }, turn: { name: '回転 (turn)', f: 360 }
      }
    },
    freq: {
      label: '📻 周波数',
      units: {
        Hz: { name: 'Hz', f: 1 }, kHz: { name: 'kHz', f: 1e3 },
        MHz: { name: 'MHz', f: 1e6 }, GHz: { name: 'GHz', f: 1e9 },
        rpm: { name: 'RPM (回転/分)', f: 1 / 60 }
      }
    },
    radix: { label: '🔢 進数変換 (2/8/10/16)' }
  };

  let currentCat = 'length';
  const catBox = document.getElementById('conv-categories');
  const selFrom = document.getElementById('conv-unit-from');
  const selTo = document.getElementById('conv-unit-to');
  const valFrom = document.getElementById('conv-val-from');
  const valTo = document.getElementById('conv-val-to');
  const allGrid = document.getElementById('conv-all-grid');

  function convertTemp(val, from, to) {
    let c;
    if (from === 'C') c = val;
    else if (from === 'F') c = (val - 32) * 5 / 9;
    else if (from === 'K') c = val - 273.15;
    else if (from === 'R') c = (val - 491.67) * 5 / 9;
    if (to === 'C') return c;
    if (to === 'F') return c * 9 / 5 + 32;
    if (to === 'K') return c + 273.15;
    if (to === 'R') return (c + 273.15) * 9 / 5;
  }

  function formatNum(n) {
    if (!Number.isFinite(n)) return '0';
    if (Math.abs(n) !== 0 && (Math.abs(n) < 1e-6 || Math.abs(n) >= 1e12)) return n.toExponential(6);
    return Number(n.toPrecision(10)).toString();
  }

  function renderAllGrid(baseVal, baseUnit) {
    const cat = UNIT_DATA[currentCat];
    allGrid.innerHTML = '';
    Object.entries(cat.units).forEach(([k, info]) => {
      const r = cat.special ? convertTemp(baseVal, baseUnit, k) : (baseVal * cat.units[baseUnit].f) / info.f;
      const div = document.createElement('div');
      div.className = 'conv-mini-card';
      div.innerHTML = `<div class="u-name">${info.name}</div><div class="u-val">${formatNum(r)}</div>`;
      allGrid.appendChild(div);
    });
  }

  function renderCategories() {
    catBox.innerHTML = '';
    Object.entries(UNIT_DATA).forEach(([key, obj]) => {
      const b = document.createElement('button');
      b.className = `cat-pill ${key === currentCat ? 'active' : ''}`;
      b.textContent = obj.label;
      b.addEventListener('click', () => { currentCat = key; renderCategories(); loadCategory(); });
      catBox.appendChild(b);
    });
  }

  function loadCategory() {
    const stdPanel = document.getElementById('conv-standard-panel');
    const radPanel = document.getElementById('conv-radix-panel');
    if (currentCat === 'radix') { stdPanel.classList.add('hidden'); radPanel.classList.remove('hidden'); return; }
    stdPanel.classList.remove('hidden'); radPanel.classList.add('hidden');

    const units = UNIT_DATA[currentCat].units;
    const keys = Object.keys(units);
    selFrom.innerHTML = ''; selTo.innerHTML = '';
    keys.forEach(k => {
      selFrom.add(new Option(units[k].name, k));
      selTo.add(new Option(units[k].name, k));
    });
    selFrom.value = keys[Math.min(4, keys.length - 1)] || keys[0];
    selTo.value = keys[Math.min(5, keys.length - 1)] || keys[0];
    if (currentCat === 'temp') { selFrom.value = 'C'; selTo.value = 'F'; }
    computeForward();
  }

  function computeForward() {
    const v = parseFloat(valFrom.value);
    if (isNaN(v)) { valTo.value = ''; allGrid.innerHTML = ''; return; }
    const cat = UNIT_DATA[currentCat];
    const f = selFrom.value, t = selTo.value;
    const res = cat.special ? convertTemp(v, f, t) : (v * cat.units[f].f) / cat.units[t].f;
    valTo.value = formatNum(res);
    renderAllGrid(v, f);
  }

  function computeReverse() {
    const v = parseFloat(valTo.value);
    if (isNaN(v)) { valFrom.value = ''; allGrid.innerHTML = ''; return; }
    const cat = UNIT_DATA[currentCat];
    const f = selFrom.value, t = selTo.value;
    const res = cat.special ? convertTemp(v, t, f) : (v * cat.units[t].f) / cat.units[f].f;
    valFrom.value = formatNum(res);
    renderAllGrid(v, t);
  }

  valFrom.addEventListener('input', computeForward);
  selFrom.addEventListener('change', computeForward);
  selTo.addEventListener('change', computeForward);
  valTo.addEventListener('input', computeReverse);
  document.getElementById('conv-swap-btn').addEventListener('click', () => {
    const tmp = selFrom.value; selFrom.value = selTo.value; selTo.value = tmp;
    computeForward();
  });

  const radInputs = {
    10: document.getElementById('radix-10'), 16: document.getElementById('radix-16'),
    2: document.getElementById('radix-2'), 8: document.getElementById('radix-8')
  };
  Object.entries(radInputs).forEach(([base, el]) => {
    el.addEventListener('input', () => {
      const raw = el.value.trim();
      if (!raw) return;
      try {
        const prefix = base == 16 ? '0x' : base == 2 ? '0b' : base == 8 ? '0o' : '';
        const n = BigInt(prefix + raw);
        Object.entries(radInputs).forEach(([b, target]) => {
          if (b !== base) target.value = n.toString(Number(b)).toUpperCase();
        });
      } catch {}
    });
  });

  renderCategories();
  loadCategory();
})();

// =========================================================
// 4. PASSWORD FORGE
// =========================================================
(function initPassword() {
  const WORDS = [
    'apple','baker','cloud','delta','eagle','flame','grape','hover','ivory','joker',
    'karma','lemon','mango','noble','ocean','prism','quartz','river','solar','tiger',
    'ultra','vivid','whale','xenon','yacht','zebra','amber','breeze','coral','drift',
    'ember','frost','glaze','haven','index','jaunt','kneel','lunar','maple','nexus'
  ];
  let mode = 'random';

  function randInt(max) {
    const arr = new Uint32Array(1);
    crypto.getRandomValues(arr);
    return arr[0] % max;
  }

  function generateOne() {
    if (mode === 'phrase') {
      const count = +document.getElementById('pw-words').value;
      const sep = document.getElementById('pw-sep').value;
      const addNum = document.getElementById('pw-phrase-num').checked;
      const cap = document.getElementById('pw-phrase-cap').checked;
      const list = [];
      for (let i = 0; i < count; i++) {
        let w = WORDS[randInt(WORDS.length)];
        if (cap) w = w[0].toUpperCase() + w.slice(1);
        list.push(w);
      }
      let out = list.join(sep);
      if (addNum) out += sep + randInt(100);
      return out;
    }

    const len = +document.getElementById('pw-len').value;
    const ambig = /[0OIl1]/g;
    let upper = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    let lower = 'abcdefghijklmnopqrstuvwxyz';
    let num = '0123456789';
    let sym = document.getElementById('pw-sym-chars').value || '!@#$%';

    if (document.getElementById('pw-ambiguous').checked) {
      upper = upper.replace(ambig, '');
      lower = lower.replace(ambig, '');
      num = num.replace(ambig, '');
    }

    const pools = [];
    if (document.getElementById('pw-upper').checked && upper) pools.push(upper);
    if (document.getElementById('pw-lower').checked && lower) pools.push(lower);
    if (document.getElementById('pw-num').checked && num) pools.push(num);
    if (document.getElementById('pw-sym').checked && sym) pools.push(sym);
    if (pools.length === 0) pools.push(lower);

    const all = pools.join('');
    const chars = [];
    if (document.getElementById('pw-strict').checked) {
      pools.forEach(p => { if (chars.length < len) chars.push(p[randInt(p.length)]); });
    }
    while (chars.length < len) chars.push(all[randInt(all.length)]);
    for (let i = chars.length - 1; i > 0; i--) {
      const j = randInt(i + 1);
      [chars[i], chars[j]] = [chars[j], chars[i]];
    }
    return chars.join('');
  }

  function evaluate(pw) {
    let poolSize = 0;
    if (/[a-z]/.test(pw)) poolSize += 26;
    if (/[A-Z]/.test(pw)) poolSize += 26;
    if (/[0-9]/.test(pw)) poolSize += 10;
    if (/[^a-zA-Z0-9]/.test(pw)) poolSize += 30;
    const entropy = Math.round(pw.length * Math.log2(Math.max(poolSize, 1)));
    const bar = document.getElementById('pw-strength-bar');
    const lbl = document.getElementById('pw-strength-label');
    document.getElementById('pw-entropy-label').textContent = `エントロピー: ${entropy} bits`;

    const pct = Math.min(100, entropy);
    let color = '#ef4444', text = '弱い';
    if (entropy >= 80) { color = '#10b981'; text = '非常に強力'; }
    else if (entropy >= 60) { color = '#3b82f6'; text = '強力'; }
    else if (entropy >= 40) { color = '#f59e0b'; text = '普通'; }
    bar.style.width = pct + '%'; bar.style.background = color;
    lbl.textContent = `強度: ${text}`;
  }

  function runGen() {
    const cnt = +document.getElementById('pw-count').value;
    const first = generateOne();
    document.getElementById('pw-result').value = first;
    evaluate(first);
    const bulk = document.getElementById('pw-bulk-list');
    bulk.innerHTML = '';
    if (cnt > 1) {
      for (let i = 0; i < cnt; i++) {
        const p = i === 0 ? first : generateOne();
        const row = document.createElement('div');
        row.className = 'bulk-item';
        row.innerHTML = `<span>${p}</span>`;
        const b = document.createElement('button');
        b.className = 'btn btn-sm btn-ghost'; b.textContent = 'コピー';
        b.addEventListener('click', () => copyText(p));
        row.appendChild(b);
        bulk.appendChild(row);
      }
    }
  }

  document.querySelectorAll('#pw-mode-tabs .tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#pw-mode-tabs .tab-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      mode = btn.dataset.pwmode;
      document.getElementById('pw-opt-random').classList.toggle('hidden', mode !== 'random');
      document.getElementById('pw-opt-phrase').classList.toggle('hidden', mode !== 'phrase');
      runGen();
    });
  });

  document.getElementById('pw-len').addEventListener('input', e => {
    document.getElementById('pw-len-val').textContent = e.target.value; runGen();
  });
  document.getElementById('pw-words').addEventListener('input', e => {
    document.getElementById('pw-words-val').textContent = e.target.value; runGen();
  });
  document.querySelectorAll('#tool-password input[type="checkbox"], #tool-password select, #pw-sym-chars').forEach(el => {
    el.addEventListener('change', runGen);
  });
  document.getElementById('pw-gen-btn').addEventListener('click', runGen);
  document.getElementById('pw-copy-btn').addEventListener('click', () => copyText(document.getElementById('pw-result').value));
  runGen();
})();

// =========================================================
// 5. COLOR STUDIO PRO
// =========================================================
(function initColor() {
  const picker = document.getElementById('col-picker');
  const hexIn = document.getElementById('col-hex');
  let palette = JSON.parse(localStorage.getItem('dougubox_palette') || '["#3b82f6","#8b5cf6","#ec4899","#10b981"]');

  function hexToRgb(hex) {
    const h = hex.replace('#', '');
    if (!/^[0-9a-fA-F]{6}$/.test(h)) return null;
    return { r: parseInt(h.slice(0,2),16), g: parseInt(h.slice(2,4),16), b: parseInt(h.slice(4,6),16) };
  }
  function rgbToHsl(r, g, b) {
    r /= 255; g /= 255; b /= 255;
    const max = Math.max(r,g,b), min = Math.min(r,g,b);
    let h = 0, s = 0, l = (max + min) / 2;
    if (max !== min) {
      const d = max - min;
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      if (max === r) h = (g - b) / d + (g < b ? 6 : 0);
      else if (max === g) h = (b - r) / d + 2;
      else h = (r - g) / d + 4;
      h /= 6;
    }
    return { h: Math.round(h * 360), s: Math.round(s * 100), l: Math.round(l * 100) };
  }
  function hslToHex(h, s, l) {
    h = ((h % 360) + 360) % 360; s /= 100; l /= 100;
    const a = s * Math.min(l, 1 - l);
    const f = n => {
      const k = (n + h / 30) % 12;
      const color = l - a * Math.max(Math.min(k - 3, 9 - k, 1), -1);
      return Math.round(255 * color).toString(16).padStart(2, '0');
    };
    return `#${f(0)}${f(8)}${f(4)}`;
  }
  function rgbToHsv(r, g, b) {
    r /= 255; g /= 255; b /= 255;
    const max = Math.max(r,g,b), min = Math.min(r,g,b), d = max - min;
    let h = 0, s = max === 0 ? 0 : d / max, v = max;
    if (d !== 0) {
      if (max === r) h = (g - b) / d + (g < b ? 6 : 0);
      else if (max === g) h = (b - r) / d + 2;
      else h = (r - g) / d + 4;
      h /= 6;
    }
    return { h: Math.round(h*360), s: Math.round(s*100), v: Math.round(v*100) };
  }
  function rgbToCmyk(r, g, b) {
    const rf = r/255, gf = g/255, bf = b/255, k = 1 - Math.max(rf, gf, bf);
    if (k === 1) return { c:0, m:0, y:0, k:100 };
    return {
      c: Math.round(((1-rf-k)/(1-k))*100), m: Math.round(((1-gf-k)/(1-k))*100),
      y: Math.round(((1-bf-k)/(1-k))*100), k: Math.round(k*100)
    };
  }

  function updateColor(rawHex) {
    let hex = rawHex.trim();
    if (!hex.startsWith('#') && /^[0-9a-fA-F]{6}$/.test(hex)) hex = '#' + hex;
    const rgb = hexToRgb(hex);
    if (!rgb) return;
    picker.value = hex; hexIn.value = hex;
    const hsl = rgbToHsl(rgb.r, rgb.g, rgb.b);
    const hsv = rgbToHsv(rgb.r, rgb.g, rgb.b);
    const cmyk = rgbToCmyk(rgb.r, rgb.g, rgb.b);
    document.getElementById('col-rgb').value = `rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`;
    document.getElementById('col-hsl').value = `hsl(${hsl.h}, ${hsl.s}%, ${hsl.l}%)`;
    document.getElementById('col-hsv').value = `hsv(${hsv.h}, ${hsv.s}%, ${hsv.v}%)`;
    document.getElementById('col-cmyk').value = `cmyk(${cmyk.c}%, ${cmyk.m}%, ${cmyk.y}%, ${cmyk.k}%)`;

    const harmonies = [
      ['補色', [hsl.h, hsl.h + 180].map(h => hslToHex(h, hsl.s, hsl.l))],
      ['類似色', [hsl.h - 30, hsl.h, hsl.h + 30].map(h => hslToHex(h, hsl.s, hsl.l))],
      ['トライアド', [hsl.h, hsl.h + 120, hsl.h + 240].map(h => hslToHex(h, hsl.s, hsl.l))],
      ['テトラード', [hsl.h, hsl.h + 90, hsl.h + 180, hsl.h + 270].map(h => hslToHex(h, hsl.s, hsl.l))],
      ['明度ステップ', [20, 35, 50, 65, 80].map(l => hslToHex(hsl.h, hsl.s, l))]
    ];

    const hWrap = document.getElementById('col-harmonies');
    hWrap.innerHTML = '';
    harmonies.forEach(([label, cols]) => {
      const row = document.createElement('div');
      row.className = 'harmony-row';
      row.innerHTML = `<span>${label}</span>`;
      cols.forEach(c => {
        const sw = document.createElement('div');
        sw.className = 'swatch'; sw.style.background = c; sw.textContent = c;
        sw.addEventListener('click', () => { updateColor(c); copyText(c, `${c} をコピー＆選択`); });
        row.appendChild(sw);
      });
      hWrap.appendChild(row);
    });
  }

  function luminance(hex) {
    const { r, g, b } = hexToRgb(hex);
    const a = [r, g, b].map(v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); });
    return a[0] * 0.2126 + a[1] * 0.7152 + a[2] * 0.0722;
  }

  function updateWCAG() {
    const fg = document.getElementById('wcag-fg').value;
    const bg = document.getElementById('wcag-bg').value;
    const prev = document.getElementById('wcag-preview');
    prev.style.color = fg; prev.style.background = bg;
    const l1 = luminance(fg), l2 = luminance(bg);
    const ratio = (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
    const aa = ratio >= 4.5 ? '✅ AA 合格' : '❌ AA 不合格';
    const aaa = ratio >= 7 ? '✅ AAA 合格' : '❌ AAA 不合格';
    document.getElementById('wcag-result').innerHTML = `<span>比率: <strong>${ratio.toFixed(2)}:1</strong></span><span>${aa}</span><span>${aaa}</span>`;
  }

  function updateGrad() {
    const c1 = document.getElementById('grad-c1').value;
    const c2 = document.getElementById('grad-c2').value;
    const deg = document.getElementById('grad-deg').value;
    document.getElementById('grad-deg-val').textContent = deg;
    const css = `linear-gradient(${deg}deg, ${c1}, ${c2})`;
    document.getElementById('grad-preview').style.background = css;
    document.getElementById('grad-css').value = `background: ${css};`;
  }

  function renderPalette() {
    localStorage.setItem('dougubox_palette', JSON.stringify(palette));
    const box = document.getElementById('col-saved-list');
    box.innerHTML = '';
    palette.forEach((c, idx) => {
      const card = document.createElement('div');
      card.className = 'saved-col-card';
      card.innerHTML = `<div class="saved-col-top" style="background:${c}"></div><div class="saved-col-bot"><span>${c}</span><button class="btn btn-sm btn-ghost">×</button></div>`;
      card.querySelector('.saved-col-top').addEventListener('click', () => updateColor(c));
      card.querySelector('button').addEventListener('click', () => { palette.splice(idx, 1); renderPalette(); });
      box.appendChild(card);
    });
  }

  picker.addEventListener('input', e => updateColor(e.target.value));
  hexIn.addEventListener('input', e => updateColor(e.target.value));
  document.getElementById('col-random-btn').addEventListener('click', () => {
    updateColor('#' + Math.floor(Math.random() * 16777215).toString(16).padStart(6, '0'));
  });
  document.getElementById('col-save-btn').addEventListener('click', () => {
    if (!palette.includes(picker.value)) palette.push(picker.value);
    renderPalette(); showToast(`${picker.value} をパレットに保存しました`);
  });
  document.getElementById('col-export-css').addEventListener('click', () => {
    copyText(`:root {\n${palette.map((c, i) => `  --color-${i+1}: ${c};`).join('\n')}\n}`, 'CSS変数をコピーしました');
  });
  document.getElementById('col-clear-palette').addEventListener('click', () => { palette = []; renderPalette(); });

  ['wcag-fg', 'wcag-bg'].forEach(id => document.getElementById(id).addEventListener('input', updateWCAG));
  ['grad-c1', 'grad-c2', 'grad-deg'].forEach(id => document.getElementById(id).addEventListener('input', updateGrad));
  document.getElementById('grad-copy-btn').addEventListener('click', () => copyText(document.getElementById('grad-css').value));

  updateColor('#3b82f6'); updateWCAG(); updateGrad(); renderPalette();
})();

// =========================================================
// 8. UTILITY BELT
// =========================================================
(function initUtils() {
  document.querySelectorAll('#util-tabs .tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#util-tabs .tab-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      document.querySelectorAll('.util-pane').forEach(p => p.classList.add('hidden'));
      document.getElementById(`util-pane-${btn.dataset.util}`).classList.remove('hidden');
    });
  });

  // JSON
  const jsonIn = document.getElementById('json-input'), jsonSt = document.getElementById('json-status');
  document.getElementById('json-format').addEventListener('click', () => {
    try { jsonIn.value = JSON.stringify(JSON.parse(jsonIn.value), null, 2); jsonSt.textContent = '✅ 有効なJSON（整形完了）'; }
    catch (e) { jsonSt.textContent = '❌ JSONエラー: ' + e.message; }
  });
  document.getElementById('json-minify').addEventListener('click', () => {
    try { jsonIn.value = JSON.stringify(JSON.parse(jsonIn.value)); jsonSt.textContent = '✅ 有効なJSON（圧縮完了）'; }
    catch (e) { jsonSt.textContent = '❌ JSONエラー: ' + e.message; }
  });
  document.getElementById('json-copy').addEventListener('click', () => copyText(jsonIn.value));

  // Encode / JWT
  const encIn = document.getElementById('enc-input'), encOut = document.getElementById('enc-output');
  document.getElementById('enc-b64-e').addEventListener('click', () => { encOut.value = btoa(unescape(encodeURIComponent(encIn.value))); });
  document.getElementById('enc-b64-d').addEventListener('click', () => {
    try { encOut.value = decodeURIComponent(escape(atob(encIn.value.trim()))); } catch { encOut.value = 'デコードエラー: 無効なBase64文字列です'; }
  });
  document.getElementById('enc-url-e').addEventListener('click', () => { encOut.value = encodeURIComponent(encIn.value); });
  document.getElementById('enc-url-d').addEventListener('click', () => {
    try { encOut.value = decodeURIComponent(encIn.value); } catch { encOut.value = 'URLデコードエラー'; }
  });
  document.getElementById('enc-jwt-d').addEventListener('click', () => {
    try {
      const parts = encIn.value.trim().split('.');
      if (parts.length < 2) throw new Error('JWT形式ではありません');
      const dec = s => JSON.parse(decodeURIComponent(escape(atob(s.replace(/-/g,'+').replace(/_/g,'/')))));
      encOut.value = JSON.stringify({ header: dec(parts[0]), payload: dec(parts[1]) }, null, 2);
    } catch (e) { encOut.value = 'JWTエラー: ' + e.message; }
  });

  // Text Counter
  const txtIn = document.getElementById('txt-input');
  function updateTextStats() {
    const v = txtIn.value;
    const noSpace = v.replace(/\s/g, '').length;
    const lines = v === '' ? 0 : v.split(/\r?\n/).length;
    const words = v.trim() === '' ? 0 : v.trim().split(/\s+/).length;
    const bytes = new Blob([v]).size;
    document.getElementById('txt-stats-bar').textContent = `文字数: ${v.length} | 空白除き: ${noSpace} | 行数: ${lines} | 単語数: ${words} | UTF-8 Bytes: ${bytes}`;
  }
  txtIn.addEventListener('input', updateTextStats);
  document.querySelectorAll('[data-txtact]').forEach(btn => {
    btn.addEventListener('click', () => {
      const act = btn.dataset.txtact; let v = txtIn.value;
      if (act === 'upper') v = v.toUpperCase();
      else if (act === 'lower') v = v.toLowerCase();
      else if (act === 'trim') v = v.split('\n').map(l => l.trim()).join('\n');
      else if (act === 'dedupe') v = [...new Set(v.split('\n'))].join('\n');
      else if (act === 'sort') v = v.split('\n').sort().join('\n');
      else if (act === 'reverse') v = v.split('\n').reverse().join('\n');
      txtIn.value = v; updateTextStats();
    });
  });

  // Regex
  function runRegex() {
    const pat = document.getElementById('rx-pattern').value, flg = document.getElementById('rx-flags').value;
    const text = document.getElementById('rx-text').value, resEl = document.getElementById('rx-result'), cntEl = document.getElementById('rx-count');
    try {
      const rx = new RegExp(pat, flg); let count = 0;
      const esc = s => s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
      if (!pat) { resEl.textContent = text; cntEl.textContent = '0'; return; }
      resEl.innerHTML = esc(text).replace(rx, m => { count++; return `<mark>${m}</mark>`; });
      cntEl.textContent = count;
    } catch (e) { resEl.textContent = '正規表現エラー: ' + e.message; cntEl.textContent = '0'; }
  }
  ['rx-pattern', 'rx-flags', 'rx-text'].forEach(id => document.getElementById(id).addEventListener('input', runRegex));
  runRegex();

  // UUID & Hash
  document.getElementById('uuid-gen-btn').addEventListener('click', () => {
    document.getElementById('uuid-out').value = Array.from({ length: 5 }, () => crypto.randomUUID()).join('\n');
  });
  document.getElementById('uuid-gen-btn').click();
  document.getElementById('hash-in').addEventListener('input', async e => {
    const data = new TextEncoder().encode(e.target.value);
    const toHex = buf => Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2,'0')).join('');
    document.getElementById('hash-sha1').textContent = toHex(await crypto.subtle.digest('SHA-1', data));
    document.getElementById('hash-sha256').textContent = toHex(await crypto.subtle.digest('SHA-256', data));
    document.getElementById('hash-sha512').textContent = toHex(await crypto.subtle.digest('SHA-512', data));
  });

  // Timer
  let secLeft = 25 * 60, timerId = null;
  const tDisp = document.getElementById('timer-display');
  function drawTimer() { tDisp.textContent = `${String(Math.floor(secLeft / 60)).padStart(2, '0')}:${String(secLeft % 60).padStart(2, '0')}`; }
  function beep() {
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)(), osc = ctx.createOscillator();
      osc.frequency.value = 880; osc.connect(ctx.destination); osc.start();
      setTimeout(() => { osc.stop(); ctx.close(); }, 350);
    } catch {}
  }
  document.getElementById('timer-start').addEventListener('click', () => {
    if (timerId) { clearInterval(timerId); timerId = null; return; }
    timerId = setInterval(() => {
      if (secLeft > 0) { secLeft--; drawTimer(); }
      else { clearInterval(timerId); timerId = null; beep(); showToast('⏰ タイマー終了！'); }
    }, 1000);
  });
  document.getElementById('timer-pomo').addEventListener('click', () => { clearInterval(timerId); timerId = null; secLeft = 25 * 60; drawTimer(); });
  document.getElementById('timer-break').addEventListener('click', () => { clearInterval(timerId); timerId = null; secLeft = 5 * 60; drawTimer(); });
  document.getElementById('timer-reset').addEventListener('click', () => { clearInterval(timerId); timerId = null; secLeft = 25 * 60; drawTimer(); });
})();