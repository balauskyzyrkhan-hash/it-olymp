import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Activity, BookMarked, CheckCircle2, Copy, GraduationCap, KeyRound, School, Shield, Trash2, Users, XCircle } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { countRows, createInvite, deleteInvite, getInvites, getQuestions, getSetting, getSubjects, listProfiles, saveSetting, updateProfile, updateQuestion, updateSubject } from '../../lib/api';
import { formatDate, tr } from '../../lib/localize';
import type { MasterySettings, Role } from '../../lib/types';
import { askConfirm, Badge, Button, Card, DemoBadge, ErrorBox, Field, Input, Loading, PageTitle, Select, Stat, Tabs, useAsync } from '../../components/ui';

export function AdminDashboard() {
  const { t } = useTranslation();
  const [tab, setTab] = useState<'users' | 'invites' | 'subjects' | 'review'>('users');
  const stats = useAsync(async () => {
    const week = new Date(Date.now() - 7 * 864e5).toISOString();
    const [students, teachers, classes, questions, published, attempts] = await Promise.all([
      countRows('profiles', (q) => q.eq('role', 'student')), countRows('profiles', (q) => q.in('role', ['teacher', 'admin'])),
      countRows('classes'), countRows('questions'), countRows('questions', (q) => q.eq('status', 'published')),
      countRows('attempts', (q) => q.gte('started_at', week)),
    ]);
    return { students, teachers, classes, questions, published, attempts };
  }, []);

  return (
    <div className="space-y-6">
      <PageTitle title={t('nav.admin')} subtitle={t('admin.subtitle')} icon={<Shield className="h-9 w-9 text-brand" />} />
      {stats.error ? <ErrorBox message={stats.error} /> : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          <Stat label={t('admin.students')} value={stats.data?.students ?? '…'} icon={<GraduationCap className="h-6 w-6" />} />
          <Stat label={t('admin.teachers')} value={stats.data?.teachers ?? '…'} icon={<Users className="h-6 w-6" />} color="#48C9B0" />
          <Stat label={t('nav.classes')} value={stats.data?.classes ?? '…'} icon={<School className="h-6 w-6" />} color="#62B9F4" />
          <Stat label={t('admin.questions')} value={stats.data ? `${stats.data.published}/${stats.data.questions}` : '…'} icon={<BookMarked className="h-6 w-6" />} color="#FF8295" />
          <Stat label={t('admin.attemptsWeek')} value={stats.data?.attempts ?? '…'} icon={<Activity className="h-6 w-6" />} color="#FFB84D" />
        </div>
      )}
      <Tabs value={tab} onChange={setTab} tabs={[
        { id: 'users', label: t('admin.users') }, { id: 'invites', label: t('admin.invites') },
        { id: 'subjects', label: t('admin.subjects') }, { id: 'review', label: t('admin.review') },
      ]} />
      {tab === 'users' && <UsersTab />}
      {tab === 'invites' && <InvitesTab />}
      {tab === 'subjects' && <SubjectsTab />}
      {tab === 'review' && <ReviewTab />}
    </div>
  );
}

function UsersTab() {
  const { t } = useTranslation();
  const { profile, lang } = useAuth();
  const [role, setRole] = useState<Role | ''>('');
  const [q, setQ] = useState('');
  const { data, error, loading, reload } = useAsync(() => listProfiles(role || undefined), [role]);
  if (loading) return <Loading />;
  if (error) return <ErrorBox message={error} onRetry={reload} />;
  const rows = (data ?? []).filter((p) => !q || p.display_name.toLowerCase().includes(q.toLowerCase()));
  return (
    <Card className="overflow-x-auto">
      <div className="mb-3 flex flex-wrap gap-2">
        <Select className="w-auto" value={role} onChange={(e) => setRole(e.target.value as Role | '')}><option value="">{t('common.all')}</option>{(['student', 'teacher', 'admin'] as const).map((r) => <option key={r} value={r}>{t(`roles.${r}`)}</option>)}</Select>
        <Input className="max-w-xs" placeholder={t('qb.search')} value={q} onChange={(e) => setQ(e.target.value)} />
      </div>
      <table className="w-full min-w-[560px] text-sm">
        <thead><tr className="text-left text-ink-soft"><th className="p-2">{t('auth.displayName')}</th><th className="p-2">{t('admin.role')}</th><th className="p-2">{t('common.grade')}</th><th className="p-2">{t('common.language')}</th><th className="p-2">{t('admin.registered')}</th></tr></thead>
        <tbody>{rows.map((p) => (
          <tr key={p.id} className="border-t border-black/5">
            <td className="p-2 font-bold">{p.display_name || '—'}</td>
            <td className="p-2">
              <Select className="w-auto py-1 text-sm" value={p.role} disabled={p.id === profile!.id}
                onChange={async (e) => { if (await askConfirm(t('admin.roleConfirm', { name: p.display_name, role: t(`roles.${e.target.value}`) }))) { await updateProfile(p.id, { role: e.target.value as Role }); reload(); } }}>
                {(['student', 'teacher', 'admin'] as const).map((r) => <option key={r} value={r}>{t(`roles.${r}`)}</option>)}
              </Select>
            </td>
            <td className="p-2">{p.grade ?? '—'}</td>
            <td className="p-2 uppercase">{p.preferred_language}</td>
            <td className="p-2 text-ink-soft">{formatDate(p.created_at, lang)}</td>
          </tr>
        ))}</tbody>
      </table>
      <p className="mt-3 text-xs text-ink-soft">{t('admin.usersNote')}</p>
    </Card>
  );
}

function InvitesTab() {
  const { t } = useTranslation();
  const { lang } = useAuth();
  const [note, setNote] = useState('');
  const [days, setDays] = useState(30);
  const [created, setCreated] = useState<string | null>(null);
  const { data, error, loading, reload } = useAsync(getInvites, []);
  return (
    <div className="space-y-4">
      <Card className="flex flex-wrap items-end gap-3">
        <div className="min-w-[12rem] flex-1"><Field label={t('admin.inviteNote')}><Input value={note} onChange={(e) => setNote(e.target.value)} placeholder={t('admin.inviteNotePh')} /></Field></div>
        <Field label={t('admin.inviteDays')}><Input type="number" min={1} max={365} value={days} onChange={(e) => setDays(Number(e.target.value))} className="w-28" /></Field>
        <Button onClick={async () => { const c = await createInvite(note, days); setCreated(c); setNote(''); reload(); }}><KeyRound className="h-4 w-4" />{t('admin.createInvite')}</Button>
        {created && <p className="w-full rounded-2xl bg-mint/10 p-3">{t('admin.inviteCreated')} <b className="font-mono text-lg">{created}</b> <button className="ml-2 text-brand" onClick={() => navigator.clipboard?.writeText(created)} aria-label={t('common.copy')}><Copy className="inline h-4 w-4" /></button></p>}
      </Card>
      {loading ? <Loading /> : error ? <ErrorBox message={error} /> : (
        <Card className="overflow-x-auto">
          <table className="w-full min-w-[520px] text-sm">
            <thead><tr className="text-left text-ink-soft"><th className="p-2">{t('admin.code')}</th><th className="p-2">{t('admin.inviteNote')}</th><th className="p-2">{t('admin.status')}</th><th className="p-2">{t('admin.expires')}</th><th /></tr></thead>
            <tbody>{(data ?? []).map((i) => (
              <tr key={i.code} className="border-t border-black/5">
                <td className="p-2 font-mono font-bold">{i.code}</td><td className="p-2">{i.note ?? '—'}</td>
                <td className="p-2">{i.used_by ? <Badge color="mint">{t('admin.used')} {formatDate(i.used_at, lang)}</Badge> : <Badge color="sun">{t('admin.unused')}</Badge>}</td>
                <td className="p-2">{formatDate(i.expires_at, lang)}</td>
                <td className="p-2">{!i.used_by && <button aria-label={t('common.delete')} onClick={async () => { await deleteInvite(i.code); reload(); }}><Trash2 className="h-4 w-4 text-ink-soft hover:text-coral" /></button>}</td>
              </tr>
            ))}</tbody>
          </table>
        </Card>
      )}
    </div>
  );
}

function SubjectsTab() {
  const { t } = useTranslation();
  const { lang } = useAuth();
  const { data, error, loading, reload } = useAsync(() => getSubjects(true), []);
  if (loading) return <Loading />;
  if (error) return <ErrorBox message={error} />;
  return (
    <div className="grid gap-3 md:grid-cols-2">
      {(data ?? []).map((s) => (
        <Card key={s.id} className="flex items-center justify-between gap-3">
          <div><p className="font-black" style={{ color: s.color }}>{s.brand_name}</p><p className="text-sm">{tr(s, 'name', lang)}</p></div>
          <Button size="sm" variant={s.is_active ? 'ghost' : 'success'} onClick={async () => { await updateSubject(s.id, { is_active: !s.is_active }); reload(); }}>
            {s.is_active ? t('admin.deactivate') : t('admin.activate')}
          </Button>
        </Card>
      ))}
      <p className="text-xs text-ink-soft md:col-span-2">{t('admin.subjectsNote')}</p>
    </div>
  );
}

function ReviewTab() {
  const { t } = useTranslation();
  const { lang } = useAuth();
  const [status, setStatus] = useState('pending');
  const { data, error, loading, reload } = useAsync(async () => (await getQuestions()).filter((q) => q.review_status === status), [status]);
  return (
    <div className="space-y-3">
      <Select className="w-auto" value={status} onChange={(e) => setStatus(e.target.value)}>{['pending', 'approved', 'needs_changes'].map((s) => <option key={s} value={s}>{t(`qb.review.${s}`)}</option>)}</Select>
      {loading ? <Loading /> : error ? <ErrorBox message={error} /> : !data?.length ? <p className="text-ink-soft">{t('qb.empty')}</p> : data.slice(0, 100).map((q) => (
        <Card key={q.id} className="flex flex-col gap-2 p-4 sm:flex-row sm:items-center">
          <div className="flex-1">
            <p className="font-bold">{tr(q, 'question_text', lang)}</p>
            <div className="mt-1 flex flex-wrap gap-1"><Badge color="gray">{t('common.gradeN', { n: q.grade })}</Badge><Badge color={q.status === 'published' ? 'mint' : 'sun'}>{t(`qb.statuses.${q.status}`)}</Badge>{q.is_demo && <DemoBadge />}</div>
          </div>
          <div className="flex gap-1">
            <Button size="sm" variant="success" onClick={async () => { await updateQuestion(q.id, { review_status: 'approved' }); reload(); }}><CheckCircle2 className="h-4 w-4" />{t('admin.approve')}</Button>
            <Button size="sm" variant="ghost" onClick={async () => { await updateQuestion(q.id, { review_status: 'needs_changes', status: 'draft' }); reload(); }}><XCircle className="h-4 w-4" />{t('admin.reject')}</Button>
          </div>
        </Card>
      ))}
      <p className="text-xs text-ink-soft">{t('admin.reviewNote')}</p>
    </div>
  );
}

export function AdminSettings() {
  const { t } = useTranslation();
  const { profile } = useAuth();
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const { data, loading, error, setData } = useAsync(async () => ({
    mastery: (await getSetting<MasterySettings>('mastery')) ?? { threshold: 80, min_answers: 6, review_below: 50 },
    xp: (await getSetting<{ correct: number; activity: number; perfect: number }>('xp')) ?? { correct: 10, activity: 20, perfect: 30 },
  }), []);
  if (loading) return <Loading />;
  if (error || !data) return <ErrorBox message={error ?? ''} />;
  const num = (v: string) => Math.max(0, Math.round(Number(v) || 0));
  async function save() {
    const m = data!.mastery;
    if (m.threshold < 50 || m.threshold > 100 || m.min_answers < 3 || m.review_below >= m.threshold) return setErr(t('admin.settingsInvalid'));
    setErr(null);
    try { await saveSetting('mastery', m, profile!.id); await saveSetting('xp', data!.xp, profile!.id); setMsg(t('common.saved')); }
    catch (e) { setErr((e as Error).message); }
  }
  return (
    <div className="max-w-2xl space-y-5">
      <PageTitle title={t('nav.settings')} subtitle={t('admin.settingsSubtitle')} />
      <Card className="space-y-4">
        <h2 className="font-black">{t('admin.mastery')}</h2>
        <div className="grid gap-3 sm:grid-cols-3">
          <Field label={t('classes.threshold')}><Input type="number" value={data.mastery.threshold} onChange={(e) => setData({ ...data, mastery: { ...data.mastery, threshold: num(e.target.value) } })} /></Field>
          <Field label={t('classes.minAnswers')}><Input type="number" value={data.mastery.min_answers} onChange={(e) => setData({ ...data, mastery: { ...data.mastery, min_answers: num(e.target.value) } })} /></Field>
          <Field label={t('admin.reviewBelow')}><Input type="number" value={data.mastery.review_below} onChange={(e) => setData({ ...data, mastery: { ...data.mastery, review_below: num(e.target.value) } })} /></Field>
        </div>
        <p className="text-sm text-ink-soft">{t('admin.masteryHelp')}</p>
      </Card>
      <Card className="space-y-4">
        <h2 className="font-black">XP</h2>
        <div className="grid gap-3 sm:grid-cols-3">
          <Field label={t('admin.xpCorrect')}><Input type="number" value={data.xp.correct} onChange={(e) => setData({ ...data, xp: { ...data.xp, correct: num(e.target.value) } })} /></Field>
          <Field label={t('admin.xpActivity')}><Input type="number" value={data.xp.activity} onChange={(e) => setData({ ...data, xp: { ...data.xp, activity: num(e.target.value) } })} /></Field>
          <Field label={t('admin.xpPerfect')}><Input type="number" value={data.xp.perfect} onChange={(e) => setData({ ...data, xp: { ...data.xp, perfect: num(e.target.value) } })} /></Field>
        </div>
      </Card>
      {msg && <p className="font-bold text-[#1f8a76]">{msg}</p>}
      {err && <ErrorBox message={err} />}
      <Button onClick={save}>{t('common.save')}</Button>
    </div>
  );
}
