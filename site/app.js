// Progress page for build-your-own-micrograd. Static: reads stages/index.json, stages/*.md and the
// learner's .grad/state.json (written by `./grad test`, committed and pushed).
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

  function parseStage(md) {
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
    return { title, segments, intro, sections };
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
    }).join('');
  }

  // ---------- stage page ----------
  function videoCard(segments) {
    if (!segments.length) return '';
    const tabs = segments.length > 1
      ? `<div class="video-tabs">${segments.map((g, i) => `<button class="video-tab${i ? '' : ' active'}" data-i="${i}">Part ${i + 1} · ${g.from}–${g.to}</button>`).join('')}</div>`
      : '';
    return `<section class="card">
      <div class="card-head"><span class="icon violet">${ICONS.play}</span>Watch<span class="sub">${duration(segments)} of video</span></div>
      ${tabs}
      <div class="video-frame"><iframe id="video" title="Lecture segment" loading="lazy"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
        allowfullscreen src="${embed(segments[0])}"></iframe></div>
      <div class="video-caption" id="video-caption">${caption(segments[0])}</div>
    </section>`;
  }
  const embed = (g) => `https://www.youtube-nocookie.com/embed/${VIDEO}?start=${g.start}&end=${g.end}&rel=0&modestbranding=1`;
  const caption = (g) => `<strong>${g.from} – ${g.to}</strong>${g.caption ? ` · ${esc(g.caption)}` : ''} · stops automatically at ${g.to}`;

  function doneBanner(st) {
    if (st !== 'done') return '';
    return `<div class="banner ok"><span class="icon">${ICONS.check}</span><div>
      <div class="banner-title">Stage complete</div></div></div>`;
  }

  function cmd(text) {
    return `<div class="cmd"><code>${esc(text)}</code><button class="copy" data-copy="${esc(text)}">${ICONS.copy}Copy</button></div>`;
  }

  function nextSteps(num) {
    return `<section class="card">
      <div class="card-head"><span class="icon blue">${ICONS.rocket}</span>Next steps</div>
      <div class="card-body"><ol class="steps">
        <li><div class="step-body"><p>Write your code, then run the tests. A pass unlocks the next stage.</p>${cmd('./grad test')}</div></li>
        <li><div class="step-body"><p>Commit and push. Your progress (<code>.grad/state.json</code>) goes with it.</p>${cmd(`git add -A && git commit -m "stage ${pad(num)}" && git push`)}</div></li>
        <li><div class="step-body"><p>Come back here and click <strong>Next</strong>. The page re-checks your progress and opens the next stage.</p></div></li>
      </ol></div>
    </section>`;
  }

  function pager(num) {
    const prev = num === 1 ? START : app.stages.find((s) => s.num === num - 1);
    const next = app.stages.find((s) => s.num === num + 1);
    const link = (s, cls, label) => {
      return `<a class="${cls}" href="#/stage/${pad(s.num)}"><small>${label}</small>${inline(s.title.replace(/^Stage \d+:\s*/, ''))}</a>`;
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
      ${videoCard(s.segments)}
      ${s.intro ? `<div class="md" style="margin:0 4px 20px;color:var(--muted)">${mdToHtml(s.intro)}</div>` : ''}
      ${task ? `<section class="card"><div class="card-head"><span class="icon blue">${ICONS.code}</span>Your task</div><div class="card-body md">${mdToHtml(task.body)}</div></section>` : ''}
      ${checks ? `<section class="card"><div class="card-head"><span class="icon green">${ICONS.flask}</span>Tests<span class="sub">what <code>./grad test</code> checks</span></div><div class="card-body md checks${st === 'done' ? ' passed' : ''}">${mdToHtml(checks.body)}</div></section>` : ''}
      ${hints.length ? `<section class="card"><div class="card-head"><span class="icon amber">${ICONS.bulb}</span>Hints &amp; concepts<span class="sub">open when you need them</span></div>
        ${hints.map((h) => `<details class="hint"><summary>${inline(h.heading)}</summary><div class="md">${mdToHtml(h.body)}</div></details>`).join('')}</section>` : ''}
      ${st === 'current' ? nextSteps(stage.num) : ''}
      ${pager(stage.num)}`;

    content.querySelectorAll('pre code').forEach((el) => {
      if (window.hljs) hljs.highlightElement(el);
    });
    content.querySelectorAll('.video-tab').forEach((btn) => btn.addEventListener('click', () => {
      const g = s.segments[Number(btn.dataset.i)];
      content.querySelectorAll('.video-tab').forEach((b) => b.classList.toggle('active', b === btn));
      $('#video').src = embed(g);
      $('#video-caption').innerHTML = caption(g);
    }));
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

  function animate(el) {
    el.classList.remove('enter');
    void el.offsetWidth;
    el.classList.add('enter');
    window.scrollTo({ top: 0 });
  }

  // ---------- routing ----------
  function route() {
    const m = location.hash.match(/^#\/stage\/(\d+)/);
    // with no stage in the URL, newcomers land on the intro and everyone else on their stage
    const num = m ? Number(m[1]) : app.state.stage > 1 ? currentNum() : 0;
    closeMenu();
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
