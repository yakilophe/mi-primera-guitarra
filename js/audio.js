/* ============================================================
   Sonido 100% sintetizado con Web Audio API.
   Cuerda pulsada con el algoritmo Karplus-Strong: no hay archivos
   de audio que descargar y funciona sin conexión.
   ============================================================ */
window.SND = (function () {
  let ctx = null, master = null, bus = null, comp = null;
  let volume = 0.8, muted = false;
  const cache = new Map();

  function load() {
    try {
      const v = localStorage.getItem('mpg-vol');
      if (v != null) volume = Math.min(1, Math.max(0, parseFloat(v)));
      muted = localStorage.getItem('mpg-mute') === '1';
    } catch (e) { /* sin almacenamiento */ }
  }
  load();

  function ensure() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC({ latencyHint: 'interactive' });
      master = ctx.createGain();
      master.gain.value = muted ? 0 : volume;
      comp = ctx.createDynamicsCompressor();
      comp.threshold.value = -14; comp.ratio.value = 4; comp.attack.value = 0.003; comp.release.value = 0.2;
      // "caja" de la guitarra: un poco de cuerpo y menos brillo
      const body = ctx.createBiquadFilter(); body.type = 'peaking'; body.frequency.value = 210; body.Q.value = 1.1; body.gain.value = 5;
      const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 5200; lp.Q.value = 0.4;
      bus = ctx.createGain(); bus.gain.value = 0.9;
      bus.connect(body); body.connect(lp); lp.connect(comp); comp.connect(master); master.connect(ctx.destination);
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  // iOS/iPadOS: desbloquear audio con el primer toque y sonar aunque esté el modo silencio
  let unlocked = false;
  function unlock() {
    if (unlocked) return;
    unlocked = true;
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) {}
    const c = ensure();
    if (!c) return;
    const b = c.createBuffer(1, 1, 22050), s = c.createBufferSource();
    s.buffer = b; s.connect(c.destination); s.start(0);
    try {
      // un instante de silencio en <audio> cambia la sesión de iOS a "reproducción"
      const sr = 8000, n = 800, buf = new ArrayBuffer(44 + n), dv = new DataView(buf);
      const w = (o, str) => { for (let i = 0; i < str.length; i++) dv.setUint8(o + i, str.charCodeAt(i)); };
      w(0, 'RIFF'); dv.setUint32(4, 36 + n, true); w(8, 'WAVE'); w(12, 'fmt '); dv.setUint32(16, 16, true);
      dv.setUint16(20, 1, true); dv.setUint16(22, 1, true); dv.setUint32(24, sr, true); dv.setUint32(28, sr, true);
      dv.setUint16(32, 1, true); dv.setUint16(34, 8, true); w(36, 'data'); dv.setUint32(40, n, true);
      for (let i = 0; i < n; i++) dv.setUint8(44 + i, 128);
      const a = new Audio(URL.createObjectURL(new Blob([buf], { type: 'audio/wav' })));
      a.setAttribute('playsinline', ''); a.volume = 0.01;
      const p = a.play(); if (p && p.catch) p.catch(() => {});
    } catch (e) {}
  }
  ['pointerdown', 'touchend', 'keydown'].forEach(ev => window.addEventListener(ev, unlock, { once: false, passive: true }));

  const mtof = m => 440 * Math.pow(2, (m - 69) / 12);

  function ksBuffer(midi, damp) {
    const key = midi + (damp ? 'd' : '');
    if (cache.has(key)) return cache.get(key);
    const sr = ctx.sampleRate, f = mtof(midi);
    const N = Math.max(2, Math.floor(sr / f - 0.5));
    const actual = sr / (N + 0.5);
    const len = Math.floor(sr * (damp ? 0.4 : midi < 52 ? 3.2 : 2.4));
    const buf = ctx.createBuffer(1, len, sr), y = buf.getChannelData(0);
    // ráfaga de ruido suavizada (cuerda de nylon) con posición de pulsación
    let lp = 0;
    const tmp = new Float32Array(N);
    for (let i = 0; i < N; i++) { lp += 0.55 * ((Math.random() * 2 - 1) - lp); tmp[i] = lp; }
    const pp = Math.max(1, Math.floor(N * 0.13));
    for (let i = 0; i < N; i++) y[i] = tmp[i] - 0.6 * tmp[(i + pp) % N];
    const decay = damp ? 0.9 : 0.9965 - Math.max(0, midi - 64) * 0.0004;
    for (let i = N; i < len; i++) {
      const a = y[i - N], b = i - N - 1 >= 0 ? y[i - N - 1] : a;
      y[i] = decay * 0.5 * (a + b);
    }
    let peak = 0, mean = 0;
    for (let i = 0; i < N * 4 && i < len; i++) mean += y[i];
    mean /= Math.min(len, N * 4);
    for (let i = 0; i < len; i++) { y[i] -= mean * Math.max(0, 1 - i / (N * 8)); peak = Math.max(peak, Math.abs(y[i])); }
    const norm = peak ? 0.9 / peak : 1;
    for (let i = 0; i < len; i++) y[i] *= norm;
    // pequeño desvanecimiento al final
    const fade = Math.floor(sr * 0.05);
    for (let i = 0; i < fade; i++) y[len - 1 - i] *= i / fade;
    const out = { buf, rate: f / actual };
    cache.set(key, out);
    return out;
  }

  /** Toca una nota MIDI. opts: {when, vel, damp, dur} */
  function pluck(midi, opts) {
    const c = ensure(); if (!c) return;
    opts = opts || {};
    const t = Math.max(c.currentTime, opts.when || c.currentTime);
    const k = ksBuffer(midi, opts.damp);
    const src = c.createBufferSource();
    src.buffer = k.buf; src.playbackRate.value = k.rate;
    const g = c.createGain();
    const vel = opts.vel == null ? 0.7 : opts.vel;
    g.gain.setValueAtTime(vel, t);
    if (opts.dur) { g.gain.setValueAtTime(vel, t + opts.dur); g.gain.exponentialRampToValueAtTime(0.0008, t + opts.dur + 0.12); }
    src.connect(g); g.connect(bus);
    src.start(t);
    src.stop(t + (opts.dur ? opts.dur + 0.15 : k.buf.duration / k.rate));
    return src;
  }

  const OPEN = [40, 45, 50, 55, 59, 64];
  /** Rasgueo. frets: 6 valores de la cuerda 6 a la 1 (-1 = no se toca). opts: {when, dir:'down'|'up', gap, vel, damp, dur, capo} */
  function strum(frets, opts) {
    const c = ensure(); if (!c) return;
    opts = opts || {};
    const t0 = opts.when || c.currentTime + 0.02;
    const gap = opts.gap == null ? 0.032 : opts.gap;
    let idx = [0, 1, 2, 3, 4, 5];
    if (opts.dir === 'up') idx = idx.reverse().slice(0, 4);
    const played = idx.filter(i => frets[i] >= 0);
    const n = played.length;
    const base = (opts.vel == null ? 0.62 : opts.vel) * (opts.dir === 'up' ? 0.7 : 1) * (n > 3 ? 0.78 : 1);
    played.forEach((i, k) => pluck(OPEN[i] + frets[i] + (opts.capo || 0), { when: t0 + k * gap, vel: base * (0.9 + Math.random() * 0.15), damp: opts.damp, dur: opts.dur }));
    return t0 + (n - 1) * gap;
  }

  // Clic de metrónomo
  function click(when, accent) {
    const c = ensure(); if (!c) return;
    const t = when || c.currentTime;
    const o = c.createOscillator(), g = c.createGain();
    o.type = 'triangle';
    o.frequency.value = accent ? 1500 : 1000;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(accent ? 0.6 : 0.38, t + 0.002);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.06);
    o.connect(g); g.connect(master);
    o.start(t); o.stop(t + 0.08);
  }
  // Palmada (para lecciones de ritmo)
  let clapBuf = null;
  function clap(when, vel) {
    const c = ensure(); if (!c) return;
    if (!clapBuf) {
      clapBuf = c.createBuffer(1, Math.floor(c.sampleRate * 0.2), c.sampleRate);
      const d = clapBuf.getChannelData(0);
      for (let i = 0; i < d.length; i++) {
        const t = i / c.sampleRate;
        const env = Math.exp(-t * 28) + (t < 0.03 ? 0.6 * Math.exp(-((t % 0.01) * 300)) : 0);
        d[i] = (Math.random() * 2 - 1) * env;
      }
    }
    const t = when || c.currentTime;
    const s = c.createBufferSource(); s.buffer = clapBuf;
    const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 1400; bp.Q.value = 0.8;
    const g = c.createGain(); g.gain.value = vel == null ? 0.9 : vel;
    s.connect(bp); bp.connect(g); g.connect(master);
    s.start(t);
  }
  // Chasquido (✕ en los rasgueos): la mano apaga las cuerdas de golpe. Ruido corto + cuerdas muteadas.
  let chuckBuf = null;
  function chuck(frets, when) {
    const c = ensure(); if (!c) return;
    const t = Math.max(c.currentTime, when || c.currentTime);
    if (!chuckBuf) {
      chuckBuf = c.createBuffer(1, Math.floor(c.sampleRate * 0.09), c.sampleRate);
      const d = chuckBuf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-(i / c.sampleRate) * 60);
    }
    const s = c.createBufferSource(); s.buffer = chuckBuf;
    const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 1700; bp.Q.value = 0.9;
    const g = c.createGain(); g.gain.value = 0.6;
    s.connect(bp); bp.connect(g); g.connect(bus);
    s.start(t);
    strum(frets || [0, 0, 0, 0, 0, 0], { when: t, dir: 'down', damp: true, gap: 0.006, vel: 0.32, dur: 0.03 });
  }
  // Sonidito de "¡bien!" y de "casi"
  function chime(ok) {
    const c = ensure(); if (!c) return;
    const t = c.currentTime + 0.01;
    (ok ? [72, 76, 79, 84] : [67, 64]).forEach((m, i) => pluck(m, { when: t + i * 0.09, vel: 0.45 }));
  }

  function setVolume(v) {
    volume = v;
    try { localStorage.setItem('mpg-vol', String(v)); } catch (e) {}
    if (master && !muted) master.gain.setTargetAtTime(v, ctx.currentTime, 0.02);
  }
  function setMuted(m) {
    muted = m;
    try { localStorage.setItem('mpg-mute', m ? '1' : '0'); } catch (e) {}
    if (master) master.gain.setTargetAtTime(m ? 0 : volume, ctx.currentTime, 0.02);
  }

  return {
    ensure, pluck, strum, click, clap, chuck, chime, mtof, OPEN,
    now: () => (ensure() ? ctx.currentTime : 0),
    ctx: () => ensure(),
    setVolume, setMuted,
    get volume() { return volume; }, get muted() { return muted; }
  };
})();
