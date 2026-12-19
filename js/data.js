/* ============================================================
   Datos musicales. Digitaciones de la cuerda 6 a la 1.
   frets: -1 = no se toca (✕), 0 = al aire (○), n = traste
   fingers: 0 = sin dedo, 1-4 = dedo de la mano izquierda
   barre: { fret, from, to, finger } (from/to = número de cuerda)
   ============================================================ */
window.DATA = (function () {
  const X = -1;
  const chords = [
    // ⭐ Un dedo (solo cuerdas 1-2-3)
    { id: 'C1',  name: 'Do',       en: 'C',   sub: '1 dedo',      lvl: 1, frets: [X,X,X,0,1,0], fingers: [0,0,0,0,1,0] },
    { id: 'G1',  name: 'Sol',      en: 'G',   sub: '1 dedo',      lvl: 1, frets: [X,X,X,0,0,3], fingers: [0,0,0,0,0,3] },
    { id: 'G71', name: 'Sol7',     en: 'G7',  sub: '1 dedo',      lvl: 1, frets: [X,X,X,0,0,1], fingers: [0,0,0,0,0,1] },
    // ⭐⭐ Abiertos
    { id: 'Em',  name: 'Mi menor', en: 'Em',  lvl: 2, frets: [0,2,2,0,0,0], fingers: [0,2,3,0,0,0] },
    { id: 'C',   name: 'Do',       en: 'C',   lvl: 2, frets: [X,3,2,0,1,0], fingers: [0,3,2,0,1,0] },
    { id: 'G',   name: 'Sol',      en: 'G',   lvl: 2, frets: [3,2,0,0,0,3], fingers: [2,1,0,0,0,3] },
    { id: 'D',   name: 'Re',       en: 'D',   lvl: 2, frets: [X,X,0,2,3,2], fingers: [0,0,0,1,3,2] },
    { id: 'A',   name: 'La',       en: 'A',   lvl: 2, frets: [X,0,2,2,2,0], fingers: [0,0,1,2,3,0] },
    { id: 'E',   name: 'Mi',       en: 'E',   lvl: 2, frets: [0,2,2,1,0,0], fingers: [0,2,3,1,0,0] },
    { id: 'Am',  name: 'La menor', en: 'Am',  lvl: 2, frets: [X,0,2,2,1,0], fingers: [0,0,2,3,1,0] },
    { id: 'Dm',  name: 'Re menor', en: 'Dm',  lvl: 2, frets: [X,X,0,2,3,1], fingers: [0,0,0,2,3,1] },
    { id: 'Ff',  name: 'Fa',       en: 'F',   sub: 'fácil',       lvl: 2, frets: [X,X,3,2,1,1], fingers: [0,0,3,2,1,1], barre: { fret: 1, from: 2, to: 1, finger: 1 } },
    // ⭐⭐⭐ Séptimas y rock
    { id: 'G7',  name: 'Sol7',     en: 'G7',  lvl: 3, frets: [3,2,0,0,0,1], fingers: [3,2,0,0,0,1] },
    { id: 'D7',  name: 'Re7',      en: 'D7',  lvl: 3, frets: [X,X,0,2,1,2], fingers: [0,0,0,2,1,3] },
    { id: 'A7',  name: 'La7',      en: 'A7',  lvl: 3, frets: [X,0,2,0,2,0], fingers: [0,0,2,0,3,0] },
    { id: 'E7',  name: 'Mi7',      en: 'E7',  lvl: 3, frets: [0,2,0,1,0,0], fingers: [0,2,0,1,0,0] },
    { id: 'C7',  name: 'Do7',      en: 'C7',  lvl: 3, frets: [X,3,2,3,1,0], fingers: [0,3,2,4,1,0] },
    { id: 'B7',  name: 'Si7',      en: 'B7',  lvl: 3, frets: [X,2,1,2,0,2], fingers: [0,2,1,3,0,4] },
    { id: 'Am7', name: 'La menor 7', en: 'Am7', sub: 'suavecito', lvl: 3, frets: [X,0,2,0,1,0], fingers: [0,0,2,0,1,0] },
    { id: 'Em7', name: 'Mi menor 7', en: 'Em7', sub: 'suavecito', lvl: 3, frets: [0,2,0,0,0,0], fingers: [0,2,0,0,0,0] },
    { id: 'Dm7', name: 'Re menor 7', en: 'Dm7', sub: 'suavecito', lvl: 3, frets: [X,X,0,2,1,1], fingers: [0,0,0,2,1,1], barre: { fret: 1, from: 2, to: 1, finger: 1 } },
    { id: 'E5',  name: 'Mi5',     en: 'E5',  sub: 'power',       lvl: 3, frets: [0,2,X,X,X,X], fingers: [0,1,0,0,0,0] },
    { id: 'A5',  name: 'La5',      en: 'A5',  sub: 'power',       lvl: 3, frets: [X,0,2,X,X,X], fingers: [0,0,1,0,0,0] },
    { id: 'D5',  name: 'Re5',      en: 'D5',  sub: 'power',       lvl: 3, frets: [X,X,0,2,X,X], fingers: [0,0,0,1,0,0] },
    // 🏆 Cejilla
    { id: 'F',   name: 'Fa',       en: 'F',   sub: 'cejilla',     lvl: 4, frets: [1,3,3,2,1,1], fingers: [1,3,4,2,1,1], barre: { fret: 1, from: 6, to: 1, finger: 1 } },
    { id: 'Bm',  name: 'Si menor', en: 'Bm',  lvl: 4, frets: [X,2,4,4,3,2], fingers: [0,1,3,4,2,1], barre: { fret: 2, from: 5, to: 1, finger: 1 } },
    { id: 'Fsm', name: 'Fa# menor',en: 'F#m', lvl: 4, frets: [2,4,4,2,2,2], fingers: [1,3,4,1,1,1], barre: { fret: 2, from: 6, to: 1, finger: 1 } },
    { id: 'Csm', name: 'Do# menor',en: 'C#m', lvl: 4, frets: [X,4,6,6,5,4], fingers: [0,1,3,4,2,1], barre: { fret: 4, from: 5, to: 1, finger: 1 } },
    { id: 'Bb',  name: 'Si bemol', en: 'Bb',  lvl: 4, frets: [X,1,3,3,3,1], fingers: [0,1,2,3,4,1], barre: { fret: 1, from: 5, to: 1, finger: 1 } }
  ];
  const chordById = {};
  chords.forEach(c => (chordById[c.id] = c));

  const levels = [
    { lvl: 1, label: 'Un dedo' },
    { lvl: 2, label: 'Abiertos' },
    { lvl: 3, label: 'Séptimas y rock' },
    { lvl: 4, label: 'Cejilla' }
  ];

  // Círculos: I – vi – IV – V7
  const circles = [
    { id: 'Do',  name: 'Círculo de Do',  chords: ['C', 'Am', 'Ff', 'G7'], reco: true },
    { id: 'Sol', name: 'Círculo de Sol', chords: ['G', 'Em', 'C', 'D7'],  reco: true },
    { id: 'Re',  name: 'Círculo de Re',  chords: ['D', 'Bm', 'G', 'A7'] },
    { id: 'La',  name: 'Círculo de La',  chords: ['A', 'Fsm', 'D', 'E7'] },
    { id: 'Mi',  name: 'Círculo de Mi',  chords: ['E', 'Csm', 'A', 'B7'] },
    { id: 'Fa',  name: 'Círculo de Fa',  chords: ['Ff', 'Dm', 'Bb', 'C7'] }
  ];

  // Círculo de quintas: mayores y relativos menores
  const fifths = [
    { maj: 'Do',  majEn: 'C',  min: 'La m',   minEn: 'Am',  circle: 'Do',  I: 'Do',  vi: 'La m',  IV: 'Fa',  V7: 'Sol7' },
    { maj: 'Sol', majEn: 'G',  min: 'Mi m',   minEn: 'Em',  circle: 'Sol', I: 'Sol', vi: 'Mi m',  IV: 'Do',  V7: 'Re7' },
    { maj: 'Re',  majEn: 'D',  min: 'Si m',   minEn: 'Bm',  circle: 'Re',  I: 'Re',  vi: 'Si m',  IV: 'Sol', V7: 'La7' },
    { maj: 'La',  majEn: 'A',  min: 'Fa# m',  minEn: 'F#m', circle: 'La',  I: 'La',  vi: 'Fa# m', IV: 'Re',  V7: 'Mi7' },
    { maj: 'Mi',  majEn: 'E',  min: 'Do# m',  minEn: 'C#m', circle: 'Mi',  I: 'Mi',  vi: 'Do# m', IV: 'La',  V7: 'Si7' },
    { maj: 'Si',  majEn: 'B',  min: 'Sol# m', minEn: 'G#m', I: 'Si',  vi: 'Sol# m', IV: 'Mi',  V7: 'Fa#7' },
    { maj: 'Fa#', majEn: 'F#', min: 'Re# m',  minEn: 'D#m', I: 'Fa#', vi: 'Re# m', IV: 'Si',  V7: 'Do#7' },
    { maj: 'Re♭', majEn: 'D♭', min: 'Si♭ m',  minEn: 'B♭m', I: 'Re♭', vi: 'Si♭ m', IV: 'Sol♭', V7: 'La♭7' },
    { maj: 'La♭', majEn: 'A♭', min: 'Fa m',   minEn: 'Fm',  I: 'La♭', vi: 'Fa m',  IV: 'Re♭', V7: 'Mi♭7' },
    { maj: 'Mi♭', majEn: 'E♭', min: 'Do m',   minEn: 'Cm',  I: 'Mi♭', vi: 'Do m',  IV: 'La♭', V7: 'Si♭7' },
    { maj: 'Si♭', majEn: 'B♭', min: 'Sol m',  minEn: 'Gm',  I: 'Si♭', vi: 'Sol m', IV: 'Mi♭', V7: 'Fa7' },
    { maj: 'Fa',  majEn: 'F',  min: 'Re m',   minEn: 'Dm',  circle: 'Fa',  I: 'Fa',  vi: 'Re m',  IV: 'Si♭', V7: 'Do7' }
  ];

  // Escalas: lista ordenada de [cuerda, traste]
  const scales = [
    { id: 'arana', name: 'La escalera de la araña', short: 'Araña', range: [0, 5],
      text: 'Calentamiento: en una sola cuerda, traste 1 con dedo 1, traste 2 con dedo 2, 3 con 3 y 4 con 4. ¡Sube y baja como araña!',
      spider: true },
    { id: 'do', name: 'Do mayor', short: 'Do mayor', range: [0, 4],
      text: 'Una octava en primera posición: Do Re Mi Fa Sol La Si Do. ¡Es la escalera de las notas!',
      notes: [[5,3],[4,0],[4,2],[4,3],[3,0],[3,2],[2,0],[2,1]] },
    { id: 'sol', name: 'Sol mayor', short: 'Sol mayor', range: [0, 5],
      text: 'Empieza en la cuerda más gruesa. Ojo: tiene un Fa# (traste 4 de la 4ª cuerda).',
      notes: [[6,3],[5,0],[5,2],[5,3],[4,0],[4,2],[4,4],[3,0]] },
    { id: 'mim', name: 'Mi menor pentatónica', short: 'Mi m penta', range: [0, 4], rock: true,
      text: '¡La escala del rock! Usa cuerdas al aire y los trastes 2 y 3. Suena a solo de guitarra.',
      notes: [[6,0],[6,3],[5,0],[5,2],[4,0],[4,2],[3,0],[3,2],[2,0],[2,3],[1,0],[1,3]] },
    { id: 'lam', name: 'La menor pentatónica', short: 'La m penta', range: [4, 9], rock: true,
      text: 'Posición 5: tu dedo 1 vive en el traste 5. Es la escala favorita de los solos de rock.',
      notes: [[6,5],[6,8],[5,5],[5,7],[4,5],[4,7],[3,5],[3,7],[2,5],[2,8],[1,5],[1,8]] },
    { id: 'lanat', name: 'La menor natural', short: 'La menor', range: [0, 4], extra: true,
      text: '¡Las mismas notas que Do mayor, pero empieza en La! Por eso suena más triste.',
      notes: [[5,0],[5,2],[5,3],[4,0],[4,2],[4,3],[3,0],[3,2]] },
    { id: 'blues', name: 'Escala de blues de La', short: 'Blues de La', range: [4, 9], rock: true, extra: true,
      text: 'Es la pentatónica más una nota "azul" (en amarillo) que le da sabor de blues.',
      notes: [[6,5],[6,8],[5,5],[5,6],[5,7],[4,5],[4,7],[3,5],[3,7],[3,8],[2,5],[2,8],[1,5],[1,8]], blue: ['5,6', '3,8'] },
    { id: 'movil', name: 'Escala mayor móvil (2 octavas)', short: 'Mayor móvil', range: [1, 6], extra: true,
      text: 'Empieza con el dedo 2 en la 6ª cuerda. Aquí está en Sol (traste 3); muévela para tocar cualquier escala mayor.',
      notes: [[6,3],[6,5],[5,2],[5,3],[5,5],[4,2],[4,4],[4,5],[3,2],[3,4],[3,5],[2,3],[2,5],[1,2],[1,3]] }
  ];

  // Cuerdas al aire (MIDI) — índice 0 = cuerda 6
  const openMidi = [40, 45, 50, 55, 59, 64];
  const stringInfo = [
    { n: 6, es: 'Mi', en: 'E', oct: 2, midi: 40, hint: 'grave, el oso' },
    { n: 5, es: 'La', en: 'A', oct: 2, midi: 45 },
    { n: 4, es: 'Re', en: 'D', oct: 3, midi: 50 },
    { n: 3, es: 'Sol', en: 'G', oct: 3, midi: 55 },
    { n: 2, es: 'Si', en: 'B', oct: 3, midi: 59 },
    { n: 1, es: 'Mi', en: 'E', oct: 4, midi: 64, hint: 'agudo, el pajarito' }
  ];

  const NOTE_ES = ['Do', 'Do#', 'Re', 'Re#', 'Mi', 'Fa', 'Fa#', 'Sol', 'Sol#', 'La', 'La#', 'Si'];
  const NOTE_EN = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];


  const history = [
    { when: 'Años 50', color: 'red', art: 'notes',
      text: 'Nace el rock and roll en Estados Unidos, mezclando blues, rhythm and blues y country.' },
    { when: '1950', color: 'yellow', art: 'tele',
      text: 'Sale la Fender Telecaster (al principio se llamaba Broadcaster), de las primeras guitarras eléctricas de cuerpo sólido hechas en serie.' },
    { when: '1952', color: 'purple', art: 'lp',
      text: 'Gibson lanza la Les Paul, nombrada así por el guitarrista e inventor Les Paul.' },
    { when: '1954', color: 'red', art: 'strat',
      text: 'Aparece la Fender Stratocaster, con su forma curvita que hoy reconoce todo el mundo.' },
    { when: '1958', color: 'yellow', art: 'record',
      text: 'Chuck Berry graba "Johnny B. Goode", con uno de los inicios de guitarra más famosos de la historia.' },
    { when: 'Años 60', color: 'purple', art: 'band',
      text: 'The Beatles, de Inglaterra, se vuelven la banda más famosa del mundo y muchísimos niños quieren tocar guitarra.' }
  ];

  return { chords, chordById, levels, circles, fifths, scales, openMidi, stringInfo, NOTE_ES, NOTE_EN, history };
})();
