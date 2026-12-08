import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Loader2, RotateCcw } from 'lucide-react';
import { demoStatus, onDemoStatus, resetDemo } from './backend';
import { askConfirm } from '../components/ui';

/** Banner shown on every page of the demo build */
export default function DemoBar() {
  const { t } = useTranslation();
  const [s, setS] = useState(demoStatus);
  useEffect(() => { const off = onDemoStatus(() => setS({ ...demoStatus })); return () => { off(); }; }, []);
  return (
    <>
      <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 bg-sun px-4 py-1.5 text-center text-sm font-bold text-ink">
        <span>{t('demo.banner')}</span>
        <span className="font-normal">{s.persistent ? t('demo.saved') : t('demo.notSaved')}</span>
        <button className="inline-flex items-center gap-1 underline" onClick={async () => { if (await askConfirm(t('demo.resetConfirm'))) resetDemo(); }}>
          <RotateCcw className="h-3.5 w-3.5" />{t('demo.reset')}
        </button>
      </div>
      {(s.stage === 'loading' || s.stage === 'setup') && (
        <div className="fixed bottom-4 left-1/2 z-50 flex -translate-x-1/2 items-center gap-2 rounded-2xl bg-ink px-4 py-2 text-sm text-white shadow-soft" role="status">
          <Loader2 className="h-4 w-4 animate-spin" />{s.stage === 'setup' ? t('demo.setup') : t('demo.loading')}
        </div>
      )}
    </>
  );
}
