import { useMemo, useRef, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import clsx from 'clsx';
import * as THREE from 'three';
import { ArrowLeft, Box, Grid3x3 } from 'lucide-react';
import { LabViewer, triText } from './LabViewer';
import { bioLabs, mathTools, type BioLabId } from './registry';
import { animalCellParts, buildAnimalCell, buildPlantCell, plantCellParts } from './bioCells';
import { brainParts, buildBrain, buildHeart, buildSkeleton, heartParts, skeletonParts } from './bioHuman';
import { bodyParts, bodySystems, buildBody, buildEcosystem, buildPlant, ecoLinks, ecoOrganisms, plantParts, type BodySystem } from './bioWorld';
import { buildShape, shapes, type ShapeId } from './mathShapes';
import type { LabController } from './engine';

const useBase = () => (useLocation().pathname.startsWith('/app') ? '/app/labs' : '/labs');

function LabHeader({ title, text, color, emoji, back }: { title: string; text: string; color: string; emoji: string; back: string }) {
  const { t } = useTranslation();
  return (
    <div className="relative overflow-hidden rounded-4xl p-6 text-white shadow-soft sm:p-8" style={{ background: `linear-gradient(135deg, ${color} 0%, #7558DB 120%)` }}>
      <div className="pointer-events-none absolute -right-6 -top-6 select-none text-[9rem] leading-none opacity-20" aria-hidden>{emoji}</div>
      <Link to={back} className="inline-flex items-center gap-1 text-sm font-bold text-white/90 hover:text-white"><ArrowLeft className="h-4 w-4" />{t('labs.allLabs')}</Link>
      <h1 className="mt-2 text-3xl font-black sm:text-4xl">{title}</h1>
      <p className="mt-1 max-w-2xl text-white/90">{text}</p>
    </div>
  );
}

// ================================================================= hub
export function LabsHub() {
  const { t, i18n } = useTranslation();
  const base = useBase();
  const lang = i18n.language;
  const Card = ({ to, color, emoji, title, text, grades }: { to: string; color: string; emoji: string; title: string; text: string; grades: number[] }) => (
    <Link to={to} className="card-lift group relative flex flex-col overflow-hidden rounded-3xl bg-white shadow-soft">
      <div className="relative flex h-32 items-center justify-center overflow-hidden" style={{ background: `radial-gradient(circle at 30% 30%, #fff 0%, ${color}55 60%, ${color} 130%)` }}>
        <span className="text-6xl drop-shadow-md transition-transform duration-300 group-hover:scale-110" aria-hidden>{emoji}</span>
        <span className="absolute right-3 top-3 rounded-full bg-white/85 px-2 py-0.5 text-xs font-black text-ink">3D</span>
      </div>
      <div className="flex flex-1 flex-col p-4">
        <h3 className="text-lg font-black">{title}</h3>
        <p className="mt-1 flex-1 text-sm text-ink-soft">{text}</p>
        <p className="mt-3 text-xs font-bold text-ink-soft">{t('labs.grades', { g: grades.join(', ') })}</p>
      </div>
    </Link>
  );
  return (
    <div className="space-y-8">
      <div className="relative overflow-hidden rounded-4xl bg-gradient-to-br from-[#48C9B0] via-[#62B9F4] to-[#7558DB] p-6 text-white shadow-soft sm:p-10">
        <p className="text-sm font-black uppercase tracking-widest text-white/80">IT OLYMP LABS</p>
        <h1 className="text-3xl font-black sm:text-5xl">{t('labs.hubTitle')}</h1>
        <p className="mt-2 max-w-2xl text-white/90">{t('labs.hubText')}</p>
      </div>
      <section>
        <h2 className="mb-3 flex items-center gap-2 text-2xl font-black"><span aria-hidden>🔬</span> BIOLAB 3D</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {bioLabs.map((l) => <Card key={l.id} to={`${base}/bio/${l.id}`} color={l.color} emoji={l.emoji} title={triText(l.title, lang)} text={triText(l.text, lang)} grades={l.grades} />)}
        </div>
      </section>
      <section>
        <h2 className="mb-3 flex items-center gap-2 text-2xl font-black"><span aria-hidden>📐</span> MATH LAB</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {mathTools.map((l) => <Card key={l.id} to={`${base}/math/${l.id}`} color={l.color} emoji={l.emoji} title={triText(l.title, lang)} text={triText(l.text, lang)} grades={l.grades} />)}
        </div>
      </section>
    </div>
  );
}

// ================================================================= biology
export function BioLabPage() {
  const { id } = useParams();
  const { t, i18n } = useTranslation();
  const lang = i18n.language;
  const base = useBase();
  const info = bioLabs.find((l) => l.id === id);
  if (!info) return <p className="p-6">{t('quiz.notFound')}</p>;
  return (
    <div className="space-y-5">
      <LabHeader title={triText(info.title, lang)} text={triText(info.text, lang)} color={info.color} emoji={info.emoji} back={base} />
      <BioModel id={info.id} color={info.color} />
      <nav aria-label={t('labs.otherLabs')} className="flex flex-wrap gap-2">
        {bioLabs.filter((l) => l.id !== info.id).map((l) => (
          <Link key={l.id} to={`${base}/bio/${l.id}`} className="rounded-2xl bg-white px-3 py-2 text-sm font-bold shadow-soft hover:bg-brand-light"><span aria-hidden>{l.emoji}</span> {triText(l.title, lang)}</Link>
        ))}
      </nav>
    </div>
  );
}

export function BioModel({ id, color, compact }: { id: BioLabId; color: string; compact?: boolean }) {
  const { t, i18n } = useTranslation();
  const lang = i18n.language;
  const [flow, setFlow] = useState(true);
  const [on, setOn] = useState<Record<BodySystem, boolean>>({ digestive: true, respiratory: true, circulatory: true, nervous: true });
  const [eco, setEco] = useState<string | null>(null);
  const labRef = useRef<LabController | null>(null);
  const h = compact ? 'h-[340px]' : undefined;
  const chip = (active: boolean, _c?: string) => clsx('rounded-full px-3 py-1.5 text-xs font-black shadow-soft transition', active ? 'text-white' : 'bg-white/90 text-ink');

  switch (id) {
    case 'animal-cell': return <LabViewer key={id} parts={animalCellParts} build={buildAnimalCell} camera={[0, 1.5, 6.5]} accent={color} height={h} showList={!compact} />;
    case 'plant-cell': return <LabViewer key={id} parts={plantCellParts} build={buildPlantCell} camera={[1, 2, 7]} accent={color} height={h} showList={!compact} />;
    case 'heart': return (
      <LabViewer key={id} parts={heartParts} build={() => buildHeart(flow)} deps={[flow]} camera={[0, 0.6, 5.2]} target={[0, 0.3, 0]} accent={color} height={h} showList={!compact}
        extra={<button onClick={() => setFlow(!flow)} className={chip(flow, color)} style={flow ? { background: color } : undefined} aria-pressed={flow}>{t('labs.bloodFlow')}</button>}
        panelTop={<div className="flex gap-3 rounded-3xl bg-white p-4 text-sm shadow-soft"><span className="mt-1 h-3 w-3 shrink-0 rounded-full bg-[#4A6FD8]" /><span>{t('labs.venous')}</span><span className="mt-1 h-3 w-3 shrink-0 rounded-full bg-[#D94557]" /><span>{t('labs.arterial')}</span></div>} />
    );
    case 'skeleton': return <LabViewer key={id} parts={skeletonParts} build={buildSkeleton} camera={[0, 0.9, 5.6]} target={[0, 0.6, 0]} accent={color} height={h} showList={!compact} />;
    case 'brain': return <LabViewer key={id} parts={brainParts} build={buildBrain} camera={[3.2, 1.6, 3.6]} accent={color} height={h} showList={!compact} />;
    case 'body': {
      const parts = bodyParts.filter((p) => on[p.system]);
      return (
        <LabViewer key={id} parts={parts} build={buildBody} camera={[0, 1, 7.5]} target={[0, 0.9, 0]} accent={color} height={h} showList={!compact}
          extra={bodySystems.map((s) => (
            <button key={s.id} aria-pressed={on[s.id]} className={chip(on[s.id], s.color)} style={on[s.id] ? { background: s.color } : undefined}
              onClick={() => setOn((o) => {
                const next = { ...o, [s.id]: !o[s.id] };
                const sys = (labRef.current?.built as unknown as { systems?: Record<BodySystem, THREE.Group> })?.systems;
                if (sys) sys[s.id].visible = next[s.id];
                return next;
              })}>{triText(s.name, lang)}</button>
          ))}
          labRef={labRef} />
      );
    }
    case 'plant': return <LabViewer key={id} parts={plantParts} build={buildPlant} camera={[2.5, 1.6, 5]} target={[0, 0.5, 0]} accent={color} height={h} showList={!compact} />;
    case 'ecosystem': {
      const sel = ecoOrganisms.find((o) => o.id === eco);
      const name = (oid: string) => triText(ecoOrganisms.find((o) => o.id === oid)!.name, lang);
      const eats = sel ? ecoLinks.filter(([, e]) => e === sel.id).map(([f]) => name(f)) : [];
      const eatenBy = sel ? ecoLinks.filter(([f]) => f === sel.id).map(([, e]) => name(e)) : [];
      return (
        <LabViewer key={id} parts={ecoOrganisms} build={buildEcosystem} camera={[0, 4.2, 6.2]} accent={color} height={h} showList={!compact} autoRotate={false}
          onSelect={(oid, lab) => {
            setEco(oid);
            const b = lab.built as unknown as ReturnType<typeof buildEcosystem>;
            b.arrows.clear();
            if (!oid) return;
            for (const [f, e] of ecoLinks) {
              if (f !== oid && e !== oid) continue;
              const a = b.anchor[f].clone(), z = b.anchor[e].clone();
              const dir = z.clone().sub(a); const len = dir.length();
              b.arrows.add(new THREE.ArrowHelper(dir.normalize(), a, len, f === oid ? '#FF4D5E' : '#3DBB7A', 0.3, 0.18));
            }
          }}
          panelTop={sel ? (
            <div className="space-y-2 rounded-3xl bg-white p-4 text-sm shadow-soft">
              <p className="font-black">{t(`labs.roles.${sel.role}`)}</p>
              {eats.length > 0 && <p><span className="font-bold text-[#3DBB7A]">{t('labs.eats')}:</span> {eats.join(', ')}</p>}
              {eatenBy.length > 0 && <p><span className="font-bold text-[#FF4D5E]">{t('labs.eatenBy')}:</span> {eatenBy.join(', ')}</p>}
              {sel.role === 'producer' && <p className="text-ink-soft">{t('labs.sunEnergy')}</p>}
            </div>
          ) : <div className="rounded-3xl bg-white p-4 text-sm shadow-soft">{t('labs.ecoHint')}</div>} />
      );
    }
  }
}

// ================================================================= mathematics
export function MathLabPage() {
  const { tool } = useParams();
  const { t, i18n } = useTranslation();
  const lang = i18n.language;
  const base = useBase();
  const info = mathTools.find((l) => l.id === tool);
  if (!info) return <p className="p-6">{t('quiz.notFound')}</p>;
  return (
    <div className="space-y-5">
      <LabHeader title={triText(info.title, lang)} text={triText(info.text, lang)} color={info.color} emoji={info.emoji} back={base} />
      {info.id === 'geometry' && <GeometryExplorer />}
      {info.id === 'fractions' && <FractionVisualizer />}
      {info.id === 'graphs' && <GraphExplorer />}
      <nav className="flex flex-wrap gap-2">
        {mathTools.filter((l) => l.id !== info.id).map((l) => (
          <Link key={l.id} to={`${base}/math/${l.id}`} className="rounded-2xl bg-white px-3 py-2 text-sm font-bold shadow-soft hover:bg-brand-light"><span aria-hidden>{l.emoji}</span> {triText(l.title, lang)}</Link>
        ))}
      </nav>
    </div>
  );
}

const fmt = (n: number) => (Math.abs(n - Math.round(n)) < 1e-9 ? String(Math.round(n)) : n.toFixed(2));

export function GeometryExplorer({ compact }: { compact?: boolean }) {
  const { t, i18n } = useTranslation();
  const lang = i18n.language;
  const [id, setId] = useState<ShapeId>('cube');
  const def = shapes.find((s) => s.id === id)!;
  const [vals, setVals] = useState<Record<string, number>>({});
  const [wire, setWire] = useState(false);
  const p = Object.fromEntries(def.params.map((x) => [x.id, vals[`${id}.${x.id}`] ?? x.def]));
  const key = JSON.stringify(p) + wire + id;
  const panel = (
    <div className="space-y-3 rounded-3xl bg-white p-4 shadow-soft">
      <div className="flex flex-wrap gap-1.5">
        {shapes.map((s) => (
          <button key={s.id} onClick={() => setId(s.id)} aria-pressed={id === s.id}
            className={clsx('rounded-xl px-3 py-1.5 text-sm font-bold', id === s.id ? 'bg-brand text-white' : 'bg-brand-light text-brand-dark')}>{triText(s.name, lang)}</button>
        ))}
      </div>
      {def.params.map((x) => (
        <label key={x.id} className="block">
          <span className="flex justify-between text-sm font-bold"><span>{triText(x.label, lang)}</span><span>{fmt(p[x.id])}</span></span>
          <input type="range" min={x.min} max={x.max} step={0.5} value={p[x.id]} className="w-full accent-[#7558DB]"
            onChange={(e) => setVals({ ...vals, [`${id}.${x.id}`]: Number(e.target.value) })} />
        </label>
      ))}
      <button onClick={() => setWire(!wire)} aria-pressed={wire} className="flex items-center gap-2 text-sm font-bold text-brand">{wire ? <Box className="h-4 w-4" /> : <Grid3x3 className="h-4 w-4" />}{t(wire ? 'labs.solid' : 'labs.wireframe')}</button>
      <div className="grid grid-cols-2 gap-2">
        <div className="rounded-2xl bg-brand-light p-3"><p className="text-xs font-bold text-brand-dark">{t('labs.volume')}</p><p className="font-mono text-sm">{def.vText}</p><p className="text-xl font-black">{fmt(def.volume(p))}</p></div>
        <div className="rounded-2xl bg-sun/20 p-3"><p className="text-xs font-bold text-[#a8691a]">{t('labs.area')}</p><p className="font-mono text-sm">{def.sText}</p><p className="text-xl font-black">{fmt(def.area(p))}</p></div>
      </div>
      <p className="text-sm text-ink-soft">{triText(def.facts, lang)}</p>
      {['sphere', 'cylinder', 'cone'].includes(id) && <p className="text-xs text-ink-soft">π ≈ 3.14</p>}
    </div>
  );
  const parts = useMemo(() => [{ id: 'solid', name: def.name, info: def.facts, color: '#7558DB' }], [def]);
  return (
    <div className={clsx('grid gap-4', !compact && 'lg:grid-cols-[1fr_340px]')}>
      <LabViewer key={key} parts={parts} build={() => buildShape(id, p, wire)} camera={[5, 4, 7]} accent="#7558DB" showList={false} height={compact ? 'h-[320px]' : undefined} />
      {panel}
    </div>
  );
}

function gcd(a: number, b: number): number { return b ? gcd(b, a % b) : Math.abs(a); }

function Pie({ n, d, color }: { n: number; d: number; color: string }) {
  const r = 70, c = 80;
  const whole = Math.floor(n / d), rest = n % d;
  const pies = [...Array(whole).fill(d), ...(rest ? [rest] : []), ...(n === 0 ? [0] : [])];
  return (
    <div className="flex flex-wrap justify-center gap-2">
      {pies.slice(0, 4).map((k, idx) => (
        <svg key={idx} viewBox="0 0 160 160" className="h-36 w-36" role="img" aria-label={`${k}/${d}`}>
          {Array.from({ length: d }, (_, i) => {
            const a0 = (i / d) * Math.PI * 2 - Math.PI / 2, a1 = ((i + 1) / d) * Math.PI * 2 - Math.PI / 2;
            const large = a1 - a0 > Math.PI ? 1 : 0;
            const path = d === 1 ? `M ${c} ${c - r} A ${r} ${r} 0 1 1 ${c - 0.01} ${c - r} Z` : `M ${c} ${c} L ${c + r * Math.cos(a0)} ${c + r * Math.sin(a0)} A ${r} ${r} 0 ${large} 1 ${c + r * Math.cos(a1)} ${c + r * Math.sin(a1)} Z`;
            return <path key={i} d={path} fill={i < k ? color : '#F1EEFC'} stroke="#fff" strokeWidth="3" />;
          })}
        </svg>
      ))}
    </div>
  );
}

export function FractionVisualizer() {
  const { t } = useTranslation();
  const [a, setA] = useState({ n: 1, d: 2 });
  const [b, setB] = useState({ n: 1, d: 3 });
  const cmp = a.n * b.d - b.n * a.d;
  const sn = a.n * b.d + b.n * a.d, sd = a.d * b.d, g = gcd(sn, sd);
  const Ctl = ({ v, set, color, label }: { v: { n: number; d: number }; set: (x: { n: number; d: number }) => void; color: string; label: string }) => (
    <div className="space-y-3 rounded-3xl bg-white p-4 shadow-soft">
      <p className="text-sm font-black" style={{ color }}>{label}</p>
      <Pie n={v.n} d={v.d} color={color} />
      <p className="text-center text-4xl font-black"><span>{v.n}</span><span className="mx-1 text-ink-soft">/</span><span>{v.d}</span></p>
      <label className="block text-sm font-bold">{t('labs.numerator')}: {v.n}<input type="range" min={0} max={v.d * 3} value={v.n} onChange={(e) => set({ ...v, n: Number(e.target.value) })} className="w-full" style={{ accentColor: color }} /></label>
      <label className="block text-sm font-bold">{t('labs.denominator')}: {v.d}<input type="range" min={1} max={12} value={v.d} onChange={(e) => { const d = Number(e.target.value); set({ n: Math.min(v.n, d * 3), d }); }} className="w-full" style={{ accentColor: color }} /></label>
      <p className="text-center text-sm text-ink-soft">= {fmt(v.n / v.d)} = {fmt((100 * v.n) / v.d)}%</p>
    </div>
  );
  return (
    <div className="space-y-4">
      <div className="grid gap-4 md:grid-cols-[1fr_auto_1fr] md:items-center">
        <Ctl v={a} set={setA} color="#7558DB" label="A" />
        <p className="text-center text-6xl font-black text-ink">{cmp > 0 ? '>' : cmp < 0 ? '<' : '='}</p>
        <Ctl v={b} set={setB} color="#FF8295" label="B" />
      </div>
      <div className="rounded-3xl bg-white p-5 shadow-soft">
        <p className="font-black">{t('labs.sum')}</p>
        <p className="mt-1 font-mono text-lg">{a.n}/{a.d} + {b.n}/{b.d} = {a.n * b.d}/{sd} + {b.n * a.d}/{sd} = {sn}/{sd}{g > 1 ? ` = ${sn / g}/${sd / g}` : ''}</p>
        <p className="mt-2 text-sm text-ink-soft">{t('labs.sumHint')}</p>
      </div>
    </div>
  );
}

export function GraphExplorer() {
  const { t } = useTranslation();
  const [mode, setMode] = useState<'linear' | 'quadratic'>('linear');
  const [k, setK] = useState(1), [bb, setB] = useState(0);
  const [qa, setQa] = useState(1), [qb, setQb] = useState(0), [qc, setQc] = useState(-2);
  const f = (x: number) => (mode === 'linear' ? k * x + bb : qa * x * x + qb * x + qc);
  const W = 520, H = 400, S = 40, cx = W / 2, cy = H / 2;
  const pts: string[] = [];
  for (let px = 0; px <= W; px += 2) { const x = (px - cx) / S; const y = f(x); const py = cy - y * S; if (py > -2000 && py < 2000) pts.push(`${px},${py.toFixed(1)}`); }
  const disc = qb * qb - 4 * qa * qc;
  const roots = mode === 'quadratic' && qa !== 0 ? (disc < 0 ? [] : disc === 0 ? [-qb / (2 * qa)] : [(-qb - Math.sqrt(disc)) / (2 * qa), (-qb + Math.sqrt(disc)) / (2 * qa)]) : k !== 0 ? [-bb / k] : [];
  const vx = mode === 'quadratic' && qa !== 0 ? -qb / (2 * qa) : null;
  const Slider = ({ label, v, set, min = -5, max = 5 }: { label: string; v: number; set: (n: number) => void; min?: number; max?: number }) => (
    <label className="block text-sm font-bold"><span className="flex justify-between"><span>{label}</span><span>{v}</span></span>
      <input type="range" min={min} max={max} step={0.5} value={v} onChange={(e) => set(Number(e.target.value))} className="w-full accent-[#62B9F4]" /></label>
  );
  return (
    <div className="grid gap-4 lg:grid-cols-[1fr_320px]">
      <div className="overflow-hidden rounded-3xl bg-white p-2 shadow-soft">
        <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label={t('labs.graph')}>
          {Array.from({ length: W / S + 1 }, (_, i) => <line key={'v' + i} x1={i * S + (cx % S)} y1={0} x2={i * S + (cx % S)} y2={H} stroke="#EEE9FF" />)}
          {Array.from({ length: H / S + 1 }, (_, i) => <line key={'h' + i} x1={0} y1={i * S} x2={W} y2={i * S} stroke="#EEE9FF" />)}
          <line x1={0} y1={cy} x2={W} y2={cy} stroke="#292640" strokeWidth="1.5" />
          <line x1={cx} y1={0} x2={cx} y2={H} stroke="#292640" strokeWidth="1.5" />
          {[-6, -4, -2, 2, 4, 6].map((n) => <text key={n} x={cx + n * S} y={cy + 16} fontSize="12" textAnchor="middle" fill="#77758C">{n}</text>)}
          {[-4, -2, 2, 4].map((n) => <text key={n} x={cx - 8} y={cy - n * S + 4} fontSize="12" textAnchor="end" fill="#77758C">{n}</text>)}
          <polyline points={pts.join(' ')} fill="none" stroke="#7558DB" strokeWidth="3" />
          {roots.map((r) => <circle key={r} cx={cx + r * S} cy={cy} r="6" fill="#FF8295" />)}
          {vx !== null && <circle cx={cx + vx * S} cy={cy - f(vx) * S} r="6" fill="#FFB84D" />}
        </svg>
      </div>
      <div className="space-y-3 rounded-3xl bg-white p-4 shadow-soft">
        <div className="flex gap-1.5">
          {(['linear', 'quadratic'] as const).map((m) => <button key={m} onClick={() => setMode(m)} aria-pressed={mode === m} className={clsx('rounded-xl px-3 py-1.5 text-sm font-bold', mode === m ? 'bg-brand text-white' : 'bg-brand-light text-brand-dark')}>{t(`labs.${m}`)}</button>)}
        </div>
        <p className="rounded-2xl bg-brand-light p-3 text-center font-mono text-lg font-bold">
          {mode === 'linear' ? `y = ${k}x ${bb >= 0 ? '+' : '−'} ${Math.abs(bb)}` : `y = ${qa}x² ${qb >= 0 ? '+' : '−'} ${Math.abs(qb)}x ${qc >= 0 ? '+' : '−'} ${Math.abs(qc)}`}
        </p>
        {mode === 'linear' ? (<><Slider label="k" v={k} set={setK} /><Slider label="b" v={bb} set={setB} /></>) : (<><Slider label="a" v={qa} set={setQa} /><Slider label="b" v={qb} set={setQb} /><Slider label="c" v={qc} set={setQc} /></>)}
        <ul className="space-y-1 text-sm">
          {mode === 'linear' && <li>{t(k > 0 ? 'labs.increasing' : k < 0 ? 'labs.decreasing' : 'labs.constant')}</li>}
          {mode === 'quadratic' && qa !== 0 && <li>D = b² − 4ac = <b>{fmt(disc)}</b></li>}
          {mode === 'quadratic' && vx !== null && <li><span className="inline-block h-2.5 w-2.5 rounded-full bg-sun" /> {t('labs.vertex')}: ({fmt(vx)}; {fmt(f(vx))})</li>}
          <li><span className="inline-block h-2.5 w-2.5 rounded-full bg-coral" /> {t('labs.zeros')}: {roots.length ? roots.map((r) => fmt(r)).join('; ') : t('labs.noZeros')}</li>
        </ul>
      </div>
    </div>
  );
}
