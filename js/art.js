/* ============================================================
   Dibujos SVG hechos a mano (originales): personajes, mascota,
   decoraciones, íconos, diagramas de acordes y mástil.
   ============================================================ */
window.ART = (function () {
  const C = { purple: '#7B5CE0', red: '#E8473B', yellow: '#FFC914', ink: '#1A1A1A', card: '#E9EDF5', white: '#FFFFFF', skin: '#FFD3BD', skin2: '#F9B38F', pink: '#FF9E9E', green: '#3DBE6B', brown: '#B97A4A' };
  const S = 'stroke="#1A1A1A" stroke-linejoin="round" stroke-linecap="round"';

  // Generador pseudoaleatorio con semilla (para que el "temblor" sea estable)
  function rng(seed) {
    let a = seed >>> 0;
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  // Línea temblorosa de (x1,y1) a (x2,y2)
  function wob(x1, y1, x2, y2, r, amt) {
    amt = amt == null ? 1 : amt;
    const j = () => (r() - 0.5) * 2 * amt;
    const mx = (x1 + x2) / 2 + j() * 1.4, my = (y1 + y2) / 2 + j() * 1.4;
    return `M${(x1 + j()).toFixed(1)} ${(y1 + j()).toFixed(1)} Q${mx.toFixed(1)} ${my.toFixed(1)} ${(x2 + j()).toFixed(1)} ${(y2 + j()).toFixed(1)}`;
  }

  /* ---------------- Decoraciones ---------------- */
  function starPath(cx, cy, points, ro, ri, seed) {
    const r = rng(seed || 1);
    let d = '';
    for (let i = 0; i < points * 2; i++) {
      const ang = (Math.PI * i) / points - Math.PI / 2 + (r() - 0.5) * 0.18;
      const rad = (i % 2 ? ri : ro) * (0.86 + r() * 0.24);
      d += (i ? 'L' : 'M') + (cx + Math.cos(ang) * rad).toFixed(1) + ' ' + (cy + Math.sin(ang) * rad).toFixed(1);
    }
    return d + 'Z';
  }
  function star(color, opts) {
    opts = opts || {};
    const p = opts.points || 8, seed = opts.seed || 3;
    return `<svg viewBox="0 0 100 100" aria-hidden="true"><path d="${starPath(50, 50, p, 46, 22, seed)}" fill="${C[color] || color}" ${S} stroke-width="4.5" stroke-linejoin="miter"/></svg>`;
  }
  function squiggle(color) {
    const d = 'M12 70 C22 20 38 20 42 58 C46 92 62 92 66 50 C70 12 88 14 96 52 C100 70 106 76 118 70';
    return `<svg viewBox="0 0 130 100" aria-hidden="true" fill="none">
      <path d="${d}" transform="translate(5 7)" stroke="#1A1A1A" stroke-width="20" stroke-linecap="round"/>
      <path d="${d}" transform="translate(5 7)" stroke="${C.yellow}" stroke-width="12" stroke-linecap="round"/>
      <path d="${d}" stroke="#1A1A1A" stroke-width="20" stroke-linecap="round"/>
      <path d="${d}" stroke="${C[color] || C.red}" stroke-width="12" stroke-linecap="round"/></svg>`;
  }
  function dot(color) {
    return `<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="15" fill="${C[color] || C.purple}" ${S} stroke-width="4"/></svg>`;
  }
  function drop(color) {
    return `<svg viewBox="0 0 50 100" aria-hidden="true"><path d="M14 6 C30 22 46 52 44 76 C42 92 24 96 14 88 C4 78 6 50 14 6 Z" fill="${C[color] || C.red}" ${S} stroke-width="4"/></svg>`;
  }
  function bolt(color) {
    return `<svg viewBox="0 0 60 100" aria-hidden="true"><path d="M34 4 L8 56 L28 56 L20 96 L52 38 L32 38 L44 4 Z" fill="${C[color] || C.yellow}" ${S} stroke-width="4.5"/></svg>`;
  }
  function brush(color) {
    return `<svg class="brush" viewBox="0 0 320 30" preserveAspectRatio="none" aria-hidden="true" fill="none" stroke="${C[color] || C.yellow}" stroke-linecap="round">
      <path d="M8 12 C80 4 180 2 310 12" stroke-width="8"/>
      <path d="M30 22 C110 14 200 14 296 20" stroke-width="7"/>
      <path d="M296 20 C250 22 210 26 150 24" stroke-width="5"/></svg>`;
  }
  function rainbow() {
    const band = (r, col) => `<path d="M${200 - r} 200 A${r} ${r} 0 0 1 ${200 + r} 200" fill="none" stroke="#1A1A1A" stroke-width="22"/>
      <path d="M${200 - r} 200 A${r} ${r} 0 0 1 ${200 + r} 200" fill="none" stroke="${col}" stroke-width="13"/>`;
    return `<svg viewBox="0 0 400 205" aria-hidden="true">${band(180, C.red)}${band(160, C.yellow)}${band(140, C.purple)}</svg>`;
  }

  /* Decoraciones esparcidas en las esquinas */
  const decoSets = {
    a: [
      ['star', 'yellow', { l: -24, t: 40, w: 90, spin: 1, seed: 4 }],
      ['star', 'purple', { r: 10, t: -10, w: 64, spin: 2, seed: 9, points: 7 }],
      ['dot', 'purple', { l: 70, t: 150, w: 26 }],
      ['squiggle', 'red', { r: -8, t: 120, w: 80 }],
      ['bolt', 'yellow', { r: 24, b: 30, w: 34, float: 1 }],
      ['drop', 'red', { l: 14, b: 40, w: 26 }]
    ],
    b: [
      ['star', 'red', { r: -20, t: 30, w: 80, spin: 2, seed: 12 }],
      ['dot', 'purple', { l: 10, t: 20, w: 24 }],
      ['bolt', 'yellow', { l: -6, t: 110, w: 34, float: 1 }],
      ['star', 'yellow', { l: -24, b: 10, w: 70, spin: 1, seed: 5 }],
      ['dot', 'red', { r: 30, b: 60, w: 22 }]
    ],
    c: [
      ['star', 'purple', { l: -22, t: 10, w: 70, spin: 1, seed: 21, points: 7 }],
      ['squiggle', 'red', { l: -14, b: 40, w: 74 }],
      ['star', 'yellow', { r: -24, t: 60, w: 84, spin: 2, seed: 8 }],
      ['dot', 'purple', { r: 40, b: 30, w: 24 }],
      ['bolt', 'red', { r: 6, b: 140, w: 30, float: 1 }]
    ]
  };
  function decos(set) {
    return (decoSets[set] || decoSets.a).map(([kind, color, o]) => {
      const pos = ['l', 't', 'r', 'b'].filter(k => o[k] != null).map(k => ({ l: 'left', t: 'top', r: 'right', b: 'bottom' }[k] + ':' + o[k] + 'px')).join(';');
      const svg = kind === 'star' ? star(color, { seed: o.seed, points: o.points }) : kind === 'squiggle' ? squiggle(color) : kind === 'dot' ? dot(color) : kind === 'drop' ? drop(color) : bolt(color);
      const cls = o.spin === 1 ? 'spin' : o.spin === 2 ? 'spin-rev' : o.float ? 'float' : '';
      return `<span class="deco ${cls}" style="${pos};width:${o.w}px;height:${kind === 'drop' || kind === 'bolt' ? o.w * 1.7 : kind === 'squiggle' ? o.w * 0.77 : o.w}px">${svg}</span>`;
    }).join('');
  }

  /* ---------------- Personajes ---------------- */
  const shirtC = { red: C.red, yellow: C.yellow, purple: C.purple, white: C.white };
  function arm(points, skin) {
    const d = 'M' + points.map(p => p.join(' ')).join(' L');
    const h = points[points.length - 1];
    return `<path d="${d}" fill="none" stroke="#1A1A1A" stroke-width="21" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="${d}" fill="none" stroke="${skin}" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/>
      <circle cx="${h[0]}" cy="${h[1]}" r="11" fill="${skin}" ${S} stroke-width="3.5"/>`;
  }
  function hair(style) {
    const cap = `<path d="M42 104 C30 50 70 22 108 26 C150 30 172 62 160 108 C150 84 128 70 104 72 C86 72 70 66 58 80 C52 88 46 96 42 104 Z" fill="#1A1A1A"/>`;
    if (style === 'buns') return `<circle cx="52" cy="40" r="22" fill="#1A1A1A"/><circle cx="150" cy="40" r="22" fill="#1A1A1A"/>` + cap;
    if (style === 'bob') return `<path d="M36 70 C30 110 28 150 44 158 C54 150 50 120 54 100 Z M166 70 C172 110 174 150 158 158 C148 150 152 120 148 100 Z" fill="#1A1A1A"/>` + cap;
    return cap + `<path d="M92 30 C88 10 98 4 104 12 C108 4 120 6 114 26 Z" fill="#1A1A1A"/>`;
  }
  function face(pose) {
    let eyes, mouth;
    const eye = (x) => `<circle cx="${x}" cy="102" r="17" fill="#fff"/><circle cx="${x + 1}" cy="104" r="12.5" fill="#1A1A1A"/><circle cx="${x - 3}" cy="99" r="4.5" fill="#fff"/>`;
    if (pose === 'celebrate') {
      eyes = `<path d="M64 106 Q78 88 92 106 M110 106 Q124 88 138 106" fill="none" stroke="#1A1A1A" stroke-width="5" stroke-linecap="round"/>`;
      mouth = `<path d="M82 124 Q101 156 120 124 Z" fill="#1A1A1A" ${S} stroke-width="3"/><path d="M92 138 Q101 150 110 138 Q101 132 92 138Z" fill="${C.red}"/>`;
    } else if (pose === 'surprised') {
      eyes = eye(78) + eye(124);
      mouth = `<ellipse cx="101" cy="134" rx="10" ry="12" fill="#1A1A1A"/><ellipse cx="101" cy="139" rx="6" ry="5" fill="${C.red}"/>`;
    } else if (pose === 'wink') {
      eyes = eye(78) + `<path d="M110 104 Q124 94 138 104" fill="none" stroke="#1A1A1A" stroke-width="5" stroke-linecap="round"/>`;
      mouth = `<path d="M84 124 Q101 150 118 124 Z" fill="#1A1A1A"/><ellipse cx="106" cy="138" rx="7" ry="6" fill="${C.red}"/>`;
    } else {
      eyes = eye(78) + eye(124);
      mouth = `<path d="M84 124 Q101 152 118 124 Z" fill="#1A1A1A"/><ellipse cx="101" cy="139" rx="8" ry="5" fill="${C.red}"/>`;
    }
    const brows = `<path d="M68 78 Q78 72 88 78 M114 78 Q124 72 134 78" fill="none" stroke="#1A1A1A" stroke-width="4.5" stroke-linecap="round"/>`;
    const cheeks = `<ellipse cx="58" cy="126" rx="11" ry="7" fill="${C.pink}" opacity=".85"/><ellipse cx="144" cy="126" rx="11" ry="7" fill="${C.pink}" opacity=".85"/>`;
    return cheeks + eyes + brows + mouth;
  }
  function miniGuitar() {
    return `<g transform="rotate(22 105 205)">
      <rect x="2" y="197" width="26" height="16" rx="4" fill="${C.brown}" ${S} stroke-width="3"/>
      <rect x="24" y="199" width="54" height="12" fill="#E6C08F" ${S} stroke-width="3"/>
      <path d="M36 199v12M48 199v12M60 199v12" stroke="#1A1A1A" stroke-width="1.5"/>
      <path d="M72 205 C72 182 102 180 108 192 C116 176 158 178 158 205 C158 232 116 234 108 218 C102 230 72 228 72 205 Z" fill="${C.red}" ${S} stroke-width="3.5"/>
      <circle cx="104" cy="205" r="9" fill="#1A1A1A"/>
      <rect x="128" y="199" width="8" height="12" rx="2" fill="#1A1A1A"/>
      <path d="M24 202 H134 M24 208 H134" stroke="#fff" stroke-width="1"/></g>`;
  }
  /**
   * kid({pose:'wave'|'surprised'|'guitar'|'celebrate'|'wink', shirt, pants, hair, skin})
   */
  function kid(o) {
    o = Object.assign({ pose: 'wave', shirt: 'red', pants: 'ink', hair: 'boy', skin: C.skin, shoes: C.red, label: 'Niño de caricatura' }, o || {});
    const skin = o.skin, shirt = shirtC[o.shirt] || o.shirt, pants = o.pants === 'ink' ? '#1A1A1A' : (C[o.pants] || o.pants);
    let arms = '', front = '', anim = '';
    const P = o.pose;
    if (P === 'wave') {
      arms = arm([[72, 165], [54, 214]], skin);
      front = `<g class="wave-arm">${arm([[130, 165], [160, 132], [166, 88]], skin)}</g>`;
    } else if (P === 'surprised') {
      front = arm([[72, 165], [50, 146], [62, 122]], skin) + arm([[130, 165], [152, 146], [140, 122]], skin);
    } else if (P === 'celebrate') {
      arms = arm([[72, 162], [42, 118], [32, 74]], skin) + arm([[130, 162], [160, 118], [170, 74]], skin);
      anim = 'hop';
    } else if (P === 'guitar') {
      front = miniGuitar() + arm([[72, 165], [46, 178], [44, 186]], skin) + arm([[130, 165], [136, 192], [118, 206]], skin);
    } else {
      arms = arm([[72, 165], [54, 214]], skin) + arm([[130, 165], [148, 214]], skin);
    }
    const isDress = o.hair !== 'boy' && o.dress;
    const legs = `<rect x="74" y="236" width="18" height="44" rx="6" fill="${skin}" ${S} stroke-width="3"/>
      <rect x="110" y="236" width="18" height="44" rx="6" fill="${skin}" ${S} stroke-width="3"/>
      <ellipse cx="80" cy="284" rx="18" ry="9" fill="${o.shoes}" ${S} stroke-width="3"/>
      <ellipse cx="122" cy="284" rx="18" ry="9" fill="${o.shoes}" ${S} stroke-width="3"/>`;
    const lower = isDress
      ? `<path d="M66 150 L136 150 L150 246 Q101 256 52 246 Z" fill="${shirt}" ${S} stroke-width="3.5"/>`
      : `<path d="M64 220 L138 220 L140 252 L106 252 L101 238 L96 252 L62 252 Z" fill="${pants}" ${S} stroke-width="3.5"/>
         <path d="M68 152 Q101 142 134 152 L142 226 Q101 236 60 226 Z" fill="${shirt}" ${S} stroke-width="3.5"/>
         ${o.stripe ? `<path d="M64 186 L138 186 L140 204 L62 204 Z" fill="${C.yellow}" ${S} stroke-width="3"/>` : ''}`;
    return `<svg viewBox="0 0 200 300" role="img" aria-label="${o.label}" class="${anim}">
      ${arms}${legs}${lower}
      <circle cx="42" cy="112" r="15" fill="${skin}" ${S} stroke-width="3.5"/>
      <circle cx="160" cy="112" r="15" fill="${skin}" ${S} stroke-width="3.5"/>
      <circle cx="101" cy="94" r="60" fill="${skin}" ${S} stroke-width="3.5"/>
      ${hair(o.hair)}${face(P)}${front}</svg>`;
  }

  /* Mascota: púa de guitarra con carita */
  function mascot(o) {
    o = Object.assign({ color: 'yellow', shades: false, phones: false, label: 'Púa, la mascota' }, o || {});
    const fill = C[o.color] || o.color;
    const eyes = o.shades
      ? `<path d="M22 40 H78 L74 54 Q62 62 54 50 H46 Q38 62 26 54 Z" fill="#1A1A1A"/><path d="M30 44 l8 0" stroke="#fff" stroke-width="3" stroke-linecap="round"/>`
      : `<circle cx="36" cy="46" r="11" fill="#fff" ${S} stroke-width="2.5"/><circle cx="37" cy="48" r="7.5" fill="#1A1A1A"/><circle cx="34.5" cy="45" r="2.6" fill="#fff"/>
         <circle cx="64" cy="46" r="11" fill="#fff" ${S} stroke-width="2.5"/><circle cx="65" cy="48" r="7.5" fill="#1A1A1A"/><circle cx="62.5" cy="45" r="2.6" fill="#fff"/>`;
    const phones = o.phones ? `<path d="M10 46 C8 6 92 6 90 46" fill="none" stroke="#1A1A1A" stroke-width="7"/><rect x="2" y="38" width="14" height="22" rx="6" fill="${C.red}" ${S} stroke-width="3"/><rect x="84" y="38" width="14" height="22" rx="6" fill="${C.red}" ${S} stroke-width="3"/>` : '';
    return `<svg viewBox="0 0 100 108" role="img" aria-label="${o.label}">
      <path d="M50 6 C82 6 98 20 95 42 C92 66 66 92 50 102 C34 92 8 66 5 42 C2 20 18 6 50 6 Z" fill="${fill}" ${S} stroke-width="4.5"/>
      <path d="M22 22 C28 14 36 12 44 12" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".6"/>
      <ellipse cx="25" cy="64" rx="7" ry="4.5" fill="${C.pink}"/><ellipse cx="75" cy="64" rx="7" ry="4.5" fill="${C.pink}"/>
      ${eyes}
      <path d="M40 66 Q50 78 60 66" fill="none" stroke="#1A1A1A" stroke-width="4" stroke-linecap="round"/>${phones}</svg>`;
  }

  /* ---------------- Íconos ---------------- */
  const icons = {
    learn: `<svg viewBox="0 0 40 40" fill="none" ${S} stroke-width="3"><path d="M5 9 C12 6 17 7 20 11 C23 7 28 6 35 9 V32 C28 29 23 30 20 33 C17 30 12 29 5 32 Z" fill="#fff"/><path d="M20 11 V33"/></svg>`,
    chords: `<svg viewBox="0 0 40 40" fill="none" ${S} stroke-width="3"><rect x="8" y="6" width="24" height="28" rx="3" fill="#fff"/><path d="M14 6v28M20 6v28M26 6v28M8 15h24M8 24h24"/><circle cx="20" cy="19.5" r="4" fill="${C.red}"/></svg>`,
    scales: `<svg viewBox="0 0 40 40" fill="none" ${S} stroke-width="3"><path d="M4 34 H13 V26 H21 V18 H29 V10 H36" /><circle cx="9" cy="28" r="3.5" fill="${C.purple}"/><circle cx="17" cy="20" r="3.5" fill="${C.yellow}"/><circle cx="25" cy="12" r="3.5" fill="${C.red}"/></svg>`,
    play: `<svg viewBox="0 0 40 40" fill="none" ${S} stroke-width="3"><path d="M6 16 C6 11 10 10 14 10 H26 C30 10 34 11 34 16 L36 27 C37 32 31 34 28 29 L26 26 H14 L12 29 C9 34 3 32 4 27 Z" fill="#fff"/><path d="M12 16v6M9 19h6"/><circle cx="27" cy="17" r="1.8" fill="#1A1A1A"/><circle cx="30" cy="21" r="1.8" fill="#1A1A1A"/></svg>`,
    trophy: `<svg viewBox="0 0 40 40" fill="none" ${S} stroke-width="3"><path d="M12 6 H28 V15 C28 21 24 24 20 24 C16 24 12 21 12 15 Z" fill="${C.yellow}"/><path d="M12 9 H6 C6 15 9 17 12 17 M28 9 H34 C34 15 31 17 28 17 M20 24 V30 M13 34 H27 L25 30 H15 Z"/></svg>`,
    speaker: `<svg viewBox="0 0 40 40" fill="none" ${S} stroke-width="3"><path d="M6 15 H12 L20 8 V32 L12 25 H6 Z" fill="${C.yellow}"/><path d="M25 14 C28 17 28 23 25 26 M29 10 C35 16 35 24 29 30"/></svg>`,
    mute: `<svg viewBox="0 0 40 40" fill="none" ${S} stroke-width="3"><path d="M6 15 H12 L20 8 V32 L12 25 H6 Z" fill="#ddd"/><path d="M25 15 L34 25 M34 15 L25 25" stroke="${C.red}" stroke-width="4"/></svg>`,
    tuner: `<svg viewBox="0 0 40 40" fill="none" ${S} stroke-width="3"><path d="M20 4 V20" /><path d="M14 4 V18 C14 23 26 23 26 18 V4" /><path d="M20 22 V36" stroke-width="4"/><path d="M5 12 Q2 18 5 24 M35 12 Q38 18 35 24" stroke="${C.red}"/></svg>`,
    playTri: `<svg viewBox="0 0 30 30"><path d="M8 5 L25 15 L8 25 Z" fill="#fff" ${S} stroke-width="3"/></svg>`,
    stop: `<svg viewBox="0 0 30 30"><rect x="7" y="7" width="16" height="16" rx="3" fill="#fff" ${S} stroke-width="3"/></svg>`,
    turtle: `<svg viewBox="0 0 40 40" fill="none" ${S} stroke-width="2.5"><path d="M6 26 C6 14 30 12 32 26 Z" fill="${C.green}"/><path d="M12 22 l4 -5 l5 5 l5 -5" /><circle cx="35" cy="24" r="4" fill="${C.yellow}"/><path d="M10 26 v4 M26 26 v4"/></svg>`,
    check: `<svg viewBox="0 0 30 30" fill="none" ${S} stroke-width="4"><path d="M6 16 L12 22 L24 8"/></svg>`,
    starSmall: `<svg viewBox="0 0 24 24"><path d="M12 2 L15 9 L22 9.5 L16.5 14 L18.5 21.5 L12 17.5 L5.5 21.5 L7.5 14 L2 9.5 L9 9 Z" fill="${C.yellow}" ${S} stroke-width="2"/></svg>`,
    trophySmall: `<svg viewBox="0 0 24 24" fill="none" ${S} stroke-width="2"><path d="M7 3 H17 V9 C17 13 14 15 12 15 C10 15 7 13 7 9 Z" fill="${C.yellow}"/><path d="M12 15 V19 M8 21 H16"/></svg>`,
    mic: `<svg viewBox="0 0 40 40" fill="none" ${S} stroke-width="3"><rect x="14" y="4" width="12" height="20" rx="6" fill="${C.red}"/><path d="M8 18 C8 32 32 32 32 18 M20 30 V36 M13 36 H27"/></svg>`,
    shuffle: `<svg viewBox="0 0 40 40" fill="none" ${S} stroke-width="3"><path d="M5 12 H12 C20 12 20 28 28 28 H35 M5 28 H12 C16 28 17 24 18 22 M22 18 C23 15 25 12 28 12 H35 M31 8 L35 12 L31 16 M31 24 L35 28 L31 32"/></svg>`,
    back: `<svg viewBox="0 0 30 30" fill="none" ${S} stroke-width="3.5"><path d="M18 6 L9 15 L18 24"/></svg>`,
    next: `<svg viewBox="0 0 30 30" fill="none" ${S} stroke-width="3.5"><path d="M12 6 L21 15 L12 24"/></svg>`,
    bear: `<svg viewBox="0 0 60 60" role="img" aria-label="Oso"><circle cx="14" cy="16" r="9" fill="${C.brown}" ${S} stroke-width="3"/><circle cx="46" cy="16" r="9" fill="${C.brown}" ${S} stroke-width="3"/><circle cx="30" cy="34" r="22" fill="${C.brown}" ${S} stroke-width="3"/><ellipse cx="30" cy="42" rx="10" ry="8" fill="#E9C9A3" ${S} stroke-width="2.5"/><circle cx="30" cy="39" r="3.5" fill="#1A1A1A"/><circle cx="21" cy="30" r="3.5" fill="#1A1A1A"/><circle cx="39" cy="30" r="3.5" fill="#1A1A1A"/><path d="M26 46 Q30 49 34 46" fill="none" stroke="#1A1A1A" stroke-width="2"/></svg>`,
    bird: `<svg viewBox="0 0 60 60" role="img" aria-label="Pajarito"><path d="M10 34 C10 18 26 10 38 16 C46 20 48 30 46 38 C44 50 24 54 14 46 Z" fill="${C.yellow}" ${S} stroke-width="3"/><path d="M46 26 L57 30 L46 33 Z" fill="${C.red}" ${S} stroke-width="2.5"/><circle cx="37" cy="25" r="4" fill="#1A1A1A"/><circle cx="36" cy="24" r="1.3" fill="#fff"/><path d="M16 34 C22 30 30 34 28 42 C22 44 16 40 16 34 Z" fill="${C.red}" ${S} stroke-width="2.5"/><path d="M24 52 v6 M32 52 v6" stroke="#1A1A1A" stroke-width="2.5"/></svg>`
  };

  /* ---------------- Diagrama de acorde ---------------- */
  const fingerColor = { 1: C.purple, 2: C.red, 3: C.yellow, 4: C.white };
  const fingerText = { 1: '#fff', 2: '#fff', 3: '#1A1A1A', 4: '#1A1A1A' };
  function chordSVG(ch, opts) {
    opts = opts || {};
    const r = rng(ch.id.split('').reduce((a, c) => a + c.charCodeAt(0), 7));
    const used = ch.frets.filter(f => f > 0);
    const maxF = used.length ? Math.max.apply(null, used) : 1;
    const minF = used.length ? Math.min.apply(null, used) : 1;
    const start = maxF <= 4 ? 1 : minF;
    const nF = 4;
    const x0 = 22, dx = 17, y0 = 34, dy = 24;
    let g = '';
    for (let i = 0; i < 6; i++) g += `<path d="${wob(x0 + i * dx, y0, x0 + i * dx, y0 + nF * dy, r, 0.7)}"/>`;
    for (let j = 0; j <= nF; j++) g += `<path d="${wob(x0, y0 + j * dy, x0 + 5 * dx, y0 + j * dy, r, 0.7)}"/>`;
    let nut = start === 1 ? `<path d="${wob(x0 - 1, y0 - 1, x0 + 5 * dx + 1, y0 - 1, r, 0.5)}" stroke-width="6"/>` : '';
    let marks = '';
    ch.frets.forEach((f, i) => {
      const x = x0 + i * dx, y = y0 - 13;
      if (f === 0) marks += `<circle cx="${x}" cy="${y}" r="5.2" fill="#fff" stroke="#1A1A1A" stroke-width="2.6"/>`;
      if (f < 0) marks += `<path d="M${x - 5} ${y - 5} L${x + 5} ${y + 5} M${x + 5} ${y - 5} L${x - 5} ${y + 5}" stroke="${C.red}" stroke-width="3.2" stroke-linecap="round"/>`;
    });
    let dots = '';
    const b = ch.barre;
    if (b) {
      const xa = x0 + (6 - b.from) * dx, xb = x0 + (6 - b.to) * dx, y = y0 + (b.fret - start + 0.5) * dy;
      dots += `<rect x="${xa - 8}" y="${y - 8}" width="${xb - xa + 16}" height="16" rx="8" fill="${fingerColor[b.finger]}" stroke="#1A1A1A" stroke-width="2.6"/>`;
    }
    ch.frets.forEach((f, i) => {
      if (f <= 0) return;
      const fi = ch.fingers[i];
      const sNum = 6 - i;
      if (b && f === b.fret && fi === b.finger && sNum <= b.from && sNum >= b.to) {
        if (sNum === b.to) dots += `<text x="${x0 + i * dx}" y="${y0 + (f - start + 0.5) * dy + 5}" text-anchor="middle" class="fd" fill="${fingerText[fi]}">${fi}</text>`;
        return;
      }
      const x = x0 + i * dx, y = y0 + (f - start + 0.5) * dy;
      dots += `<circle cx="${x}" cy="${y}" r="8.6" fill="${fingerColor[fi] || C.purple}" stroke="#1A1A1A" stroke-width="2.6"/>
        <text x="${x}" y="${y + 5}" text-anchor="middle" class="fd" fill="${fingerText[fi] || '#fff'}">${fi || ''}</text>`;
    });
    const label = start > 1 ? `<text x="${x0 - 11}" y="${y0 + dy * 0.5 + 5}" text-anchor="end" class="fl">${start}</text>` : '';
    const strNums = opts.numbers ? [6, 5, 4, 3, 2, 1].map((n, i) => `<text x="${x0 + i * dx}" y="${y0 + nF * dy + 16}" text-anchor="middle" class="fn">${n}</text>`).join('') : '';
    const h = y0 + nF * dy + (opts.numbers ? 22 : 8);
    const desc = `Diagrama del acorde ${ch.name}${ch.sub ? ' ' + ch.sub : ''}: ` + ch.frets.map((f, i) => `cuerda ${6 - i} ${f < 0 ? 'no se toca' : f === 0 ? 'al aire' : 'traste ' + f + ' dedo ' + ch.fingers[i]}`).join(', ');
    return `<svg class="diagram" viewBox="0 0 130 ${h}" role="img" aria-label="${desc}">
      <style>.fd{font:400 13px Chewy,var(--title,cursive)}.fl{font:900 13px Nunito,sans-serif}.fn{font:800 10px Nunito,sans-serif;fill:#1A1A1A}</style>
      <g fill="none" stroke="#1A1A1A" stroke-width="2.4" stroke-linecap="round">${g}${nut}</g>${marks}${dots}${label}${strNums}</svg>`;
  }

  /* ---------------- Mástil horizontal ---------------- */
  /** notes: [{s, f, label, root, idx}] — s = cuerda (1..6), f = traste */
  function fretboardSVG(o) {
    const lo = o.range[0], hi = o.range[1];
    const first = Math.max(1, lo);
    const showOpen = lo === 0;
    const fw = 74, x0 = showOpen ? 64 : 34, sy = 30, ys = 30;
    const nFrets = hi - first + 1;
    const W = x0 + nFrets * fw + 18, H = sy + ys * 5 + 46;
    const r = rng(17 + lo * 3 + hi);
    let svg = `<svg class="fretboard" viewBox="0 0 ${W} ${H}" role="img" aria-label="${o.label || 'Mástil de guitarra'}">`;
    svg += `<rect x="${x0}" y="${sy - 12}" width="${nFrets * fw}" height="${ys * 5 + 24}" rx="6" fill="#F3D9B1" stroke="#1A1A1A" stroke-width="3.5"/>`;
    // puntitos
    [3, 5, 7, 9].forEach(f => { if (f >= first && f <= hi) svg += `<circle cx="${x0 + (f - first + 0.5) * fw}" cy="${sy + ys * 2.5}" r="7" fill="${C.purple}" stroke="#1A1A1A" stroke-width="2"/>`; });
    // trastes
    for (let k = 0; k <= nFrets; k++) {
      const x = x0 + k * fw;
      svg += `<path d="${wob(x, sy - 12, x, sy + ys * 5 + 12, r, 0.6)}" stroke="#1A1A1A" stroke-width="${k === 0 && first === 1 ? 8 : 3}" fill="none" stroke-linecap="round"/>`;
    }
    // cuerdas (1 arriba, 6 abajo, como en la tablatura)
    for (let s = 1; s <= 6; s++) {
      const y = sy + (s - 1) * ys;
      svg += `<path d="${wob(showOpen ? 10 : x0 - 6, y, x0 + nFrets * fw + 6, y, r, 0.5)}" stroke="#1A1A1A" stroke-width="${1.2 + s * 0.45}" fill="none"/>`;
      svg += `<text x="${showOpen ? 4 : 2}" y="${y + 5}" font-family="Nunito,sans-serif" font-weight="900" font-size="12">${s}</text>`;
    }
    // números de traste
    for (let f = first; f <= hi; f++) svg += `<text x="${x0 + (f - first + 0.5) * fw}" y="${H - 10}" text-anchor="middle" font-family="Nunito,sans-serif" font-weight="900" font-size="15">${f}</text>`;
    if (showOpen) svg += `<text x="${x0 - 28}" y="${H - 10}" text-anchor="middle" font-family="Nunito,sans-serif" font-weight="900" font-size="13">aire</text>`;
    (o.notes || []).forEach(n => {
      const x = n.f === 0 ? x0 - 28 : x0 + (n.f - first + 0.5) * fw;
      const y = sy + (n.s - 1) * ys;
      const fill = n.root ? C.red : n.color || C.purple;
      const tc = fill === C.yellow || fill === C.white ? '#1A1A1A' : '#fff';
      const fs = (n.label || '').length > 3 ? 10.5 : 12.5;
      svg += `<g class="note" data-idx="${n.idx != null ? n.idx : ''}" data-s="${n.s}" data-f="${n.f}" tabindex="${o.focusable ? 0 : -1}" role="${o.focusable ? 'button' : 'presentation'}" aria-label="Cuerda ${n.s}, traste ${n.f}${n.label ? ', ' + n.label : ''}">
        <circle cx="${x}" cy="${y}" r="14" fill="${fill}" stroke="#1A1A1A" stroke-width="3"/>
        <text x="${x}" y="${y + 4.5}" text-anchor="middle" font-family="Nunito,sans-serif" font-weight="900" font-size="${fs}" fill="${tc}">${n.label || ''}</text></g>`;
    });
    return svg + '</svg>';
  }

  /* ---------------- Dibujos de lecciones ---------------- */
  function guitarParts() {
    const lab = (y, title, sub, ty, col) => `<path d="M${ty[0]} ${ty[1]} C${ty[0] + 30} ${ty[1] - 6} 230 ${y + 4} 246 ${y}" fill="none" stroke="#1A1A1A" stroke-width="2.5" stroke-linecap="round"/>
      <circle cx="${ty[0]}" cy="${ty[1]}" r="4" fill="#1A1A1A"/>
      <rect x="250" y="${y - 18}" width="140" height="38" rx="12" fill="${col}" stroke="#1A1A1A" stroke-width="2.5"/>
      <text x="320" y="${y - 2}" text-anchor="middle" font-family="Chewy,cursive" font-size="16" fill="${col === C.purple || col === C.red ? '#fff' : '#1A1A1A'}">${title}</text>
      <text x="320" y="${y + 14}" text-anchor="middle" font-family="Nunito,sans-serif" font-weight="900" font-size="12" fill="${col === C.purple || col === C.red ? '#fff' : '#1A1A1A'}">${sub}</text>`;
    let frets = '';
    for (let i = 0; i < 8; i++) frets += `<path d="M138 ${80 + i * 16} H162" stroke="#888" stroke-width="2"/>`;
    return `<svg viewBox="0 0 400 430" role="img" aria-label="Guitarra con sus partes: clavijero, clavijas, mástil, trastes, caja, boca y puente">
      <path d="M130 12 Q150 2 170 12 L172 68 H128 Z" fill="${C.brown}" stroke="#1A1A1A" stroke-width="3.5" stroke-linejoin="round"/>
      ${[24, 40, 56].map(y => `<circle cx="118" cy="${y}" r="7" fill="${C.yellow}" stroke="#1A1A1A" stroke-width="2.5"/><circle cx="182" cy="${y}" r="7" fill="${C.yellow}" stroke="#1A1A1A" stroke-width="2.5"/>`).join('')}
      <rect x="136" y="66" width="28" height="150" fill="#E6C08F" stroke="#1A1A1A" stroke-width="3.5"/>${frets}
      <path d="M150 196 C205 196 215 238 200 264 C192 280 232 292 230 342 C228 398 192 418 150 418 C108 418 72 398 70 342 C68 292 108 280 100 264 C85 238 95 196 150 196 Z" fill="${C.red}" stroke="#1A1A1A" stroke-width="4" stroke-linejoin="round"/>
      <circle cx="150" cy="296" r="24" fill="#1A1A1A"/><circle cx="150" cy="296" r="30" fill="none" stroke="${C.yellow}" stroke-width="4"/>
      <rect x="122" y="356" width="56" height="13" rx="4" fill="#1A1A1A"/>
      ${[143, 146, 149, 152, 155, 158].map(x => `<path d="M${x} 20 V362" stroke="#fff" stroke-width="1.2"/>`).join('')}
      ${lab(28, 'CLAVIJERO', 'la cabeza', [168, 28], C.yellow)}
      ${lab(74, 'CLAVIJAS', 'las orejas', [186, 50], C.white)}
      ${lab(124, 'MÁSTIL', 'el cuello', [164, 140], C.purple)}
      ${lab(174, 'TRASTES', 'escalones', [160, 112], C.white)}
      ${lab(240, 'CAJA', 'la panza', [204, 250], C.red)}
      ${lab(296, 'BOCA', 'la que canta', [176, 296], C.yellow)}
      ${lab(364, 'PUENTE', 'los pies', [178, 362], C.purple)}
    </svg>`;
  }
  function hands() {
    const finger = (x, y, h, label, col, tc) => `<rect x="${x}" y="${y}" width="26" height="${h}" rx="13" fill="${C.skin}" stroke="#1A1A1A" stroke-width="3"/>
      ${label ? `<circle cx="${x + 13}" cy="${y + 15}" r="13" fill="${col}" stroke="#1A1A1A" stroke-width="2.5"/><text x="${x + 13}" y="${y + 21}" text-anchor="middle" font-family="Chewy,cursive" font-size="18" fill="${tc}">${label}</text>` : ''}`;
    const hand = (ox, mirror, labels, title) => {
      const fx = mirror ? [ox + 112, ox + 84, ox + 56, ox + 28] : [ox + 16, ox + 44, ox + 72, ox + 100];
      const hs = [74, 86, 80, 60], ys = [56, 44, 50, 70];
      let s = '';
      for (let i = 0; i < 4; i++) s += finger(fx[i], ys[i], hs[i] + 40, labels[i] && labels[i][0], labels[i] && labels[i][1], labels[i] && labels[i][2]);
      const tx = mirror ? ox + 10 : ox + 128;
      s += `<rect x="${ox + 12}" y="110" width="120" height="96" rx="34" fill="${C.skin}" stroke="#1A1A1A" stroke-width="3"/>`;
      s += `<rect x="${tx}" y="128" width="26" height="70" rx="13" transform="rotate(${mirror ? 35 : -35} ${tx + 13} 190)" fill="${C.skin}" stroke="#1A1A1A" stroke-width="3"/>`;
      if (labels[4]) s += `<g transform="rotate(${mirror ? 35 : -35} ${tx + 13} 190)"><circle cx="${tx + 13}" cy="144" r="13" fill="${labels[4][1]}" stroke="#1A1A1A" stroke-width="2.5"/><text x="${tx + 13}" y="150" text-anchor="middle" font-family="Chewy,cursive" font-size="18" fill="${labels[4][2]}">${labels[4][0]}</text></g>`;
      s += `<text x="${ox + 72}" y="236" text-anchor="middle" font-family="Chewy,cursive" font-size="20">${title}</text>`;
      return s;
    };
    return `<svg viewBox="0 0 400 250" role="img" aria-label="Mano izquierda con dedos 1, 2, 3 y 4. Mano derecha con letras p, i, m, a.">
      ${hand(16, false, [['1', C.purple, '#fff'], ['2', C.red, '#fff'], ['3', C.yellow, '#1A1A1A'], ['4', C.white, '#1A1A1A'], null], 'MANO IZQUIERDA')}
      ${hand(226, true, [['i', C.purple, '#fff'], ['m', C.red, '#fff'], ['a', C.yellow, '#1A1A1A'], null, ['p', C.white, '#1A1A1A']], 'MANO DERECHA')}
    </svg>`;
  }
  function noteFigure(kind) {
    if (kind === 'ta') return `<svg viewBox="0 0 60 90" role="img" aria-label="Negra: TA"><ellipse cx="24" cy="70" rx="15" ry="11" transform="rotate(-20 24 70)" fill="${C.purple}" ${S} stroke-width="3"/><path d="M37 66 V10" stroke="#1A1A1A" stroke-width="5" stroke-linecap="round"/></svg>`;
    if (kind === 'titi') return `<svg viewBox="0 0 90 90" role="img" aria-label="Dos corcheas: TI-TI"><ellipse cx="20" cy="70" rx="14" ry="10" transform="rotate(-20 20 70)" fill="${C.red}" ${S} stroke-width="3"/><ellipse cx="64" cy="70" rx="14" ry="10" transform="rotate(-20 64 70)" fill="${C.red}" ${S} stroke-width="3"/><path d="M32 66 V12 M76 66 V12" stroke="#1A1A1A" stroke-width="5" stroke-linecap="round"/><path d="M32 12 L76 12 L76 22 L32 22 Z" fill="#1A1A1A"/></svg>`;
    return `<svg viewBox="0 0 60 90" role="img" aria-label="Silencio: shh"><path d="M22 12 L38 32 C30 40 30 46 38 56 C26 52 22 62 32 78 C14 66 18 50 28 52 L16 36 C24 30 26 24 22 12 Z" fill="${C.yellow}" ${S} stroke-width="3.5"/></svg>`;
  }

  /* Guitarras genéricas de caricatura para la historia (sin marcas) */
  function historyArt(kind) {
    const neck = (body) => `<rect x="96" y="54" width="124" height="13" fill="#E6C08F" ${S} stroke-width="3"/>
      ${[110, 124, 138, 152, 166, 180, 194, 208].map(x => `<path d="M${x} 54 v13" stroke="#1A1A1A" stroke-width="1.5"/>`).join('')}
      <path d="M218 50 L250 44 C256 50 256 70 250 76 L218 71 Z" fill="${body}" ${S} stroke-width="3"/>
      ${[52, 60, 68].map(y => `<circle cx="${236 + (y - 60) * 0.2}" cy="${y}" r="2.6" fill="#1A1A1A"/>`).join('')}`;
    const hw = `<rect x="44" y="48" width="12" height="24" rx="3" fill="#1A1A1A"/><rect x="66" y="48" width="12" height="24" rx="3" fill="#1A1A1A"/><path d="M20 58 H230 M20 63 H230" stroke="#fff" stroke-width="1"/>`;
    if (kind === 'tele') return `<svg viewBox="0 0 260 120" role="img" aria-label="Guitarra eléctrica de un solo corte, estilo de los años 50">${neck(C.yellow)}
      <path d="M18 40 C18 20 50 18 70 26 L98 42 L98 80 C82 102 40 104 24 92 C10 80 14 60 18 40 Z" fill="${C.yellow}" ${S} stroke-width="3.5"/>
      <path d="M40 34 C52 30 66 34 74 44 L70 78 C56 88 44 84 38 76 Z" fill="#fff" ${S} stroke-width="2.5"/>${hw}
      <circle cx="30" cy="80" r="4" fill="#1A1A1A"/><circle cx="42" cy="88" r="4" fill="#1A1A1A"/></svg>`;
    if (kind === 'lp') return `<svg viewBox="0 0 260 120" role="img" aria-label="Guitarra eléctrica redondita de un corte">${neck(C.purple)}
      <path d="M24 34 C40 12 76 20 86 36 C94 28 102 32 99 46 L99 78 C96 102 40 108 24 92 C8 76 10 50 24 34 Z" fill="${C.purple}" ${S} stroke-width="3.5"/>
      <path d="M58 70 C70 66 80 74 76 86 C70 92 60 88 58 80 Z" fill="#fff" ${S} stroke-width="2"/>${hw}
      <circle cx="30" cy="70" r="4.5" fill="${C.yellow}" ${S} stroke-width="2"/><circle cx="40" cy="84" r="4.5" fill="${C.yellow}" ${S} stroke-width="2"/><circle cx="50" cy="94" r="4.5" fill="${C.yellow}" ${S} stroke-width="2"/></svg>`;
    if (kind === 'strat') return `<svg viewBox="0 0 260 120" role="img" aria-label="Guitarra eléctrica curvita de doble corte">${neck(C.red)}
      <path d="M20 44 C14 24 44 18 56 30 C66 16 92 10 104 24 C94 32 92 40 98 46 L98 74 C104 84 98 100 82 98 C66 106 34 106 22 92 C10 80 14 60 20 44 Z" fill="${C.red}" ${S} stroke-width="3.5"/>
      <path d="M34 40 C48 30 70 34 86 44 L82 86 C66 94 44 92 34 80 Z" fill="#fff" ${S} stroke-width="2.5"/>
      <rect x="40" y="48" width="9" height="24" rx="3" fill="#1A1A1A"/><rect x="56" y="48" width="9" height="24" rx="3" fill="#1A1A1A"/><rect x="72" y="48" width="9" height="24" rx="3" fill="#1A1A1A"/>
      <path d="M20 58 H230 M20 63 H230" stroke="#fff" stroke-width="1"/><circle cx="44" cy="86" r="4" fill="#1A1A1A"/><circle cx="58" cy="88" r="4" fill="#1A1A1A"/></svg>`;
    if (kind === 'record') return `<svg viewBox="0 0 260 120" role="img" aria-label="Disco de vinil con notas musicales">
      <circle cx="90" cy="60" r="54" fill="#1A1A1A"/><circle cx="90" cy="60" r="40" fill="none" stroke="#444" stroke-width="2"/><circle cx="90" cy="60" r="30" fill="none" stroke="#444" stroke-width="2"/>
      <circle cx="90" cy="60" r="18" fill="${C.red}" ${S} stroke-width="3"/><circle cx="90" cy="60" r="3.5" fill="#fff"/>
      <g transform="translate(160 18)">${noteMini(C.yellow)}</g><g transform="translate(200 46) scale(.8)">${noteMini(C.purple)}</g></svg>`;
    if (kind === 'band') return `<svg viewBox="0 0 260 120" role="img" aria-label="Batería y guitarras de una banda">
      <ellipse cx="130" cy="72" rx="44" ry="42" fill="${C.white}" ${S} stroke-width="3.5"/><ellipse cx="130" cy="72" rx="32" ry="30" fill="${C.purple}" ${S} stroke-width="3"/>
      <path d="${starPath(130, 72, 5, 18, 8, 4)}" fill="${C.yellow}" ${S} stroke-width="2.5"/>
      <ellipse cx="66" cy="40" rx="26" ry="9" fill="${C.yellow}" ${S} stroke-width="3"/><path d="M66 49 V112" stroke="#1A1A1A" stroke-width="3"/>
      <ellipse cx="196" cy="54" rx="22" ry="12" fill="${C.red}" ${S} stroke-width="3"/><path d="M196 66 V112" stroke="#1A1A1A" stroke-width="3"/>
      <path d="M210 14 L232 40 M232 12 L212 40" stroke="${C.brown}" stroke-width="5" stroke-linecap="round"/></svg>`;
    return `<svg viewBox="0 0 260 120" role="img" aria-label="Notas musicales y rayo">
      <g transform="translate(30 10)">${noteMini(C.red)}</g><g transform="translate(90 30) scale(1.1)">${noteMini(C.purple)}</g><g transform="translate(160 6)">${noteMini(C.yellow)}</g>
      <g transform="translate(214 20) scale(.7)"><path d="M34 4 L8 56 L28 56 L20 96 L52 38 L32 38 L44 4 Z" fill="${C.yellow}" ${S} stroke-width="4.5"/></g></svg>`;
  }
  function noteMini(col) {
    return `<ellipse cx="18" cy="70" rx="15" ry="11" transform="rotate(-20 18 70)" fill="${col}" ${S} stroke-width="3"/><path d="M31 66 V10 C40 16 52 18 52 34" fill="none" stroke="#1A1A1A" stroke-width="5" stroke-linecap="round"/>`;
  }

  /* ---------------- Rasgueos: flechas y marcas ----------------
     d = abajo (flecha roja), u = arriba (flecha morada), b = bajo, x = chasquido, '' = aire */
  function strumMark(k) {
    const box = inner => `<svg viewBox="0 0 60 80" aria-hidden="true" focusable="false">${inner}</svg>`;
    if (k === 'd') return box(`<path d="M23 7 L37 6 L36 44 L49 45 L30 74 L11 43 L24 44 Z" fill="${C.red}" ${S} stroke-width="4"/>`);
    if (k === 'u') return box(`<path d="M24 73 L36 74 L37 36 L49 35 L30 6 L11 37 L23 36 Z" fill="${C.purple}" ${S} stroke-width="4"/>`);
    if (k === 'b') return box(`<circle cx="30" cy="40" r="21" fill="${C.yellow}" ${S} stroke-width="4"/><text x="30" y="50" text-anchor="middle" font-family="Chewy,cursive" font-size="28" fill="#1A1A1A">B</text>`);
    if (k === 'x') return box(`<path d="M15 25 L45 55 M45 25 L15 55" stroke="#1A1A1A" stroke-width="11" stroke-linecap="round"/>`);
    return box(`<circle cx="30" cy="40" r="5.5" fill="#1A1A1A"/>`);
  }

  /* ---------------- Insignias ---------------- */
  function badge(kind, label, color) {
    const col = C[color] || color;
    const tc = col === C.yellow || col === C.white ? '#1A1A1A' : '#fff';
    const shapes = {
      lesson: `<path d="${starPath(50, 50, 10, 46, 36, 2)}" fill="${col}" ${S} stroke-width="4"/>`,
      chord: `<circle cx="50" cy="50" r="44" fill="${col}" ${S} stroke-width="4"/><circle cx="50" cy="50" r="35" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="6 6"/>`,
      circle: `<path d="M50 4 L90 20 V54 C90 76 70 92 50 98 C30 92 10 76 10 54 V20 Z" fill="${col}" ${S} stroke-width="4"/>`,
      scale: `<path d="M50 4 L90 27 V73 L50 96 L10 73 V27 Z" fill="${col}" ${S} stroke-width="4"/>`,
      game: `<path d="M50 6 C78 6 94 20 92 42 C90 66 66 88 50 98 C34 88 10 66 8 42 C6 20 22 6 50 6 Z" fill="${col}" ${S} stroke-width="4"/>`,
      streak: `<path d="${starPath(50, 50, 5, 48, 22, 9)}" fill="${col}" ${S} stroke-width="4"/>`,
      strum: `<rect x="10" y="10" width="80" height="80" rx="20" transform="rotate(-8 50 50)" fill="${col}" ${S} stroke-width="4"/>`
    };
    const fs = label.length > 3 ? 15 : label.length > 2 ? 19 : 26;
    return `<svg viewBox="0 0 100 100" aria-hidden="true">${shapes[kind] || shapes.chord}
      <circle cx="50" cy="52" r="22" fill="${C.white}" ${S} stroke-width="3"/>
      <text x="50" y="${52 + fs * 0.36}" text-anchor="middle" font-family="Chewy,cursive" font-size="${fs}" fill="#1A1A1A">${label}</text></svg>`;
  }

  /* ---------------- La desarrolladora: caricatura de Yakelin ----------------
     Cabello largo de dos tonos con raya en medio, lentes de aviador rosas,
     arracadas, playera negra rockera y manos haciendo cuernos de rock. */
  let devUid = 0;
  // Mano haciendo "cuernos de rock": índice y meñique arriba, uñas negras, pulgar sobre los dedos doblados.
  function hornsHand(x, y, skin, mirror) {
    const finger = (x1, y1, x2, y2) => `<path d="M${x1} ${y1} L${x2} ${y2}" stroke="#1A1A1A" stroke-width="13" stroke-linecap="round"/>
      <path d="M${x1} ${y1} L${x2} ${y2}" stroke="${skin}" stroke-width="7.5" stroke-linecap="round"/>
      <ellipse cx="${x2}" cy="${y2 + 0.5}" rx="3.1" ry="3.7" fill="#1A1A1A"/>`;
    return `<g transform="translate(${x} ${y}) scale(${mirror ? -1 : 1} 1)">
      ${finger(-9, -6, -13, -34)}${finger(9, -6, 13, -28)}
      <rect x="-14" y="-11" width="28" height="26" rx="10" fill="${skin}" ${S} stroke-width="3.5"/>
      <path d="M-6 -10 q3 -7 6 0 q3 -7 6 0" fill="${skin}" ${S} stroke-width="3"/>
      <path d="M-10 4 Q-1 -3 9 2" fill="none" stroke="#1A1A1A" stroke-width="3" stroke-linecap="round"/></g>`;
  }
  function dev(o) {
    o = Object.assign({ head: false, label: 'Caricatura de Yakelin, la desarrolladora, haciendo cuernos de rock' }, o || {});
    const id = 'dv' + (++devUid);
    const skin = '#EDB08A', dark = '#3A2219', caramel = '#B5713F', gold = '#D9A43A', shirt = '#262626';
    const back = 'M34 96 C20 140 22 190 40 214 C70 224 132 224 162 214 C180 190 182 140 168 96 C160 60 136 34 101 34 C66 34 42 60 34 96 Z';
    const front = 'M101 36 C76 34 50 48 42 80 C36 108 36 150 44 186 C52 168 56 140 58 118 C60 98 70 78 84 66 C92 58 98 48 101 41 Z ' +
      'M101 36 C126 34 152 48 160 80 C166 108 166 150 158 186 C150 168 146 140 144 118 C142 98 132 78 118 66 C110 58 104 48 101 41 Z';
    const tips = y => `M0 ${y} Q50 ${y + 14} 100 ${y + 4} T200 ${y + 6} V300 H0 Z`;
    const eye = x => `<circle cx="${x}" cy="102" r="17" fill="#fff"/><circle cx="${x + 1}" cy="104" r="12.5" fill="#1A1A1A"/><circle cx="${x - 3}" cy="99" r="4.5" fill="#fff"/>`;
    const lensL = 'M56 92 Q78 85 97 92 Q99 113 87 123 Q70 128 60 115 Q53 103 56 92 Z';
    const lensR = 'M105 92 Q124 85 146 92 Q149 103 142 115 Q132 128 115 123 Q103 113 105 92 Z';
    let s = `<svg viewBox="${o.head ? '22 16 158 158' : '0 0 200 300'}" role="img" aria-label="${o.label}">
      <defs><clipPath id="${id}b"><path d="${back}"/></clipPath><clipPath id="${id}f"><path d="${front}"/></clipPath></defs>
      <g clip-path="url(#${id}b)"><rect width="200" height="300" fill="${dark}"/><path d="${tips(150)}" fill="${caramel}"/></g>`;
    if (!o.head) s += `
      <rect x="74" y="238" width="18" height="42" rx="6" fill="${skin}" ${S} stroke-width="3"/>
      <rect x="110" y="238" width="18" height="42" rx="6" fill="${skin}" ${S} stroke-width="3"/>
      <ellipse cx="80" cy="284" rx="18" ry="9" fill="${C.red}" ${S} stroke-width="3"/>
      <ellipse cx="122" cy="284" rx="18" ry="9" fill="${C.red}" ${S} stroke-width="3"/>
      <path d="M62 222 L140 222 L142 254 L106 254 L101 240 L96 254 L60 254 Z" fill="${C.purple}" ${S} stroke-width="3.5"/>
      <path d="M66 150 Q101 140 136 150 L144 228 Q101 238 58 228 Z" fill="${shirt}" ${S} stroke-width="3.5"/>
      <path d="${starPath(101, 194, 8, 24, 13, 7)}" fill="${C.red}" ${S} stroke-width="2.5"/>
      <path d="M105 178 L92 197 L100 197 L95 211 L111 190 L103 190 Z" fill="${C.yellow}" ${S} stroke-width="2"/>
      <path d="M84 150 Q101 170 118 150" fill="none" stroke="${gold}" stroke-width="2.5"/>`;
    s += `<circle cx="101" cy="94" r="60" fill="${skin}" ${S} stroke-width="3.5"/>
      <g clip-path="url(#${id}f)"><rect width="200" height="300" fill="${dark}"/><path d="${tips(146)}" fill="${caramel}"/></g>
      <circle cx="43" cy="138" r="9" fill="none" stroke="#1A1A1A" stroke-width="6"/><circle cx="43" cy="138" r="9" fill="none" stroke="${gold}" stroke-width="3"/>
      <circle cx="159" cy="138" r="9" fill="none" stroke="#1A1A1A" stroke-width="6"/><circle cx="159" cy="138" r="9" fill="none" stroke="${gold}" stroke-width="3"/>
      <ellipse cx="68" cy="133" rx="9" ry="6" fill="${C.pink}" opacity=".85"/><ellipse cx="134" cy="133" rx="9" ry="6" fill="${C.pink}" opacity=".85"/>
      ${eye(78)}${eye(124)}
      <path d="M66 78 Q78 71 90 77 M112 77 Q124 71 136 78" fill="none" stroke="#1A1A1A" stroke-width="4.5" stroke-linecap="round"/>
      <path d="M99 139 C97 151 103 159 111 157 C118 155 118 145 114 138 Z" fill="#FF7E95" ${S} stroke-width="3"/>
      <path d="M107 146 Q108 150 109 153" fill="none" stroke="#D9506A" stroke-width="2" stroke-linecap="round"/>
      <path d="M80 128 Q101 162 122 128 Q101 136 80 128 Z" fill="#1A1A1A" stroke="${C.red}" stroke-width="4" stroke-linejoin="round"/>
      <path d="M85 131 Q101 137 117 131 L115 137 Q101 142 87 137 Z" fill="#fff"/>
      <path d="${lensL}" fill="#FF6F9A" fill-opacity=".42" stroke="#1A1A1A" stroke-width="6.5" stroke-linejoin="round"/>
      <path d="${lensR}" fill="#FF6F9A" fill-opacity=".42" stroke="#1A1A1A" stroke-width="6.5" stroke-linejoin="round"/>
      <path d="${lensL} ${lensR}" fill="none" stroke="${gold}" stroke-width="2.6" stroke-linejoin="round"/>
      <path d="M97 95 Q101 91 105 95 M88 88 Q101 84 114 88" fill="none" stroke="#1A1A1A" stroke-width="5" stroke-linecap="round"/>
      <path d="M97 95 Q101 91 105 95 M88 88 Q101 84 114 88" fill="none" stroke="${gold}" stroke-width="2" stroke-linecap="round"/>
      <path d="M56 95 L40 90 M146 95 L162 90" stroke="#1A1A1A" stroke-width="4" stroke-linecap="round"/>
      <path d="M62 100 Q65 93 72 92 M111 100 Q114 93 121 92" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".85"/>`;
    const limb = pts => { const d = 'M' + pts.map(p => p.join(' ')).join(' L');
      return `<path d="${d}" fill="none" stroke="#1A1A1A" stroke-width="21" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="${d}" fill="none" stroke="${skin}" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/>`; };
    if (!o.head) s += limb([[70, 164], [30, 186], [20, 140]]) + limb([[132, 164], [172, 186], [182, 140]]) +
      `<path d="M68 150 L50 160 Q54 173 63 183 L81 172 Z" fill="${shirt}" ${S} stroke-width="3.5"/>
      <path d="M134 150 L152 160 Q148 173 139 183 L121 172 Z" fill="${shirt}" ${S} stroke-width="3.5"/>` +
      hornsHand(20, 128, skin, false) + hornsHand(182, 128, skin, true);
    return s + '</svg>';
  }
  icons.laptop = `<svg viewBox="0 0 64 52" aria-hidden="true"><rect x="10" y="4" width="44" height="32" rx="4" fill="#1A1A1A"/><rect x="14" y="8" width="36" height="24" rx="2" fill="${C.purple}"/><path d="M22 15 L17 20 L22 25 M42 15 L47 20 L42 25 M35 13 L29 27" fill="none" stroke="${C.yellow}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><path d="M3 40 H61 L56 48 H8 Z" fill="${C.card}" ${S} stroke-width="3"/></svg>`;
  icons.bulb = `<svg viewBox="0 0 60 72" aria-hidden="true"><path d="M30 2 V8 M10 10 L14 14 M50 10 L46 14 M3 28 H9 M51 28 H57" stroke="#1A1A1A" stroke-width="3.5" stroke-linecap="round"/><path d="M30 14 C17 14 11 24 13 34 C15 42 22 45 22 54 H38 C38 45 45 42 47 34 C49 24 43 14 30 14 Z" fill="${C.yellow}" ${S} stroke-width="3.5"/><path d="M25 52 L26 40 L30 45 L34 40 L35 52" fill="none" stroke="#1A1A1A" stroke-width="2.2"/><path d="M21 54 H39 V62 C39 67 21 67 21 62 Z" fill="${C.purple}" ${S} stroke-width="3.5"/><path d="M22 59 H38" stroke="#1A1A1A" stroke-width="2.2"/></svg>`;
  icons.musicHeart = `<svg viewBox="0 0 64 60" aria-hidden="true"><path d="M32 56 C10 42 3 30 5 19 C7 8 21 4 32 16 C43 4 57 8 59 19 C61 30 54 42 32 56 Z" fill="${C.red}" ${S} stroke-width="3.5"/><path d="M28 40 V18 L42 15 V35" fill="none" stroke="#fff" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/><ellipse cx="24" cy="41" rx="5" ry="4" fill="#fff"/><ellipse cx="38" cy="36" rx="5" ry="4" fill="#fff"/></svg>`;

  return { C, rng, starPath, star, squiggle, dot, drop, bolt, brush, rainbow, decos, kid, mascot, dev, icons, chordSVG, fretboardSVG, guitarParts, hands, noteFigure, historyArt, badge, strumMark };
})();
