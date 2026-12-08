import { useEffect, useRef, useState, type MutableRefObject, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import clsx from 'clsx';
import { Hand, Info, Maximize2, Minimize2, Move3d, RotateCcw, ZoomIn, ZoomOut } from 'lucide-react';
import { createLab, webglAvailable, type BuildResult, type LabController, type LabPart, type Tri } from './engine';

export const triText = (v: Tri, lang: string) => (lang === 'ru' ? v.ru : lang === 'en' ? v.en : v.kz);

/**
 * Interactive 3D viewer: rotate (drag), zoom (wheel / pinch / buttons), reset, select a part
 * (tap on the model or in the list), highlight and an information panel.
 * When WebGL is not available it falls back to a 2D list of the same parts.
 */
export function LabViewer({ parts, build, camera, target, accent = '#7558DB', deps = [], extra, panelTop, onSelect, height = 'h-[58vh] min-h-[360px]', showList = true, autoRotate = true, labRef }: {
  parts: LabPart[];
  build: () => BuildResult;
  camera: [number, number, number];
  target?: [number, number, number];
  accent?: string;
  /** rebuild the model when these change */
  deps?: unknown[];
  extra?: ReactNode;
  panelTop?: ReactNode;
  onSelect?: (id: string | null, lab: LabController) => void;
  height?: string;
  showList?: boolean;
  autoRotate?: boolean;
  labRef?: MutableRefObject<LabController | null>;
}) {
  const { t, i18n } = useTranslation();
  const lang = i18n.language;
  const box = useRef<HTMLDivElement>(null);
  const wrap = useRef<HTMLDivElement>(null);
  const lab = useRef<LabController | null>(null);
  const [sel, setSel] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  const [full, setFull] = useState(false);
  const [gl] = useState(() => webglAvailable());
  const onSelectRef = useRef(onSelect); onSelectRef.current = onSelect;
  const buildRef = useRef(build); buildRef.current = build;

  useEffect(() => {
    if (!gl || !box.current) return;
    const c = createLab(box.current, {
      build: () => buildRef.current(), camera, target, autoRotate,
      onSelect: (id) => { setSel(id); onSelectRef.current?.(id, c); },
    });
    lab.current = c; if (labRef) labRef.current = c;
    setReady(true);
    return () => { c.dispose(); lab.current = null; if (labRef) labRef.current = null; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gl]);

  const first = useRef(true);
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    lab.current?.rebuild(() => buildRef.current());
    setSel(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  useEffect(() => {
    const h = () => setFull(document.fullscreenElement === wrap.current);
    document.addEventListener('fullscreenchange', h);
    return () => document.removeEventListener('fullscreenchange', h);
  }, []);

  const choose = (id: string | null) => {
    setSel(id);
    if (lab.current) { lab.current.select(id); onSelectRef.current?.(id, lab.current); }
  };
  const part = parts.find((p) => p.id === sel);
  const toggleFull = () => {
    if (!wrap.current) return;
    if (document.fullscreenElement) void document.exitFullscreen();
    else void wrap.current.requestFullscreen?.().catch(() => undefined);
  };

  const tool = 'flex h-10 w-10 items-center justify-center rounded-xl bg-white/90 text-ink shadow-soft hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand';

  return (
    <div className={clsx('grid gap-4', showList && 'lg:grid-cols-[1fr_320px]')}>
      <div ref={wrap} className={clsx('relative overflow-hidden rounded-3xl border border-black/5 shadow-soft', full ? 'h-screen' : height)}
        style={{ background: `radial-gradient(circle at 30% 20%, #ffffff 0%, ${accent}22 55%, ${accent}44 100%)` }}>
        {gl ? (
          <>
            <div ref={box} className="absolute inset-0 cursor-grab active:cursor-grabbing" />
            {!ready && <div className="absolute inset-0 flex items-center justify-center font-bold text-ink-soft">{t('common.loading')}</div>}
            <div className="absolute right-3 top-3 flex flex-col gap-2">
              <button className={tool} onClick={() => lab.current?.zoom(0.8)} aria-label={t('labs.zoomIn')} title={t('labs.zoomIn')}><ZoomIn className="h-5 w-5" /></button>
              <button className={tool} onClick={() => lab.current?.zoom(1.25)} aria-label={t('labs.zoomOut')} title={t('labs.zoomOut')}><ZoomOut className="h-5 w-5" /></button>
              <button className={tool} onClick={() => { lab.current?.resetCamera(); choose(null); }} aria-label={t('labs.reset')} title={t('labs.reset')}><RotateCcw className="h-5 w-5" /></button>
              <button className={tool} onClick={toggleFull} aria-label={t('labs.fullscreen')} title={t('labs.fullscreen')}>{full ? <Minimize2 className="h-5 w-5" /> : <Maximize2 className="h-5 w-5" />}</button>
            </div>
            <p className="pointer-events-none absolute bottom-3 left-3 flex items-center gap-2 rounded-xl bg-white/85 px-3 py-1.5 text-xs font-bold text-ink-soft">
              <Move3d className="h-4 w-4" />{t('labs.hint')}
            </p>
            {part && (
              <div className="absolute left-3 top-3 max-w-[min(22rem,70%)] rounded-2xl bg-white/95 p-3 shadow-soft fade-in lg:hidden">
                <p className="font-black" style={{ color: part.color ?? accent }}>{triText(part.name, lang)}</p>
                <p className="text-sm">{triText(part.info, lang)}</p>
              </div>
            )}
          </>
        ) : (
          <div className="flex h-full flex-col items-center justify-center gap-2 p-6 text-center">
            <Hand className="h-10 w-10 text-ink-soft" />
            <p className="font-black">{t('labs.noWebgl')}</p>
            <p className="max-w-md text-sm text-ink-soft">{t('labs.noWebglText')}</p>
          </div>
        )}
        {extra && <div className="absolute bottom-14 left-3 right-16 flex flex-wrap gap-2">{extra}</div>}
      </div>

      {showList && (
        <aside className="space-y-3">
          {panelTop}
          <div className="rounded-3xl bg-white p-4 shadow-soft">
            <p className="mb-1 flex items-center gap-2 text-xs font-black uppercase tracking-wider text-ink-soft"><Info className="h-4 w-4" />{t('labs.info')}</p>
            {part ? (
              <div className="fade-in" aria-live="polite">
                <h3 className="text-xl font-black" style={{ color: part.color ?? accent }}>{triText(part.name, lang)}</h3>
                <p className="mt-1 leading-relaxed">{triText(part.info, lang)}</p>
              </div>
            ) : <p className="text-ink-soft">{gl ? t('labs.pickPart') : t('labs.pickFromList')}</p>}
          </div>
          <div className="rounded-3xl bg-white p-3 shadow-soft">
            <p className="mb-2 px-1 text-xs font-black uppercase tracking-wider text-ink-soft">{t('labs.parts', { n: parts.length })}</p>
            <ul className="grid max-h-[42vh] gap-1 overflow-y-auto pr-1">
              {parts.map((p) => (
                <li key={p.id}>
                  <button onClick={() => choose(sel === p.id ? null : p.id)} aria-pressed={sel === p.id}
                    className={clsx('flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-sm font-bold transition',
                      sel === p.id ? 'bg-brand text-white' : 'hover:bg-brand-light')}>
                    <span className="h-3 w-3 shrink-0 rounded-full ring-2 ring-white" style={{ background: p.color ?? accent }} />
                    {triText(p.name, lang)}
                  </button>
                  {!gl && sel === p.id && <p className="px-3 pb-2 text-sm">{triText(p.info, lang)}</p>}
                </li>
              ))}
            </ul>
          </div>
        </aside>
      )}
    </div>
  );
}
