// Original SVG illustrations for subject worlds and topic cards (no external images).
import {
  AudioLines, BarChart3, Blocks, BookA, BookOpen, BookType, Brain, Bug, Castle, Component, Crown, Dna, Factory, FileText, Flag, HeartPulse,
  Hash, Headphones, Leaf, ListTree, MessageCircle, Microscope, Mountain, PawPrint, PenLine, Puzzle, Quote, Scroll, Shapes, SpellCheck, Sprout,
  Trees, Trophy, Variable, type LucideIcon,
} from 'lucide-react';
import { categoryColor, worlds, type WorldSlug } from './theme';

export const categoryIcon: Record<string, LucideIcon> = {
  numbers: Hash, algebra: Variable, geometry: Shapes, data: BarChart3, logic: Puzzle, olympiad: Trophy,
  grammar: SpellCheck, vocabulary: BookA, reading: BookOpen, listening: Headphones, writing: PenLine, speaking: MessageCircle, use_of_english: Blocks, phonetics: AudioLines,
  lexis: BookType, morphology: Component, syntax: ListTree, punctuation: Quote, text: FileText,
  ancient: Mountain, medieval: Castle, khanate: Crown, modern: Scroll, soviet: Factory, contemporary: Flag,
  basics: Microscope, cell: Brain, plants: Sprout, animals: PawPrint, ecology: Trees, human: HeartPulse, genetics: Dna, micro: Bug,
};

/** short visual motif for each topic (falls back to the category icon only) */
const MOTIF: Record<string, string> = {
  'm5-nat': '1 2 3', 'm5-ops': '+ − × ÷', 'm5-div': '24 : 6', 'm5-frac': '¾', 'm5-dec': '0,25', 'm5-pct': '%', 'm5-angles': '90°', 'm5-shapes': 'V = a³', 'm5-area': 'S = ab', 'm5-data': 'x̄', 'm5-logic': '?',
  'm6-int': '−3 0 +3', 'm6-rational': 'a/b', 'm6-fracops': '½ + ⅓', 'm6-ratio': 'a : b', 'm6-pct': '25%', 'm6-expr': '3a + 2', 'm6-eq': 'x = ?', 'm6-coord': '(x; y)', 'm6-geom': 'C = 2πr', 'm6-stat': 'Mo Me', 'm6-prob': 'P(A)',
  'm7-expr': '(a + b)', 'm7-eq': 'ax = b', 'm7-ineq': 'x > 2', 'm7-func': 'f(x)', 'm7-graphs': 'y = kx + b', 'm7-poly': '(a+b)²', 'm7-mono': '3a²b', 'm7-geom': 'A — B', 'm7-tri': '△', 'm7-ang': '∠', 'm7-coordp': 'O(0; 0)',
  'm8-algfrac': 'a/(a+1)', 'm8-quadexpr': 'ax² + bx + c', 'm8-root': '√x', 'm8-quadeq': 'D = b² − 4ac', 'm8-funcs': 'y = k/x', 'm8-sys': '{ x + y', 'm8-pyth': 'a² + b² = c²', 'm8-quad': '▱', 'm8-similar': '△ ~ △', 'm8-circle': '⊙', 'm8-stat': 'σ',
  'm9-quadfunc': 'y = x²', 'm9-quadeq': 'x₁ x₂', 'm9-seq': 'a₁ a₂ a₃', 'm9-ap': 'aₙ + d', 'm9-gp': 'bₙ · q', 'm9-trig': 'sin α', 'm9-sim': 'k', 'm9-circle': 'πr²', 'm9-prob': 'P = m/n', 'm9-comb': 'n!', 'm9-olymp': '∞',
  'e5-sounds': 'Aa Bb', 'e5-pos': 'noun · verb', 'e5-nouns': 'cat → cats', 'e5-pron': 'I · me · my', 'e5-adj': 'big · small', 'e5-verbs': 'run!', 'e5-ps': 'she plays', 'e5-pc': '-ing', 'e5-past': '-ed', 'e5-art': 'a · an · the', 'e5-prep': 'in · on · at', 'e5-there': 'there is', 'e5-have': 'have got', 'e5-voc': 'ABC', 'e5-read': '📖', 'e5-listen': '🎧',
  'e6-pos': '-tion -ful', 'e6-presents': 'now / usually', 'e6-pasts': 'when / while', 'e6-future': 'will', 'e6-count': 'much / many', 'e6-someany': 'some · any', 'e6-muchmany': 'a lot of', 'e6-comp': '-er · -est', 'e6-modal': 'can · must', 'e6-adv': 'quickly', 'e6-prep': 'into · across', 'e6-voc': 'Aa', 'e6-read': '📖', 'e6-listen': '🎧', 'e6-write': '✉', 'e6-speak': '💬',
  'e7-pp': 'have done', 'e7-pspp': 'did / have done', 'e7-future': 'going to', 'e7-modal': 'might', 'e7-passive': 'is made', 'e7-cond': 'if …', 'e7-gerinf': 'doing / to do', 'e7-relpron': 'who · which', 'e7-adjadv': 'bored / boring', 'e7-phr': 'give up', 'e7-wf': 'un- · -ness', 'e7-read': 'T / F / NG', 'e7-listen': '🎧', 'e7-write': '✍',
  'e8-tenses': '12 tenses', 'e8-ppc': 'have been doing', 'e8-pastperf': 'had done', 'e8-futcont': 'will be doing', 'e8-pass': 'was built', 'e8-reported': '“…” → said that', 'e8-cond': 'If I were…', 'e8-modal': 'must have', 'e8-relcl': ', which', 'e8-gerinf': 'stop doing', 'e8-phr': 'turn up', 'e8-coll': 'make / do', 'e8-use': 'Use of English',
  'e9-adv': 'tenses', 'e9-ppc': 'had been doing', 'e9-futperf': 'will have done', 'e9-pass': 'It is said…', 'e9-rep': 'advise · deny', 'e9-cond': '0 · 1 · 2 · 3', 'e9-mixed': 'had → would', 'e9-rel': 'in which', 'e9-modalperf': 'should have', 'e9-inv': 'Never have I', 'e9-wf': '-ity · -ous', 'e9-idioms': 'piece of cake', 'e9-syn': '≈ ≠', 'e9-read': 'Aa', 'e9-olymp': '🏆',
  'k5-phon': 'Ә Ө Ү', 'k5-sounds': 'А–Я', 'k5-vowcons': 'а · б', 'k5-syll': 'ба-ла', 'k5-stress': 'бала´', 'k5-lexic': 'сөз', 'k5-syn': 'әдемі = сұлу', 'k5-ant': 'ыстық ↔ суық', 'k5-hom': 'ат · ат', 'k5-wf': 'түбір + жұрнақ', 'k5-noun': 'кім? не?', 'k5-adj': 'қандай?', 'k5-verb': 'не істеді?', 'k5-sent': 'Б + Б', 'k5-punct': '. ? !',
  'k6-struct': 'түбір · жұрнақ', 'k6-wf': 'қос сөз', 'k6-lexic': 'кірме сөз', 'k6-phras': 'тұрақты тіркес', 'k6-noun': 'септік', 'k6-adj': 'шырай', 'k6-num': 'бір · бірінші', 'k6-pron': 'мен · сен', 'k6-verb': 'етістік', 'k6-verbforms': 'есімше', 'k6-adv': 'ертең', 'k6-combo': 'сөз + сөз', 'k6-simple': 'жай сөйлем', 'k6-text': 'мәтін',
  'k7-morph': 'морфема', 'k7-pos': '9 сөз табы', 'k7-verbcat': 'етіс · рай', 'k7-aux': 'шылау', 'k7-syntax': 'синтаксис', 'k7-members': 'Б · Б · А · Т · П', 'k7-simple': 'жайылма', 'k7-complex': 'құрмалас', 'k7-punct': ', — :', 'k7-textstr': 'абзац', 'k7-styles': 'стиль',
  'k8-syntax': 'қиысу', 'k8-combo': 'есімді / етістікті', 'k8-types': 'сөйлем түрлері', 'k8-simple': 'жай сөйлем', 'k8-compl': 'күрделенген', 'k8-homog': 'бірыңғай', 'k8-detached': 'оқшау', 'k8-paren': 'қыстырма', 'k8-punct': '« — »', 'k8-text': 'талдау',
  'k9-complex': 'құрмалас', 'k9-compound': 'салалас', 'k9-subord': 'сабақтас', 'k9-asyn': 'жалғаулықсыз', 'k9-clauses': 'бағыныңқы', 'k9-syntan': 'сызба', 'k9-punct': '; :', 'k9-textstr': 'мәтін', 'k9-styles': 'стиль', 'k9-lang': '🏆',
  'h5-ancient': 'б.з.б. | б.з.', 'h5-stone': 'палеолит', 'h5-bronze': 'қола', 'h5-tribes': 'көшпелі', 'h5-saka': 'VII–III ғғ.', 'h5-huns': 'ғұн', 'h5-culture': 'Тамғалы', 'h5-arch': 'Есік · Берел',
  'h6-states': 'мемлекет', 'h6-wusun': 'Жетісу', 'h6-kangju': 'Сырдария', 'h6-huns': 'Мөде', 'h6-turk': '552', 'h6-wturk': '603', 'h6-tculture': 'Орхон', 'h6-silk': 'Жібек жолы', 'h6-cities': 'Отырар', 'h6-medieval': 'әл-Фараби',
  'h7-mongol': '1219', 'h7-horde': 'Жошы ұлысы', 'h7-akorda': 'Сығанақ', 'h7-mogul': 'Моғолстан', 'h7-abulkhair': '1428', 'h7-khanate': '1465', 'h7-kerey': 'Керей · Жәнібек', 'h7-kasym': 'Қасқа жол', 'h7-culture': 'жырау',
  'h8-khanate': '3 жүз', 'h8-tauke': 'Жеті жарғы', 'h8-dzungar': '1723', 'h8-liber': 'Аңырақай', 'h8-russia': '1731', 'h8-colonial': 'XIX ғ.', 'h8-upr': 'Исатай · Махамбет', 'h8-kenesary': '1837–1847', 'h8-alash': 'Алаш',
  'h9-early': '1920', 'h9-collect': '1931–1933', 'h9-indust': 'Түрксіб', 'h9-ww2': '1941–1945', 'h9-postwar': 'Байқоңыр', 'h9-dec86': '1986', 'h9-indep': '16.12.1991', 'h9-const': '1995', 'h9-modern': 'Астана',
  'b5-intro': '🔬', 'b5-living': '🌱 / 🪨', 'b5-diversity': '🍄 🌿 🦊', 'b5-plants': '🌻', 'b5-animals': '🐾', 'b5-habitats': '🌊 🌳', 'b5-eco': '🏞', 'b5-protect': '🛡',
  'b6-living': '🦠', 'b6-cell': '◉', 'b6-plantcell': '▣', 'b6-animalcell': '◍', 'b6-org': '⬮', 'b6-plantstr': '🌿', 'b6-organs': '🌱', 'b6-photo': 'CO₂ + H₂O', 'b6-micro': '🦠',
  'b7-class': 'Homo sapiens', 'b7-bact': '🦠', 'b7-fungi': '🍄', 'b7-plants': '🌲', 'b7-animals': '🦁', 'b7-human': '🧍', 'b7-nutr': '🥗', 'b7-digest': '🍽', 'b7-resp': 'O₂', 'b7-circ': '❤', 'b7-eco': '🌍',
  'b8-anat': '🧍', 'b8-skel': '🦴', 'b8-muscle': '💪', 'b8-digest': '🫃', 'b8-resp': '🫁', 'b8-circ': '🫀', 'b8-nerv': '🧠', 'b8-senses': '👁 👂', 'b8-repro': '🧬', 'b8-health': '🏃',
  'b9-cellbio': 'mitosis', 'b9-gen': 'Aa', 'b9-dna': 'A–T G–C', 'b9-hered': 'AA × aa', 'b9-var': 'mutation', 'b9-evo': 'Darwin', 'b9-ecol': '🐺 🐇', 'b9-ecosys': '♻', 'b9-food': '🌿 → 🐇 → 🦊', 'b9-biodiv': '🦋', 'b9-env': 'Арал',
};

const hash = (s: string) => [...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);

/** Illustration for a topic card: subject gradient, a category icon on a 3D-style tile and a motif. */
export function TopicArt({ code, category, subject, className = 'h-32' }: { code?: string | null; category?: string | null; subject: WorldSlug; className?: string }) {
  const w = worlds[subject];
  const col = categoryColor[category ?? ''] ?? w.c[0];
  const Icon = categoryIcon[category ?? ''] ?? Shapes;
  const h = hash(code ?? category ?? subject);
  const motif = code ? MOTIF[code] : undefined;
  const rot = (h % 30) - 15;
  const blobs = [0, 1, 2].map((i) => ({ x: ((h >>> (i * 4)) % 100), y: ((h >>> (i * 5 + 2)) % 100), r: 18 + ((h >>> (i * 3)) % 26) }));
  return (
    <div className={`relative overflow-hidden ${className}`} style={{ background: `linear-gradient(135deg, ${col}26 0%, ${w.c[3]} 55%, ${w.c[1]}30 100%)` }} aria-hidden>
      <svg className="absolute inset-0 h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="none">
        {blobs.map((b, i) => <circle key={i} cx={b.x} cy={b.y} r={b.r} fill={i === 0 ? col : i === 1 ? w.c[1] : w.c[2]} opacity={0.13} />)}
        {subject === 'kazakh' && <path d="M0 92 q8 -10 16 0 t16 0 t16 0 t16 0 t16 0 t16 0 t16 0" stroke={w.c[1]} strokeWidth="1.4" fill="none" opacity=".55" />}
        {subject === 'history' && <path d="M0 88 L18 70 L30 80 L48 58 L62 76 L78 64 L100 84 L100 100 L0 100 Z" fill={w.c[1]} opacity=".12" />}
        {subject === 'math' && <g stroke={w.c[0]} strokeWidth=".4" opacity=".25">{[20, 40, 60, 80].map((v) => <line key={v} x1={v} y1="0" x2={v} y2="100" />)}{[25, 50, 75].map((v) => <line key={v} x1="0" y1={v} x2="100" y2={v} />)}</g>}
        {subject === 'biology' && <g fill="none" stroke={w.c[0]} strokeWidth=".8" opacity=".35"><path d="M70 0 C 85 20, 55 30, 70 50 S 85 80, 70 100" /><path d="M80 0 C 65 20, 95 30, 80 50 S 65 80, 80 100" /></g>}
        {subject === 'english' && <g fill={w.c[2]} opacity=".18"><rect x="6" y="10" width="22" height="14" rx="5" /><path d="M10 24 l3 6 l4 -6 Z" /></g>}
      </svg>
      {/* 3D-style tile */}
      <div className="absolute left-4 top-1/2 -translate-y-1/2" style={{ transform: `translateY(-50%) rotate(${rot / 3}deg)` }}>
        <div className="relative h-16 w-16">
          <div className="absolute inset-0 translate-x-1.5 translate-y-1.5 rounded-2xl" style={{ background: col, opacity: 0.35 }} />
          <div className="absolute inset-0 flex items-center justify-center rounded-2xl text-white shadow-lg" style={{ background: `linear-gradient(145deg, ${col}, ${w.c[0]})` }}>
            <Icon className="h-8 w-8 drop-shadow" />
          </div>
        </div>
      </div>
      {motif && (
        <div className="absolute right-3 top-1/2 max-w-[58%] -translate-y-1/2 text-right">
          <span className="inline-block rounded-xl bg-white/80 px-2.5 py-1 font-black leading-tight text-ink shadow-sm backdrop-blur" style={{ fontSize: motif.length > 14 ? 13 : motif.length > 8 ? 16 : 22, transform: `rotate(${rot / 4}deg)` }}>{motif}</span>
        </div>
      )}
    </div>
  );
}

// ------------------------------------------------------------------- hero scenes (one per world)
function Iso({ x, y, s, top, left, right }: { x: number; y: number; s: number; top: string; left: string; right: string }) {
  const h = s * 0.58;
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d={`M0 ${-h} L${s} 0 L0 ${h} L${-s} 0 Z`} fill={top} />
      <path d={`M${-s} 0 L0 ${h} L0 ${h + s * 1.15} L${-s} ${s * 1.15} Z`} fill={left} />
      <path d={`M${s} 0 L0 ${h} L0 ${h + s * 1.15} L${s} ${s * 1.15} Z`} fill={right} />
    </g>
  );
}

export function HeroScene({ slug }: { slug: WorldSlug }) {
  const w = worlds[slug];
  const common = 'h-full w-full';
  if (slug === 'math') return (
    <svg viewBox="0 0 400 300" className={common} aria-hidden>
      <defs><radialGradient id="msph" cx="35%" cy="30%"><stop offset="0" stopColor="#fff" /><stop offset=".35" stopColor="#FFD08A" /><stop offset="1" stopColor="#E8932A" /></radialGradient>
        <linearGradient id="mcone" x1="0" x2="1"><stop offset="0" stopColor="#A9DBFF" /><stop offset="1" stopColor="#3E9BE0" /></linearGradient></defs>
      <g className="float-slow"><Iso x={150} y={150} s={58} top="#B9A8F5" left="#5B3FC4" right="#7558DB" /></g>
      <circle cx="292" cy="96" r="44" fill="url(#msph)" className="float-slow" style={{ animationDelay: '-2s' }} />
      <g className="float-slow" style={{ animationDelay: '-4s' }}><path d="M300 170 L345 260 L255 260 Z" fill="url(#mcone)" /><ellipse cx="300" cy="260" rx="45" ry="10" fill="#2E7FC0" /></g>
      <text x="40" y="70" fontSize="40" fontWeight="900" fill="#fff" opacity=".9">π</text>
      <text x="62" y="250" fontSize="30" fontWeight="900" fill="#FFD08A">x²</text>
      <text x="215" y="40" fontSize="24" fontWeight="900" fill="#fff" opacity=".8">∑</text>
      <polyline points="20,200 60,180 90,190 130,140" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" opacity=".7" />
      <text x="350" y="205" fontSize="22" fontWeight="900" fill="#fff" opacity=".85">%</text>
    </svg>
  );
  if (slug === 'english') return (
    <svg viewBox="0 0 400 300" className={common} aria-hidden>
      <g className="float-slow"><path d="M90 210 Q150 185 200 210 L200 110 Q150 85 90 110 Z" fill="#fff" /><path d="M310 210 Q250 185 200 210 L200 110 Q250 85 310 110 Z" fill="#F3EFFF" />
        <path d="M200 110 L200 210" stroke="#C9BDF5" strokeWidth="3" />{[0, 1, 2, 3].map((i) => <line key={i} x1="110" y1={125 + i * 18} x2="185" y2={120 + i * 18} stroke="#C9BDF5" strokeWidth="4" strokeLinecap="round" />)}
        {[0, 1, 2, 3].map((i) => <line key={'r' + i} x1="215" y1={120 + i * 18} x2="290" y2={125 + i * 18} stroke="#FFC3CD" strokeWidth="4" strokeLinecap="round" />)}</g>
      <g className="float-slow" style={{ animationDelay: '-2s' }}><rect x="40" y="30" width="120" height="56" rx="20" fill="#FF8295" /><path d="M70 86 l-8 18 l26 -18 Z" fill="#FF8295" /><text x="100" y="66" textAnchor="middle" fontSize="24" fontWeight="900" fill="#fff">Hello!</text></g>
      <g className="float-slow" style={{ animationDelay: '-4s' }}><rect x="250" y="20" width="120" height="56" rx="20" fill="#FFB84D" /><path d="M330 76 l8 18 l-26 -18 Z" fill="#FFB84D" /><text x="310" y="56" textAnchor="middle" fontSize="22" fontWeight="900" fill="#fff">How are you?</text></g>
      {['A', 'B', 'C'].map((l, i) => <g key={l} className="float-slow" style={{ animationDelay: `${-i}s` }}><rect x={40 + i * 46} y={232} width="40" height="40" rx="10" fill={[w.c[1], '#48C9B0', '#FF8295'][i]} /><text x={60 + i * 46} y={260} textAnchor="middle" fontSize="24" fontWeight="900" fill="#fff">{l}</text></g>)}
      <path d="M300 250 a26 26 0 0 1 52 0" fill="none" stroke="#fff" strokeWidth="7" /><rect x="292" y="244" width="16" height="26" rx="6" fill="#fff" /><rect x="344" y="244" width="16" height="26" rx="6" fill="#fff" />
    </svg>
  );
  if (slug === 'kazakh') return (
    <svg viewBox="0 0 400 300" className={common} aria-hidden>
      <g transform="translate(200 150)" className="float-slow">
        <circle r="92" fill="none" stroke="#F6D58A" strokeWidth="10" />
        {Array.from({ length: 8 }, (_, i) => <line key={i} x1="0" y1="0" x2={92 * Math.cos((i * Math.PI) / 4)} y2={92 * Math.sin((i * Math.PI) / 4)} stroke="#F6D58A" strokeWidth="6" />)}
        <circle r="22" fill="#F6D58A" /><circle r="12" fill="#12857B" />
      </g>
      {/* қошқар мүйіз ornament */}
      {[[60, 60], [340, 60], [60, 245], [340, 245]].map(([x, y], i) => (
        <path key={i} transform={`translate(${x} ${y}) scale(${i % 2 ? -1 : 1} 1)`} d="M0 0 C -18 -2, -22 -22, -8 -26 C 4 -30, 10 -16, 0 -12 M0 0 C 18 -2, 22 -22, 8 -26 C -4 -30, -10 -16, 0 -12 M0 0 L0 22" fill="none" stroke="#FFE7AE" strokeWidth="4" strokeLinecap="round" />
      ))}
      {['Ә', 'Ғ', 'Қ', 'Ң', 'Ө', 'Ұ', 'Ү', 'І'].map((l, i) => (
        <text key={l} x={200 + 150 * Math.cos((i * Math.PI) / 4 + 0.4)} y={160 + 115 * Math.sin((i * Math.PI) / 4 + 0.4)} textAnchor="middle" fontSize="26" fontWeight="900" fill="#fff" opacity=".9">{l}</text>
      ))}
    </svg>
  );
  if (slug === 'history') return (
    <svg viewBox="0 0 400 300" className={common} aria-hidden>
      <circle cx="310" cy="70" r="34" fill="#F6C766" opacity=".95" />
      <path d="M0 210 L70 150 L120 185 L190 120 L260 180 L320 140 L400 200 L400 300 L0 300 Z" fill="#14214A" opacity=".55" />
      <path d="M0 240 Q100 215 200 235 T400 230 L400 300 L0 300 Z" fill="#D49A2A" opacity=".85" />
      {/* yurt */}
      <g transform="translate(110 238)"><path d="M-40 0 L-40 -24 Q0 -58 40 -24 L40 0 Z" fill="#FFF3DA" /><path d="M-40 -24 Q0 -58 40 -24" fill="none" stroke="#B5793A" strokeWidth="3" /><rect x="-8" y="-20" width="16" height="20" fill="#B5793A" /></g>
      {/* scroll + timeline */}
      <g className="float-slow"><rect x="210" y="40" width="80" height="54" rx="6" fill="#FFF3DA" /><rect x="204" y="36" width="10" height="62" rx="5" fill="#D49A2A" /><rect x="286" y="36" width="10" height="62" rx="5" fill="#D49A2A" />
        {[0, 1, 2].map((i) => <line key={i} x1="222" y1={54 + i * 12} x2="278" y2={54 + i * 12} stroke="#B5793A" strokeWidth="3" strokeLinecap="round" />)}</g>
      <line x1="30" y1="285" x2="370" y2="285" stroke="#fff" strokeWidth="3" opacity=".8" />
      {['552', '1465', '1731', '1991'].map((y, i) => <g key={y}><circle cx={60 + i * 95} cy="285" r="7" fill="#fff" /><text x={60 + i * 95} y="272" textAnchor="middle" fontSize="15" fontWeight="900" fill="#fff">{y}</text></g>)}
    </svg>
  );
  return (
    <svg viewBox="0 0 400 300" className={common} aria-hidden>
      <defs><radialGradient id="bcell" cx="40%" cy="35%"><stop offset="0" stopColor="#fff" /><stop offset=".5" stopColor="#BFF3E2" /><stop offset="1" stopColor="#48C9B0" /></radialGradient></defs>
      <g className="float-slow"><ellipse cx="180" cy="150" rx="110" ry="90" fill="url(#bcell)" opacity=".95" /><circle cx="170" cy="145" r="34" fill="#7558DB" opacity=".85" /><circle cx="178" cy="138" r="11" fill="#3A2A8C" />
        <ellipse cx="240" cy="110" rx="20" ry="10" fill="#FF8295" transform="rotate(30 240 110)" /><ellipse cx="120" cy="195" rx="18" ry="9" fill="#FF8295" transform="rotate(-20 120 195)" />
        <path d="M220 190 q10 -12 20 0 q10 12 20 0" stroke="#FFB84D" strokeWidth="6" fill="none" strokeLinecap="round" />
        {Array.from({ length: 14 }, (_, i) => <circle key={i} cx={120 + ((i * 47) % 130)} cy={100 + ((i * 31) % 100)} r="3" fill="#292640" opacity=".6" />)}</g>
      <g className="float-slow" style={{ animationDelay: '-3s' }} transform="translate(330 40)">
        {Array.from({ length: 9 }, (_, i) => { const y = i * 24; const dx = Math.sin(i * 0.9) * 22; return <g key={i}><line x1={-dx} y1={y} x2={dx} y2={y} stroke={i % 2 ? '#FFB84D' : '#FF8295'} strokeWidth="5" strokeLinecap="round" /><circle cx={-dx} cy={y} r="5" fill="#fff" /><circle cx={dx} cy={y} r="5" fill="#fff" /></g>; })}
      </g>
      <path d="M40 270 C 60 220, 110 220, 120 260 C 90 250, 60 255, 40 270 Z" fill="#2FB58C" /><path d="M40 270 C 50 240, 70 232, 90 232" stroke="#12906B" strokeWidth="3" fill="none" />
    </svg>
  );
}

export function SubjectGlyph({ slug, className = 'h-8 w-8' }: { slug: WorldSlug; className?: string }) {
  const I = { math: Shapes, english: MessageCircle, kazakh: BookType, history: Crown, biology: Leaf }[slug];
  return <I className={className} aria-hidden />;
}
