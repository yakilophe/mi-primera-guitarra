/* ============================================================
   ¡Mi Primera Guitarra! — aplicación (vanilla JS, sin servidor)
   ============================================================ */
(function () {
  'use strict';
  const D = window.DATA, A = window.ART, SND = window.SND;
  const main = document.getElementById('main');
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const reduced = () => window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const OPEN = SND.OPEN;

  /* ======================= Progreso (solo en este dispositivo) ======================= */
  const KEY = 'mpg-progreso-v1';
  const blank = () => ({ nick: '', lessons: {}, chords: {}, circles: {}, scales: {}, games: {}, goals: {}, strums: {}, days: [], best: {}, party: '', en: false });
  let P = blank();
  try { const raw = localStorage.getItem(KEY); if (raw) P = Object.assign(blank(), JSON.parse(raw)); } catch (e) { /* modo privado */ }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(P)); } catch (e) {} }
  const today = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  function practiced() {
    const t = today();
    if (P.days.indexOf(t) < 0) { P.days.push(t); P.days = P.days.slice(-400); save(); checkStreak(); }
  }
  function streak() {
    let n = 0; const d = new Date();
    if (P.days.indexOf(today()) < 0) d.setDate(d.getDate() - 1);
    for (;;) {
      const k = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
      if (P.days.indexOf(k) >= 0) { n++; d.setDate(d.getDate() - 1); } else break;
    }
    return n;
  }
  function checkStreak() {
    const s = streak();
    if (s >= 7 && s % 7 === 0 && P.party !== today()) {
      P.party = today(); save();
      setTimeout(() => { confetti(60); toast('¡' + s + ' días seguidos! ¡Eres imparable!'); }, 600);
    }
  }
  function points() {
    const n = o => Object.keys(o).filter(k => o[k]).length;
    return n(P.lessons) + n(P.chords) + 2 * (n(P.circles) + n(P.scales) + n(P.games) + n(P.goals) + n(P.strums));
  }
  const LEVELS = [
    { name: 'Aprendiz', min: 0, stars: 1 }, { name: 'Músico', min: 15, stars: 2 },
    { name: 'Rockero', min: 40, stars: 3 }, { name: 'Rockstar', min: 80, stars: 4 }
  ];
  const levelOf = p => LEVELS.filter(l => p >= l.min).pop();
  function award(kind, id, msg, value) {
    const was = !!P[kind][id];
    P[kind][id] = value === undefined ? true : value;
    practiced(); save();
    if (!was && P[kind][id]) {
      const before = levelOf(points() - (kind === 'lessons' || kind === 'chords' ? 1 : 2));
      const after = levelOf(points());
      confetti(after !== before ? 70 : 28);
      SND.chime(true);
      toast(after !== before ? '¡Subiste a ' + after.name + '!' : (msg || '¡Lo lograste!'));
    }
  }

  /* ======================= Toast y confeti ======================= */
  let toastT;
  function toast(text) {
    const t = $('#toast'); t.textContent = text; t.classList.add('show');
    clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), 2600);
  }
  function confetti(n) {
    if (reduced()) return;
    const box = $('#confetti'); const cols = ['yellow', 'red', 'purple'];
    for (let i = 0; i < n; i++) {
      const el = document.createElement('i');
      el.innerHTML = A.star(pick(cols), { seed: i + 1, points: 5 + (i % 4) });
      el.style.left = Math.random() * 100 + 'vw';
      el.style.setProperty('--dx', (Math.random() * 160 - 80) + 'px');
      el.style.setProperty('--rot', (Math.random() * 720 - 360) + 'deg');
      el.style.animationDuration = (1.6 + Math.random() * 1.6) + 's';
      el.style.animationDelay = (Math.random() * 0.4) + 's';
      const s = 16 + Math.random() * 22; el.style.width = el.style.height = s + 'px';
      box.appendChild(el);
      setTimeout(() => el.remove(), 4000);
    }
  }

  /* ======================= Reloj musical (para todo lo que suena en bucle) ======================= */
  const running = new Set();
  function stopAll() { running.forEach(s => s()); running.clear(); }
  /** Llama onStep(n, when) en cada paso; stepDur() devuelve los segundos por paso (puede cambiar en vivo). */
  function clock(stepDur, onStep, onStop) {
    SND.ensure();
    let n = 0, next = SND.now() + 0.12;
    const timers = new Set();
    const id = setInterval(() => {
      const now = SND.now();
      while (next < now + 0.15) { if (onStep(n, next) === false) { stop(); return; } n++; next += stepDur(); }
    }, 25);
    function stop() { clearInterval(id); timers.forEach(clearTimeout); timers.clear(); running.delete(stop); if (onStop) onStop(); }
    stop.at = (when, fn) => { const t = setTimeout(() => { timers.delete(t); fn(); }, Math.max(0, (when - SND.now()) * 1000)); timers.add(t); };
    running.add(stop);
    return stop;
  }
  function uiAt(when, fn) { setTimeout(fn, Math.max(0, (when - SND.now()) * 1000)); }

  /* ======================= Utilidades musicales ======================= */
  const FLAT = ['Do', 'Do#', 'Re', 'Mi♭', 'Mi', 'Fa', 'Fa#', 'Sol', 'La♭', 'La', 'Si♭', 'Si'];
  const noteOf = midi => (P.en ? D.NOTE_EN : D.NOTE_ES)[midi % 12];
  const midiAt = (s, f) => OPEN[6 - s] + f;
  const chordName = c => c.name + (c.sub && c.sub !== 'suavecito' ? ' ' + c.sub : '');
  function strumChord(c, opts) { SND.strum(c.frets, Object.assign({ gap: 0.03 }, opts || {})); }
  function bassOf(frets) { for (let i = 0; i < 6; i++) if (frets[i] >= 0) return i; return 0; }

  /* ======================= Piezas de interfaz ======================= */
  const icon = k => A.icons[k] || '';
  function title(text, opts) {
    opts = opts || {};
    return `<div class="ttl ${opts.left ? 'left' : ''}"><${opts.h || 'h1'}>${text}</${opts.h || 'h1'}>${A.brush(opts.color || 'yellow')}</div>`;
  }
  function stars(n) {
    if (n === 4) return `<span class="stars">${icon('trophySmall')}</span>`;
    return `<span class="stars">${icon('starSmall').repeat(n)}</span>`;
  }
  function chordCard(c, opts) {
    opts = opts || {};
    const sub = [c.sub, c.en].filter(Boolean).join(' · ');
    return `<div class="chord-card sk" role="button" tabindex="0" data-chord="${c.id}" aria-label="Tocar ${esc(chordName(c))}">
      <div class="cname">${esc(c.name)}</div><div class="csub">${esc(sub)}</div>${A.chordSVG(c)}
      ${opts.noGot ? '' : `<button class="got sk sm" data-got="${c.id}" aria-pressed="${!!P.chords[c.id]}">${icon('check')}¡Me sale!</button>`}</div>`;
  }
  // Delegación de eventos para tarjetas de acordes en cualquier vista
  main.addEventListener('click', e => {
    const got = e.target.closest('[data-got]');
    if (got) {
      e.stopPropagation();
      const id = got.dataset.got; const on = !P.chords[id];
      if (on) award('chords', id, '¡Insignia de ' + D.chordById[id].name + '!'); else { P.chords[id] = false; save(); }
      $$(`[data-got="${id}"]`).forEach(b => b.setAttribute('aria-pressed', String(on)));
      return;
    }
    const card = e.target.closest('[data-chord]');
    if (card && !card.closest('.ring-slot.now-lock')) playCard(card);
  });
  main.addEventListener('keydown', e => {
    if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('[data-chord]')) { e.preventDefault(); playCard(e.target); }
  });
  function playCard(card) {
    const c = D.chordById[card.dataset.chord];
    strumChord(c);
    card.classList.remove('playing'); void card.offsetWidth; card.classList.add('playing');
    practiced();
  }
  function tip(b) {
    const map = { game: ['JUEGO', 'green'], tip: ['CONSEJO', 'yellow'], care: ['¡CUIDADO!', 'red'], rock: ['ROCK', 'purple'] };
    const m = map[b.k] || map.tip;
    const bg = { green: '#D8F3E1', yellow: '#FFF3C4', red: '#FFE0DC', purple: '#E6DFFB' }[m[1]];
    const tabc = m[1] === 'green' ? 'style="--tab:#3DBE6B"' : '';
    return `<div class="card sk sm" style="--sk-bg:${bg};margin-top:30px"><span class="tab ${m[1]}" ${tabc}>${m[0]}</span><b>${esc(b.title)}</b><p style="margin:4px 0 0">${esc(b.text)}</p></div>`;
  }
  function table(b) {
    return `${b.title ? `<h3 style="margin:22px 0 8px;font-size:24px">${esc(b.title)}</h3>` : ''}<div class="table-wrap"><table class="tbl">
      <thead><tr>${b.head.map(h => `<th>${esc(h)}</th>`).join('')}</tr></thead>
      <tbody>${b.rows.map(r => `<tr>${r.map(c => `<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  }
  function seg(name, options, value) {
    return `<div class="seg" role="group" aria-label="${esc(name)}"><span class="seg-label">${esc(name)}:</span>${options.map(o => `<button class="chip sk sm" data-seg="${esc(name)}" data-v="${o[0]}" aria-pressed="${o[0] === value}">${o[1]}</button>`).join('')}</div>`;
  }
  function bindSeg(root, name, fn) {
    $$(`[data-seg="${name}"]`, root).forEach(b => b.addEventListener('click', () => {
      $$(`[data-seg="${name}"]`, root).forEach(x => x.setAttribute('aria-pressed', String(x === b)));
      fn(b.dataset.v);
    }));
  }

  /* ======================= Router ======================= */
  const routes = {};
  let mounts = [];
  function render(html, set) {
    stopAll();
    main.innerHTML = `<div class="view">${A.decos(set || 'a')}${html}</div>`;
    const m = mounts; mounts = [];
    m.forEach(fn => { try { fn(main); } catch (e) { console.error(e); } });
  }
  const onMount = fn => mounts.push(fn);
  function go() {
    const hash = location.hash.replace(/^#\/?/, '');
    const parts = hash.split('/').filter(Boolean);
    const r = routes[parts[0] || ''] || routes[''];
    r(parts.slice(1));
    const top = parts[0] || '';
    $$('.bottomnav a').forEach(a => {
      const on = a.dataset.nav === top || (top === 'leccion' && a.dataset.nav === 'aprender') || ((top === 'circulos' || top === 'rasgueos') && a.dataset.nav === 'acordes');
      a.classList.toggle('on', on);
      if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
    window.scrollTo(0, 0);
    main.focus({ preventScroll: true });
  }
  window.addEventListener('hashchange', go);

  /* ======================= INICIO ======================= */
  const INDEX = [
    ['#/aprender', 'Aprender', 'Lecciones cortitas en 3 niveles'],
    ['#/acordes', 'Acordes', 'Tócalos y escúchalos'],
    ['#/rasgueos', 'Rasgueos', 'Ritmos con flechas que suenan'],
    ['#/circulos', 'Los círculos', '4 acordes, miles de canciones'],
    ['#/escalas', 'Escalas', 'Del calentamiento al solo de rock'],
    ['#/jugar', 'Jugar', 'Oído, ritmo y notas'],
    ['#/herramientas', 'Afinador y metrónomo', 'Para practicar mejor'],
    ['#/logros', 'Mis logros', 'Insignias y calendario'],
    ['#/historia', 'Historia del rock', 'De los 50 a los 60'],
    ['#/papas', 'Para papás', 'Guía rápida para adultos'],
    ['#/desarrolladora', 'Conoce a la desarrolladora', D.dev.first + ', quien hizo este sitio']
  ];
  routes[''] = function () {
    const cols = ['p', 'y', 'r'];
    const hi = P.nick ? `¡Hola, ${esc(P.nick)}!` : '¡Hola, rockero!';
    render(`
      <section class="cover">
        <div class="cover-inner">
          <span class="pill sk">${hi}</span>
          <h1 class="cover-title"><span>¡Mi primera</span><span>guitarra!</span></h1>
          ${A.brush('yellow')}
          <p class="cover-sub">Aprende guitarra jugando: lecciones, acordes que suenan, juegos y retos con un toque de rock.</p>
          <div class="btn-row"><a class="btn red sk" href="#/aprender">${icon('playTri')}¡Empezar!</a><a class="btn white sk" href="#/jugar">Jugar</a></div>
        </div>
        <div class="cover-kids">
          <div class="kid">${A.kid({ pose: 'surprised', shirt: 'white', pants: 'red', label: 'Niño sorprendido con las manos en la cara' })}</div>
          <div class="kid">${A.kid({ pose: 'wave', shirt: 'yellow', hair: 'buns', pants: 'ink', label: 'Niña saludando' })}</div>
        </div>
        <div class="cover-rainbow">${A.rainbow()}</div>
      </section>
      <section aria-labelledby="idx">
        ${title('<span id="idx">Índice</span>', { h: 'h2', color: 'yellow' })}
        <nav class="index" aria-label="Índice">
          ${INDEX.map((x, i) => `<a href="${x[0]}"><span class="num ${cols[i % 3]}">${i + 1}</span><span><b>${x[1]}</b><small>${esc(x[2])}</small></span></a>`).join('')}
        </nav>
      </section>
      <a class="credit sk sm" href="#/desarrolladora">
        <span class="credit-av" aria-hidden="true">${A.dev({ head: true })}</span>
        <span>Hecho por <b>${esc(D.dev.name)}</b><small>Conoce a la desarrolladora</small></span>
      </a>`, 'a');
  };

  /* ======================= APRENDER ======================= */
  let lessonLvl = 1;
  routes.aprender = function (args) {
    if (args[0]) lessonLvl = +args[0] || 1;
    const list = D.lessons.filter(l => l.lvl === lessonLvl);
    const done = D.lessons.filter(l => P.lessons[l.id]).length;
    render(`
      ${title('Aprender')}
      <p class="lead">Lecciones cortitas. Cuando termines una, toca <b>¡LO LOGRÉ!</b> y gana una estrella. Llevas <b>${done} de ${D.lessons.length}</b>.</p>
      <div class="chips" role="group" aria-label="Nivel">
        ${[1, 2, 3].map(n => `<a class="chip sk sm" href="#/aprender/${n}" aria-pressed="${n === lessonLvl}">${stars(n)} ${D.levelNames[n]}</a>`).join('')}
      </div>
      <div class="lesson-list">
        ${list.map(l => {
          const n = D.lessons.indexOf(l) + 1;
          return `<a class="lesson-item sk" href="#/leccion/${l.id}"><span class="num ${['p', 'y', 'r'][n % 3]}">${n}</span>
            <span><b>${esc(l.title)}</b><small>${esc(l.sub)}</small></span>
            ${P.lessons[l.id] ? `<span class="done-mark" aria-label="Completada">${A.star('yellow', { seed: n, points: 8 })}</span>` : ''}</a>`;
        }).join('')}
      </div>`, 'b');
  };

  routes.leccion = function (args) {
    const i = D.lessons.findIndex(l => l.id === args[0]);
    if (i < 0) { location.hash = '#/aprender'; return; }
    const l = D.lessons[i]; lessonLvl = l.lvl;
    const prev = D.lessons[i - 1], next = D.lessons[i + 1];
    const tabCol = ['purple', 'red', 'yellow'][i % 3];
    const pose = l.pose;
    const kidHtml = A.kid({ pose, shirt: l.shirt === 'ink2' ? '#2E2E2E' : l.shirt, pants: l.pants || 'ink', hair: l.hair || 'boy', dress: l.dress, stripe: l.stripe, label: 'Personaje de la lección' });
    render(`
      <div class="lesson">
        <div class="lesson-char"><span class="say">${esc(['¡Vamos!', '¡Tú puedes!', '¡A rockear!', '¡Qué divertido!'][i % 4])}</span><div class="kid">${kidHtml}</div></div>
        <div>
          <div class="card sk white ${i % 2 ? 'tilt-r' : 'tilt-l2'}">
            <span class="tab ${tabCol}">Nivel ${l.lvl} · Lección ${i + 1}</span>
            <h1 style="font-size:clamp(32px,7vw,52px)">${esc(l.title)}</h1>${A.brush(i % 2 ? 'red' : 'yellow')}
            ${l.text.map(t => `<p>${esc(t)}</p>`).join('')}
          </div>
          ${l.blocks.map(block).join('')}
          <div class="btn-row" style="margin-top:28px">
            <button class="btn red sk" id="done" aria-pressed="${!!P.lessons[l.id]}">${icon('check')}${P.lessons[l.id] ? '¡Ya lo logré!' : '¡Lo logré!'}</button>
          </div>
          <div class="lesson-nav">
            ${prev ? `<a class="btn white sk small" href="#/leccion/${prev.id}">${icon('back')}Anterior</a>` : '<span></span>'}
            <a class="btn card sk small" href="#/aprender/${l.lvl}">Todas</a>
            ${next ? `<a class="btn yellow sk small" href="#/leccion/${next.id}">Siguiente${icon('next')}</a>` : '<span></span>'}
          </div>
        </div>
      </div>`, ['a', 'b', 'c'][i % 3]);
    $('#done').addEventListener('click', () => {
      award('lessons', l.id, '¡Estrella de "' + l.title + '"!');
      $('#done').innerHTML = icon('check') + '¡Ya lo logré!';
      $('#done').setAttribute('aria-pressed', 'true');
    });
  };

  function block(b) {
    switch (b.t) {
      case 'p': return `<p style="margin-top:18px">${esc(b.text)}</p>`;
      case 'h': return `<h3 style="margin:26px 0 6px;font-size:26px">${esc(b.text)}</h3>`;
      case 'list': return `<div class="card sk sm" style="margin-top:30px">${b.title ? `<span class="tab yellow">${esc(b.title)}</span>` : ''}<ul class="dots">${b.items.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>`;
      case 'steps': return `<div class="card sk sm" style="margin-top:30px"><span class="tab purple">Paso a paso</span><ol class="steps">${b.items.map((x, k) => `<li><span class="num ${['y', 'r', 'p'][k % 3]}">${k + 1}</span><span>${esc(x)}</span></li>`).join('')}</ol></div>`;
      case 'table': return table(b);
      case 'tip': return tip(b);
      case 'chords': return `<div class="chord-grid" style="margin-top:22px">${b.ids.map(id => chordCard(D.chordById[id])).join('')}</div>`;
      case 'link': return `<div class="btn-row"><a class="btn ${b.color || 'yellow'} sk" href="${b.href}">${esc(b.label)}${icon('next')}</a></div>`;
      case 'mnemonic': return `<div class="card sk sm" style="--sk-bg:#FFF3C4;margin-top:30px"><span class="tab red">Frase secreta</span><p class="mnemonic"><b>Mi</b> <b>L</b>ápiz <b>R</b>ojo <b>Só</b>lo <b>Si</b>rve <b>M</b>ucho</p><p class="center muted">De la 6ª a la 1ª: Mi – La – Re – Sol – Si – Mi. ¡Inventa tu propia frase!</p></div>`;
      case 'art': return `<div class="lesson-art">${b.kind === 'parts' ? A.guitarParts() : A.hands()}</div>`;
      case 'widget': return widget(b.kind);
    }
    return '';
  }

  /* ======================= Widgets de lecciones ======================= */
  function widget(kind) {
    const W = WIDGETS[kind];
    if (!W) return '';
    const id = 'w' + Math.random().toString(36).slice(2, 8);
    onMount(root => W.mount($('#' + id, root)));
    return `<div class="widget" id="${id}" style="margin-top:22px">${W.html()}</div>`;
  }
  const WIDGETS = {};

  // Las 6 cuerdas (vertical, como en el diagrama)
  WIDGETS.strings = {
    html() {
      const words = ['Mi', 'Lápiz', 'Rojo', 'Sólo', 'Sirve', 'Mucho'];
      return `<div class="strings-box sk sm" style="--sk-bg:#fff;padding:16px 8px">
        <div class="strings-row">
          <span class="sb-animal">${icon('bear')}</span>
          ${D.stringInfo.map((s, i) => `<button class="str-btn" data-i="${i}" aria-label="Cuerda ${s.n}, ${s.es}">
            <span class="w">${words[i]}</span><span class="line" style="width:${9 - i * 1.2}px"></span><span class="n">${s.n}ª</span><span class="nm">${s.es}</span></button>`).join('')}
          <span class="sb-animal">${icon('bird')}</span>
        </div>
        <div class="btn-row"><button class="btn yellow sk small" data-all>${icon('playTri')}Todas, de la 6ª a la 1ª</button></div></div>`;
    },
    mount(el) {
      const play = i => { SND.pluck(OPEN[i], { vel: 0.8 }); const b = $$('.str-btn', el)[i]; b.classList.remove('ring'); void b.offsetWidth; b.classList.add('ring'); };
      $$('.str-btn', el).forEach(b => b.addEventListener('click', () => play(+b.dataset.i)));
      $('[data-all]', el).addEventListener('click', () => { for (let i = 0; i < 6; i++) setTimeout(() => play(i), i * 450); });
    }
  };

  // Tablatura con ejemplo 0-1-3 en la 1ª cuerda
  WIDGETS.tabdemo = {
    html() {
      const notes = [0, 1, 3];
      const lines = ['1ª Mi', '2ª Si', '3ª Sol', '4ª Re', '5ª La', '6ª Mi'].map((n, k) => {
        let s = n.padEnd(7) + '|-';
        notes.forEach((f, j) => { s += k === 0 ? `--<span data-j="${j}">${f}</span>-` : '----'; });
        return s + '--|';
      });
      return `<div class="tabline" aria-label="Tablatura: cuerda 1 al aire, traste 1 y traste 3">${lines.join('\n')}</div>
        <p class="muted center" style="margin-top:8px">1ª cuerda al aire, luego traste 1 (dedo 1) y traste 3 (dedo 3).</p>
        <div class="btn-row"><button class="btn purple sk small" data-p>${icon('playTri')}Escuchar</button></div>`;
    },
    mount(el) {
      $('[data-p]', el).addEventListener('click', () => {
        const t = SND.now() + 0.05;
        [0, 1, 3].forEach((f, j) => {
          SND.pluck(64 + f, { when: t + j * 0.6 });
          uiAt(t + j * 0.6, () => { $$('[data-j]', el).forEach(s => s.classList.toggle('hot', +s.dataset.j === j)); });
        });
        uiAt(t + 2, () => $$('[data-j]', el).forEach(s => s.classList.remove('hot')));
      });
    }
  };

  // Cómo leer un diagrama
  WIDGETS.diagram = {
    html() {
      return `<div class="two-col" style="align-items:center">
        <div class="center">${chordCard(D.chordById.D, { noGot: true })}</div>
        <div class="card sk sm"><span class="tab red">Así se lee</span>
          <ul class="legend-list">
            <li><svg viewBox="0 0 30 30"><path d="M8 2v26M15 2v26M22 2v26" stroke="#1A1A1A" stroke-width="2.5"/></svg>Líneas paradas = cuerdas (6ª izquierda, 1ª derecha)</li>
            <li><svg viewBox="0 0 30 30"><path d="M2 6h26" stroke="#1A1A1A" stroke-width="6"/><path d="M2 18h26" stroke="#1A1A1A" stroke-width="2.5"/></svg>Raya gruesa = cejuela; las otras = trastes</li>
            <li><svg viewBox="0 0 30 30"><circle cx="15" cy="15" r="11" fill="#E8473B" stroke="#1A1A1A" stroke-width="2.5"/><text x="15" y="20" text-anchor="middle" fill="#fff" font-family="Chewy" font-size="14">2</text></svg>Círculo con número = dónde y con qué dedo</li>
            <li><svg viewBox="0 0 30 30"><circle cx="15" cy="15" r="8" fill="#fff" stroke="#1A1A1A" stroke-width="2.5"/></svg>○ = cuerda al aire</li>
            <li><svg viewBox="0 0 30 30"><path d="M8 8l14 14M22 8L8 22" stroke="#E8473B" stroke-width="3.5" stroke-linecap="round"/></svg>✕ = esa cuerda NO se toca</li>
            <li><svg viewBox="0 0 30 30"><rect x="3" y="10" width="24" height="10" rx="5" fill="#7B5CE0" stroke="#1A1A1A" stroke-width="2.5"/></svg>Barra larga = cejilla</li>
            <li><svg viewBox="0 0 30 30"><text x="15" y="21" text-anchor="middle" font-family="Nunito" font-weight="900" font-size="16">4</text></svg>Número a la izquierda = empieza en ese traste</li>
          </ul></div></div>
        <p class="center muted">Toca el acorde de Re para oírlo.</p>`;
    },
    mount() {}
  };

  // Figuras de ritmo
  WIDGETS.rhythm = {
    html() {
      return `<div class="fig-row">
        ${[['ta', 'TA', '1 palmada'], ['titi', 'TI-TI', '2 rapiditas'], ['shh', 'shh', 'manos quietas']].map(x => `<button class="fig-btn sk" data-f="${x[0]}"><span class="fig-svg">${A.noteFigure(x[0])}</span><b>${x[1]}</b><small>${x[2]}</small></button>`).join('')}
      </div>`;
    },
    mount(el) {
      $$('[data-f]', el).forEach(b => b.addEventListener('click', () => {
        const t = SND.now() + 0.03;
        if (b.dataset.f === 'ta') SND.clap(t);
        if (b.dataset.f === 'titi') { SND.clap(t); SND.clap(t + 0.25); }
        if (b.dataset.f === 'shh') toast('Shhh… ¡silencio!');
      }));
    }
  };

  // Niveles de rasgueo sobre Mi menor
  const STRUMS = {
    1: { label: 'Nivel 1: ↓ ↓ ↓ ↓', say: 'TA TA TA TA', steps: ['d', '', 'd', '', 'd', '', 'd', ''] },
    2: { label: 'Nivel 2: ↓ ↓↑ ↓ ↓↑', say: 'TA TI-TI TA TI-TI', steps: ['d', '', 'd', 'u', 'd', '', 'd', 'u'] },
    3: { label: 'Nivel 3: ↓ ↓ ↑ ↑ ↓ ↑', say: '¡el ritmo de mil canciones!', steps: ['d', '', 'd', 'u', '', 'u', 'd', 'u'] }
  };
  function playSteps(frets, steps, when, step, opts) {
    opts = opts || {};
    steps.forEach((s, k) => {
      const t = when + k * step;
      if (s === 'd') SND.strum(frets, { when: t, dir: 'down', damp: opts.damp, gap: opts.damp ? 0.012 : 0.028, dur: opts.dur });
      if (s === 'u') SND.strum(frets, { when: t, dir: 'up', damp: opts.damp, gap: 0.022, dur: opts.dur });
      if (s === 'b') { const i = bassOf(frets); SND.pluck(OPEN[i] + frets[i], { when: t, vel: 0.75 }); }
      if (s === 'x') SND.chuck(frets, t);
    });
  }
  WIDGETS.strumlevels = {
    html() {
      return `<div class="card sk sm" style="margin-top:30px"><span class="tab red">Rasgueos en Mi menor</span>
        <div class="btn-row">${[1, 2, 3].map(n => `<button class="btn ${['yellow', 'purple', 'red'][n - 1]} sk small" data-n="${n}">${icon('playTri')}${STRUMS[n].label}</button>`).join('')}</div>
        <p class="center feedback" data-say></p></div>`;
    },
    mount(el) {
      $$('[data-n]', el).forEach(b => b.addEventListener('click', () => {
        stopAll();
        const s = STRUMS[b.dataset.n]; const t = SND.now() + 0.05;
        playSteps(D.chordById.Em.frets, s.steps.concat(s.steps), t, 0.32);
        $('[data-say]', el).textContent = s.say;
      }));
    }
  };

  // Canciones (tradicionales)
  WIDGETS.estrellita = {
    html() {
      const syl = ['Es', 'tre', 'lli', 'ta', '¿dón', 'de es', 'tás?', 'Me', 'pre', 'gun', 'to', 'qué', 'se', 'rás'];
      return `<div class="card sk white" style="margin-top:30px"><span class="tab yellow">Estrellita (melodía)</span>
        <div class="song-syl">${syl.map((s, i) => `<span data-k="${i}">${s}</span>`).join('')}</div>
        <div class="tabline">${estrellitaTab()}</div>
        <p class="muted">Traste 1 → dedo 1; traste 2 → dedo 2; traste 3 → dedo 3.</p>
        <div class="btn-row"><button class="btn purple sk small" data-p>${icon('playTri')}Tocar</button><button class="btn white sk small" data-slow>${icon('turtle')}Lento</button></div></div>`;
    },
    mount(el) {
      const run = slow => {
        stopAll();
        const notes = ESTR; const step = slow ? 0.75 : 0.5;
        let k = 0;
        const stop = clock(() => step, (n, when) => {
          if (n >= notes.length) { stop.at(when, () => $$('.hot', el).forEach(x => x.classList.remove('hot'))); return false; }
          const [s, f] = notes[n];
          SND.pluck(midiAt(s, f), { when, vel: 0.8 });
          stop.at(when, () => { $$('.hot', el).forEach(x => x.classList.remove('hot')); $$(`[data-k="${n}"]`, el).forEach(x => x.classList.add('hot')); });
          k++;
        });
      };
      $('[data-p]', el).addEventListener('click', () => run(false));
      $('[data-slow]', el).addEventListener('click', () => run(true));
    }
  };
  // Do Do Sol Sol La La Sol | Fa Fa Mi Mi Re Re Do  (cuerda, traste)
  const ESTR = [[2, 1], [2, 1], [3, 0], [3, 0], [3, 2], [3, 2], [3, 0], [1, 1], [1, 1], [1, 0], [1, 0], [2, 3], [2, 3], [2, 1]];
  function estrellitaTab() {
    const rows = { 1: '1ª|-', 2: '2ª|-', 3: '3ª|-' };
    ESTR.forEach(([s, f], i) => { [1, 2, 3].forEach(r => { rows[r] += r === s ? `<span data-k="${i}">${f}</span>-` : '--'; }); if (i === 6) [1, 2, 3].forEach(r => { rows[r] += '|-'; }); });
    return [1, 2, 3].map(r => rows[r] + '|').join('\n');
  }
  WIDGETS.martinillo = {
    html() {
      const words = ['Mar-ti-ni-llo', 'Mar-ti-ni-llo', '¿dón-de es-tás?', '¿dón-de es-tás?', 'To-ca la cam-pa-na', 'To-ca la cam-pa-na', 'din don dan', 'din don dan'];
      return `<div class="card sk" style="margin-top:30px"><span class="tab red">Martinillo (un solo acorde)</span>
        <p>Pisa <b>Do de un dedo</b> y rasguea las cuerdas 1-2-3, un rasgueo por tiempo, mientras cantas.</p>
        <div class="song-lines">${words.map((w, i) => `<span data-l="${i}">${w}</span>`).join('')}</div>
        <div class="btn-row"><button class="btn yellow sk small" data-p>${icon('playTri')}Tocar conmigo</button><button class="btn white sk small" data-stop>${icon('stop')}Parar</button></div></div>`;
    },
    mount(el) {
      const c = D.chordById.C1;
      $('[data-p]', el).addEventListener('click', () => {
        stopAll();
        const stop = clock(() => 0.6, (n, when) => {
          if (n >= 32) { stop.at(when, () => $$('.hot', el).forEach(x => x.classList.remove('hot'))); return false; }
          SND.strum(c.frets, { when, gap: 0.03 });
          if (n % 4 === 0) stop.at(when, () => { $$('[data-l]', el).forEach(x => x.classList.toggle('hot', +x.dataset.l === n / 4)); });
        });
      });
      $('[data-stop]', el).addEventListener('click', stopAll);
    }
  };
  WIDGETS.dosol = {
    html() {
      return `<div class="card sk white" style="margin-top:30px"><span class="tab purple">Dos acordes: Do y Sol7</span>
        <p>4 rasgueos en Do, 4 en Sol7 y repetir. Luego canten canciones que conozcas y busquen dónde "pide" cambiar el acorde. ¡Gran ejercicio de oído!</p>
        <div class="chord-grid two">${chordCard(D.chordById.C1, { noGot: true })}${chordCard(D.chordById.G71, { noGot: true })}</div>
        <div class="btn-row"><button class="btn purple sk small" data-p>${icon('playTri')}Tocar</button><button class="btn white sk small" data-stop>${icon('stop')}Parar</button></div></div>`;
    },
    mount(el) {
      const cs = [D.chordById.C1, D.chordById.G71];
      const cards = $$('[data-chord]', el);
      $('[data-p]', el).addEventListener('click', () => {
        stopAll();
        const stop = clock(() => 0.6, (n, when) => {
          if (n >= 32) { stop.at(when, () => cards.forEach(x => x.classList.remove('now'))); return false; }
          const ci = Math.floor(n / 4) % 2;
          SND.strum(cs[ci].frets, { when });
          stop.at(when, () => cards.forEach((x, i) => x.classList.toggle('now', i === ci)));
        });
      });
      $('[data-stop]', el).addEventListener('click', () => { stopAll(); cards.forEach(x => x.classList.remove('now')); });
    }
  };

  // Las 7 notas
  WIDGETS.seven = {
    html() {
      const m = [48, 50, 52, 53, 55, 57, 59, 60];
      return `<div class="seven">${m.slice(0, 7).map((x, i) => `<button class="seven-n sk sm" data-m="${x}" style="--sk-bg:${['#7B5CE0', '#E8473B', '#FFC914', '#fff', '#7B5CE0', '#E8473B', '#FFC914'][i]};color:${[0, 1, 4, 5].includes(i) ? '#fff' : '#1A1A1A'}"><b>${D.NOTE_ES[x % 12]}</b><small>${D.NOTE_EN[x % 12]}</small></button>`).join('')}</div>
        <div class="btn-row"><button class="btn yellow sk small" data-all>${icon('playTri')}Cantar todas</button></div>`;
    },
    mount(el) {
      $$('[data-m]', el).forEach(b => b.addEventListener('click', () => SND.pluck(+b.dataset.m, { vel: 0.8 })));
      $('[data-all]', el).addEventListener('click', () => {
        const t = SND.now() + 0.05; const bs = $$('[data-m]', el);
        [48, 50, 52, 53, 55, 57, 59, 60].forEach((m, i) => { SND.pluck(m, { when: t + i * 0.4 }); uiAt(t + i * 0.4, () => bs.forEach((b, j) => b.classList.toggle('ring', j === i))); });
        uiAt(t + 3.4, () => bs.forEach(b => b.classList.remove('ring')));
      });
    }
  };

  // Notas naturales en el mástil (trastes 0 a 5)
  WIDGETS.fretnotes = {
    html() {
      const notes = [];
      for (let s = 1; s <= 6; s++) for (let f = 0; f <= 5; f++) { const m = midiAt(s, f); if (D.NOTE_ES[m % 12].indexOf('#') < 0) notes.push({ s, f, label: noteOf(m), color: f === 0 ? '#FFFFFF' : '#7B5CE0' }); }
      return `<h3 style="margin:26px 0 6px;font-size:24px">Las notas en el mástil</h3><p class="muted">Notas naturales en los primeros 5 trastes. La fila de arriba es la 1ª cuerda, como en la tablatura. ¡Tócalas!</p>
        <div class="fretboard-wrap">${A.fretboardSVG({ range: [0, 5], notes, focusable: true, label: 'Notas naturales en los trastes 0 a 5' })}</div>`;
    },
    mount(el) { bindFretNotes(el); }
  };
  function bindFretNotes(el) {
    $$('.note', el).forEach(g => {
      const go = () => { SND.pluck(midiAt(+g.dataset.s, +g.dataset.f), { vel: 0.8 }); g.classList.remove('hot'); void g.getBBox(); g.classList.add('hot'); };
      g.addEventListener('click', go);
      g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
    });
  }

  // ¿Sol o luna? (mayor/menor) en lección
  WIDGETS.solluna = {
    html() {
      return `<div class="card sk sm" style="--sk-bg:#D8F3E1;margin-top:30px"><span class="tab" style="--tab:#3DBE6B">JUEGO</span>
        <b>¿Sol o luna?</b><p>Escucha la pareja: solo cambia un dedo. ¿Oyes cómo uno es alegre y el otro misterioso?</p>
        <div class="btn-row">
          <button class="btn yellow sk small" data-pair="C,Am">Do ☀ / La menor ☾</button>
          <button class="btn purple sk small" data-pair="E,Em">Mi ☀ / Mi menor ☾</button>
          <a class="btn white sk small" href="#/jugar/solluna">Jugar</a>
        </div></div>`;
    },
    mount(el) {
      $$('[data-pair]', el).forEach(b => b.addEventListener('click', () => {
        const [a, c] = b.dataset.pair.split(','); const t = SND.now() + 0.05;
        SND.strum(D.chordById[a].frets, { when: t }); SND.strum(D.chordById[c].frets, { when: t + 1.6 });
      }));
    }
  };
  // Séptimas que "resuelven"
  WIDGETS.resolve = {
    html() {
      return `<div class="card sk sm" style="--sk-bg:#E6DFFB;margin-top:30px"><span class="tab purple">Reto</span>
        <p>Toca la séptima y luego su acorde "casa". ¿Escuchas cómo el segundo acorde responde la pregunta?</p>
        <div class="btn-row">${[['G7', 'C', 'Sol7 → Do'], ['D7', 'G', 'Re7 → Sol'], ['E7', 'A', 'Mi7 → La']].map(p => `<button class="btn white sk small" data-r="${p[0]},${p[1]}">${icon('playTri')}${p[2]}</button>`).join('')}</div></div>`;
    },
    mount(el) {
      $$('[data-r]', el).forEach(b => b.addEventListener('click', () => {
        const [a, c] = b.dataset.r.split(','); const t = SND.now() + 0.05;
        SND.strum(D.chordById[a].frets, { when: t }); SND.strum(D.chordById[a].frets, { when: t + 0.6, dir: 'up' });
        SND.strum(D.chordById[c].frets, { when: t + 1.3 });
      }));
    }
  };

  // Reto del minuto
  const PAIRS = [['Em', 'C'], ['C', 'G'], ['G', 'D'], ['Am', 'E'], ['D', 'A'], ['C', 'Ff']];
  WIDGETS.minute = {
    html() {
      return `<div class="card sk white" style="margin-top:30px"><span class="tab red">Reto del minuto</span>
        <p>Cambia entre dos acordes durante 1 minuto. Cada vez que cambies, toca el botón grande. ¡Supera tu récord cada semana!</p>
        <div class="chips" data-pairs>${PAIRS.map((p, i) => `<button class="chip sk sm" data-i="${i}" aria-pressed="${i === 0}">${D.chordById[p[0]].name} y ${D.chordById[p[1]].name}</button>`).join('')}</div>
        <div class="chord-grid two" data-cards></div>
        <div class="bpm" data-time>60<small> s</small></div>
        <p class="center"><b data-count>0</b> cambios · Récord: <b data-best>0</b></p>
        <div class="btn-row"><button class="btn red sk" data-go>${icon('playTri')}¡Empezar!</button><button class="btn yellow sk tap-btn" data-tap disabled>¡CAMBIÉ!</button></div></div>`;
    },
    mount(el) {
      let pi = 0, count = 0, timer = null, end = 0;
      const show = () => {
        const p = PAIRS[pi];
        $('[data-cards]', el).innerHTML = chordCard(D.chordById[p[0]], { noGot: true }) + chordCard(D.chordById[p[1]], { noGot: true });
        $('[data-best]', el).textContent = (P.best['min-' + p.join('-')] || 0);
      };
      show();
      $$('[data-pairs] .chip', el).forEach(b => b.addEventListener('click', () => {
        if (timer) return;
        pi = +b.dataset.i; $$('[data-pairs] .chip', el).forEach(x => x.setAttribute('aria-pressed', String(x === b))); show();
      }));
      const finish = () => {
        clearInterval(timer); timer = null; running.delete(finish);
        if (!el.isConnected) return;
        $('[data-tap]', el).disabled = true; $('[data-go]', el).disabled = false;
        const k = 'min-' + PAIRS[pi].join('-');
        if (count > (P.best[k] || 0)) { P.best[k] = count; save(); toast('¡Nuevo récord: ' + count + ' cambios!'); confetti(30); } else toast('¡' + count + ' cambios! Sigue practicando.');
        if (count >= 30) award('goals', 'g-minuto', '¡Reto de 30 cambios logrado!');
        show(); practiced();
      };
      $('[data-go]', el).addEventListener('click', () => {
        count = 0; $('[data-count]', el).textContent = '0';
        end = Date.now() + 60000; $('[data-tap]', el).disabled = false; $('[data-go]', el).disabled = true;
        SND.click(0, true);
        timer = setInterval(() => {
          const left = Math.max(0, Math.ceil((end - Date.now()) / 1000));
          $('[data-time]', el).innerHTML = left + '<small> s</small>';
          if (left <= 0) finish();
        }, 200);
        running.add(finish);
      });
      $('[data-tap]', el).addEventListener('click', () => {
        count++; $('[data-count]', el).textContent = count;
        const p = PAIRS[pi]; strumChord(D.chordById[p[count % 2]], { vel: 0.5 });
      });
    }
  };

  // Ritmos con estilo
  WIDGETS.styles = {
    html() {
      return `${table({ head: ['Ritmo', 'Patrón', 'Cuenta', 'Suena a…'], rows: D.styles.map(s => [s.name, s.pattern, s.count, s.like]) })}
        <div class="card sk sm" style="margin-top:30px"><span class="tab purple">Escúchalos</span>
        ${seg('Acorde', [['G', 'Sol'], ['C', 'Do'], ['Em', 'Mi menor'], ['D', 'Re']], 'G')}
        <div class="btn-row">${D.styles.map(s => `<button class="btn ${s.id === 'rock' ? 'red' : 'yellow'} sk small" data-s="${s.id}">${icon('playTri')}${s.name}</button>`).join('')}
        <button class="btn white sk small" data-stop>${icon('stop')}Parar</button></div></div>`;
    },
    mount(el) {
      let chord = 'G';
      bindSeg(el, 'Acorde', v => { chord = v; });
      $$('[data-s]', el).forEach(b => b.addEventListener('click', () => {
        stopAll();
        const s = D.styles.find(x => x.id === b.dataset.s);
        let bars = 0;
        clock(() => 60 / 84 / 2, (n, when) => {
          const k = n % s.steps.length; if (k === 0 && ++bars > 4) return false;
          const st = s.steps[k]; const fr = D.chordById[chord].frets;
          playSteps(fr, [st], when, 0, { damp: s.damp });
        });
        $$('[data-s]', el).forEach(x => x.setAttribute('aria-pressed', String(x === b)));
      }));
      $('[data-stop]', el).addEventListener('click', stopAll);
    }
  };

  // Arpegios
  WIDGETS.arpeggio = {
    html() {
      return `${table({ head: ['Patrón', 'Dedos', 'Nivel'], rows: D.arpeggios.map(a => [a.name, a.fingers, a.lvl]) })}
        <div class="card sk sm" style="margin-top:30px"><span class="tab yellow">Escúchalos</span>
        ${seg('Acorde', [['Am', 'La menor'], ['C', 'Do'], ['G', 'Sol'], ['Em', 'Mi menor']], 'Am')}
        <div class="btn-row">${D.arpeggios.map(a => `<button class="btn purple sk small" data-a="${a.id}">${icon('playTri')}${a.name}</button>`).join('')}</div>
        <div class="tabline" data-tab>Ejemplo: Ola en La menor
1ª|-------0-------|
2ª|-----1---1-----|
3ª|---2-------2---|
4ª|---------------|
5ª|-0-------------|
6ª|---------------|
     p i m a m i</div></div>`;
    },
    mount(el) {
      let chord = 'Am';
      bindSeg(el, 'Acorde', v => { chord = v; });
      $$('[data-a]', el).forEach(b => b.addEventListener('click', () => {
        stopAll();
        const a = D.arpeggios.find(x => x.id === b.dataset.a);
        const fr = D.chordById[chord].frets;
        const noteFor = x => x === 'p' ? OPEN[bassOf(fr)] + fr[bassOf(fr)] : midiAt(x, fr[6 - x]);
        let t = SND.now() + 0.05;
        for (let r = 0; r < 2; r++) a.order.forEach(x => {
          (Array.isArray(x) ? x : [x]).forEach(y => SND.pluck(noteFor(y), { when: t, vel: 0.7 }));
          t += 0.3;
        });
      }));
    }
  };

  // Escala mayor en una cuerda: T-T-S-T-T-T-S
  WIDGETS.formula = {
    html() {
      const steps = ['T', 'T', 'S', 'T', 'T', 'T', 'S'];
      const names = ['Do', 'Re', 'Mi', 'Fa', 'Sol', 'La', 'Si', 'Do'];
      return `<div class="formula">${names.map((n, i) => `<span class="fn-note" data-i="${i}">${n}</span>${i < 7 ? `<span class="fn-step ${steps[i] === 'S' ? 's' : ''}">${steps[i]}</span>` : ''}`).join('')}</div>
        <div class="btn-row"><button class="btn yellow sk small" data-p>${icon('playTri')}Escuchar en la 5ª cuerda</button></div>`;
    },
    mount(el) {
      $('[data-p]', el).addEventListener('click', () => {
        const frets = [3, 5, 7, 8, 10, 12, 14, 15]; const t = SND.now() + 0.05; const ns = $$('.fn-note', el);
        frets.forEach((f, i) => { SND.pluck(45 + f, { when: t + i * 0.45 }); uiAt(t + i * 0.45, () => ns.forEach((n, j) => n.classList.toggle('hot', j === i))); });
        uiAt(t + 4, () => ns.forEach(n => n.classList.remove('hot')));
      });
    }
  };

  // Acordes móviles
  const SHAPES = {
    E: { name: 'Forma de Mi (mayor)', rootStr: 6, rel: [0, 2, 2, 1, 0, 0], fingers: [1, 3, 4, 2, 1, 1], barre: [6, 1], minor: false },
    Em: { name: 'Forma de Mi menor', rootStr: 6, rel: [0, 2, 2, 0, 0, 0], fingers: [1, 3, 4, 1, 1, 1], barre: [6, 1], minor: true },
    A: { name: 'Forma de La (mayor)', rootStr: 5, rel: [-1, 0, 2, 2, 2, 0], fingers: [0, 1, 2, 3, 4, 1], barre: [5, 1], minor: false },
    Am: { name: 'Forma de La menor', rootStr: 5, rel: [-1, 0, 2, 2, 1, 0], fingers: [0, 1, 3, 4, 2, 1], barre: [5, 1], minor: true },
    P: { name: 'Power móvil (dedos 1, 3, 4)', rootStr: 6, rel: [0, 2, 2, -1, -1, -1], fingers: [1, 3, 4, 0, 0, 0], power: true }
  };
  function movableChord(key, fret) {
    const s = SHAPES[key];
    const frets = s.rel.map(r => (r < 0 ? -1 : r + fret));
    const root = OPEN[6 - s.rootStr] + fret;
    const nm = FLAT[root % 12] + (s.power ? '5' : s.minor ? ' menor' : '');
    const c = { id: 'mv' + key + fret, name: nm, en: D.NOTE_EN[root % 12] + (s.power ? '5' : s.minor ? 'm' : ''), frets, fingers: fret === 0 ? s.rel.map(() => 0) : s.fingers.map((f, i) => (s.rel[i] < 0 ? 0 : f)) };
    if (fret > 0 && s.barre) c.barre = { fret, from: s.barre[0], to: s.barre[1], finger: 1 };
    if (fret === 0) c.fingers = s.rel.map(r => (r > 0 ? 2 : 0));
    return c;
  }
  WIDGETS.movable = {
    html() {
      return `<div class="card sk white" style="margin-top:30px"><span class="tab purple">Mueve la forma</span>
        ${seg('Forma', Object.keys(SHAPES).map(k => [k, SHAPES[k].name]), 'E')}
        <label class="center" style="display:block;margin-top:12px"><b>Traste: <span data-fret>1</span></b>
        <input type="range" class="big" min="0" max="12" value="1" data-slider aria-label="Traste de la cejilla"></label>
        <div class="mv-card" data-card></div></div>`;
    },
    mount(el) {
      let key = 'E', fret = 1;
      const draw = (play) => {
        const c = movableChord(key, fret);
        $('[data-card]', el).innerHTML = chordCard(c, { noGot: true });
        $('[data-fret]', el).textContent = fret;
        if (play) SND.strum(c.frets, { gap: 0.025 });
        const card = $('[data-chord]', el); card.removeAttribute('data-chord'); card.dataset.mv = '1';
        card.addEventListener('click', () => SND.strum(c.frets, { gap: 0.025 }));
        card.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); SND.strum(c.frets, { gap: 0.025 }); } });
      };
      bindSeg(el, 'Forma', v => { key = v; draw(true); });
      const sl = $('[data-slider]', el);
      sl.addEventListener('input', () => { fret = +sl.value; draw(false); });
      sl.addEventListener('change', () => draw(true));
      draw(false);
    }
  };

  // Riffs de rock
  WIDGETS.riff = {
    html() {
      return `<div class="card sk sm" style="--sk-bg:#E6DFFB;margin-top:30px"><span class="tab red">Ritmos rockeros</span>
        <ul class="dots"><li><b>El martillo:</b> solo hacia abajo, cortos y parejos: 8 por compás.</li><li><b>El galope:</b> "TA-ca-ta, TA-ca-ta", como un caballo.</li><li><b>Riff de poder:</b> Mi5 (4 veces) → La5 (4) → Re5 (4) → La5 (4). ¡Repite!</li><li><b>Palm mute:</b> apoya el canto de la mano derecha junto al puente. ¡Suena "chug-chug"!</li></ul>
        <div class="btn-row"><button class="btn red sk small" data-r="riff">${icon('playTri')}Riff de poder</button><button class="btn yellow sk small" data-r="martillo">${icon('playTri')}Martillo</button><button class="btn purple sk small" data-r="galope">${icon('playTri')}Galope</button><button class="btn white sk small" data-r="pm">${icon('playTri')}Palm mute</button><button class="btn white sk small" data-stop>${icon('stop')}Parar</button></div>
        ${seg('Volumen', [['0.35', 'Suave como susurro'], ['0.9', 'Fuerte como concierto']], '0.9')}</div>`;
    },
    mount(el) {
      let vel = 0.9;
      bindSeg(el, 'Volumen', v => { vel = +v; });
      const E5 = D.chordById.E5.frets, A5 = D.chordById.A5.frets, D5 = D.chordById.D5.frets;
      $$('[data-r]', el).forEach(b => b.addEventListener('click', () => {
        stopAll();
        const k = b.dataset.r, e8 = 60 / 120 / 2;
        if (k === 'riff') {
          const seq = [E5, A5, D5, A5];
          clock(() => 60 / 110, (n, when) => { if (n >= 32) return false; SND.strum(seq[Math.floor(n / 4) % 4], { when, gap: 0.01, vel }); });
        } else if (k === 'martillo') {
          clock(() => e8, (n, when) => { if (n >= 32) return false; SND.strum(E5, { when, gap: 0.008, damp: true, vel }); });
        } else if (k === 'galope') {
          // TA-ca-ta: corchea + 2 semicorcheas
          const pat = [0, 0.5, 0.75];
          clock(() => 60 / 120, (n, when) => { if (n >= 16) return false; pat.forEach(p => SND.strum(n % 8 < 4 ? E5 : A5, { when: when + p * 0.5, gap: 0.008, damp: true, vel: p ? vel * 0.75 : vel })); });
        } else {
          clock(() => e8, (n, when) => { if (n >= 16) return false; SND.strum(E5, { when, gap: 0.008, damp: n % 8 !== 0, vel }); });
        }
      }));
      $('[data-stop]', el).addEventListener('click', stopAll);
    }
  };

  // Pista para improvisar
  WIDGETS.backing = {
    html() {
      return `<div class="card sk white" style="margin-top:30px"><span class="tab yellow">Pista: Mi menor – Do – Re</span>
        <div class="chord-grid three">${['Em', 'C', 'D'].map(id => chordCard(D.chordById[id], { noGot: true })).join('')}</div>
        <div class="btn-row"><button class="btn red sk" data-p>${icon('playTri')}Prender la pista</button><button class="btn white sk" data-stop>${icon('stop')}Parar</button></div>
        <p class="muted center">Mientras suena, toca las notas de la escala:</p>
        <div class="fretboard-wrap" data-fb></div></div>`;
    },
    mount(el) {
      const sc = D.scales.find(s => s.id === 'mim');
      $('[data-fb]', el).innerHTML = A.fretboardSVG({ range: sc.range, notes: sc.notes.map(([s, f], i) => ({ s, f, idx: i, label: noteOf(midiAt(s, f)), root: midiAt(s, f) % 12 === 4 })), focusable: true, label: 'Mi menor pentatónica' });
      bindFretNotes(el);
      const cards = $$('[data-chord]', el);
      $('[data-p]', el).addEventListener('click', () => {
        stopAll();
        const prog = ['Em', 'C', 'D', 'D'];
        const steps = STRUMS[3].steps;
        clock(() => 60 / 90 / 2, (n, when) => {
          const bar = Math.floor(n / 8) % 4; const st = steps[n % 8];
          playSteps(D.chordById[prog[bar]].frets, [st], when, 0);
          if (n % 8 === 0) uiAt(when, () => cards.forEach((c, i) => c.classList.toggle('now', i === Math.min(bar, 2))));
        }, () => cards.forEach(c => c.classList.remove('now')));
      });
      $('[data-stop]', el).addEventListener('click', stopAll);
    }
  };

  // Mini-riff con técnicas (aproximado: ligados más suaves)
  WIDGETS.techriff = {
    html() {
      return `<div class="tabline" style="margin-top:22px">Mini-riff con técnicas
1ª|-----------------------|
2ª|-----------------------|
3ª|---------0h2--2p0------|
4ª|---0h2-----------2/4~--|
5ª|-----------------------|
6ª|-0---------------------|</div>
        <div class="btn-row"><button class="btn purple sk small" data-p>${icon('playTri')}Escuchar</button></div>`;
    },
    mount(el) {
      $('[data-p]', el).addEventListener('click', () => {
        const t = SND.now() + 0.05;
        const ev = [[40, 0, 0.8], [50, 0.5, 0.8], [52, 0.7, 0.45], [55, 1.1, 0.8], [57, 1.3, 0.45], [57, 1.7, 0.8], [55, 1.9, 0.45], [52, 2.3, 0.8], [53, 2.5, 0.3], [54, 2.55, 0.3]];
        ev.forEach(([m, d, v]) => SND.pluck(m, { when: t + d, vel: v }));
        for (let k = 0; k < 6; k++) SND.pluck(k % 2 ? 54 : 54, { when: t + 2.62 + k * 0.12, vel: 0.15 });
      });
    }
  };

  // Capo
  WIDGETS.capo = {
    html() {
      return `${table({ head: ['Forma que pisas', 'Capo 2', 'Capo 3', 'Capo 5'], rows: D.capo.shapes.map(s => [s.name].concat([2, 3, 5].map(c => FLAT[(s.root + c) % 12] + (s.minor ? ' menor' : '')))) })}
        <div class="card sk sm" style="margin-top:30px"><span class="tab red">Pruébalo</span>
        ${seg('Forma', D.capo.shapes.map(s => [s.id, s.name]), 'G')}
        <label class="center" style="display:block;margin-top:12px"><b>Capo en el traste: <span data-c>3</span></b>
        <input type="range" class="big" min="0" max="7" value="3" data-slider aria-label="Traste del capo"></label>
        <p class="mnemonic" data-res></p>
        <div class="btn-row"><button class="btn yellow sk small" data-p>${icon('playTri')}Escuchar</button></div></div>`;
    },
    mount(el) {
      let shape = 'G', capo = 3;
      const upd = () => {
        const s = D.capo.shapes.find(x => x.id === shape);
        $('[data-c]', el).textContent = capo;
        $('[data-res]', el).innerHTML = `Pisas <b>${s.name}</b> → suena <b>${FLAT[(s.root + capo) % 12]}${s.minor ? ' menor' : ''}</b>`;
      };
      bindSeg(el, 'Forma', v => { shape = v; upd(); });
      const sl = $('[data-slider]', el); sl.addEventListener('input', () => { capo = +sl.value; upd(); });
      $('[data-p]', el).addEventListener('click', () => SND.strum(D.chordById[shape].frets, { capo }));
      upd();
    }
  };

  /* ======================= ACORDES ======================= */
  let chordLvl = 0;
  routes.acordes = function () {
    const list = D.chords.filter(c => !chordLvl || c.lvl === chordLvl);
    render(`
      ${title('Acordes')}
      <p class="lead">Toca un diagrama para escucharlo. Cuando ya te salga en tu guitarra, presiona <b>¡Me sale!</b></p>
      <div class="chips" role="group" aria-label="Filtrar por nivel">
        <button class="chip sk sm" data-l="0" aria-pressed="${chordLvl === 0}">Todos</button>
        ${D.levels.map(l => `<button class="chip sk sm" data-l="${l.lvl}" aria-pressed="${chordLvl === l.lvl}">${stars(l.lvl)} ${l.label}</button>`).join('')}
      </div>
      <div class="legend-row">
        <span><svg viewBox="0 0 30 30"><circle cx="15" cy="15" r="8" fill="#fff" stroke="#1A1A1A" stroke-width="2.5"/></svg>al aire</span>
        <span><svg viewBox="0 0 30 30"><path d="M8 8l14 14M22 8L8 22" stroke="#E8473B" stroke-width="3.5" stroke-linecap="round"/></svg>no se toca</span>
        ${[1, 2, 3, 4].map(f => `<span><svg viewBox="0 0 30 30"><circle cx="15" cy="15" r="11" fill="${['', '#7B5CE0', '#E8473B', '#FFC914', '#fff'][f]}" stroke="#1A1A1A" stroke-width="2.5"/><text x="15" y="20" text-anchor="middle" fill="${f < 3 ? '#fff' : '#1A1A1A'}" font-family="Chewy" font-size="15">${f}</text></svg>dedo ${f}</span>`).join('')}
      </div>
      <div class="chord-grid">${list.map(c => chordCard(c)).join('')}</div>
      <div class="section-links"><a class="btn red sk" href="#/circulos">Los círculos${icon('next')}</a><a class="btn yellow sk" href="#/rasgueos">Rasgueos</a><a class="btn white sk" href="#/leccion/diagrama">¿Cómo se lee?</a></div>`, 'c');
    $$('[data-l]').forEach(b => b.addEventListener('click', () => { chordLvl = +b.dataset.l; routes.acordes(); }));
  };

  /* ======================= RASGUEOS ======================= */
  const STRUM_WORD = { d: 'abajo', u: 'arriba', b: 'bajo', x: 'chasquido', '': 'aire' };
  const STRUM_SYM = { d: '↓', u: '↑', b: 'B', x: '✕', '': '·' };
  const STRUM_SETS = [['Em', 'Mi menor', ['Em']], ['C', 'Do', ['C']], ['G', 'Sol', ['G']], ['EmC', 'Mi menor y Do', ['Em', 'C']], ['sol', 'Círculo de Sol', ['G', 'Em', 'C', 'D7']]];
  const STRUM_BPM = { lento: 60, normal: 80, rapido: 100 };
  const STRUM_GROUPS = [[1, 'Para empezar'], [2, 'Con estilo'], [3, 'Para rockear']];
  let strumId = 'marcha', strumSet = 'Em', strumSpeed = 'lento', strumClick = 'si';
  const strumCount = k => (k % 2 ? 'y' : String(k / 2 + 1));
  const strumOpts = s => ({ damp: s.damp, dur: s.short ? 0.12 : undefined });
  // "↓ ↓↑ ↓ ↓↑": un grupo por tiempo
  function strumShort(s) {
    const out = [];
    for (let k = 0; k < s.steps.length; k += 2) out.push(STRUM_SYM[s.steps[k]] + (s.steps[k + 1] ? STRUM_SYM[s.steps[k + 1]] : ''));
    return out.join(' ');
  }
  function strumPlayerHtml(s) {
    const beats = [];
    for (let k = 0; k < s.steps.length; k += 2) beats.push([k, k + 1]);
    return `<span class="tab ${['yellow', 'purple', 'red'][s.lvl - 1]}">${STRUM_GROUPS[s.lvl - 1][1]}</span>
      <h2 class="strum-name" tabindex="-1">${esc(s.name)}</h2>
      <p class="strum-like">${stars(s.lvl)} Suena a ${esc(s.like)}</p>
      <div class="strum-row" style="--beats:${beats.length}" aria-hidden="true">
        ${beats.map(b => `<div class="strum-beat sk sm">${b.map(k => `<div class="strum-cell${k % 2 ? ' off' : ''}">${A.strumMark(s.steps[k])}<span class="cnt">${strumCount(k)}</span></div>`).join('')}</div>`).join('')}
      </div>
      <p class="sr-only">Patrón: ${s.steps.map((st, k) => strumCount(k) + ', ' + STRUM_WORD[st]).join('; ')}.</p>
      <p class="strum-say">${esc(s.say)}</p>
      <p class="strum-tip">${esc(s.tip)}</p>
      ${seg('Acordes', STRUM_SETS.map(x => [x[0], x[1]]), strumSet)}
      ${seg('Velocidad', [['lento', 'Lento'], ['normal', 'Normal'], ['rapido', 'Rápido']], strumSpeed)}
      ${seg('Metrónomo', [['si', 'Sí'], ['no', 'No']], strumClick)}
      <p class="strum-now" data-now></p>
      <div class="btn-row"><button class="btn red sk" data-play>${icon('playTri')}Tocar</button>
        <button class="btn green sk" data-sgot aria-pressed="${!!P.strums[s.id]}">${icon('check')}¡Me sale!</button></div>`;
  }
  function mountStrumPlayer(card, s, onGot) {
    let stop = null;
    const btn = $('[data-play]', card), now = $('[data-now]', card), cells = $$('.strum-cell', card);
    const setBtn = on => { btn.innerHTML = on ? icon('stop') + 'Parar' : icon('playTri') + 'Tocar'; };
    btn.addEventListener('click', () => {
      if (stop) { stop(); return; }
      stopAll();
      const len = s.steps.length;
      stop = clock(() => 60 / STRUM_BPM[strumSpeed] / 2, (n, when) => {
        if (n < len) { // un compás para contar antes de empezar
          if (n % 2 === 0) {
            const b = n / 2 + 1;
            SND.click(when, b === 1);
            stop.at(when, () => { now.textContent = '¡Prepárate! ' + Array.from({ length: b }, (_, i) => i + 1).join(' · '); });
          }
          return;
        }
        const m = n - len, k = m % len;
        const set = STRUM_SETS.find(x => x[0] === strumSet)[2];
        const ch = D.chordById[set[Math.floor(m / len) % set.length]];
        if (strumClick === 'si' && k % 2 === 0) SND.click(when, k === 0);
        playSteps(ch.frets, [s.steps[k]], when, 0, strumOpts(s));
        stop.at(when, () => {
          cells.forEach((c, i) => c.classList.toggle('now', i === k));
          if (k === 0) now.innerHTML = 'Acorde: <b>' + esc(chordName(ch)) + '</b>';
        });
        if (m === len * 4) practiced();
      }, () => { stop = null; setBtn(false); cells.forEach(c => c.classList.remove('now')); now.textContent = ''; });
      setBtn(true);
    });
    const got = $('[data-sgot]', card);
    got.addEventListener('click', () => {
      award('strums', s.id, '¡Insignia de ' + s.name + '!');
      got.setAttribute('aria-pressed', 'true');
      if (onGot) onGot();
    });
    bindSeg(card, 'Acordes', v => { strumSet = v; });
    bindSeg(card, 'Velocidad', v => { strumSpeed = v; });
    bindSeg(card, 'Metrónomo', v => { strumClick = v; });
  }
  function strumPicksHtml() {
    return STRUM_GROUPS.map(([lvl, name]) => `<h3 class="strum-group">${stars(lvl)} ${name}</h3>
      <div class="strum-picks">${D.strums.filter(s => s.lvl === lvl).map(s => `<button class="strum-pick sk sm" data-pick="${s.id}" aria-pressed="${s.id === strumId}">
        <b>${esc(s.name)}</b><span class="strum-mini" aria-hidden="true">${strumShort(s)}</span><small>Suena a ${esc(s.like)}</small>
        ${P.strums[s.id] ? `<span class="done-mark" aria-hidden="true">${A.star('yellow', { seed: D.strums.indexOf(s) + 3, points: 8 })}</span><span class="sr-only"> (ya te sale)</span>` : ''}</button>`).join('')}</div>`).join('');
  }
  // Reto de oído: suena un rasgueo y hay que adivinar cuál es
  function mountStrumQuiz(box) {
    let secret = null, hits = 0, run = 0, wait = false;
    const opts = $('[data-opts]', box), fb = $('[data-fb]', box);
    const listen = () => {
      stopAll();
      const s = secret, len = s.steps.length, fr = D.chordById.G.frets;
      clock(() => 60 / 84 / 2, (n, when) => {
        if (n >= len * 2) return false;
        playSteps(fr, [s.steps[n % len]], when, 0, strumOpts(s));
      });
    };
    const round = () => {
      const pool = shuffle(D.strums).slice(0, 3);
      secret = pool[0];
      opts.innerHTML = shuffle(pool).map(o => `<button class="btn white sk small" data-o="${o.id}"><span>${esc(o.name)}</span><span class="strum-mini" aria-hidden="true">${strumShort(o)}</span></button>`).join('');
      fb.textContent = ''; fb.className = 'feedback center';
    };
    $('[data-listen]', box).addEventListener('click', listen);
    opts.addEventListener('click', e => {
      const b = e.target.closest('[data-o]');
      if (!b || wait || b.disabled) return;
      if (b.dataset.o === secret.id) {
        hits++; run++;
        SND.chime(true);
        fb.textContent = pick(PRAISE); fb.className = 'feedback center ok';
        if (hits === 5) award('strums', 'oido', '¡Insignia de oído para rasgueos!');
        wait = true;
        setTimeout(() => { wait = false; if (box.isConnected) { round(); listen(); } }, 1500);
      } else {
        run = 0;
        SND.chime(false);
        fb.textContent = pick(TRY); fb.className = 'feedback center try';
        b.disabled = true;
      }
      $('[data-qh]', box).textContent = hits;
      $('[data-qs]', box).textContent = run;
    });
    round();
  }
  routes.rasgueos = function (args) {
    if (args[0] && D.strums.some(s => s.id === args[0])) strumId = args[0];
    const s0 = D.strums.find(s => s.id === strumId) || D.strums[0];
    const legend = [['d', 'Abajo'], ['u', 'Arriba'], ['b', 'Solo el bajo'], ['x', 'Chasquido'], ['', 'Aire: la mano pasa sin tocar']];
    render(`
      ${title('Rasgueos')}
      <p class="lead">Elige un rasgueo, escúchalo y tócalo con tu guitarra. Las flechas se iluminan para que sepas qué hace tu mano.</p>
      <ul class="strum-legend" aria-label="Así se leen los rasgueos">${legend.map(([k, t]) => `<li>${A.strumMark(k)}<span>${t}</span></li>`).join('')}</ul>
      <div class="card sk white strum-player" id="strumPlayer">${strumPlayerHtml(s0)}</div>
      <section aria-labelledby="pickTtl" style="margin-top:44px">
        ${title('<span id="pickTtl">Elige tu rasgueo</span>', { h: 'h2', color: 'red' })}
        <div id="strumPicks">${strumPicksHtml()}</div>
      </section>
      ${tip({ k: 'tip', title: 'Cómo se rasguea', text: 'Hacia abajo, de la cuerda gruesa a la delgada, como acariciando a un gato. Hacia arriba, de regreso y suavecito: basta con las cuerdas delgadas. Mueve la muñeca relajada, como si te sacudieras agua de la mano.' })}
      ${tip({ k: 'tip', title: 'Truco del péndulo', text: 'Tu mano sube y baja siempre, como el péndulo de un reloj, aunque no toque. En los puntitos de aire la mano pasa sin tocar. Así nunca pierdes el ritmo.' })}
      ${tip({ k: 'game', title: 'El tren', text: 'Empieza en Lento, sube a Normal y luego a Rápido, y regresa a Lento: ¡como un tren que sale, viaja y llega a la estación!' })}
      <div class="card sk strum-quiz" id="strumQuiz"><span class="tab purple">Reto de oído</span>
        <h2 class="strum-quiz-ttl">¿Cuál rasgueo suena?</h2>
        <p>Escucha y elige el que suena. Con 5 aciertos ganas una insignia.</p>
        <div class="score"><span>Aciertos: <b data-qh>0</b></span><span>Racha: <b data-qs>0</b></span></div>
        <div class="btn-row"><button class="btn red sk" data-listen>${icon('speaker')}Escuchar</button></div>
        <div class="btn-row strum-opts" data-opts></div>
        <p class="feedback center" data-fb aria-live="polite"></p>
      </div>
      <div class="section-links"><a class="btn yellow sk" href="#/leccion/ritmo">Lección de ritmo</a><a class="btn white sk" href="#/herramientas">Metrónomo</a><a class="btn red sk" href="#/circulos">Los círculos${icon('next')}</a></div>`, 'b');
    const player = $('#strumPlayer'), picks = $('#strumPicks');
    const refreshPicks = () => { picks.innerHTML = strumPicksHtml(); };
    mountStrumPlayer(player, s0, refreshPicks);
    picks.addEventListener('click', e => {
      const b = e.target.closest('[data-pick]');
      if (!b) return;
      stopAll();
      strumId = b.dataset.pick;
      const s = D.strums.find(x => x.id === strumId);
      try { history.replaceState(null, '', '#/rasgueos/' + s.id); } catch (err) { /* sin historial */ }
      player.innerHTML = strumPlayerHtml(s);
      mountStrumPlayer(player, s, refreshPicks);
      $$('[data-pick]', picks).forEach(x => x.setAttribute('aria-pressed', String(x.dataset.pick === s.id)));
      player.scrollIntoView({ behavior: reduced() ? 'auto' : 'smooth', block: 'start' });
      $('.strum-name', player).focus({ preventScroll: true });
    });
    mountStrumQuiz($('#strumQuiz'));
  };

  /* ======================= CÍRCULOS ======================= */
  let circleId = 'Sol', circleRhythm = 'a', circleSpeed = 'normal';
  routes.circulos = function (args) {
    const cir = D.circles.find(c => c.id === circleId) || D.circles[1];
    const pos = [[27, 25], [73, 25], [73, 75], [27, 75]];
    render(`
      ${title('Los círculos')}
      <p class="lead">Un círculo son 4 acordes que suenan bonito juntos y se repiten. ¡Con un círculo puedes acompañar muchísimas canciones!</p>
      <div class="circle-picker" role="group" aria-label="Elige un círculo">
        ${D.circles.map(c => `<button class="chip sk sm" data-c="${c.id}" aria-pressed="${c.id === cir.id}">${c.reco ? '<span class="reco">¡Empieza aquí!</span>' : ''}${esc(c.name)}</button>`).join('')}
      </div>
      <h2 class="center" style="font-size:30px;margin-top:10px">${esc(cir.name)} <small style="font-family:var(--body);font-size:16px;text-transform:none">(I – vi – IV – V7)</small></h2>
      <div class="ring-wrap">
        ${ringSVG()}
        ${cir.chords.map((id, i) => `<div class="ring-slot" data-slot="${i}" style="left:${pos[i][0]}%;top:${pos[i][1]}%">${chordCard(D.chordById[id], { noGot: true })}</div>`).join('')}
        
      </div>
      <div class="card sk white player-box">
        <span class="tab yellow">Reproductor</span>
        ${seg('Ritmo', [['a', '↓ ↓ ↓ ↓'], ['b', '↓ ↓↑ ↓ ↓↑']], circleRhythm)}
        ${seg('Velocidad', [['lento', 'Lento'], ['normal', 'Normal'], ['rapido', 'Rápido']], circleSpeed)}
        <div class="btn-row"><button class="btn red sk" id="playCircle">${icon('playTri')}Tocar el círculo</button>
        <button class="btn green sk" id="gotCircle" aria-pressed="${!!P.circles[cir.id]}">${icon('check')}¡Lo toqué!</button></div>
        <p class="center muted">Recomendación: empieza con el Círculo de Sol y el Círculo de Do, ¡son los más fáciles!</p>
      </div>
      <section id="quintas" style="margin-top:46px">
        ${title('Círculo de quintas', { h: 'h2', color: 'red' })}
        <p class="lead">Bonus para los grandes: la rueda de las 12 tonalidades. Afuera las mayores y adentro sus menores parientes. Toca una tonalidad.</p>
        ${fifthsSVG()}
        <div class="card sk sm" id="fifthInfo" aria-live="polite" style="max-width:640px;margin:20px auto 0"><span class="tab purple">Tonalidad</span><p>Toca una tonalidad de la rueda.</p></div>
      </section>`, 'b');

    let stop = null;
    const btn = $('#playCircle');
    const slots = $$('.ring-slot');
    const setBtn = on => { btn.innerHTML = on ? icon('stop') + 'Parar' : icon('playTri') + 'Tocar el círculo'; };
    btn.addEventListener('click', () => {
      if (stop) { stop(); return; }
      const bpm = () => ({ lento: 60, normal: 80, rapido: 110 }[circleSpeed]);
      const pat = () => circleRhythm === 'a' ? ['d', '', 'd', '', 'd', '', 'd', ''] : ['d', '', 'd', 'u', 'd', '', 'd', 'u'];
      stop = clock(() => 60 / bpm() / 2, (n, when) => {
        const ci = Math.floor(n / 8) % 4; const st = pat()[n % 8];
        playSteps(D.chordById[cir.chords[ci]].frets, [st], when, 0);
        if (n % 8 === 0) stop.at(when, () => slots.forEach((s, i) => s.classList.toggle('now', i === ci)));
        if (n === 64) practiced();
      }, () => { stop = null; setBtn(false); slots.forEach(s => s.classList.remove('now')); });
      setBtn(true);
    });
    $('#gotCircle').addEventListener('click', () => { award('circles', cir.id, '¡Insignia del ' + cir.name + '!'); $('#gotCircle').setAttribute('aria-pressed', 'true'); });
    $$('[data-c]').forEach(b => b.addEventListener('click', () => { circleId = b.dataset.c; routes.circulos(); }));
    bindSeg(main, 'Ritmo', v => { circleRhythm = v; });
    bindSeg(main, 'Velocidad', v => { circleSpeed = v; });
    $$('.fifths .key').forEach(k => {
      const go = () => showFifth(+k.dataset.i, k.dataset.ring);
      k.addEventListener('click', go);
      k.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
    });
    if (args[0] === 'quintas') setTimeout(() => $('#quintas').scrollIntoView({ behavior: reduced() ? 'auto' : 'smooth' }), 60);
  };
  function ringSVG() {
    const r = A.rng(5);
    let d = '';
    for (let i = 0; i <= 64; i++) { const a = (i / 64) * Math.PI * 2; const rad = 150 + (r() - 0.5) * 4; d += (i ? 'L' : 'M') + (200 + Math.cos(a) * rad).toFixed(1) + ' ' + (200 + Math.sin(a) * rad).toFixed(1); }
    const arrow = a => { const x = 200 + Math.cos(a) * 150, y = 200 + Math.sin(a) * 150; const deg = a * 180 / Math.PI + 90; return `<path d="M-10 -9 L4 0 L-10 9" transform="translate(${x} ${y}) rotate(${deg})" fill="none" stroke="#1A1A1A" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`; };
    return `<svg class="ring" viewBox="0 0 400 400" aria-hidden="true"><path d="${d}" fill="none" stroke="#FFC914" stroke-width="16"/><path d="${d}" fill="none" stroke="#1A1A1A" stroke-width="4" stroke-dasharray="2 12" stroke-linecap="round"/>
      ${[-0.5, 0, 0.5, 1].map(f => arrow(f * Math.PI)).join('')}</svg>`;
  }
  function fifthsSVG() {
    const cx = 260, cy = 260, R1 = 250, R2 = 168, R3 = 96;
    const sector = (i, ro, ri) => {
      const a0 = (-105 + i * 30) * Math.PI / 180, a1 = (-75 + i * 30) * Math.PI / 180;
      const p = (r, a) => (cx + r * Math.cos(a)).toFixed(1) + ' ' + (cy + r * Math.sin(a)).toFixed(1);
      return `M${p(ro, a0)} A${ro} ${ro} 0 0 1 ${p(ro, a1)} L${p(ri, a1)} A${ri} ${ri} 0 0 0 ${p(ri, a0)} Z`;
    };
    const acc = ['', '1#', '2#', '3#', '4#', '5#', '6#', '5♭', '4♭', '3♭', '2♭', '1♭'];
    const cols = ['#E8473B', '#FFC914', '#7B5CE0'];
    let s = `<svg class="fifths" viewBox="0 0 520 520" role="group" aria-label="Círculo de quintas">`;
    D.fifths.forEach((k, i) => {
      const a = (-90 + i * 30) * Math.PI / 180;
      const tc = i % 3 === 1 ? '#1A1A1A' : '#fff';
      s += `<g class="key" tabindex="0" role="button" data-i="${i}" data-ring="maj" aria-label="${k.maj} mayor"><path d="${sector(i, R1, R2)}" fill="${cols[i % 3]}" stroke="#1A1A1A" stroke-width="3.5"/>
        <text x="${cx + 214 * Math.cos(a)}" y="${cy + 214 * Math.sin(a) + 9}" text-anchor="middle" font-size="27" fill="${tc}">${k.maj}</text>
        <text x="${cx + 186 * Math.cos(a)}" y="${cy + 186 * Math.sin(a) + 5}" text-anchor="middle" font-size="13" font-family="Nunito" font-weight="900" fill="${tc}">${acc[i]}</text></g>`;
      s += `<g class="key" tabindex="0" role="button" data-i="${i}" data-ring="min" aria-label="${k.min.replace(' m', ' menor')}"><path d="${sector(i, R2, R3)}" fill="${i % 2 ? '#E9EDF5' : '#fff'}" stroke="#1A1A1A" stroke-width="3"/>
        <text x="${cx + 132 * Math.cos(a)}" y="${cy + 132 * Math.sin(a) + 6}" text-anchor="middle" font-size="${k.min.length > 5 ? 15 : 18}" fill="#1A1A1A">${k.min}</text></g>`;
    });
    s += `<circle cx="${cx}" cy="${cy}" r="${R3}" fill="#FFC914" stroke="#1A1A1A" stroke-width="3.5"/><text x="${cx}" y="${cy - 6}" text-anchor="middle" font-size="24">CÍRCULO</text><text x="${cx}" y="${cy + 22}" text-anchor="middle" font-size="24">DE QUINTAS</text></svg>`;
    return s;
  }
  function showFifth(i, ring) {
    const k = D.fifths[i];
    const left = D.fifths[(i + 11) % 12], right = D.fifths[(i + 1) % 12];
    const box = $('#fifthInfo');
    const head = ring === 'min' ? `<b>${k.min.replace(' m', ' menor')}</b> es la pariente menor de <b>${k.maj}</b>: comparten las mismas notas.` : `<b>${k.maj} mayor</b>. Sus vecinos son <b>${left.maj}</b> y <b>${right.maj}</b>.`;
    box.innerHTML = `<span class="tab purple">${esc(ring === 'min' ? k.min : k.maj)}</span><p>${head}</p>
      <p class="mnemonic">Su círculo: ${k.I} – ${k.vi} – ${k.IV} – ${k.V7}</p>
      ${k.circle ? `<div class="btn-row"><button class="btn red sk small" data-go="${k.circle}">${icon('playTri')}Ver y tocar este círculo</button></div>` : '<p class="center muted">Este círculo usa acordes con cejilla que aún no están en el sitio. ¡Prueba con Do, Sol, Re, La, Mi o Fa!</p>'}`;
    const b = $('[data-go]', box);
    if (b) b.addEventListener('click', () => { circleId = b.dataset.go; routes.circulos(); });
    if (k.circle) { const c = D.circles.find(x => x.id === k.circle); SND.strum(D.chordById[c.chords[ring === 'min' ? 1 : 0]].frets); }
  }

  /* ======================= ESCALAS ======================= */
  let scaleId = 'arana', spiderStr = 1, slowScale = false;
  function scaleNotes(sc) {
    if (sc.spider) return [0, 1, 2, 3, 4, 3, 2, 1, 0].map(f => [spiderStr, f]);
    return sc.notes;
  }
  routes.escalas = function () {
    const sc = D.scales.find(s => s.id === scaleId);
    render(`
      ${title('Escalas')}
      <p class="lead">Las notas en fila, como subir una escalera. Toca ▶ y sigue las notas que se iluminan.</p>
      <div class="scale-tabs" role="group" aria-label="Elige una escala">
        ${D.scales.map(s => `<button class="chip sk sm" data-s="${s.id}" aria-pressed="${s.id === sc.id}">${s.rock ? '⚡ ' : ''}${esc(s.short)}</button>`).join('')}
      </div>
      <div class="card sk white">
        <span class="tab ${sc.rock ? 'red' : 'purple'}">${esc(sc.name)}</span>
        <p>${esc(sc.text)}</p>
        ${sc.spider ? `<div class="seg" role="group" aria-label="Cuerda"><span class="seg-label">Cuerda:</span>${[6, 5, 4, 3, 2, 1].map(n => `<button class="chip sk sm" data-str="${n}" aria-pressed="${n === spiderStr}">${n}ª</button>`).join('')}</div>` : ''}
        <div class="fretboard-wrap" id="fb"></div>
        <div class="tabline" id="tab"></div>
        <div class="btn-row">
          <button class="btn red sk" id="playScale">${icon('playTri')}Tocar</button>
          <button class="btn white sk" id="slowScale" aria-pressed="${slowScale}">${icon('turtle')}Más lento</button>
          <label class="switch"><input type="checkbox" id="enToggle" ${P.en ? 'checked' : ''}> Do Re Mi ↔ C D E</label>
        </div>
        <div class="btn-row"><button class="btn green sk" id="gotScale" aria-pressed="${!!P.scales[sc.id]}">${icon('check')}¡Ya me sale!</button></div>
      </div>
      <div class="card sk sm" style="margin-top:30px"><span class="tab yellow">Cómo practicar</span><ul class="dots"><li>Círculo rojo = nota principal: empieza y termina en ella.</li><li>Sube y baja despacio. Usa i y m alternados (o púa ↓↑).</li><li>Canta el nombre de cada nota mientras la tocas.</li></ul></div>`, 'c');

    const draw = () => {
      const ns = scaleNotes(sc);
      const rootPc = midiAt(ns[sc.spider ? 1 : 0][0], ns[sc.spider ? 1 : 0][1]) % 12;
      const blue = sc.blue || [];
      const seen = {};
      const notes = ns.map(([s, f], i) => {
        const k = s + ',' + f; if (seen[k]) return null; seen[k] = 1;
        const m = midiAt(s, f);
        return { s, f, idx: i, label: sc.spider ? (f ? String(f) : '0') : noteOf(m), root: !sc.spider && m % 12 === rootPc, color: blue.indexOf(k) >= 0 ? '#FFC914' : sc.spider ? ['#FFFFFF', '#7B5CE0', '#E8473B', '#FFC914', '#FFFFFF'][f] : '#7B5CE0' };
      }).filter(Boolean);
      $('#fb').innerHTML = A.fretboardSVG({ range: sc.range, notes, focusable: true, label: 'Mástil con la escala ' + sc.name });
      bindFretNotes($('#fb'));
      // tablatura
      const rows = {}; for (let s = 1; s <= 6; s++) rows[s] = s + 'ª|-';
      ns.forEach(([s, f], i) => {
        const w = String(f).length;
        for (let r = 1; r <= 6; r++) rows[r] += r === s ? `<span data-ti="${i}">${f}</span>-` : '-'.repeat(w) + '-';
      });
      const names = ns.map(([s, f]) => noteOf(midiAt(s, f)));
      $('#tab').innerHTML = [1, 2, 3, 4, 5, 6].map(r => rows[r] + '|').join('\n') + (sc.spider ? '\n   dedos: 0 1 2 3 4 3 2 1 0' : '\n   ' + names.join(' '));
    };
    draw();
    let stop = null;
    const btn = $('#playScale');
    btn.addEventListener('click', () => {
      if (stop) { stop(); return; }
      const ns = scaleNotes(sc);
      const fbNotes = () => $$('#fb .note');
      stop = clock(() => (slowScale ? 0.8 : 0.42), (n, when) => {
        if (n >= ns.length) { stop.at(when, () => stop && stop()); return false; }
        const [s, f] = ns[n];
        SND.pluck(midiAt(s, f), { when, vel: 0.8 });
        stop.at(when, () => {
          fbNotes().forEach(g => { const on = +g.dataset.s === s && +g.dataset.f === f; g.classList.toggle('hot', on); });
          $$('#tab [data-ti]').forEach(x => x.classList.toggle('hot', +x.dataset.ti === n));
        });
      }, () => { stop = null; btn.innerHTML = icon('playTri') + 'Tocar'; $$('#fb .note, #tab [data-ti]').forEach(x => x.classList.remove('hot')); practiced(); });
      btn.innerHTML = icon('stop') + 'Parar';
    });
    $('#slowScale').addEventListener('click', e => { slowScale = !slowScale; e.currentTarget.setAttribute('aria-pressed', String(slowScale)); });
    $('#enToggle').addEventListener('change', e => { P.en = e.target.checked; save(); draw(); });
    $('#gotScale').addEventListener('click', () => { award('scales', sc.id, '¡Insignia de ' + sc.short + '!'); $('#gotScale').setAttribute('aria-pressed', 'true'); });
    $$('[data-s]').forEach(b => b.addEventListener('click', () => { scaleId = b.dataset.s; routes.escalas(); }));
    $$('[data-str]').forEach(b => b.addEventListener('click', () => { spiderStr = +b.dataset.str; routes.escalas(); }));
  };

  /* ======================= JUGAR ======================= */
  const GAMES = [
    { id: 'oso', name: '¿Oso o pajarito?', desc: '¿La cuerda suena grave o agudo?', art: () => icon('bear') },
    { id: 'acorde', name: '¿Qué acorde es?', desc: 'Mira el diagrama y elige su nombre.', art: () => A.chordSVG(D.chordById.Em) },
    { id: 'ritmo', name: 'Ritmo loco', desc: 'Toca el botón al ritmo de las figuras.', art: () => A.noteFigure('titi') },
    { id: 'armar', name: 'Arma el círculo', desc: 'Pon los 4 acordes en orden.', art: () => A.mascot({ color: 'purple' }) },
    { id: 'nota', name: 'Encuentra la nota', desc: '¿Qué nota se ilumina en el mástil?', art: () => A.star('yellow', { seed: 4 }) },
    { id: 'solluna', name: '¿Sol o luna?', desc: '¿El acorde suena alegre o misterioso?', art: () => A.mascot({ color: 'yellow', shades: true }) }
  ];
  routes.jugar = function (args) {
    if (args[0] && GAME_VIEWS[args[0]]) return GAME_VIEWS[args[0]]();
    const tabs = ['red', 'purple', 'yellow'];
    render(`
      ${title('¡A jugar!')}
      <p class="lead">Entrena tu oído, tu ritmo y tus ojos. Gana 5 rondas para ganar la insignia del juego.</p>
      <div class="game-list">${GAMES.map((g, i) => `<a class="game-item sk ${i % 2 ? 'tilt-r' : 'tilt-l'}" href="#/jugar/${g.id}" style="--sk-bg:${i % 3 === 1 ? '#fff' : 'var(--card)'}">
        <span class="tab ${tabs[i % 3]}">Juego ${i + 1}</span><span class="gi">${g.art()}</span><span><b>${g.name}</b><small>${g.desc}</small></span>
        ${P.games[g.id] ? `<span class="done-mark" style="width:40px;margin-left:auto">${A.star('yellow', { seed: i })}</span>` : ''}</a>`).join('')}</div>`, 'a');
  };
  const PRAISE = ['¡Eres un rockero!', '¡Muy bien!', '¡Tremendo oído!', '¡Así se hace!', '¡Súper!', '¡Wow!'];
  const TRY = ['¡Casi! Inténtalo otra vez', '¡Uy, casi! Escucha de nuevo', '¡Sigue así, ya casi!'];
  function gameShell(id, inner) {
    const g = GAMES.find(x => x.id === id);
    return `<div class="btn-row" style="justify-content:flex-start;margin-top:0"><a class="btn white sk small" href="#/jugar">${icon('back')}Juegos</a></div>
      ${title(g.name, { h: 'h1' })}
      <div class="card sk white game-stage"><span class="tab red">¡A jugar!</span>
      <div class="score"><span>Aciertos: <b data-hits>0</b></span><span>Racha: <b data-streak>0</b></span></div>${inner}</div>`;
  }
  function scorer(root, id) {
    let hits = 0, st = 0;
    return {
      ok() { hits++; st++; $('[data-hits]', root).textContent = hits; $('[data-streak]', root).textContent = st; SND.chime(true); if (hits === 5) award('games', id, '¡Insignia del juego!'); return pick(PRAISE); },
      no() { st = 0; $('[data-streak]', root).textContent = 0; SND.chime(false); return pick(TRY); }
    };
  }
  function feedback(text, ok) { const f = $('[data-fb]'); if (!f) return; f.textContent = text; f.className = 'feedback ' + (ok ? 'ok' : 'try'); }
  const GAME_VIEWS = {};

  GAME_VIEWS.oso = function () {
    let expert = false;
    render(gameShell('oso', `
      ${seg('Modo', [['n', 'Normal'], ['e', 'Experto: ¿qué cuerda?']], 'n')}
      <div class="btn-row"><button class="btn purple sk" data-again>${icon('speaker')}Escuchar</button></div>
      <div data-ans></div><p class="feedback" data-fb aria-live="polite"></p>
      <div class="btn-row"><button class="btn yellow sk small" data-next>Otra${icon('next')}</button></div>`), 'b');
    const sc = scorer(main, 'oso');
    let cur = 0, answered = false;
    const draw = () => {
      $('[data-ans]').innerHTML = expert
        ? `<div class="answers six">${[6, 5, 4, 3, 2, 1].map(n => `<button class="btn white sk" data-a="${n}">${n}ª</button>`).join('')}</div>`
        : `<div class="answers two"><button class="btn yellow sk big-answer" data-a="low">${icon('bear')}Oso (grave)</button><button class="btn white sk big-answer" data-a="high">${icon('bird')}Pajarito (agudo)</button></div>`;
      $$('[data-a]').forEach(b => b.addEventListener('click', () => answer(b)));
    };
    const round = () => {
      answered = false; feedback('', true);
      cur = expert ? 1 + Math.floor(Math.random() * 6) : pick([6, 5, 1, 2]);
      setTimeout(() => SND.pluck(OPEN[6 - cur], { vel: 0.85 }), 200);
      $$('[data-a]').forEach(b => b.classList.remove('right', 'wrong'));
    };
    const answer = b => {
      if (answered) return;
      const v = b.dataset.a;
      const ok = expert ? +v === cur : (v === 'low') === (cur >= 5);
      if (ok) { answered = true; b.classList.add('right'); feedback(sc.ok() + (expert ? '' : ` Era la ${cur}ª cuerda.`), true); setTimeout(round, 1500); }
      else { b.classList.remove('wrong'); void b.offsetWidth; b.classList.add('wrong'); feedback(sc.no(), false); setTimeout(() => SND.pluck(OPEN[6 - cur], { vel: 0.85 }), 500); }
    };
    bindSeg(main, 'Modo', v => { expert = v === 'e'; draw(); round(); });
    $('[data-again]').addEventListener('click', () => SND.pluck(OPEN[6 - cur], { vel: 0.85 }));
    $('[data-next]').addEventListener('click', round);
    draw(); round();
  };

  GAME_VIEWS.acorde = function () {
    render(gameShell('acorde', `<div class="quiz-chord" data-q></div><div class="answers three" data-ans></div><p class="feedback" data-fb aria-live="polite"></p>
      <div class="btn-row"><button class="btn yellow sk small" data-next>Otro${icon('next')}</button></div>`), 'c');
    const sc = scorer(main, 'acorde');
    const pool = ['Em', 'C', 'G', 'D', 'A', 'E', 'Am', 'Dm', 'G7', 'D7', 'A7', 'E7', 'E5', 'A5', 'D5'].map(id => D.chordById[id]);
    let cur, answered;
    const round = () => {
      answered = false; feedback('', true);
      cur = pick(pool);
      const opts = shuffle([cur].concat(shuffle(pool.filter(c => c.name !== cur.name)).slice(0, 2)));
      $('[data-q]').innerHTML = A.chordSVG(cur, { numbers: true }).replace(/aria-label="[^"]*"/, 'aria-label="Diagrama misterioso"');
      $('[data-ans]').innerHTML = opts.map(o => `<button class="btn white sk" data-a="${o.id}">${esc(o.name)}</button>`).join('');
      $$('[data-a]').forEach(b => b.addEventListener('click', () => {
        if (answered) return;
        if (b.dataset.a === cur.id) { answered = true; b.classList.add('right'); strumChord(cur); feedback(sc.ok(), true); setTimeout(round, 1800); }
        else { b.classList.remove('wrong'); void b.offsetWidth; b.classList.add('wrong'); feedback(sc.no(), false); }
      }));
    };
    $('[data-next]').addEventListener('click', round);
    round();
  };

  GAME_VIEWS.ritmo = function () {
    let speed = 70;
    render(gameShell('ritmo', `
      ${seg('Velocidad', [['55', 'Lento'], ['70', 'Normal'], ['90', 'Rápido']], '70')}
      <p class="muted">Cuando una figura llegue a la línea amarilla, toca el botón grande (o la barra espaciadora). TA = 1 toque, TI-TI = 2 rapiditos, shh = nada.</p>
      <div class="rhythm-lane" data-lane aria-hidden="true"><div class="hitline"></div></div>
      <p class="feedback" data-fb aria-live="polite"></p>
      <div class="btn-row"><button class="btn red sk" data-start>${icon('playTri')}¡Empezar!</button></div>
      <div class="btn-row"><button class="btn yellow sk tap-btn" data-tap>¡TOCA!</button></div>`), 'a');
    const sc = scorer(main, 'ritmo');
    const lane = $('[data-lane]');
    let notes = [], raf = 0, playing = false, t0 = 0, beat = 1;
    bindSeg(main, 'Velocidad', v => { speed = +v; });
    const stopGame = () => { playing = false; cancelAnimationFrame(raf); running.delete(stopGame); };
    const start = () => {
      stopAll(); stopGame();
      $$('.fig, .ndot', lane).forEach(x => x.remove());
      beat = 60 / speed;
      const figs = ['ta'].concat(Array.from({ length: 11 }, () => pick(['ta', 'ta', 'titi', 'titi', 'shh'])));
      t0 = SND.now() + 4 * beat + 0.2;
      notes = [];
      figs.forEach((f, i) => {
        const bt = t0 + i * beat;
        const el = document.createElement('div'); el.className = 'fig'; el.innerHTML = A.noteFigure(f); el.dataset.t = bt; lane.appendChild(el);
        if (f === 'ta') notes.push({ t: bt });
        if (f === 'titi') { notes.push({ t: bt }); notes.push({ t: bt + beat / 2 }); }
      });
      notes.forEach(n => { const d = document.createElement('span'); d.className = 'ndot'; d.dataset.t = n.t; lane.appendChild(d); n.el = d; });
      for (let k = 0; k < 4 + figs.length; k++) SND.click(t0 - 4 * beat + k * beat, k < 4);
      for (let k = 0; k < 4; k++) uiAt(t0 - 4 * beat + k * beat, () => feedback(String(4 - k) + '…', true));
      uiAt(t0, () => feedback('¡Ya!', true));
      playing = true; running.add(stopGame);
      const endT = t0 + figs.length * beat + 0.5;
      const loop = () => {
        if (!playing) return;
        const now = SND.now(); const W = lane.clientWidth; const hx = W * 0.22; const pps = Math.max(120, W * 0.45) / beat * 0.5;
        $$('.fig, .ndot', lane).forEach(el => { el.style.transform = `translateX(${hx + (+el.dataset.t - now) * pps}px)`; });
        notes.forEach(n => { if (!n.done && now - n.t > 0.22) { n.done = 'miss'; n.el.classList.add('miss'); } });
        if (now > endT) {
          stopGame();
          const got = notes.filter(n => n.done === 'hit').length;
          const pct = got / notes.length;
          feedback(`¡${got} de ${notes.length}! ` + (pct >= 0.7 ? pick(PRAISE) : '¡Casi! Inténtalo otra vez'), pct >= 0.7);
          if (pct >= 0.7) { sc.ok(); confetti(20); } else sc.no();
          return;
        }
        raf = requestAnimationFrame(loop);
      };
      raf = requestAnimationFrame(loop);
    };
    const tap = () => {
      SND.clap(0, 0.7);
      if (!playing) return;
      const now = SND.now();
      let best = null, bd = 1;
      notes.forEach(n => { if (!n.done) { const d = Math.abs(n.t - now); if (d < bd) { bd = d; best = n; } } });
      if (best && bd < 0.18) { best.done = 'hit'; best.el.classList.add('hit'); flash(bd < 0.07 ? '¡Perfecto!' : '¡Bien!'); }
      else flash('¡Uy!');
    };
    const flash = t => { const f = document.createElement('span'); f.className = 'flash'; f.textContent = t; lane.appendChild(f); setTimeout(() => f.remove(), 500); };
    $('[data-start]').addEventListener('click', start);
    $('[data-tap]').addEventListener('pointerdown', e => { e.preventDefault(); tap(); });
    $('[data-tap]').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); tap(); } });
    const key = e => { if (e.code === 'Space' && location.hash.indexOf('ritmo') >= 0) { e.preventDefault(); tap(); } };
    document.addEventListener('keydown', key);
    running.add(() => document.removeEventListener('keydown', key));
  };

  GAME_VIEWS.armar = function () {
    render(gameShell('armar', `<p data-q class="mnemonic"></p><p class="muted">Arrastra los acordes a los lugares 1, 2, 3 y 4 (o tócalos en orden).</p>
      <div class="slots">${[1, 2, 3, 4].map(n => `<div class="slot" data-slot="${n - 1}"><span class="num y slot-n">${n}</span></div>`).join('')}</div>
      <div class="pool" data-pool></div><p class="feedback" data-fb aria-live="polite"></p>
      <div class="btn-row"><button class="btn red sk" data-check>${icon('check')}¡Revisar!</button><button class="btn white sk small" data-next>Otro${icon('next')}</button></div>`), 'b');
    const sc = scorer(main, 'armar');
    let cir;
    const pool = $('[data-pool]');
    const round = () => {
      feedback('', true);
      cir = pick(D.circles.slice(0, 2).concat(D.circles));
      $('[data-q]').textContent = cir.name;
      $$('.slot').forEach(s => $$('.dcard', s).forEach(c => c.remove()));
      pool.innerHTML = shuffle(cir.chords).map(id => `<div class="dcard sk sm" tabindex="0" role="button" data-id="${id}">${esc(D.chordById[id].name)}</div>`).join('');
      $$('.dcard', pool).forEach(bindDrag);
    };
    const place = (card, slot) => {
      if (!slot) { pool.appendChild(card); return; }
      const old = $('.dcard', slot); if (old) pool.appendChild(old);
      slot.appendChild(card);
      strumChord(D.chordById[card.dataset.id], { vel: 0.5 });
    };
    function bindDrag(card) {
      let sx, sy, moved = false;
      card.addEventListener('pointerdown', e => {
        sx = e.clientX; sy = e.clientY; moved = false;
        card.setPointerCapture(e.pointerId);
      });
      card.addEventListener('pointermove', e => {
        if (sx == null) return;
        const dx = e.clientX - sx, dy = e.clientY - sy;
        if (!moved && Math.hypot(dx, dy) > 6) { moved = true; card.classList.add('dragging'); }
        if (moved) card.style.transform = `translate(${dx}px, ${dy}px) rotate(-3deg)`;
      });
      card.addEventListener('pointerup', e => {
        if (sx == null) return;
        sx = null; card.style.transform = ''; card.classList.remove('dragging');
        if (moved) {
          card.style.visibility = 'hidden';
          const under = document.elementFromPoint(e.clientX, e.clientY);
          card.style.visibility = '';
          const slot = under && under.closest('.slot');
          if (slot) place(card, slot); else if (under && under.closest('[data-pool]')) place(card, null);
        } else tapPlace(card);
      });
      card.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tapPlace(card); } });
    }
    const tapPlace = card => {
      if (card.closest('.slot')) { place(card, null); return; }
      const empty = $$('.slot').find(s => !$('.dcard', s));
      if (empty) place(card, empty);
    };
    $('[data-check]').addEventListener('click', () => {
      const order = $$('.slot').map(s => { const c = $('.dcard', s); return c ? c.dataset.id : null; });
      if (order.some(x => !x)) { feedback('Llena los 4 lugares', false); return; }
      if (order.join() === cir.chords.join()) {
        feedback(sc.ok(), true);
        let t = SND.now() + 0.1; order.forEach(id => { for (let k = 0; k < 2; k++) { SND.strum(D.chordById[id].frets, { when: t }); t += 0.5; } });
        setTimeout(round, 4600);
      } else feedback(sc.no() + '. Pista: empieza en ' + D.chordById[cir.chords[0]].name, false);
    });
    $('[data-next]').addEventListener('click', round);
    round();
  };

  GAME_VIEWS.nota = function () {
    render(gameShell('nota', `<div class="fretboard-wrap" data-fb2></div><div class="answers three" data-ans></div><p class="feedback" data-fb aria-live="polite"></p>
      <div class="btn-row"><button class="btn yellow sk small" data-next>Otra${icon('next')}</button>
      <label class="switch"><input type="checkbox" id="enT" ${P.en ? 'checked' : ''}> Do Re Mi ↔ C D E</label></div>`), 'c');
    const sc = scorer(main, 'nota');
    const spots = [];
    for (let s = 1; s <= 6; s++) for (let f = 0; f <= 4; f++) { const m = midiAt(s, f); if (D.NOTE_ES[m % 12].indexOf('#') < 0) spots.push([s, f]); }
    const naturals = [0, 2, 4, 5, 7, 9, 11];
    let cur, answered;
    const round = () => {
      answered = false; feedback('', true);
      cur = pick(spots);
      const m = midiAt(cur[0], cur[1]);
      $('[data-fb2]').innerHTML = A.fretboardSVG({ range: [0, 5], notes: [{ s: cur[0], f: cur[1], label: '?', color: '#FFC914' }], label: `Mástil con una nota iluminada en la cuerda ${cur[0]}, traste ${cur[1]}` });
      const opts = shuffle([m % 12].concat(shuffle(naturals.filter(p => p !== m % 12)).slice(0, 2)));
      $('[data-ans]').innerHTML = opts.map(p => `<button class="btn white sk" data-a="${p}">${(P.en ? D.NOTE_EN : D.NOTE_ES)[p]}</button>`).join('');
      $$('[data-a]').forEach(b => b.addEventListener('click', () => {
        if (answered) return;
        if (+b.dataset.a === m % 12) { answered = true; b.classList.add('right'); SND.pluck(m, { vel: 0.85 }); feedback(sc.ok(), true); setTimeout(round, 1500); }
        else { b.classList.remove('wrong'); void b.offsetWidth; b.classList.add('wrong'); feedback(sc.no(), false); }
      }));
    };
    $('#enT').addEventListener('change', e => { P.en = e.target.checked; save(); round(); });
    $('[data-next]').addEventListener('click', round);
    round();
  };

  GAME_VIEWS.solluna = function () {
    render(gameShell('solluna', `<div class="btn-row"><button class="btn purple sk" data-again>${icon('speaker')}Escuchar</button></div>
      <div class="answers two"><button class="btn yellow sk big-answer" data-a="maj">${sunSVG()}Sol (alegre)</button><button class="btn purple sk big-answer" data-a="min">${moonSVG()}Luna (misteriosa)</button></div>
      <p class="feedback" data-fb aria-live="polite"></p><div class="btn-row"><button class="btn white sk small" data-next>Otro${icon('next')}</button></div>`), 'a');
    const sc = scorer(main, 'solluna');
    const pool = ['C', 'G', 'D', 'A', 'E', 'Em', 'Am', 'Dm'].map(id => D.chordById[id]);
    let cur, answered;
    const play = () => strumChord(cur, { gap: 0.045 });
    const round = () => { answered = false; feedback('', true); cur = pick(pool); setTimeout(play, 200); };
    $$('[data-a]').forEach(b => b.addEventListener('click', () => {
      if (answered) return;
      const isMin = /m$/.test(cur.en);
      if ((b.dataset.a === 'min') === isMin) { answered = true; feedback(sc.ok() + ' Era ' + cur.name + '.', true); setTimeout(round, 1700); }
      else { b.classList.remove('wrong'); void b.offsetWidth; b.classList.add('wrong'); feedback(sc.no(), false); }
    }));
    $('[data-again]').addEventListener('click', play);
    $('[data-next]').addEventListener('click', round);
    round();
  };
  function sunSVG() { return `<svg viewBox="0 0 60 60" aria-hidden="true"><path d="${A.starPath(30, 30, 12, 28, 19, 3)}" fill="#FFC914" stroke="#1A1A1A" stroke-width="3"/><circle cx="30" cy="30" r="14" fill="#FFC914" stroke="#1A1A1A" stroke-width="3"/><circle cx="25" cy="28" r="2.5"/><circle cx="35" cy="28" r="2.5"/><path d="M24 34 Q30 40 36 34" fill="none" stroke="#1A1A1A" stroke-width="2.5" stroke-linecap="round"/></svg>`; }
  function moonSVG() { return `<svg viewBox="0 0 60 60" aria-hidden="true"><path d="M38 6 C20 8 10 22 12 36 C14 50 30 58 46 52 C32 50 24 38 26 26 C28 16 34 10 38 6 Z" fill="#FFF3C4" stroke="#1A1A1A" stroke-width="3"/><path d="M20 30 Q23 33 26 30" fill="none" stroke="#1A1A1A" stroke-width="2.5" stroke-linecap="round"/></svg>`; }

  /* ======================= HERRAMIENTAS ======================= */
  routes.herramientas = function () {
    render(`
      ${title('Afinador y metrónomo')}
      <section class="card sk white"><span class="tab yellow">Afinador de oído</span>
        <p>Toca un botón, escucha la nota y gira la clavija de esa cuerda hasta que suene igual.</p>
        <div class="tuner-strings">${D.stringInfo.map((s, i) => `<button class="btn ${['red', 'yellow', 'purple', 'red', 'yellow', 'purple'][i]} sk" data-t="${i}"><span>${s.n}ª · ${s.es}</span><small>${s.en}${s.oct}${i === 0 ? ' · oso' : i === 5 ? ' · pajarito' : ''}</small></button>`).join('')}</div>
        <div class="btn-row"><label class="switch"><input type="checkbox" id="loopT"> Repetir la nota</label></div>
      </section>
      <section class="card sk" style="margin-top:34px"><span class="tab purple">Afinador con micrófono</span>
        <div class="parent-note"><b>Para papás:</b> este afinador escucha la guitarra con el micrófono para decir si la cuerda está aguda o grave. El sonido se analiza solo en este dispositivo: no se graba ni se envía a ningún lado. El navegador pedirá permiso.</div>
        <svg class="meter" viewBox="0 0 300 170" role="img" aria-label="Aguja del afinador">
          <path d="M30 150 A120 120 0 0 1 270 150" fill="none" stroke="#1A1A1A" stroke-width="14" stroke-linecap="round"/>
          <path d="M30 150 A120 120 0 0 1 270 150" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round"/>
          <path d="M138 31 A120 120 0 0 1 162 31" fill="none" stroke="#3DBE6B" stroke-width="10"/>
          <text x="34" y="168" font-family="Nunito" font-weight="900" font-size="14">grave</text><text x="226" y="168" font-family="Nunito" font-weight="900" font-size="14">agudo</text>
          <g id="needle" style="transition:transform .12s;transform-origin:150px 150px"><path d="M150 150 L150 44" stroke="#E8473B" stroke-width="6" stroke-linecap="round"/></g>
          <circle cx="150" cy="150" r="12" fill="#FFC914" stroke="#1A1A1A" stroke-width="3.5"/>
        </svg>
        <p class="bpm" id="tNote">—</p><p class="center" id="tHint">Activa el micrófono y toca una cuerda.</p>
        <div class="btn-row"><button class="btn red sk" id="micBtn">${icon('mic')}Activar micrófono</button></div>
      </section>
      <section class="card sk white" style="margin-top:34px"><span class="tab red">Metrónomo</span>
        <div class="bpm"><span id="bpmV">80</span><small> BPM</small></div>
        <div class="btn-row"><button class="btn white sk small" data-d="-5">−5</button><input type="range" class="big" id="bpm" min="40" max="160" value="80" aria-label="Velocidad en BPM" style="flex:1;min-width:180px;max-width:360px;margin:0"><button class="btn white sk small" data-d="5">+5</button></div>
        <div class="metro-light" id="light" aria-hidden="true">·</div>
        <div class="btn-row"><button class="btn yellow sk" id="metroBtn">${icon('playTri')}Empezar</button></div>
      </section>
      <section class="card sk sm" style="margin-top:34px"><span class="tab yellow">Reto del minuto</span><p>¿Cuántos cambios de acorde haces en un minuto?</p><div class="btn-row"><a class="btn white sk small" href="#/leccion/cambios">Ir al reto${icon('next')}</a></div></section>`, 'b');

    // afinador de oído
    let loopStop = null;
    $$('[data-t]').forEach(b => b.addEventListener('click', () => {
      stopAll(); loopStop = null;
      const i = +b.dataset.t;
      b.classList.remove('ring'); void b.offsetWidth; b.classList.add('ring');
      if ($('#loopT').checked) loopStop = clock(() => 2, (n, when) => { if (n >= 8) return false; SND.pluck(OPEN[i], { when, vel: 0.85 }); });
      else SND.pluck(OPEN[i], { vel: 0.85 });
    }));

    // metrónomo
    let bpm = 80, mStop = null;
    const setB = v => { bpm = Math.max(40, Math.min(160, v)); $('#bpm').value = bpm; $('#bpmV').textContent = bpm; };
    $('#bpm').addEventListener('input', e => setB(+e.target.value));
    $$('[data-d]').forEach(b => b.addEventListener('click', () => setB(bpm + +b.dataset.d)));
    const mb = $('#metroBtn'), light = $('#light');
    mb.addEventListener('click', () => {
      if (mStop) { mStop(); return; }
      mStop = clock(() => 60 / bpm, (n, when) => {
        SND.click(when, n % 4 === 0);
        mStop.at(when, () => { light.textContent = (n % 4) + 1; light.className = 'metro-light on' + (n % 4 === 0 ? ' first' : ''); setTimeout(() => light.classList.remove('on'), 110); });
      }, () => { mStop = null; mb.innerHTML = icon('playTri') + 'Empezar'; light.textContent = '·'; light.className = 'metro-light'; });
      mb.innerHTML = icon('stop') + 'Parar'; practiced();
    });

    // afinador con micrófono
    let micStop = null;
    $('#micBtn').addEventListener('click', async () => {
      if (micStop) { micStop(); return; }
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { $('#tHint').textContent = 'Este navegador no permite usar el micrófono aquí.'; return; }
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
        const c = SND.ctx(); const src = c.createMediaStreamSource(stream);
        const an = c.createAnalyser(); an.fftSize = 4096; src.connect(an);
        const buf = new Float32Array(an.fftSize); let raf = 0, smooth = 0;
        const loop = () => {
          an.getFloatTimeDomainData(buf);
          const f = autoCorrelate(buf, c.sampleRate);
          if (f > 60 && f < 1000) {
            const midi = 69 + 12 * Math.log2(f / 440);
            // cuerda más cercana
            let si = 0; OPEN.forEach((m, i) => { if (Math.abs(m - midi) < Math.abs(OPEN[si] - midi)) si = i; });
            const cents = Math.max(-50, Math.min(50, (midi - OPEN[si]) * 100));
            smooth = smooth * 0.7 + cents * 0.3;
            const s = D.stringInfo[si];
            $('#needle').style.transform = `rotate(${smooth * 1.4}deg)`;
            $('#tNote').textContent = `${s.n}ª · ${s.es}`;
            $('#tHint').textContent = Math.abs(smooth) < 6 ? '¡Afinada! ⭐' : smooth < 0 ? 'Muy grave: aprieta un poquito la clavija' : 'Muy aguda: afloja un poquito la clavija';
            $('#tHint').style.color = Math.abs(smooth) < 6 ? '#1e8a47' : '';
          }
          raf = requestAnimationFrame(loop);
        };
        loop();
        micStop = () => { cancelAnimationFrame(raf); stream.getTracks().forEach(t => t.stop()); src.disconnect(); micStop = null; running.delete(micStopRef); $('#micBtn') && ($('#micBtn').innerHTML = icon('mic') + 'Activar micrófono'); };
        const micStopRef = () => micStop && micStop();
        running.add(micStopRef);
        $('#micBtn').innerHTML = icon('stop') + 'Apagar micrófono';
      } catch (e) {
        $('#tHint').textContent = 'No se pudo usar el micrófono. Revisa el permiso del navegador o usa el afinador de oído.';
      }
    });
  };
  // Detección de tono por autocorrelación
  function autoCorrelate(buf, sr) {
    const SIZE = buf.length;
    let rms = 0; for (let i = 0; i < SIZE; i++) rms += buf[i] * buf[i];
    if (Math.sqrt(rms / SIZE) < 0.012) return -1;
    let r1 = 0, r2 = SIZE - 1; const th = 0.2;
    for (let i = 0; i < SIZE / 2; i++) if (Math.abs(buf[i]) < th) { r1 = i; break; }
    for (let i = 1; i < SIZE / 2; i++) if (Math.abs(buf[SIZE - i]) < th) { r2 = SIZE - i; break; }
    const b = buf.slice(r1, r2); const n = b.length;
    const c = new Float32Array(n);
    for (let i = 0; i < n; i++) { let s = 0; for (let j = 0; j < n - i; j++) s += b[j] * b[j + i]; c[i] = s; }
    let d = 0; while (d < n - 1 && c[d] > c[d + 1]) d++;
    let maxv = -1, maxp = -1;
    for (let i = d; i < n; i++) if (c[i] > maxv) { maxv = c[i]; maxp = i; }
    if (maxp <= 0) return -1;
    let T0 = maxp;
    const x1 = c[T0 - 1], x2 = c[T0], x3 = c[T0 + 1] || 0;
    const a = (x1 + x3 - 2 * x2) / 2, bb = (x3 - x1) / 2;
    if (a) T0 = T0 - bb / (2 * a);
    return sr / T0;
  }

  /* ======================= MIS LOGROS ======================= */
  routes.logros = function () {
    const pts = points(); const lv = levelOf(pts); const nx = LEVELS[LEVELS.indexOf(lv) + 1];
    const pct = nx ? Math.round(((pts - lv.min) / (nx.min - lv.min)) * 100) : 100;
    const st = streak();
    // calendario: 4 semanas (lunes a domingo) terminando esta semana
    const now = new Date(); const dow = (now.getDay() + 6) % 7;
    const startD = new Date(now); startD.setDate(now.getDate() - dow - 21);
    let cal = ['L', 'M', 'M', 'J', 'V', 'S', 'D'].map(d => `<div class="dh">${d}</div>`).join('');
    for (let i = 0; i < 28; i++) {
      const d = new Date(startD); d.setDate(startD.getDate() + i);
      const k = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
      const has = P.days.indexOf(k) >= 0; const fut = d > now;
      cal += `<div class="d ${has ? 'star' : ''} ${k === today() ? 'today' : ''} ${fut ? 'future' : ''}" aria-label="${d.getDate()}${has ? ', practicaste' : ''}">${has ? A.star(['yellow', 'red', 'purple'][i % 3], { seed: i, points: 6 }) : ''}<span>${d.getDate()}</span></div>`;
    }
    const sec = (ttl, items) => `<h3 style="margin:28px 0 12px;font-size:26px">${ttl}</h3><div class="badges">${items.join('')}</div>`;
    const bd = (on, kind, label, color, text) => `<div class="badge ${on ? '' : 'locked'}">${A.badge(kind, label, color)}<span>${esc(text)}</span>${on ? '' : '<span class="sr-only"> (aún no)</span>'}</div>`;
    const cols = ['purple', 'red', 'yellow'];
    render(`
      ${title('Mis logros')}
      <div class="card sk white level-box">
        <span class="tab yellow">Mi nivel</span>
        <div class="mascot-wrap">${A.mascot({ color: lv.stars >= 3 ? 'red' : 'yellow', shades: lv.stars >= 3, phones: lv.stars >= 2 })}</div>
        <div>
          <div class="level-name">${stars(lv.stars)} ${lv.name}</div>
          <div class="progress" role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100" aria-label="Avance al siguiente nivel"><i style="width:${pct}%"></i></div>
          <p style="margin:0">${nx ? `¡Te faltan <b>${nx.min - pts}</b> puntos para ser <b>${nx.name}</b>!` : '¡Llegaste a lo más alto! Eres Rockstar.'}</p>
          <div class="levels">${LEVELS.map(l => `<span class="${l === lv ? 'on' : ''}">${l.name}</span>`).join('')}</div>
          <div class="nick" style="justify-content:flex-start;margin-top:12px">
            <label for="nick"><b>Mi apodo:</b></label><input id="nick" maxlength="16" autocomplete="off" placeholder="Opcional" value="${esc(P.nick)}">
            <button class="btn yellow sk small" id="saveNick">Guardar</button>
          </div>
        </div>
      </div>
      <div class="card sk" style="margin-top:34px"><span class="tab red">Mi calendario</span>
        <p class="center">Una estrella por cada día que practicas. Racha: <b>${st} ${st === 1 ? 'día' : 'días'}</b>. ¡7 seguidos = fiesta!</p>
        ${st >= 7 ? `<div class="streak-party"><div style="width:120px;margin:0 auto" class="hop">${A.mascot({ color: 'red', shades: true, phones: true })}</div><p class="mnemonic">¡${st} días seguidos! ¡Eres imparable!</p></div>` : ''}
        <div class="cal">${cal}</div>
      </div>
      <div class="card sk white" style="margin-top:34px"><span class="tab purple">Mis retos</span>
        <p>Marca cada reto cuando ya te salga (pide a un adulto que te escuche).</p>
        ${[1, 2, 3, 4].map(n => `<h3 style="margin:18px 0 8px;font-size:22px">${n < 4 ? stars(n) + ' ' + D.levelNames[n] : stars(4) + ' Rockstar'}</h3>
          <div class="goals">${D.goals.filter(g => g.lvl === n).map(g => `<label class="goal"><input type="checkbox" data-goal="${g.id}" ${P.goals[g.id] ? 'checked' : ''}><span>${esc(g.text)}</span></label>`).join('')}</div>`).join('')}
      </div>
      <div class="card sk" style="margin-top:34px"><span class="tab yellow">Mis insignias</span>
        ${sec('Lecciones', D.lessons.map((l, i) => bd(P.lessons[l.id], 'lesson', String(i + 1), cols[i % 3], l.title)))}
        ${sec('Acordes', D.chords.map((c, i) => bd(P.chords[c.id], 'chord', c.en, cols[c.lvl % 3], chordName(c))))}
        ${sec('Rasgueos', D.strums.map((s, i) => bd(P.strums[s.id], 'strum', String(i + 1), cols[i % 3], s.name)).concat(bd(P.strums.oido, 'strum', '?', 'red', 'Reto de oído')))}
        ${sec('Círculos', D.circles.map((c, i) => bd(P.circles[c.id], 'circle', c.id, cols[i % 3], c.name)))}
        ${sec('Escalas', D.scales.map((s, i) => bd(P.scales[s.id], 'scale', String(i + 1), cols[(i + 1) % 3], s.short)))}
        ${sec('Juegos', GAMES.map((g, i) => bd(P.games[g.id], 'game', String(i + 1), cols[(i + 2) % 3], g.name)))}
        ${sec('Rachas', [bd(st >= 3 || P.best.s3, 'streak', '3', 'yellow', '3 días seguidos'), bd(st >= 7 || P.best.s7, 'streak', '7', 'red', '7 días seguidos'), bd(st >= 30 || P.best.s30, 'streak', '30', 'purple', '30 días seguidos')])}
      </div>
      <div class="btn-row" style="margin-top:30px"><button class="btn white sk small" id="reset">Borrar mi progreso</button></div>
      <p class="center muted">Tu progreso se guarda solo en este dispositivo. No hay cuentas ni registro.</p>`, 'c');
    if (st >= 3) P.best.s3 = 1; if (st >= 7) P.best.s7 = 1; if (st >= 30) P.best.s30 = 1; save();
    $('#saveNick').addEventListener('click', () => { P.nick = $('#nick').value.trim().slice(0, 16); save(); toast(P.nick ? '¡Hola, ' + P.nick + '!' : 'Apodo borrado'); });
    $$('[data-goal]').forEach(cb => cb.addEventListener('change', () => {
      if (cb.checked) award('goals', cb.dataset.goal, '¡Reto cumplido!'); else { P.goals[cb.dataset.goal] = false; save(); }
    }));
    $('#reset').addEventListener('click', () => {
      if (confirm('¿Seguro? Se borran todas las estrellas, insignias y el calendario de este dispositivo. No se puede deshacer.')) {
        P = blank(); save(); routes.logros(); toast('Progreso borrado');
      }
    });
  };

  /* ======================= HISTORIA ======================= */
  routes.historia = function () {
    render(`
      ${title('Un poquito de historia del rock')}
      <p class="lead">El rock and roll nació en Estados Unidos en los años 50. ¡Y la guitarra eléctrica fue su gran estrella!</p>
      <div class="timeline">${D.history.map((h, i) => `<div class="tl-item card sk ${i % 2 ? 'white tilt-r' : 'tilt-l'}"><span class="tl-dot"></span>
        <span class="tab ${h.color}">${esc(h.when)}</span><div class="tl-art">${A.historyArt(h.art)}</div><p style="margin:0">${esc(h.text)}</p></div>`).join('')}</div>
      <div class="card sk sm" style="--sk-bg:#E6DFFB;margin-top:40px"><span class="tab purple">¿Sabías que…?</span><p>Los acordes de poder Mi5, La5 y Re5 son los mismos que usan miles de bandas de rock. ¡Ya tocas como ellas!</p></div>
      <div class="section-links"><a class="btn red sk" href="#/leccion/rock">¡Modo Rock!${icon('next')}</a></div>`, 'a');
  };

  /* ======================= PARA PAPÁS ======================= */
  routes.papas = function (args) {
    const p = D.parents, d = D.dev;
    onMount(root => {
      gate(root);
      if (args[0] === 'quien') requestAnimationFrame(() => { const q = $('#quien', root); if (q) q.scrollIntoView({ block: 'start' }); });
    });
    render(`
      ${title('Para papás y maestros')}
      <div class="two-col">
        <div class="card sk white"><span class="tab yellow">Bienvenidos</span><p>${esc(p.welcome)}</p><p><b>¿A qué edad?</b> ${esc(p.age)}</p></div>
        <div class="card sk"><span class="tab red">Privacidad</span><ul class="dots"><li>Sin anuncios, sin registro, sin correos y sin chat.</li><li>El progreso se guarda solo en este dispositivo.</li><li>Solo se pide el apodo, y es opcional.</li><li>El micrófono del afinador se usa solo si lo activan, y nada se graba.</li><li>Funciona sin conexión después de la primera visita.</li></ul></div>
      </div>
      <div class="card sk white" style="margin-top:34px"><span class="tab purple">Nuestras 6 reglas de oro</span>
        <ol class="steps">${p.rules.map((r, i) => `<li><span class="num ${['y', 'r', 'p'][i % 3]}">${i + 1}</span><span><b>${esc(r[0])}</b> ${esc(r[1])}</span></li>`).join('')}</ol></div>
      <div class="card sk" style="margin-top:34px"><span class="tab red">Elige su guitarra</span>
        <p>Una guitarra demasiado grande es la razón número uno por la que un niño se frustra.</p>
        ${table({ head: ['Tamaño', 'Edad', 'Estatura'], rows: p.sizes })}
        <p class="muted">Las medidas cambian un poco según la marca: guíense más por la estatura.</p>
        <p><b>Prueba rápida:</b></p><ul class="dots">${p.quick.map(x => `<li>${esc(x)}</li>`).join('')}</ul>
        <p><b>¿Nylon o metal?</b> ${esc(p.nylon)}</p>
        <p><b>Su kit de rockero:</b></p><ul class="dots">${p.kit.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>
      <div class="section-links">
        <a class="btn yellow sk small" href="#/leccion/afinar">Cómo afinar</a>
        <a class="btn white sk small" href="#/leccion/practica">Rutina de práctica</a>
        <a class="btn white sk small" href="#/leccion/cuida">Cuidado de la guitarra</a>
        <a class="btn white sk small" href="#/leccion/rutina">Rutina por nivel</a>
      </div>
      <div class="card sk sm" style="margin-top:34px"><span class="tab yellow">Fuentes consultadas</span><ul class="dots small">${p.sources.map(s => `<li>${esc(s)}</li>`).join('')}</ul></div>
      <div class="card sk white who" id="quien"><span class="tab purple">¿Quién hizo este sitio?</span>
        <div class="who-row">
          <span class="who-av" aria-hidden="true">${A.dev({ head: true })}</span>
          <div>
            <p style="margin-top:0">${esc(d.parents)}</p>
            <div class="btn-row left"><a class="btn yellow sk small" href="#/desarrolladora">Conoce a ${esc(d.first)}</a></div>
          </div>
        </div>
        <div class="gate" data-gate>
          <p class="muted" style="margin:0 0 8px"><b>Sus redes sociales, solo para adultos.</b> Instagram y TikTok son para mayores de 13 años, por eso sus enlaces se muestran después de una pregunta.</p>
          <button class="btn white sk small" type="button" data-gate-start>Ver sus redes</button>
        </div>
      </div>`, 'b');
  };

  /* Pregunta para adultos antes de mostrar enlaces externos (redes sociales). */
  function gate(root) {
    const box = $('[data-gate]', root);
    if (!box) return;
    const initial = box.innerHTML;
    let ans = 0;
    const reset = () => {
      box.innerHTML = initial;
      $('[data-gate-start]', box).addEventListener('click', () => { ask(''); $('#gateAns', box).focus(); });
    };
    const ask = msg => {
      const a = 6 + Math.floor(Math.random() * 4), b = 6 + Math.floor(Math.random() * 4);
      ans = a * b;
      box.innerHTML = `<p style="margin:0 0 8px"><b>Pregunta para adultos:</b> ${msg || ''}</p>
        <div class="gate-q"><label for="gateAns">¿Cuánto es ${a} × ${b}?</label>
          <input id="gateAns" class="gate-in" type="text" inputmode="numeric" pattern="[0-9]*" autocomplete="off" maxlength="3">
          <button class="btn red sk small" type="button" data-gate-ok>Continuar</button>
          <button class="btn white sk small" type="button" data-gate-no>Cancelar</button></div>
        <p class="gate-msg" role="status" aria-live="polite"></p>`;
      const input = $('#gateAns', box);
      const check = () => {
        if (parseInt(input.value, 10) === ans) {
          box.innerHTML = `<p style="margin:0 0 8px"><b>Sus redes sociales</b> (se abren en otra pestaña):</p>
            <div class="btn-row left">${D.dev.social.map(s => `<a class="btn white sk small" href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${esc(s.name)} ${esc(s.handle)}</a>`).join('')}</div>`;
        } else if (input.value.trim()) {
          ask('esa no es la respuesta. Intenta con esta.');
          $('#gateAns', box).focus();
        }
      };
      $('[data-gate-ok]', box).addEventListener('click', check);
      input.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); check(); } });
      $('[data-gate-no]', box).addEventListener('click', () => { reset(); $('[data-gate-start]', box).focus(); });
    };
    reset();
  }

  /* ======================= LA DESARROLLADORA ======================= */
  routes.desarrolladora = function () {
    const d = D.dev;
    const art = k => k === 'mascot' ? A.mascot({ color: 'yellow', phones: true }) : icon(k);
    render(`
      <section class="dev-hero">
        <div class="dev-figure">
          <span class="say">${esc(d.say)}</span>
          <div class="dev-art">${A.dev()}</div>
        </div>
        <div class="card sk white tilt-l2 dev-hello">
          <span class="tab purple">${esc(d.role)}</span>
          <h1 class="dev-name">¡Hola! Soy ${esc(d.first)}</h1>${A.brush('yellow')}
          <p class="dev-full">${esc(d.name)}</p>
          <p>${esc(d.hello)}</p>
        </div>
      </section>
      <ul class="dev-cards">
        ${d.about.map((a, i) => `<li class="card sk ${i % 2 ? 'white tilt-r flip' : 'tilt-l'}">
          <span class="tab ${a.color}">${esc(a.tab)}</span>
          <span class="dev-ico" aria-hidden="true">${art(a.icon)}</span>
          <p>${esc(a.text)}</p></li>`).join('')}
      </ul>
      <div class="card sk sm dev-know"><span class="tab yellow">¿Sabías que…?</span><p>${esc(d.beatles)}</p></div>
      <div class="section-links">
        <a class="btn red sk" href="#/historia">Historia del rock${icon('next')}</a>
        <a class="btn white sk" href="#/aprender">¡A tocar!</a>
      </div>
      <p class="muted center">${esc(d.kidsNote)} <a href="#/papas/quien">Ir a Para papás</a></p>`, 'b');
  };

  /* ======================= Barra superior y navegación ======================= */
  $('#logoPick').innerHTML = A.mascot({ color: 'yellow', phones: true, label: 'Inicio' });
  $('#toolsBtn').innerHTML = icon('tuner');
  $$('.bottomnav [data-icon]').forEach(s => { s.innerHTML = icon(s.dataset.icon); });
  const muteBtn = $('#muteBtn'), vol = $('#volume');
  const paintMute = () => { muteBtn.innerHTML = icon(SND.muted ? 'mute' : 'speaker'); muteBtn.setAttribute('aria-pressed', String(SND.muted)); muteBtn.setAttribute('aria-label', SND.muted ? 'Activar sonido' : 'Silenciar sonido'); };
  vol.value = Math.round(SND.volume * 100);
  vol.addEventListener('input', () => { SND.setVolume(vol.value / 100); if (SND.muted && vol.value > 0) { SND.setMuted(false); paintMute(); } });
  muteBtn.addEventListener('click', () => { SND.setMuted(!SND.muted); paintMute(); });
  paintMute();

  go();
})();
