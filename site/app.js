// Progress page for karpathy-crafters. Static: reads stages/index.json, stages/*.md and the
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
    copy: '<svg viewBox="0 0 24 24"><rect x="9" y="9" width="11" height="11" rx="2" fill="none" stroke="currentColor" stroke-width="2"/><path d="M5 15V5a2 2 0 0 1 2-2h8" fill="none" stroke="currentColor" stroke-width="2"/></svg>',
  };

  // ---------- storage (optional; the page works without it) ----------
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} },
  };

  // ---------- where am I? ----------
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

  function ago(iso) {
    if (!iso) return '';
    const diff = (new Date(iso) - Date.now()) / 1000;
    const rtf = new Intl.RelativeTimeFormat(undefined, { numeric: 'auto' });
    const steps = [[60, 'second'], [60, 'minute'], [24, 'hour'], [7, 'day'], [4.35, 'week'], [12, 'month'], [Infinity, 'year']];
    let v = diff;
    for (const [n, unit] of steps) {
      if (Math.abs(v) < n) return rtf.format(Math.round(v), unit);
      v /= n;
    }
  }

  function duration(segments) {
    const s = segments.reduce((a, g) => a + g.end - g.start, 0);
    return s >= 3600 ? `${Math.floor(s / 3600)} h ${Math.round((s % 3600) / 60)} min` : `${Math.round(s / 60)} min`;
  }

  // ---------- app state ----------
  const app = { stages: [], state: { stage: 1, passed: {} }, source: null, cache: new Map() };
  let renderSeq = 0;

  // Progress only moves forward, so a stale fetch never replaces newer state.
  function applyProgress(progress) {
    const next = progress.best?.state;
    if (next && next.stage >= app.state.stage) {
      app.state = { passed: {}, ...next };
    }
    app.state.stage = Math.min(Math.max(1, app.state.stage), app.stages.length);
    showSource(progress);
    celebrate();
  }

  const statusOf = (num) => num < app.state.stage || (num === app.state.stage && app.state.passed[String(num)])
    ? 'done' : num === app.state.stage ? 'current' : 'locked';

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

    $('#stage-list').innerHTML = app.stages.map((s) => {
      const st = statusOf(s.num);
      const name = s.title.replace(/^Stage \d+:\s*/, '');
      const passed = app.state.passed[String(s.num)];
      const meta = st === 'done' ? (passed ? `Completed ${ago(passed)}` : 'Completed')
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

  function lastRunBanner(num, st) {
    const run = app.state.last_run;
    if (!run || st === 'locked') return '';
    if (run.ok === false && run.failed_stage === num) {
      return `<div class="banner fail"><span class="icon">${ICONS.x}</span><div>
        <div class="banner-title">Tests failing in this stage</div>
        <div class="banner-sub">Last run ${ago(run.at)}</div>
        ${run.error ? `<pre>${esc(run.error)}</pre>` : ''}</div></div>`;
    }
    if (run.ok === false && st === 'current' && run.failed_stage && run.failed_stage < num) {
      return `<div class="banner fail"><span class="icon">${ICONS.x}</span><div>
        <div class="banner-title">Stage ${pad(run.failed_stage)} broke</div>
        <div class="banner-sub">A change made an earlier stage fail · last run ${ago(run.at)}</div>
        ${run.error ? `<pre>${esc(run.error)}</pre>` : ''}</div></div>`;
    }
    if (st === 'done' && app.state.passed[String(num)]) {
      return `<div class="banner ok"><span class="icon">${ICONS.check}</span><div>
        <div class="banner-title">Stage complete</div>
        <div class="banner-sub">Passed ${ago(app.state.passed[String(num)])}</div></div></div>`;
    }
    return '';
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
    const prev = app.stages.find((s) => s.num === num - 1);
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
      ${lastRunBanner(stage.num, st)}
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

  function animate(el) {
    el.classList.remove('enter');
    void el.offsetWidth;
    el.classList.add('enter');
    window.scrollTo({ top: 0 });
  }

  // ---------- routing ----------
  function route() {
    const m = location.hash.match(/^#\/stage\/(\d+)/);
    const num = m ? Number(m[1]) : app.state.stage;
    closeMenu();
    renderStage(num);
  }

  // ---------- celebration ----------
  function celebrate() {
    const key = `mgc:seen:${location.host}${location.pathname}`;
    const seen = Number(store.get(key) || 0);
    const cur = app.state.stage;
    const allDone = app.state.passed[String(app.stages.length)];
    const reached = allDone ? app.stages.length + 1 : cur;
    if (seen && reached > seen) {
      const msg = allDone && seen <= app.stages.length
        ? 'All stages complete. You built micrograd! 🎉'
        : `Stage ${pad(cur - 1)} complete. On to stage ${pad(cur)}!`;
      toast(msg);
      if (window.confetti) {
        const opts = { particleCount: 90, spread: 70, startVelocity: 45, ticks: 220 };
        confetti({ ...opts, origin: { x: 0.25, y: 0.75 }, angle: 60 });
        confetti({ ...opts, origin: { x: 0.75, y: 0.75 }, angle: 120 });
      }
    }
    store.set(key, String(reached));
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
