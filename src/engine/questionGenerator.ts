import type {
  CategoryMeta,
  ColorKey,
  FillStyle,
  FoldingOptionVisual,
  Grade,
  MemoryGridVisual,
  OptionVisual,
  Question,
  QuestionCategory,
  QuestionOption,
  ShapeCell,
  ShapeKind,
  SizeKey,
} from '../types/bilsem';

export const CATEGORY_LIST: CategoryMeta[] = [
  {
    id: 'matrix',
    title: 'Matris Tamamlama',
    shortTitle: 'Matris',
    description: 'Satır ve sütundaki kuralı keşfet, boş kutuyu tamamla.',
    emoji: '🧩',
    accentBg: 'bg-indigo-50',
    accentText: 'text-indigo-700',
    accentBorder: 'border-indigo-200',
  },
  {
    id: 'pattern',
    title: 'Örüntü & Dizilim',
    shortTitle: 'Örüntü',
    description: 'Sıradaki şeklin renk, yön veya sayı kuralını bul.',
    emoji: '🔮',
    accentBg: 'bg-violet-50',
    accentText: 'text-violet-700',
    accentBorder: 'border-violet-200',
  },
  {
    id: 'analogy',
    title: 'Benzeşim (Analoji)',
    shortTitle: 'Benzeşim',
    description: 'İlk iki şekil arasındaki ilişkiyi üçüncüye uygula.',
    emoji: '🔗',
    accentBg: 'bg-sky-50',
    accentText: 'text-sky-700',
    accentBorder: 'border-sky-200',
  },
  {
    id: 'cubes',
    title: '3B Küp Sayma',
    shortTitle: 'Küp Sayma',
    description: 'Üst üste duran renkli blokları gizli küplerle birlikte say.',
    emoji: '🧊',
    accentBg: 'bg-emerald-50',
    accentText: 'text-emerald-700',
    accentBorder: 'border-emerald-200',
  },
  {
    id: 'folding',
    title: 'Kağıt Katlama & Simetri',
    shortTitle: 'Katlama',
    description: 'Katlanıp delinen kağıt açılınca nasıl görünür?',
    emoji: '✂️',
    accentBg: 'bg-amber-50',
    accentText: 'text-amber-700',
    accentBorder: 'border-amber-200',
  },
  {
    id: 'odd_one_out',
    title: 'Farklı Olanı Bul',
    shortTitle: 'Farklı Olan',
    description: 'Ortak kuralı bozan tek şekli yakala.',
    emoji: '🔍',
    accentBg: 'bg-rose-50',
    accentText: 'text-rose-700',
    accentBorder: 'border-rose-200',
  },
  {
    id: 'memory',
    title: 'Görsel Hafıza',
    shortTitle: 'Hafıza',
    description: 'Tabloyu birkaç saniye izle, gizlenince doğrusunu seç!',
    emoji: '🧠',
    accentBg: 'bg-teal-50',
    accentText: 'text-teal-700',
    accentBorder: 'border-teal-200',
  },
];

const SHAPES: ShapeKind[] = ['circle', 'square', 'triangle', 'diamond', 'star', 'hex'];
const ROTATABLE_SHAPES: ShapeKind[] = ['triangle', 'star'];
const COLORS: ColorKey[] = ['indigo', 'coral', 'emerald', 'amber', 'sky', 'violet'];
const FILLS: FillStyle[] = ['solid', 'outline', 'striped'];
const SIZES: SizeKey[] = ['sm', 'md', 'lg'];
const LABELS = ['A', 'B', 'C', 'D', 'E', 'F'];

const SHAPE_TR: Record<ShapeKind, string> = {
  circle: 'daire',
  square: 'kare',
  triangle: 'üçgen',
  diamond: 'baklava',
  star: 'yıldız',
  hex: 'altıgen',
};

const COLOR_TR: Record<ColorKey, string> = {
  indigo: 'lacivert',
  coral: 'mercan kırmızısı',
  emerald: 'zümrüt yeşili',
  amber: 'sarı',
  sky: 'mavi',
  violet: 'mor',
};

const FILL_TR: Record<FillStyle, string> = {
  solid: 'içi dolu',
  outline: 'içi boş çizgili',
  striped: 'çizgi desenli',
};

function randInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function pick<T>(arr: readonly T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function shuffle<T>(arr: readonly T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function pickDistinct<T>(arr: readonly T[], n: number): T[] {
  return shuffle(arr).slice(0, n);
}

export function choiceCountForGrade(grade: Grade): number {
  if (grade === 1) return 4;
  if (grade === 2) return 5;
  return 6;
}

function visualSig(v: OptionVisual): string {
  return JSON.stringify(v);
}

function makeShape(overrides: Partial<ShapeCell> = {}): ShapeCell {
  return {
    kind: 'shape',
    shape: overrides.shape ?? pick(SHAPES),
    color: overrides.color ?? pick(COLORS),
    fill: overrides.fill ?? 'solid',
    rotation: overrides.rotation ?? 0,
    size: overrides.size ?? 'md',
    count: overrides.count ?? 1,
    innerDot: overrides.innerDot ?? false,
  };
}

function buildOptions(
  correct: OptionVisual,
  distractors: OptionVisual[],
  targetCount: number,
  fallbackGenerator: () => OptionVisual
): { options: QuestionOption[]; correctIndex: number } {
  const seen = new Set<string>([visualSig(correct)]);
  const uniqueDistractors: OptionVisual[] = [];

  for (const d of distractors) {
    const s = visualSig(d);
    if (!seen.has(s)) {
      seen.add(s);
      uniqueDistractors.push(d);
    }
    if (uniqueDistractors.length === targetCount - 1) break;
  }

  let guard = 0;
  while (uniqueDistractors.length < targetCount - 1 && guard < 120) {
    guard++;
    const candidate = fallbackGenerator();
    const s = visualSig(candidate);
    if (!seen.has(s)) {
      seen.add(s);
      uniqueDistractors.push(candidate);
    }
  }

  const all = shuffle([
    { visual: correct, isCorrect: true },
    ...uniqueDistractors.map((v) => ({ visual: v, isCorrect: false })),
  ]);

  const correctIndex = all.findIndex((item) => item.isCorrect);
  const options: QuestionOption[] = all.map((item, idx) => ({
    label: LABELS[idx],
    visual: item.visual,
  }));

  return { options, correctIndex };
}

function mutateShape(base: ShapeCell): ShapeCell {
  const clone: ShapeCell = { ...base };
  const field = pick(['shape', 'color', 'fill', 'count', 'size', 'dot'] as const);
  if (field === 'shape') clone.shape = pick(SHAPES.filter((s) => s !== base.shape));
  if (field === 'color') clone.color = pick(COLORS.filter((c) => c !== base.color));
  if (field === 'fill') clone.fill = pick(FILLS.filter((f) => f !== base.fill));
  if (field === 'count') clone.count = pick(([1, 2, 3] as const).filter((n) => n !== base.count));
  if (field === 'size') clone.size = pick(SIZES.filter((sz) => sz !== base.size));
  if (field === 'dot') clone.innerDot = !base.innerDot;
  return clone;
}

/* ========================= 1. MATRIX GENERATOR ========================= */
function generateMatrix(grade: Grade, id: string): Question {
  const nChoices = choiceCountForGrade(grade);

  if (grade === 1) {
    // 2x2 Matrix: Row defines shape, Column defines color (or vice versa)
    const [s1, s2] = pickDistinct(SHAPES, 2);
    const [c1, c2] = pickDistinct(COLORS, 2);
    const fill: FillStyle = pick(['solid', 'outline']);

    const c00 = makeShape({ shape: s1, color: c1, fill });
    const c01 = makeShape({ shape: s1, color: c2, fill });
    const c10 = makeShape({ shape: s2, color: c1, fill });
    const answer = makeShape({ shape: s2, color: c2, fill });

    const distractors: ShapeCell[] = [
      makeShape({ shape: s1, color: c2, fill }),
      makeShape({ shape: s2, color: c1, fill }),
      makeShape({ shape: s2, color: c2, fill: fill === 'solid' ? 'outline' : 'solid' }),
      makeShape({ shape: pick(SHAPES.filter((s) => s !== s1 && s !== s2)), color: c2, fill }),
    ];

    const { options, correctIndex } = buildOptions(answer, distractors, nChoices, () =>
      mutateShape(answer)
    );

    return {
      id,
      category: 'matrix',
      grade,
      prompt: 'Soru işareti (?) yerine hangi şekil gelmelidir?',
      spokenPrompt: 'Soru işareti yerine hangi şekil gelmelidir? Satırlara ve sütunlara dikkatlice bak.',
      hint: `Üst satırda hep ${SHAPE_TR[s1]} var. Alt satırda ise hep ${SHAPE_TR[s2]} olmalı! Şimdi sağ sütunun rengine bak.`,
      explanation: `Her satır aynı şekilden oluşuyor (alt satır: ${SHAPE_TR[s2]}). Her sütun ise aynı renkte (sağ sütun: ${COLOR_TR[c2]}). Bu yüzden doğru cevap ${COLOR_TR[c2]} ${SHAPE_TR[s2]} (${LABELS[correctIndex]}).`,
      stimulus: { type: 'matrix', size: 2, cells: [c00, c01, c10, null] },
      options,
      correctIndex,
    };
  }

  // Grade 2 & 3: 3x3 Latin-square style Matrix
  const shapes3 = pickDistinct(SHAPES, 3);
  const colors3 = pickDistinct(COLORS, 3);
  const fills3: FillStyle[] = grade === 3 ? ['solid', 'outline', 'striped'] : ['solid', 'solid', 'solid'];

  const cells: Array<ShapeCell | null> = [];
  let answer!: ShapeCell;

  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) {
      const cell = makeShape({
        shape: shapes3[(r + c) % 3],
        color: colors3[(r + 2 * c) % 3],
        fill: grade === 3 ? fills3[(r + c) % 3] : 'solid',
        count: grade === 2 ? ((c + 1) as 1 | 2 | 3) : 1,
      });
      if (r === 2 && c === 2) {
        answer = cell;
        cells.push(null);
      } else {
        cells.push(cell);
      }
    }
  }

  const distractors: ShapeCell[] = [
    { ...answer, color: colors3[0] === answer.color ? colors3[1] : colors3[0] },
    { ...answer, shape: shapes3[0] === answer.shape ? shapes3[1] : shapes3[0] },
    { ...answer, fill: answer.fill === 'solid' ? 'outline' : 'solid' },
    { ...answer, count: answer.count === 3 ? 2 : 3 },
    { ...answer, shape: shapes3[2] === answer.shape ? shapes3[0] : shapes3[2], color: colors3[1] === answer.color ? colors3[2] : colors3[1] },
  ];

  const { options, correctIndex } = buildOptions(answer, distractors, nChoices, () =>
    mutateShape(answer)
  );

  const extraRule =
    grade === 2
      ? 'Ayrıca 1. sütunda 1 adet, 2. sütunda 2 adet, 3. sütunda 3 adet şekil bulunuyor.'
      : `Ayrıca dolgu stili de (${FILL_TR[answer.fill]}) her satır ve sütunda bir kez geçiyor.`;

  return {
    id,
    category: 'matrix',
    grade,
    prompt: '3×3 matristeki kuralı bul! Soru işareti (?) yerine hangisi gelmelidir?',
    spokenPrompt: 'Matristeki kuralı bul. Her satır ve sütunda hangi şekil ve renk eksik?',
    hint: 'Her satırda ve her sütunda 3 farklı şekil ile 3 farklı renk tam birer kez kullanılıyor. Alt satırda eksik olanı bul!',
    explanation: `Her satır ve sütunda her şekil ve renk yalnızca bir kez yer alır. Alt satırda eksik olan şekil ${SHAPE_TR[answer.shape]}, eksik renk ${COLOR_TR[answer.color]}. ${extraRule} Doğru seçenek ${LABELS[correctIndex]}.`,
    stimulus: { type: 'matrix', size: 3, cells },
    options,
    correctIndex,
  };
}

/* ========================= 2. PATTERN GENERATOR ========================= */
function generatePattern(grade: Grade, id: string): Question {
  const nChoices = choiceCountForGrade(grade);

  if (grade === 1) {
    // ABAB or ABC pattern
    const isABC = Math.random() > 0.45;
    const shapes = pickDistinct(SHAPES, isABC ? 3 : 2);
    const colors = pickDistinct(COLORS, isABC ? 3 : 2);
    const unit = shapes.map((s, i) => makeShape({ shape: s, color: colors[i], fill: 'solid' }));
    const seqLen = isABC ? 5 : 4;
    const items: ShapeCell[] = Array.from({ length: seqLen }, (_, i) => unit[i % unit.length]);
    const answer = unit[seqLen % unit.length];

    const distractors = [
      unit[(seqLen + 1) % unit.length],
      makeShape({ shape: answer.shape, color: colors[(colors.indexOf(answer.color) + 1) % colors.length] }),
      makeShape({ shape: shapes[(shapes.indexOf(answer.shape) + 1) % shapes.length], color: answer.color }),
    ];

    const { options, correctIndex } = buildOptions(answer, distractors, nChoices, () =>
      mutateShape(answer)
    );

    return {
      id,
      category: 'pattern',
      grade,
      prompt: 'Örüntüdeki sıradaki şekil hangisi olmalıdır?',
      spokenPrompt: 'Şekiller belli bir sırayla tekrar ediyor. Soru işareti yerine hangisi gelmeli?',
      hint: `Şekiller baştan itibaren ${isABC ? 'üçerli' : 'ikişerli'} grup halinde tekrar ediyor.`,
      explanation: `Örüntü ${isABC ? '3 adımlı' : '2 adımlı'} tekrar kuralına sahip. Sıradaki şekil ${COLOR_TR[answer.color]} ${SHAPE_TR[answer.shape]} (${LABELS[correctIndex]}).`,
      stimulus: { type: 'pattern', items },
      options,
      correctIndex,
    };
  }

  // Grade 2 & 3: Rotation + color cycle (and count/fill for grade 3)
  const shape = pick(ROTATABLE_SHAPES);
  const colors = pickDistinct(COLORS, grade === 3 ? 3 : 2);
  const fills: FillStyle[] = grade === 3 ? ['solid', 'outline'] : ['solid'];
  const startRot = pick([0, 90, 180, 270]);
  const stepRot = 90;

  const buildAt = (i: number): ShapeCell =>
    makeShape({
      shape,
      color: colors[i % colors.length],
      fill: fills[i % fills.length],
      rotation: (startRot + i * stepRot) % 360,
      size: 'lg',
    });

  const items = [0, 1, 2, 3].map(buildAt);
  const answer = buildAt(4);

  const distractors: ShapeCell[] = [
    { ...answer, rotation: (answer.rotation + 90) % 360 },
    { ...answer, rotation: (answer.rotation + 180) % 360 },
    { ...answer, color: colors[1] === answer.color ? colors[0] : colors[1] },
    { ...answer, fill: answer.fill === 'solid' ? 'outline' : 'solid' },
    { ...answer, rotation: (answer.rotation + 270) % 360, color: colors[colors.length - 1] },
  ];

  const { options, correctIndex } = buildOptions(answer, distractors, nChoices, () => ({
    ...answer,
    rotation: pick([0, 90, 180, 270]),
    color: pick(COLORS),
    fill: pick(FILLS),
  }));

  return {
    id,
    category: 'pattern',
    grade,
    prompt: 'Dönme ve renk kuralını takip et! Sıradaki şekil hangisidir?',
    spokenPrompt: 'Şekil her adımda dönüyor ve rengi değişiyor. Sıradaki şekil hangisi?',
    hint: 'Şeklin sivri ucunun her adımda saat yönünde çeyrek tur (90 derece) döndüğünü izle!',
    explanation: `Şekil her adımda saat yönünde 90° dönüyor ve renkler ${colors.length} adımda bir başa dönüyor. Bu nedenle sıradaki şekil ${LABELS[correctIndex]} seçeneğidir.`,
    stimulus: { type: 'pattern', items },
    options,
    correctIndex,
  };
}

/* ========================= 3. ANALOGY GENERATOR ========================= */
function generateAnalogy(grade: Grade, id: string): Question {
  const nChoices = choiceCountForGrade(grade);
  const [s1, s2] = pickDistinct(SHAPES, 2);
  const [c1, c2] = pickDistinct(COLORS, 2);

  type RuleKind = 'fill_flip' | 'count_plus' | 'color_and_dot' | 'rotate_and_fill';
  const availableRules: RuleKind[] =
    grade === 1
      ? ['fill_flip', 'count_plus']
      : grade === 2
        ? ['fill_flip', 'count_plus', 'color_and_dot']
        : ['color_and_dot', 'rotate_and_fill', 'count_plus'];

  const rule = pick(availableRules);
  let a: ShapeCell;
  let b: ShapeCell;
  let c: ShapeCell;
  let answer: ShapeCell;
  let hint: string;
  let explanation: string;

  if (rule === 'fill_flip') {
    a = makeShape({ shape: s1, color: c1, fill: 'solid', size: 'lg' });
    b = makeShape({ shape: s1, color: c1, fill: 'outline', size: 'lg' });
    c = makeShape({ shape: s2, color: c2, fill: 'solid', size: 'lg' });
    answer = makeShape({ shape: s2, color: c2, fill: 'outline', size: 'lg' });
    hint = 'İlk şeklin içi doluyken ikinci şekilde ne değişti? Aynı değişimi üçüncü şekle uygula.';
    explanation = `İlk çiftte içi dolu ${SHAPE_TR[s1]}, içi boş ${SHAPE_TR[s1]} haline gelmiş. Aynı kural ${SHAPE_TR[s2]} için uygulanınca içi boş ${COLOR_TR[c2]} ${SHAPE_TR[s2]} elde edilir.`;
  } else if (rule === 'count_plus') {
    const startCount: 1 | 2 = grade === 1 ? 1 : pick([1, 2]);
    const endCount = (startCount + 1) as 2 | 3;
    a = makeShape({ shape: s1, color: c1, fill: 'solid', count: startCount });
    b = makeShape({ shape: s1, color: c1, fill: 'solid', count: endCount });
    c = makeShape({ shape: s2, color: c2, fill: 'solid', count: startCount });
    answer = makeShape({ shape: s2, color: c2, fill: 'solid', count: endCount });
    hint = 'Şekillerin sayısına dikkat et! Ok işaretinden sonra sayı nasıl değişmiş?';
    explanation = `İlk çiftte şekil sayısı ${startCount}'den ${endCount}'ye çıkmış (1 artmış). Aynı kural uygulanınca ${endCount} adet ${COLOR_TR[c2]} ${SHAPE_TR[s2]} olur.`;
  } else if (rule === 'color_and_dot') {
    a = makeShape({ shape: s1, color: c1, fill: 'outline', innerDot: false, size: 'lg' });
    b = makeShape({ shape: s1, color: c2, fill: 'solid', innerDot: true, size: 'lg' });
    c = makeShape({ shape: s2, color: c1, fill: 'outline', innerDot: false, size: 'lg' });
    answer = makeShape({ shape: s2, color: c2, fill: 'solid', innerDot: true, size: 'lg' });
    hint = 'Hem renk, hem dolgu, hem de ortadaki nokta değişiyor! Üçünü birlikte kontrol et.';
    explanation = `İlk çiftte içi boş ${COLOR_TR[c1]} şekil, ortasında nokta olan içi dolu ${COLOR_TR[c2]} şekle dönüşmüş. Aynı dönüşüm ${SHAPE_TR[s2]} için yapıldığında doğru cevap bulunur.`;
  } else {
    const rotShape1 = 'triangle' as ShapeKind;
    const rotShape2 = 'star' as ShapeKind;
    a = makeShape({ shape: rotShape1, color: c1, fill: 'solid', rotation: 0, size: 'lg' });
    b = makeShape({ shape: rotShape1, color: c1, fill: 'striped', rotation: 180, size: 'lg' });
    c = makeShape({ shape: rotShape2, color: c2, fill: 'solid', rotation: 0, size: 'lg' });
    answer = makeShape({ shape: rotShape2, color: c2, fill: 'striped', rotation: 180, size: 'lg' });
    hint = 'Şekil hem baş aşağı dönmüş hem de içi çizgi desenli olmuş!';
    explanation = `İlk şekil 180° ters çevrilmiş ve dolgusu çizgi desenli yapılmış. Aynı kural ikinci şekle uygulanınca doğru cevap elde edilir.`;
  }

  const distractors: ShapeCell[] = [
    { ...answer, fill: answer.fill === 'solid' ? 'outline' : 'solid' },
    { ...answer, color: c1 === answer.color ? c2 : c1 },
    { ...answer, shape: s1 === answer.shape ? s2 : s1 },
    { ...answer, innerDot: !answer.innerDot },
    { ...answer, count: answer.count === 1 ? 2 : 1 },
  ];

  const { options, correctIndex } = buildOptions(answer, distractors, nChoices, () =>
    mutateShape(answer)
  );

  return {
    id,
    category: 'analogy',
    grade,
    prompt: 'İlk iki şekil arasındaki ilişkiyi bul. Soru işareti (?) yerine hangisi gelmelidir?',
    spokenPrompt: 'Birinci şekil ikinci şekle nasıl dönüşmüş? Aynı dönüşümü alttaki şekle uygula.',
    hint,
    explanation: `${explanation} Doğru seçenek ${LABELS[correctIndex]}.`,
    stimulus: { type: 'analogy', a, b, c },
    options,
    correctIndex,
  };
}

/* ========================= 4. 3D CUBES GENERATOR ========================= */
function generateCubes(grade: Grade, id: string): Question {
  const nChoices = choiceCountForGrade(grade);
  const cubeColor = pick(['sky', 'indigo', 'emerald', 'amber', 'coral'] as ColorKey[]);

  // Build a gravity-valid heightmap (3x3 or 3x4) so back towers are >= front towers (no hidden ambiguity, still teaches spatial counting!)
  const cols = grade === 1 ? 3 : 3;
  const rows = grade === 1 ? 2 : 3;
  const maxH = grade === 1 ? 2 : grade === 2 ? 3 : 4;

  const heights: number[][] = Array.from({ length: rows }, () => Array(cols).fill(0));
  let total = 0;
  const targetMin = grade === 1 ? 4 : grade === 2 ? 7 : 11;
  const targetMax = grade === 1 ? 8 : grade === 2 ? 13 : 18;

  // Generate staircase-like valid towers (back row taller or equal so every column is clearly understandable)
  let tries = 0;
  while ((total < targetMin || total > targetMax) && tries < 60) {
    tries++;
    total = 0;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const backLimit = r === 0 ? maxH : heights[r - 1][c];
        const leftLimit = c === 0 ? maxH : Math.max(heights[r][c - 1], 1);
        const cap = Math.min(maxH, Math.max(backLimit, 1), Math.max(leftLimit, 1));
        const h = r === 0 && c === 0 ? randInt(Math.max(2, maxH - 1), maxH) : randInt(0, cap);
        heights[r][c] = h;
        total += h;
      }
    }
  }

  const blocks: Array<[number, number, number]> = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      for (let z = 0; z < heights[r][c]; z++) {
        blocks.push([c, r, z]);
      }
    }
  }

  const answerVal = blocks.length;
  const answer: OptionVisual = { kind: 'number_badge', value: answerVal };
  const candidateNums = shuffle([-2, -1, 1, 2, 3, -3])
    .map((d) => answerVal + d)
    .filter((v) => v >= 2);

  const distractors: OptionVisual[] = candidateNums.map((v) => ({
    kind: 'number_badge',
    value: v,
  }));

  const { options, correctIndex } = buildOptions(answer, distractors, nChoices, () => ({
    kind: 'number_badge',
    value: Math.max(2, answerVal + randInt(-4, 5)),
  }));

  const layerCounts: number[] = [];
  for (let z = 0; z < maxH; z++) {
    const cnt = blocks.filter((b) => b[2] === z).length;
    if (cnt > 0) layerCounts.push(cnt);
  }

  const layerText = layerCounts.map((c, idx) => `${idx + 1}. katta ${c}`).join(', ');

  return {
    id,
    category: 'cubes',
    grade,
    prompt: 'Bu 3 boyutlu yapıda toplam kaç tane birim küp vardır?',
    spokenPrompt: 'Bu yapıda toplam kaç tane küp var? Yüksek kulelerin altında görünmeyen küpleri de saymayı unutma!',
    hint: 'Önce en alttaki taban katında kaç küp olduğunu, sonra üst katlardakileri tek tek sayıp topla.',
    explanation: `Kat kat sayalım: ${layerText} küp var. Toplam ${layerCounts.join(' + ')} = ${answerVal} küp (${LABELS[correctIndex]}).`,
    stimulus: { type: 'cubes', blocks, cubeColor },
    options,
    correctIndex,
  };
}

/* ========================= 5. PAPER FOLDING GENERATOR ========================= */
function unfoldGrid(
  foldAxis: 'vertical' | 'horizontal' | 'both',
  punches: Array<{ r: number; c: number; hole: 'circle' | 'square' | 'diamond' }>
): Array<Array<'none' | 'circle' | 'square' | 'diamond'>> {
  const g: Array<Array<'none' | 'circle' | 'square' | 'diamond'>> = Array.from({ length: 4 }, () =>
    Array(4).fill('none')
  );
  for (const p of punches) {
    g[p.r][p.c] = p.hole;
    if (foldAxis === 'vertical' || foldAxis === 'both') {
      g[p.r][3 - p.c] = p.hole;
    }
    if (foldAxis === 'horizontal' || foldAxis === 'both') {
      g[3 - p.r][p.c] = p.hole;
    }
    if (foldAxis === 'both') {
      g[3 - p.r][3 - p.c] = p.hole;
    }
  }
  return g;
}

function generateFolding(grade: Grade, id: string): Question {
  const nChoices = choiceCountForGrade(grade);
  const paperColor = pick(['amber', 'sky', 'emerald', 'indigo', 'coral'] as ColorKey[]);
  const foldAxis: 'vertical' | 'horizontal' | 'both' =
    grade === 1 ? pick(['vertical', 'horizontal']) : grade === 2 ? pick(['vertical', 'horizontal', 'both']) : 'both';

  const holeKind = pick(['circle', 'square', 'diamond'] as const);
  const punchCount = grade === 3 ? 2 : 1;

  const validCoords: Array<[number, number]> =
    foldAxis === 'vertical'
      ? [
          [0, 0], [0, 1], [1, 0], [1, 1], [2, 0], [2, 1], [3, 0], [3, 1],
        ]
      : foldAxis === 'horizontal'
        ? [
            [0, 0], [0, 1], [0, 2], [0, 3], [1, 0], [1, 1], [1, 2], [1, 3],
          ]
        : [
            [0, 0], [0, 1], [1, 0], [1, 1],
          ];

  const chosenCoords = pickDistinct(validCoords, punchCount);
  const punches = chosenCoords.map(([r, c]) => ({ r, c, hole: holeKind }));
  const answerGrid = unfoldGrid(foldAxis, punches);

  const answer: FoldingOptionVisual = {
    kind: 'folding_result',
    grid: answerGrid,
    paperColor,
  };

  // Build plausible distractors: wrong fold axis, shifted holes, missing mirror
  const distractors: FoldingOptionVisual[] = [];
  const otherAxes = (['vertical', 'horizontal', 'both'] as const).filter(
    (a) => a !== foldAxis
  );
  for (const ax of otherAxes) {
    distractors.push({ kind: 'folding_result', grid: unfoldGrid(ax, punches), paperColor });
  }
  // No-unfold distractor (common kid mistake)
  const noUnfold: Array<Array<'none' | 'circle' | 'square' | 'diamond'>> = Array.from({ length: 4 }, () =>
    Array(4).fill('none')
  );
  punches.forEach((p) => (noUnfold[p.r][p.c] = p.hole));
  distractors.push({ kind: 'folding_result', grid: noUnfold, paperColor });

  const { options, correctIndex } = buildOptions(answer, distractors, nChoices, () => {
    const randCoords = pickDistinct(validCoords, punchCount);
    const randPunches = randCoords.map(([r, c]) => ({ r, c, hole: holeKind }));
    return {
      kind: 'folding_result',
      grid: unfoldGrid(foldAxis, randPunches),
      paperColor,
    };
  });

  const axisDesc =
    foldAxis === 'vertical'
      ? 'ortadan dikey (sağdan sola) katlandı'
      : foldAxis === 'horizontal'
        ? 'ortadan yatay (alttan üste) katlandı'
        : 'önce yatay sonra dikey olarak dörde katlandı';

  return {
    id,
    category: 'folding',
    grade,
    prompt: 'Katlanıp delinen bu kağıt tamamen açıldığında hangisi oluşur?',
    spokenPrompt: 'Kağıt katlandı ve delindi. Tamamen açıldığında delikler nerede görünür?',
    hint: `Kağıt ${axisDesc}. Kat çizgisini bir ayna gibi düşün; delik diğer tarafa simetrik yansır!`,
    explanation: `Kağıt ${axisDesc} için açıldığında her delik kat çizgisine göre ayna simetrisiyle çoğalır. Doğru görünüm ${LABELS[correctIndex]} seçeneğidir.`,
    stimulus: { type: 'folding', foldAxis, paperColor, punches },
    options,
    correctIndex,
  };
}

/* ========================= 6. ODD ONE OUT GENERATOR ========================= */
function generateOddOneOut(grade: Grade, id: string): Question {
  const nChoices = choiceCountForGrade(grade);
  const rule = pick(
    grade === 1
      ? (['shape', 'color'] as const)
      : grade === 2
        ? (['fill', 'count', 'shape'] as const)
        : (['fill', 'count', 'dot'] as const)
  );

  const commonShape = pick(SHAPES);
  const commonColor = pick(COLORS);
  const commonFill = pick(FILLS);
  const commonCount: 1 | 2 | 3 = pick([1, 2, 3]);

  let oddItem: ShapeCell;
  const normalItems: ShapeCell[] = [];
  let hint = '';
  let explanation = '';

  const distinctColors = pickDistinct(COLORS, nChoices);
  const distinctShapes = pickDistinct(SHAPES, nChoices);

  if (rule === 'shape') {
    const oddShape = pick(SHAPES.filter((s) => s !== commonShape));
    oddItem = makeShape({ shape: oddShape, color: distinctColors[0], fill: 'solid', size: 'lg' });
    for (let i = 1; i < nChoices; i++) {
      normalItems.push(makeShape({ shape: commonShape, color: distinctColors[i], fill: 'solid', size: 'lg' }));
    }
    hint = 'Renkler farklı olabilir ama şekillerin türüne dikkat et!';
    explanation = `Diğer tüm seçenekler ${SHAPE_TR[commonShape]} iken, yalnızca biri ${SHAPE_TR[oddShape]}.`;
  } else if (rule === 'color') {
    const oddColor = pick(COLORS.filter((c) => c !== commonColor));
    oddItem = makeShape({ shape: distinctShapes[0], color: oddColor, fill: 'solid', size: 'lg' });
    for (let i = 1; i < nChoices; i++) {
      normalItems.push(makeShape({ shape: distinctShapes[i], color: commonColor, fill: 'solid', size: 'lg' }));
    }
    hint = 'Şekiller farklı olsa da neredeyse hepsi aynı renkte!';
    explanation = `Diğer tüm seçenekler ${COLOR_TR[commonColor]} iken, yalnızca biri ${COLOR_TR[oddColor]}.`;
  } else if (rule === 'fill') {
    const oddFill = pick(FILLS.filter((f) => f !== commonFill));
    oddItem = makeShape({ shape: distinctShapes[0], color: distinctColors[0], fill: oddFill, size: 'lg' });
    for (let i = 1; i < nChoices; i++) {
      normalItems.push(makeShape({ shape: distinctShapes[i], color: distinctColors[i], fill: commonFill, size: 'lg' }));
    }
    hint = 'Şekillerin iç desenine (dolu, boş veya çizgili olmasına) bak!';
    explanation = `Diğer tüm şekiller ${FILL_TR[commonFill]} iken, yalnızca biri ${FILL_TR[oddFill]}.`;
  } else if (rule === 'count') {
    const oddCount = pick(([1, 2, 3] as const).filter((n) => n !== commonCount));
    oddItem = makeShape({ shape: distinctShapes[0], color: distinctColors[0], count: oddCount });
    for (let i = 1; i < nChoices; i++) {
      normalItems.push(makeShape({ shape: distinctShapes[i], color: distinctColors[i], count: commonCount }));
    }
    hint = 'Her kutunun içinde kaç tane şekil olduğunu say!';
    explanation = `Diğer tüm kutularda ${commonCount} adet şekil varken, yalnızca bir kutuda ${oddCount} adet şekil var.`;
  } else {
    oddItem = makeShape({ shape: distinctShapes[0], color: distinctColors[0], fill: 'solid', innerDot: true, size: 'lg' });
    for (let i = 1; i < nChoices; i++) {
      normalItems.push(makeShape({ shape: distinctShapes[i], color: distinctColors[i], fill: 'solid', innerDot: false, size: 'lg' }));
    }
    hint = 'Şekillerin tam ortasına dikkatlice bak!';
    explanation = 'Diğer tüm şekillerin içi düz iken, yalnızca birinin tam ortasında beyaz nokta bulunuyor.';
  }

  const { options, correctIndex } = buildOptions(oddItem, normalItems, nChoices, () =>
    makeShape({ shape: commonShape, color: pick(COLORS) })
  );

  return {
    id,
    category: 'odd_one_out',
    grade,
    prompt: 'Aşağıdaki şekillerden hangisi diğerlerinden farklıdır?',
    spokenPrompt: 'Aşağıdaki şekillere dikkatlice bak. Kuralı bozan farklı şekil hangisi?',
    hint,
    explanation: `${explanation} Bu yüzden doğru cevap ${LABELS[correctIndex]}.`,
    stimulus: {
      type: 'odd_one_out',
      instructionNote: 'Ortak kuralı bozan tek seçeneği işaretle!',
    },
    options,
    correctIndex,
  };
}

/* ========================= 7. VISUAL MEMORY GENERATOR ========================= */
function generateMemory(grade: Grade, id: string): Question {
  const nChoices = choiceCountForGrade(grade);
  const gridSize: 2 | 3 = grade === 1 ? 2 : 3;
  const totalCells = gridSize * gridSize;
  const durationSec = grade === 1 ? 5 : grade === 2 ? 6 : 5;

  const cells = Array.from({ length: totalCells }, () => ({
    shape: pick(SHAPES),
    color: pick(COLORS),
  }));

  const target: MemoryGridVisual = {
    kind: 'memory_grid',
    size: gridSize,
    cells,
  };

  const makeDistractor = (): MemoryGridVisual => {
    const cloned = cells.map((c) => ({ ...c }));
    const idx = randInt(0, totalCells - 1);
    if (Math.random() > 0.5) {
      cloned[idx].shape = pick(SHAPES.filter((s) => s !== cloned[idx].shape));
    } else {
      cloned[idx].color = pick(COLORS.filter((c) => c !== cloned[idx].color));
    }
    return { kind: 'memory_grid', size: gridSize, cells: cloned };
  };

  const distractors = Array.from({ length: nChoices + 2 }, makeDistractor);
  const { options, correctIndex } = buildOptions(target, distractors, nChoices, makeDistractor);

  return {
    id,
    category: 'memory',
    grade,
    prompt: 'Az önce gördüğün tablo aşağıdakilerden hangisiydi?',
    spokenPrompt: 'Tabloya dikkatlice bak ve aklında tut. Süre bitince aynısını seçeceksin!',
    hint: 'Köşelerdeki şekillerin rengini ve yerini hatırlamaya çalış.',
    explanation: `İlk gösterilen tablonun birebir aynısı ${LABELS[correctIndex]} seçeneğidir. Diğer seçeneklerde en az bir kutudaki şekil veya renk değiştirilmiştir.`,
    stimulus: { type: 'memory', target, durationSec },
    options,
    correctIndex,
  };
}

/* ========================= PUBLIC API ========================= */
let seqCounter = 1;

export function generateQuestion(category: QuestionCategory, grade: Grade): Question {
  const id = `q_${Date.now()}_${seqCounter++}`;
  switch (category) {
    case 'matrix':
      return generateMatrix(grade, id);
    case 'pattern':
      return generatePattern(grade, id);
    case 'analogy':
      return generateAnalogy(grade, id);
    case 'cubes':
      return generateCubes(grade, id);
    case 'folding':
      return generateFolding(grade, id);
    case 'odd_one_out':
      return generateOddOneOut(grade, id);
    case 'memory':
      return generateMemory(grade, id);
  }
}

export function generateExamSet(grade: Grade, count: number): Question[] {
  const categories: QuestionCategory[] = [
    'matrix',
    'pattern',
    'analogy',
    'cubes',
    'folding',
    'odd_one_out',
    'memory',
  ];
  const questions: Question[] = [];
  for (let i = 0; i < count; i++) {
    const cat = categories[i % categories.length];
    questions.push(generateQuestion(cat, grade));
  }
  return shuffle(questions);
}
