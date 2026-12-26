// Progress page for build-your-own-micrograd. Static: reads stages/index.json, stages/*.md and the
// learner's .grad/state.json (written by `./grad test`, pushed by `./grad submit`).
(() => {
  const VIDEO = 'VMj-3S1tku0';
  const $ = (sel) => document.querySelector(sel);

  const ICONS = {
    check: '<svg viewBox="0 0 24 24"><path d="M6 12l4 4 8-8" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    lock: '<svg viewBox="0 0 24 24"><rect x="5" y="11" width="14" height="10" rx="2" fill="none" stroke="currentColor" stroke-width="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3" fill="none" stroke="currentColor" stroke-width="2"/></svg>',
    play: '<svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z" fill="currentColor"/></svg>',
    code: '<svg viewBox="0 0 24 24"><path d="M9 8l-4 4 4 4M15 8l4 4-4 4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    flask: '<svg viewBox="0 0 24 24"><path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 1.8 3h10.4a2 2 0 0 0 1.8-3l-5-9V3" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>',
    bulb: '<svg viewBox="0 0 24 24"><path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>',
    rocket: '<svg viewBox="0 0 24 24"><path d="M5 15c-1.5 1.5-2 5-2 5s3.5-.5 5-2M9 13l2 2M14.5 4.5C17 2 21 3 21 3s1 4-1.5 6.5L13 16l-5-5z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>',
    x: '<svg viewBox="0 0 24 24"><path d="M7 7l10 10M17 7L7 17" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg>',
    github: '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M12 2a10 10 0 0 0-3.16 19.49c.5.09.68-.22.68-.48v-1.7c-2.78.6-3.37-1.34-3.37-1.34-.45-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.61.07-.61 1 .07 1.53 1.03 1.53 1.03.9 1.52 2.34 1.08 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.94 0-1.09.39-1.98 1.03-2.68-.1-.25-.45-1.27.1-2.65 0 0 .84-.27 2.75 1.02a9.6 9.6 0 0 1 5 0c1.91-1.29 2.75-1.02 2.75-1.02.55 1.38.2 2.4.1 2.65.64.7 1.03 1.59 1.03 2.68 0 3.84-2.34 4.69-4.57 4.93.36.31.68.92.68 1.85v2.75c0 .27.18.58.69.48A10 10 0 0 0 12 2z"/></svg>',
    terminal: '<svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="16" rx="2" fill="none" stroke="currentColor" stroke-width="2"/><path d="M7 9l3 3-3 3M13 15h4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    award: '<svg viewBox="0 0 24 24"><circle cx="12" cy="9" r="6" fill="none" stroke="currentColor" stroke-width="2"/><path d="M8.5 13.9L7 22l5-3 5 3-1.5-8.1" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>',
    history: '<svg viewBox="0 0 24 24"><path d="M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5M12 7v5l3 3" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    linkedin: '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.34V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28zM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13zM7.12 20.45H3.56V9h3.56v11.45zM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0z"/></svg>',
    copy: '<svg viewBox="0 0 24 24"><rect x="9" y="9" width="11" height="11" rx="2" fill="none" stroke="currentColor" stroke-width="2"/><path d="M5 15V5a2 2 0 0 1 2-2h8" fill="none" stroke="currentColor" stroke-width="2"/></svg>',
  };

  // ---------- storage (optional; the page works without it) ----------
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} },
  };

  // ---------- where am I? ----------
  // The repo the clone command points at when the page isn't served from someone's GitHub Pages.
  const UPSTREAM = { owner: 'vitalikpi', repo: 'build-your-own-micrograd' };

  function githubRepo() {
    const host = location.hostname;
    if (!host.endsWith('.github.io')) return null;
    const owner = host.split('.')[0];
    const seg = location.pathname.split('/').filter(Boolean)[0];
    const repo = seg && !seg.includes('.') ? seg : `${owner}.github.io`;
    return { owner, repo };
  }

  // ---------- progress: race all sources, keep the furthest one ----------
  // Stage numbers only go up, so a stale source can never move you backwards.
  function fetchJSON(url, opts = {}, ms = 6000) {
    const ctl = new AbortController();
    const timer = setTimeout(() => ctl.abort(), ms);
    return fetch(url, { cache: 'no-store', signal: ctl.signal, ...opts })
      .then((r) => { if (!r.ok) throw new Error(`${r.status}`); return r.json(); })
      .finally(() => clearTimeout(timer));
  }

  async function loadProgress() {
    const gh = githubRepo();
    const t = Date.now();
    const path = '.grad/state.json';
    const sources = gh ? [
      { name: 'GitHub API', url: `https://api.github.com/repos/${gh.owner}/${gh.repo}/contents/${path}`,
        opts: { headers: { Accept: 'application/vnd.github.raw+json' } } },
      { name: 'raw.githubusercontent', url: `https://raw.githubusercontent.com/${gh.owner}/${gh.repo}/HEAD/${path}?t=${t}` },
      { name: 'GitHub Pages', url: `${path}?t=${t}` },
    ] : [
      { name: 'local file', url: `${path}?t=${t}` },
    ];
    const results = await Promise.allSettled(sources.map((s) => fetchJSON(s.url, s.opts)));
    let best = null;
    results.forEach((r, i) => {
      if (r.status !== 'fulfilled' || typeof r.value?.stage !== 'number') return;
      if (!best || r.value.stage > best.state.stage) best = { state: r.value, source: sources[i].name };
    });
    const failed = sources.filter((_, i) => results[i].status !== 'fulfilled').map((s) => s.name);
    return { best, failed, tried: sources.map((s) => s.name) };
  }

  // ---------- stage markdown → structured parts ----------
  const WATCH = /(\d[\d:]*) – (\d[\d:]*) — (https:\/\/\S+)/;
  const secs = (t) => t.split(':').reduce((s, p) => s * 60 + Number(p), 0);

  // A ```quiz block: `at: 1:29:15`, `q: question`, `- option` lines (one ends in "(correct)"),
  // `why: explanation`. Other keys (like `reveal:`) are notes for the author.
  function parseQuiz(body) {
    const q = { options: [] };
    for (const line of body.split('\n')) {
      let m = line.match(/^(at|q|why):\s*(.*)$/);
      if (m) q[m[1]] = m[2].trim();
      else if ((m = line.match(/^-\s+(.*?)(\s*\(correct\))?\s*$/))) q.options.push({ text: m[1], correct: !!m[2] });
    }
    if (!q.at || !q.q || !q.options.some((o) => o.correct)) return null;
    return { ...q, t: secs(q.at) };
  }

  function parseStage(md) {
    const quizzes = [];
    md = md.replace(/```quiz\n([\s\S]*?)```/g, (_, body) => {
      const q = parseQuiz(body);
      if (q) quizzes.push(q);
      return '';
    }).replace(/<!-- Quiz:[\s\S]*?-->/, '');
    quizzes.sort((a, b) => a.t - b.t);
    const lines = md.split('\n');
    const title = lines[0].replace(/^#\s*Stage \d+:\s*/, '');
    let i = 1;
    while (i < lines.length && !lines[i].startsWith('**Watch:**')) i++;
    const segments = [];
    for (; i < lines.length && lines[i].trim(); i++) {
      const m = lines[i].match(WATCH);
      if (m) segments.push({ from: m[1], to: m[2], start: secs(m[1]), end: secs(m[2]), caption: '' });
      else if (segments.length && /^\(.*\)$/.test(lines[i].trim())) {
        segments[segments.length - 1].caption = lines[i].trim().slice(1, -1);
      }
    }
    const rest = lines.slice(i).join('\n');
    const parts = rest.split(/^## /m);
    const intro = parts.shift().trim();
    const sections = parts.map((p) => {
      const nl = p.indexOf('\n');
      return { heading: p.slice(0, nl).trim(), body: p.slice(nl + 1).trim() };
    });
    return { title, segments, intro, sections, quizzes };
  }

  const mdToHtml = (s) => marked.parse(s);
  const inline = (s) => marked.parseInline(s);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const pad = (n) => String(n).padStart(2, '0');

  function duration(segments) {
    const s = segments.reduce((a, g) => a + g.end - g.start, 0);
    return s >= 3600 ? `${Math.floor(s / 3600)} h ${Math.round((s % 3600) / 60)} min` : `${Math.round(s / 60)} min`;
  }

  // ---------- app state ----------
  // state.stage is the stage you're on; one past the last stage means everything has passed.
  const app = { stages: [], state: { stage: 1 }, source: null, cache: new Map() };
  let renderSeq = 0;

  // Progress only moves forward, so a stale fetch never replaces newer state.
  function applyProgress(progress) {
    const next = progress.best?.state;
    if (next && next.stage >= app.state.stage) {
      app.state = { ...next };
    }
    app.state.stage = Math.min(Math.max(1, app.state.stage), app.stages.length + 1);
    showSource(progress);
    celebrate();
  }

  const statusOf = (num) => num < app.state.stage ? 'done' : num === app.state.stage ? 'current' : 'locked';
  const currentNum = () => Math.min(app.state.stage, app.stages.length);

  async function stageMd(stage) {
    if (!app.cache.has(stage.slug)) {
      app.cache.set(stage.slug, fetch(`stages/${stage.slug}.md`, { cache: 'no-store' }).then((r) => {
        if (!r.ok) throw new Error(`stages/${stage.slug}.md: ${r.status}`);
        return r.text();
      }));
    }
    return app.cache.get(stage.slug);
  }

  // ---------- sidebar ----------
  function renderSidebar(activeNum) {
    const total = app.stages.length;
    const done = app.stages.filter((s) => statusOf(s.num) === 'done').length;
    $('#progress-text').textContent = `${done} of ${total} stages complete`;
    $('#progress-pct').textContent = `${Math.round((done / total) * 100)}%`;
    $('#progress-fill').style.width = `${(done / total) * 100}%`;

    const start = app.state.stage > 1 ? 'done' : '';
    $('#stage-list').innerHTML = `<li class="stage-item start ${start}${activeNum === 0 ? ' active' : ''}">
        <a href="#/stage/00">
          <span class="stage-dot">${start ? ICONS.check : '00'}</span>
          <span class="stage-text"><span class="stage-name">Get started</span><span class="stage-meta">Fork, clone, test</span></span>
        </a></li>` + app.stages.map((s) => {
      const st = statusOf(s.num);
      const name = s.title.replace(/^Stage \d+:\s*/, '');
      const meta = st === 'done' ? 'Completed'
        : st === 'current' ? 'In progress' : 'Locked';
      const dot = st === 'done' ? ICONS.check : st === 'locked' ? ICONS.lock : pad(s.num);
      return `<li class="stage-item ${st}${s.num === activeNum ? ' active' : ''}">
        <a href="#/stage/${pad(s.num)}" ${st === 'locked' ? 'aria-disabled="true" tabindex="-1"' : ''}>
          <span class="stage-dot">${dot}</span>
          <span class="stage-text"><span class="stage-name">${inline(name)}</span><span class="stage-meta">${meta}</span></span>
        </a></li>`;
    }).join('') + (() => {
      const st = allDone() ? 'done' : 'locked';
      return `<li class="stage-item cert-item ${st}${activeNum === CERT.num ? ' active' : ''}">
        <a href="${CERT.href}">
          <span class="stage-dot">${ICONS.award}</span>
          <span class="stage-text"><span class="stage-name">Certificate</span><span class="stage-meta">${st === 'done' ? 'Earned' : 'After stage 13'}</span></span>
        </a></li>`;
    })();
  }

  // ---------- stage page ----------
  function videoCard(segments, quizzes) {
    if (!segments.length) return '';
    const tabs = segments.length > 1
      ? `<div class="video-tabs">${segments.map((g, i) => `<button class="video-tab${i ? '' : ' active'}" data-i="${i}">Part ${i + 1} · ${g.from}–${g.to}</button>`).join('')}</div>`
      : '';
    return `<section class="card">
      <div class="card-head"><span class="icon violet">${ICONS.play}</span>Watch<span class="sub">${duration(segments)} of video</span></div>
      ${tabs}
      <div class="video-wrap"><div class="video-frame"><iframe id="video" title="Lecture segment" loading="lazy"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
        allowfullscreen src="${embed(segments[0])}"></iframe></div><div class="quiz" id="quiz" hidden></div></div>
      <div class="video-caption" id="video-caption">${caption(segments[0])}</div>
      ${quizzes.length ? '<div class="video-quiz" id="quiz-score"></div>' : ''}
    </section>`;
  }
  const embed = (g) => `https://www.youtube-nocookie.com/embed/${VIDEO}?start=${g.start}&end=${g.end}&rel=0&modestbranding=1` +
    `&enablejsapi=1&origin=${encodeURIComponent(location.origin)}`;

  // ---------- quizzes: the video pauses at each ```quiz `at:` time and asks ----------
  // Answers are kept in this browser only (localStorage); nothing is graded.
  let ytApi = null;
  let quizTimer = null;

  function youtubeApi() {
    ytApi ||= new Promise((resolve) => {
      window.onYouTubeIframeAPIReady = () => resolve(window.YT);
      const s = document.createElement('script');
      s.src = 'https://www.youtube.com/iframe_api';
      document.head.appendChild(s);
    });
    return ytApi;
  }

  const quizKey = (num, q) => `quiz:${num}:${q.at}`;
  function quizAnswer(num, q) {
    try { return localStorage.getItem(quizKey(num, q)); } catch { return null; }
  }
  function saveQuizAnswer(num, q, value) {
    try { value ? localStorage.setItem(quizKey(num, q), value) : localStorage.removeItem(quizKey(num, q)); } catch { /* private mode */ }
  }

  async function startQuizzes(num, quizzes) {
    clearInterval(quizTimer);
    if (!quizzes.length) return;
    quizScore(num, quizzes);
    const seq = renderSeq;
    const YT = await youtubeApi();
    if (seq !== renderSeq || !$('#video')) return;
    const player = new YT.Player('video');
    let last = null;
    quizTimer = setInterval(() => {
      if (seq !== renderSeq) return clearInterval(quizTimer);
      if (typeof player.getPlayerState !== 'function' || player.getPlayerState() !== YT.PlayerState.PLAYING) return;
      const t = player.getCurrentTime();
      // only normal playback crosses a quiz; a seek (a jump of seconds) doesn't trigger one
      if (last !== null && t > last && t - last < 2) {
        const q = quizzes.find((q) => last < q.t && q.t <= t && !quizAnswer(num, q));
        if (q) {
          player.pauseVideo();
          showQuiz(num, q, player, quizzes);
        }
      }
      last = t;
    }, 250);
  }

  function showQuiz(num, q, player, quizzes) {
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    const box = $('#quiz');
    box.innerHTML = `<div class="quiz-card">
      <div class="quiz-kicker">Quick check · ${esc(q.at)}</div>
      <div class="quiz-q">${esc(q.q)}</div>
      <div class="quiz-options">${q.options.map((o, i) => `<button class="quiz-option" data-i="${i}">${esc(o.text)}</button>`).join('')}</div>
      <div class="quiz-why" hidden></div>
      <div class="quiz-actions"><button class="btn ghost quiz-continue">Skip</button></div>
    </div>`;
    box.hidden = false;
    const cont = box.querySelector('.quiz-continue');
    box.querySelectorAll('.quiz-option').forEach((btn) => btn.addEventListener('click', () => {
      const picked = q.options[btn.dataset.i];
      box.querySelectorAll('.quiz-option').forEach((b) => {
        b.disabled = true;
        b.classList.toggle('right', q.options[b.dataset.i].correct);
      });
      if (!picked.correct) btn.classList.add('wrong');
      const why = box.querySelector('.quiz-why');
      why.innerHTML = `<strong>${picked.correct ? 'Right.' : 'Not quite.'}</strong> ${esc(q.why || '')}`;
      why.hidden = false;
      saveQuizAnswer(num, q, picked.correct ? 'right' : 'wrong');
      cont.textContent = 'Continue';
      cont.classList.remove('ghost');
      quizScore(num, quizzes);
    }));
    cont.addEventListener('click', () => {
      box.hidden = true;
      player.playVideo();
    });
  }

  function quizScore(num, quizzes) {
    const el = $('#quiz-score');
    if (!el) return;
    const answers = quizzes.map((q) => quizAnswer(num, q)).filter(Boolean);
    const right = answers.filter((a) => a === 'right').length;
    el.innerHTML = `${ICONS.bulb}The video pauses ${quizzes.length} time${quizzes.length === 1 ? '' : 's'} for a quick question` +
      (answers.length ? ` · ${right} of ${answers.length} right · <button class="link-btn" id="quiz-reset">ask again</button>` : '');
    $('#quiz-reset')?.addEventListener('click', () => {
      quizzes.forEach((q) => saveQuizAnswer(num, q, null));
      quizScore(num, quizzes);
    });
  }
  const caption = (g) => `<strong>${g.from} – ${g.to}</strong>${g.caption ? ` · ${esc(g.caption)}` : ''} · stops automatically at ${g.to}`;

  function doneBanner(st) {
    if (st !== 'done') return '';
    return `<div class="banner ok"><span class="icon">${ICONS.check}</span><div>
      <div class="banner-title">Stage complete</div></div></div>`;
  }

  // ---------- expression graphs: a ```graph block in a stage is drawn as a diagram ----------
  // Lines are `a = 1.5` (a leaf), `e = a * b`, `d = e + c` or `o = n.tanh()`; `#` starts a comment. Laid out left to right like the video's
  // draw_dot: each node shows its value and a "grad ?" for the learner to work out.
  function graphSvg(src) {
    const nodes = new Map();
    for (const line of src.split('\n').map((l) => l.replace(/#.*/, '').trim()).filter(Boolean)) {
      let m = line.match(/^(\w+)\s*=\s*(-?[\d.]+)$/);
      if (m) { nodes.set(m[1], { name: m[1], data: Number(m[2]), kids: [] }); continue; }
      m = line.match(/^(\w+)\s*=\s*(\w+)\.tanh\(\)$/);
      if (m && nodes.has(m[2])) {
        const k = nodes.get(m[2]);
        nodes.set(m[1], { name: m[1], op: 'tanh', kids: [k], data: Math.tanh(k.data) });
        continue;
      }
      m = line.match(/^(\w+)\s*=\s*(\w+)\s*([+*])\s*(\w+)$/);
      if (!m || !nodes.has(m[2]) || !nodes.has(m[4])) return null;
      const [x, y] = [nodes.get(m[2]), nodes.get(m[4])];
      nodes.set(m[1], { name: m[1], op: m[3], kids: [x, y], data: m[3] === '+' ? x.data + y.data : x.data * y.data });
    }
    const all = [...nodes.values()];
    if (!all.some((n) => n.op)) return null;

    // columns: a result sits one past its deepest input, a leaf just before its first use
    all.forEach((n) => { n.col = n.op ? Math.max(...n.kids.map((k) => k.col)) + 1 : 0; });
    all.filter((n) => !n.op).forEach((n) => {
      const uses = all.filter((u) => u.kids.includes(n)).map((u) => u.col);
      if (uses.length) n.col = Math.min(...uses) - 1;
    });
    // rows: leaves in the order the output reaches them, each result between its inputs
    let row = 0;
    const place = (n) => {
      if (n.y == null) n.y = n.op ? n.kids.reduce((sum, k) => sum + place(k), 0) / n.kids.length : row++;
      return n.y;
    };
    for (let i = all.length - 1; i >= 0; i--) place(all[i]);

    const BW = 112, BH = 64, GAP = 76, RH = 80, PAD = 4, R = 15;
    const x = (n) => PAD + n.col * (BW + GAP);
    const y = (n) => PAD + n.y * RH;
    const fmt = (v) => String(Number(v.toFixed(4)));
    const cols = Math.max(...all.map((n) => n.col)) + 1;
    const w = PAD * 2 + cols * BW + (cols - 1) * GAP;
    const h = PAD * 2 + Math.max(...all.map((n) => n.y)) * RH + BH;

    let edges = '', ops = '', boxes = '';
    for (const n of all) {
      const cy = y(n) + BH / 2;
      if (n.op) {
        const cx = x(n) - GAP / 2;
        for (const k of n.kids) {
          const [sx, sy] = [x(k) + BW, y(k) + BH / 2];
          const mx = (sx + cx - R) / 2;
          edges += `<path d="M${sx},${sy} C${mx},${sy} ${mx},${cy} ${cx - R},${cy}"/>`;
        }
        edges += `<path d="M${cx + R},${cy} L${x(n)},${cy}"/>`;
        ops += `<circle cx="${cx}" cy="${cy}" r="${R}"/><text x="${cx}" y="${cy + 5}"${n.op.length > 1 ? ' class="dag-word"' : ''}>${n.op}</text>`;
      }
      boxes += `<g transform="translate(${x(n)},${y(n)})"><rect width="${BW}" height="${BH}" rx="8"/>
        <text class="dag-name" x="${BW / 2}" y="18">${esc(n.name)}</text><line x1="0" x2="${BW}" y1="26" y2="26"/>
        <text x="10" y="43">data <tspan class="dag-num">${fmt(n.data)}</tspan></text>
        <text x="10" y="58">grad <tspan class="dag-grad">?</tspan></text></g>`;
    }
    return `<svg class="dag" viewBox="0 0 ${w} ${h}" width="${w}" role="img" aria-label="Expression graph">
      <g class="dag-edges">${edges}</g><g class="dag-ops">${ops}</g><g class="dag-boxes">${boxes}</g></svg>`;
  }

  function cmd(text) {
    return `<div class="cmd"><code>${esc(text)}</code><button class="copy" data-copy="${esc(text)}">${ICONS.copy}Copy</button></div>`;
  }

  function nextSteps(num) {
    return `<section class="card">
      <div class="card-head"><span class="icon blue">${ICONS.rocket}</span>Next steps</div>
      <div class="card-body"><ol class="steps">
        <li><div class="step-body"><p>Write your code and run the tests until they pass.</p>${cmd('./grad test')}</div></li>
        <li><div class="step-body"><p>Submit: it tests, commits everything and pushes. A pass unlocks the next stage.</p>${cmd('./grad submit')}</div></li>
        <li><div class="step-body"><p>Come back here and click <strong>Next</strong>. The page re-checks your progress and opens the next stage.</p></div></li>
      </ol></div>
    </section>`;
  }

  function pager(num) {
    const prev = num === 1 ? START : app.stages.find((s) => s.num === num - 1);
    const next = num === app.stages.length ? CERT : app.stages.find((s) => s.num === num + 1);
    const link = (s, cls, label) => {
      return `<a class="${cls}" href="${s.href || `#/stage/${pad(s.num)}`}"><small>${label}</small>${inline(s.title.replace(/^Stage \d+:\s*/, ''))}</a>`;
    };
    return `<div class="pager">${prev ? link(prev, 'prev', '← Previous') : '<span></span>'}${next ? link(next, 'next', 'Next →') : ''}</div>`;
  }

  async function renderStage(num) {
    const seq = ++renderSeq;
    const stage = app.stages.find((s) => s.num === num) || app.stages[0];
    let st = statusOf(stage.num);
    renderSidebar(stage.num);
    $('#topbar-title').textContent = `Stage ${pad(stage.num)} of ${app.stages.length}`;
    const content = $('#content');

    // Looks locked: the page may be stale (you just passed a stage), so re-check first.
    if (st === 'locked') {
      content.innerHTML = `<h1 class="stage-title">${inline(stage.title.replace(/^Stage \d+:\s*/, ''))}</h1>
        <div class="locked-view"><h2>Checking your progress…</h2></div>`;
      applyProgress(await loadProgress());
      if (seq !== renderSeq) return;
      renderSidebar(stage.num);
      st = statusOf(stage.num);
    }

    const pill = st === 'done' ? `<span class="pill done">${ICONS.check}Completed</span>`
      : st === 'current' ? '<span class="pill current">Current stage</span>'
      : `<span class="pill locked">${ICONS.lock}Locked</span>`;
    const eyebrow = `<div class="eyebrow"><span>Stage ${pad(stage.num)} of ${app.stages.length}</span>${pill}</div>`;

    if (st === 'locked') {
      content.innerHTML = `${eyebrow}<h1 class="stage-title">${inline(stage.title.replace(/^Stage \d+:\s*/, ''))}</h1>
        <div class="locked-view"><div class="lock">${ICONS.lock}</div>
        <h2>Not unlocked yet</h2><p>Finish stage ${pad(app.state.stage)} first. Each stage builds on the one before.</p>
        <p><a class="btn" href="#/stage/${pad(app.state.stage)}">Go to stage ${pad(app.state.stage)}</a>
        <button class="btn" id="recheck">Check again</button></p></div>${pager(stage.num)}`;
      $('#recheck').addEventListener('click', () => renderStage(stage.num));
      animate(content);
      return;
    }

    let md;
    try {
      md = await stageMd(stage);
    } catch (e) {
      if (seq !== renderSeq) return;
      content.innerHTML = `<div class="banner fail"><span class="icon">${ICONS.x}</span><div><div class="banner-title">Couldn't load this stage</div><div class="banner-sub">${esc(e.message)}</div></div></div>`;
      return;
    }
    if (seq !== renderSeq) return;
    const s = parseStage(md);
    const task = s.sections.find((x) => /^task/i.test(x.heading));
    const checks = s.sections.find((x) => /^checks?$/i.test(x.heading));
    const hints = s.sections.filter((x) => x !== task && x !== checks);

    content.innerHTML = `
      ${eyebrow}
      <h1 class="stage-title">${inline(s.title)}</h1>
      ${doneBanner(st)}
      ${videoCard(s.segments, s.quizzes)}
      ${s.intro ? `<div class="md" style="margin:0 4px 20px;color:var(--muted)">${mdToHtml(s.intro)}</div>` : ''}
      ${task ? `<section class="card"><div class="card-head"><span class="icon blue">${ICONS.code}</span>Your task</div><div class="card-body md">${mdToHtml(task.body)}</div></section>` : ''}
      ${checks ? `<section class="card"><div class="card-head"><span class="icon green">${ICONS.flask}</span>Tests<span class="sub">what <code>./grad test</code> checks</span></div><div class="card-body md checks${st === 'done' ? ' passed' : ''}">${mdToHtml(checks.body)}</div></section>` : ''}
      ${hints.length ? `<section class="card"><div class="card-head"><span class="icon amber">${ICONS.bulb}</span>Hints &amp; concepts<span class="sub">open when you need them</span></div>
        ${hints.map((h) => `<details class="hint"><summary>${inline(h.heading)}</summary><div class="md">${mdToHtml(h.body)}</div></details>`).join('')}</section>` : ''}
      ${st === 'current' ? nextSteps(stage.num) : ''}
      ${pager(stage.num)}`;

    content.querySelectorAll('code.language-graph').forEach((el) => {
      const svg = graphSvg(el.textContent);
      if (svg) el.parentElement.insertAdjacentHTML('afterend', `<div class="dag-wrap">${svg}</div>`);
    });
    content.querySelectorAll('pre code:not(.language-graph)').forEach((el) => {
      if (window.hljs) hljs.highlightElement(el);
    });
    content.querySelectorAll('.video-tab').forEach((btn) => btn.addEventListener('click', () => {
      const g = s.segments[Number(btn.dataset.i)];
      content.querySelectorAll('.video-tab').forEach((b) => b.classList.toggle('active', b === btn));
      $('#video').src = embed(g);
      $('#video-caption').innerHTML = caption(g);
    }));
    startQuizzes(stage.num, s.quizzes);
    animate(content);
  }

  // ---------- stage 00: the landing page ----------
  const START = { num: 0, title: 'Get started' };

  function renderStart() {
    ++renderSeq;
    renderSidebar(0);
    $('#topbar-title').textContent = 'Get started';
    const { owner, repo } = githubRepo() || UPSTREAM;
    const url = `https://github.com/${owner}/${repo}`;
    const started = app.state.stage > 1;
    const content = $('#content');
    content.innerHTML = `
      <section class="hero">
        <div class="eyebrow"><span>Stage 00</span><span class="pill current">Start here</span></div>
        <h1 class="hero-title">Build micrograd from scratch</h1>
        <p class="hero-lede">A tiny autograd engine and a neural net, one stage at a time, alongside Andrej Karpathy.</p>
        <div class="hero-cta">
          <a class="btn" href="#/stage/${pad(currentNum())}">${started ? `Continue with stage ${pad(currentNum())}` : 'Start stage 01'} →</a>
          <a class="btn ghost" href="${url}" target="_blank" rel="noopener">${ICONS.github}View on GitHub</a>
        </div>
        <ul class="hero-stats">
          <li><strong>${app.stages.length}</strong><span>stages</span></li>
          <li><strong>2½ h</strong><span>of lecture</span></li>
          <li><strong>~200</strong><span>lines of Python you write</span></li>
          <li><strong>1</strong><span>dependency: pytest</span></li>
        </ul>
      </section>

      <section class="card">
        <div class="card-head"><span class="icon violet">${ICONS.play}</span>How each stage works</div>
        <div class="card-body"><ul class="how">
          <li><span class="icon violet">${ICONS.play}</span><div><strong>Watch</strong><p>Karpathy builds it in the lecture.</p></div></li>
          <li><span class="icon blue">${ICONS.code}</span><div><strong>Build</strong><p>You write it yourself.</p></div></li>
          <li><span class="icon green">${ICONS.flask}</span><div><strong>Test</strong><p><code>./grad test</code> unlocks the next stage.</p></div></li>
        </ul></div>
      </section>

      <section class="card">
        <div class="card-head"><span class="icon blue">${ICONS.terminal}</span>Do it yourself</div>
        <div class="card-body"><ol class="steps">
          <li><div class="step-body"><p><strong>Fork it.</strong> Your fork gets your own progress page.</p>
            <a class="btn ghost" href="${url}/fork" target="_blank" rel="noopener">${ICONS.github}Fork on GitHub</a></div></li>
          <li><div class="step-body"><p><strong>Clone it.</strong> Put your GitHub username in place of <code>&lt;you&gt;</code>.</p>
            ${cmd(`git clone https://github.com/<you>/${repo}.git && cd ${repo}`)}</div></li>
          <li><div class="step-body"><p><strong>Test it.</strong> Stage 01 fails until you write it.</p>
            ${cmd('pip install pytest && ./grad test')}</div></li>
        </ol></div>
      </section>
      ${pager(0)}`;
    animate(content);
  }

  // ---------- certificate: what a finished fork shows at its front door ----------
  const CERT = { num: -1, title: 'Your certificate', href: '#/certificate' };
  const allDone = () => app.state.stage > app.stages.length;
  const day = (iso) => new Date(iso).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' });

  // Who finished and how: name, completion date, and their own commits to solution/.
  // Everything here is public GitHub data, and every piece is optional.
  async function certFacts(gh) {
    const api = `https://api.github.com/repos/${gh.owner}/${gh.repo}`;
    const [user, info, last, mine] = await Promise.allSettled([
      fetchJSON(`https://api.github.com/users/${gh.owner}`),
      fetchJSON(api),
      fetchJSON(`${api}/commits?path=.grad/state.json&per_page=1`),
      fetchJSON(`${api}/commits?path=solution&author=${gh.owner}&per_page=100`),
    ]);
    const ok = (r) => (r.status === 'fulfilled' ? r.value : null);
    const commits = ok(mine) || [];
    return {
      name: ok(user)?.name || gh.owner,
      branch: ok(info)?.default_branch || 'HEAD',
      finished: ok(last)?.[0]?.commit.committer.date,
      count: commits.length,
      capped: commits.length === 100,
      first: commits.length ? commits[commits.length - 1].commit.author.date : null,
      latest: commits.length ? commits[0].commit.author.date : null,
    };
  }

  async function renderCertificate() {
    const seq = ++renderSeq;
    renderSidebar(CERT.num);
    $('#topbar-title').textContent = 'Certificate';
    const content = $('#content');

    if (!allDone()) {
      content.innerHTML = '<div class="locked-view"><h2>Checking your progress…</h2></div>';
      applyProgress(await loadProgress());
      if (seq !== renderSeq) return;
      renderSidebar(CERT.num);
    }
    if (!allDone()) {
      content.innerHTML = `<div class="locked-view"><div class="lock">${ICONS.award}</div>
        <h2>Your certificate is waiting</h2><p>Pass all ${app.stages.length} stages and it shows up here, ready to share.</p>
        <p><a class="btn" href="#/stage/${pad(currentNum())}">Go to stage ${pad(currentNum())}</a></p></div>`;
      animate(content);
      return;
    }

    const gh = githubRepo();
    content.innerHTML = '<div class="loading"><div class="spinner"></div>Loading certificate…</div>';
    const f = gh ? await certFacts(gh) : null;
    if (seq !== renderSeq) return;

    const repoUrl = gh && `https://github.com/${gh.owner}/${gh.repo}`;
    const certUrl = `${location.origin}${location.pathname}#/certificate`;
    const when = f?.finished ? new Date(f.finished) : new Date();
    const days = f?.first ? Math.max(1, Math.round((new Date(f.latest) - new Date(f.first)) / 86400000) + 1) : 0;
    const linkedinAdd = 'https://www.linkedin.com/profile/add?' + new URLSearchParams({
      startTask: 'CERTIFICATION_NAME', name: 'Built micrograd from scratch', organizationName: 'build-your-own-micrograd',
      issueYear: when.getFullYear(), issueMonth: when.getMonth() + 1, certUrl,
    });
    const file = (path) => `<a href="${repoUrl}/blob/${f.branch}/${path}" target="_blank" rel="noopener"><code>${path}</code></a>`;

    content.innerHTML = `
      <section class="cert">
        ${gh ? `<img class="cert-avatar" src="https://github.com/${esc(gh.owner)}.png?size=160" alt="">` : `<div class="cert-avatar cert-seal">${ICONS.award}</div>`}
        <div class="cert-kicker">Certificate of completion</div>
        <h1 class="cert-name">${esc(f?.name || 'You')}</h1>
        <p class="cert-what">built <strong>micrograd</strong> from scratch</p>
        <p class="cert-detail">An autograd engine with backpropagation and a neural network trained on it,
          written stage by stage alongside Andrej Karpathy's lecture. All ${app.stages.length} stages' tests pass.</p>
        <div class="cert-foot">
          <span>${f?.finished ? day(f.finished) : 'Completed'}</span>
          ${gh ? `<a href="${repoUrl}" target="_blank" rel="noopener">${ICONS.github}github.com/${esc(gh.owner)}/${esc(gh.repo)}</a>` : ''}
        </div>
      </section>

      ${gh ? `<section class="card">
        <div class="card-head"><span class="icon blue">${ICONS.code}</span>See the work</div>
        <div class="card-body"><ul class="how">
          <li><span class="icon blue">${ICONS.code}</span><div><strong>The code</strong>
            <p>${file('solution/micrograd/engine.py')} · ${file('solution/micrograd/nn.py')} · ${file('solution/micrograd/train.py')}</p></div></li>
          <li><span class="icon violet">${ICONS.history}</span><div><strong>The journey</strong>
            <p>${f.count ? `<a href="${repoUrl}/commits/${f.branch}/solution?author=${esc(gh.owner)}" target="_blank" rel="noopener">${f.count}${f.capped ? '+' : ''} commits over ${days} day${days === 1 ? '' : 's'}</a>, ${day(f.first)} to ${day(f.latest)}`
              : `<a href="${repoUrl}/commits/${f.branch}" target="_blank" rel="noopener">Commit history</a>`}</p></div></li>
        </ul></div>
      </section>

      <section class="card">
        <div class="card-head"><span class="icon green">${ICONS.rocket}</span>Share it</div>
        <div class="card-body cert-share">
          <a class="btn" href="${linkedinAdd}" target="_blank" rel="noopener">${ICONS.linkedin}Add to LinkedIn profile</a>
          <a class="btn ghost" href="https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(certUrl)}" target="_blank" rel="noopener">Share a post</a>
          <button class="btn ghost copy-link" data-copy="${esc(certUrl)}">${ICONS.copy}Copy link</button>
        </div>
      </section>` : `<div class="banner info"><span class="icon">${ICONS.github}</span><div>
        <div class="banner-title">This is a local preview</div>
        <div class="banner-sub">On your fork's GitHub Pages, the certificate shows your name, links to your code and commit history, and LinkedIn buttons.</div></div></div>`}`;
    const copyBtn = content.querySelector('.copy-link');
    copyBtn?.addEventListener('click', () => navigator.clipboard?.writeText(copyBtn.dataset.copy).then(() => {
      copyBtn.innerHTML = `${ICONS.check}Copied`;
      setTimeout(() => { copyBtn.innerHTML = `${ICONS.copy}Copy link`; }, 1600);
    }));
    animate(content);
  }

  function animate(el) {
    el.classList.remove('enter');
    void el.offsetWidth;
    el.classList.add('enter');
    window.scrollTo({ top: 0 });
  }

  // ---------- routing ----------
  function route() {
    closeMenu();
    // with no stage in the URL: newcomers land on the intro, finishers on their certificate,
    // and everyone else on their current stage
    if (location.hash.startsWith(CERT.href) || (!location.hash && allDone())) return renderCertificate();
    const m = location.hash.match(/^#\/stage\/(\d+)/);
    const num = m ? Number(m[1]) : app.state.stage > 1 ? currentNum() : 0;
    if (num === 0) renderStart();
    else renderStage(num);
  }

  // ---------- celebration ----------
  function celebrate() {
    const key = `mgc:seen:${location.host}${location.pathname}`;
    const seen = Number(store.get(key) || 0);
    const cur = app.state.stage;
    const allDone = cur > app.stages.length;
    if (seen && cur > seen) {
      const msg = allDone
        ? 'All stages complete. You built micrograd! 🎉'
        : `Stage ${pad(cur - 1)} complete. On to stage ${pad(cur)}!`;
      toast(msg);
      if (window.confetti) {
        const opts = { particleCount: 90, spread: 70, startVelocity: 45, ticks: 220 };
        confetti({ ...opts, origin: { x: 0.25, y: 0.75 }, angle: 60 });
        confetti({ ...opts, origin: { x: 0.75, y: 0.75 }, angle: 120 });
      }
    }
    store.set(key, String(cur));
  }

  function toast(text) {
    const t = $('#toast');
    t.textContent = text;
    t.classList.add('show');
    setTimeout(() => t.classList.remove('show'), 4200);
  }

  // ---------- chrome: theme, menu, copy ----------
  $('#theme-toggle').addEventListener('click', () => {
    const root = document.documentElement;
    const dark = root.dataset.theme ? root.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
    root.dataset.theme = dark ? 'light' : 'dark';
    store.set('mgc:theme', root.dataset.theme);
  });
  const openMenu = () => { $('#sidebar').classList.add('open'); $('#scrim').classList.add('show'); };
  function closeMenu() { $('#sidebar').classList.remove('open'); $('#scrim').classList.remove('show'); }
  $('#menu-open').addEventListener('click', openMenu);
  $('#menu-close').addEventListener('click', closeMenu);
  $('#scrim').addEventListener('click', closeMenu);

  document.addEventListener('click', (e) => {
    const btn = e.target.closest('.copy');
    if (!btn) return;
    navigator.clipboard?.writeText(btn.dataset.copy).then(() => {
      btn.classList.add('copied');
      btn.innerHTML = `${ICONS.check}Copied`;
      setTimeout(() => { btn.classList.remove('copied'); btn.innerHTML = `${ICONS.copy}Copy`; }, 1600);
    });
  });

  function showSource(progress) {
    const el = $('#source');
    if (progress.best) {
      el.className = 'source ok';
      el.textContent = `Progress via ${progress.best.source}`;
      el.title = `Tried: ${progress.tried.join(', ')}` + (progress.failed.length ? `\nUnavailable: ${progress.failed.join(', ')}` : '');
    } else {
      el.className = 'source err';
      el.textContent = "Couldn't load progress";
      el.title = `Tried: ${progress.tried.join(', ')}. Showing stage 01.`;
    }
  }

  // ---------- boot ----------
  async function boot() {
    try {
      const [stages, progress] = await Promise.all([
        fetch('stages/index.json', { cache: 'no-store' }).then((r) => { if (!r.ok) throw new Error('stages/index.json missing'); return r.json(); }),
        loadProgress(),
      ]);
      app.stages = stages;
      applyProgress(progress);
      window.addEventListener('hashchange', route);
      route();
    } catch (e) {
      $('#content').innerHTML = `<div class="banner fail"><span class="icon">${ICONS.x}</span><div>
        <div class="banner-title">Couldn't start</div><div class="banner-sub">${esc(e.message)}.
        Opened the file directly? Use <code>./grad site</code>; browsers block loading files from disk.</div></div></div>`;
    }
  }
  boot();
})();
