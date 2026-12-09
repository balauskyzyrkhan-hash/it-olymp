import { lazy, Suspense, useEffect } from 'react';
import { HashRouter, Navigate, Route, Routes, useNavigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { PublicLayout, RequireAuth } from './components/Layouts';
import { ErrorBoundary } from './components/ErrorBoundary';
import { ConfirmHost, Loading } from './components/ui';
import Landing from './pages/Landing';
import { About, NotFound, Privacy, SetupNeeded, SubjectsPublic } from './pages/PublicPages';
import { Forgot, Login, Onboarding, Register, ResetPassword } from './pages/Auth';
import { isConfigured, isDemo } from './lib/supabase';
const DemoBar = import.meta.env.VITE_DEMO === '1' ? lazy(() => import('./demo/DemoBar')) : null;

// Larger areas are loaded on demand (progressive loading)
const StudentPages = () => import('./pages/student/StudentPages');
const StudentPages2 = () => import('./pages/student/StudentPages2');
const TeacherPages = () => import('./pages/teacher/TeacherPages');
const StudentDashboard = lazy(() => StudentPages().then((m) => ({ default: m.StudentDashboard })));
const MySubjects = lazy(() => StudentPages().then((m) => ({ default: m.MySubjects })));
const Achievements = lazy(() => StudentPages().then((m) => ({ default: m.Achievements })));
const OlympPath = lazy(() => StudentPages2().then((m) => ({ default: m.OlympPath })));
const PracticeZone = lazy(() => StudentPages2().then((m) => ({ default: m.PracticeZone })));
const StudentAssignments = lazy(() => StudentPages2().then((m) => ({ default: m.StudentAssignments })));
const ProgressPage = lazy(() => StudentPages2().then((m) => ({ default: m.ProgressPage })));
const ProfilePage = lazy(() => StudentPages2().then((m) => ({ default: m.ProfilePage })));
const LabsHub = lazy(() => import('./labs/LabPages').then((m) => ({ default: m.LabsHub })));
const BioLabPage = lazy(() => import('./labs/LabPages').then((m) => ({ default: m.BioLabPage })));
const MathLabPage = lazy(() => import('./labs/LabPages').then((m) => ({ default: m.MathLabPage })));
const SubjectWorld = lazy(() => import('./worlds/SubjectWorld'));
const TopicDetail = lazy(() => import('./worlds/TopicDetail'));
const ActivityPage = lazy(() => import('./activities/Activities'));
const FlashcardsHub = lazy(() => import('./worlds/Flashcards').then((m) => ({ default: m.FlashcardsHub })));
const DeckStudy = lazy(() => import('./worlds/Flashcards').then((m) => ({ default: m.DeckStudy })));
const MentorsPage = lazy(() => import('./worlds/MorePages').then((m) => ({ default: m.MentorsPage })));
const SimulatorPage = lazy(() => import('./worlds/MorePages').then((m) => ({ default: m.SimulatorPage })));
const QuizPage = lazy(() => import('./pages/student/QuizPage'));
const TeacherDashboard = lazy(() => TeacherPages().then((m) => ({ default: m.TeacherDashboard })));
const ClassesPage = lazy(() => TeacherPages().then((m) => ({ default: m.ClassesPage })));
const ClassDetail = lazy(() => TeacherPages().then((m) => ({ default: m.ClassDetail })));
const StudentReport = lazy(() => TeacherPages().then((m) => ({ default: m.StudentReport })));
const TeacherAssignments = lazy(() => import('./pages/teacher/TeacherAssignments'));
const QuestionBank = lazy(() => import('./pages/teacher/QuestionBank'));
const ContentPage = lazy(() => import('./pages/teacher/ContentPage'));
const AdminDashboard = lazy(() => import('./pages/admin/AdminPages').then((m) => ({ default: m.AdminDashboard })));
const AdminSettings = lazy(() => import('./pages/admin/AdminPages').then((m) => ({ default: m.AdminSettings })));

/** Password-reset e-mails come back as ?reset=1 — send the user to the reset form */
function ResetRedirect() {
  const nav = useNavigate();
  useEffect(() => {
    const p = new URLSearchParams(window.location.search);
    if (p.get('reset') === '1') {
      window.history.replaceState(null, '', window.location.pathname + window.location.hash);
      setTimeout(() => nav('/reset', { replace: true }), 300);
    }
  }, [nav]);
  return null;
}

export default function App() {
  return (
    <HashRouter>
      <AuthProvider>
        <ErrorBoundary>
          <ResetRedirect />
          <ConfirmHost />
          {isDemo && DemoBar && <Suspense fallback={null}><DemoBar /></Suspense>}
          <Suspense fallback={<Loading />}>
            <Routes>
              <Route element={<PublicLayout />}>
                <Route index element={<Landing />} />
                <Route path="about" element={<About />} />
                <Route path="subjects" element={<SubjectsPublic />} />
                <Route path="privacy" element={<Privacy />} />
                <Route path="subjects/:slug" element={<div className="mx-auto max-w-6xl px-4 py-8"><SubjectWorld /></div>} />
                <Route path="topics/:id" element={<div className="mx-auto max-w-6xl px-4 py-8"><TopicDetail /></div>} />
                <Route path="activities/:id" element={<div className="mx-auto max-w-6xl px-4 py-8"><ActivityPage /></div>} />
                <Route path="flashcards" element={<div className="mx-auto max-w-6xl px-4 py-8"><FlashcardsHub /></div>} />
                <Route path="flashcards/:id" element={<div className="mx-auto max-w-6xl px-4 py-8"><DeckStudy /></div>} />
                <Route path="labs" element={<div className="mx-auto max-w-6xl px-4 py-8"><LabsHub /></div>} />
                <Route path="labs/bio/:id" element={<div className="mx-auto max-w-6xl px-4 py-8"><BioLabPage /></div>} />
                <Route path="labs/math/:tool" element={<div className="mx-auto max-w-6xl px-4 py-8"><MathLabPage /></div>} />
                <Route path="setup" element={<SetupNeeded />} />
                <Route path="login" element={isConfigured ? <Login /> : <Navigate to="/setup" />} />
                <Route path="register" element={isConfigured ? <Register /> : <Navigate to="/setup" />} />
                <Route path="forgot" element={<Forgot />} />
                <Route path="reset" element={<ResetPassword />} />
                <Route path="*" element={<NotFound />} />
              </Route>

              <Route element={<RequireAuth roles={['student']} />}>
                <Route path="onboarding" element={<Onboarding />} />
                <Route path="app" element={<StudentDashboard />} />
                <Route path="app/subjects" element={<MySubjects />} />
                <Route path="app/subjects/:slug" element={<SubjectWorld />} />
                <Route path="app/topics/:id" element={<TopicDetail />} />
                <Route path="app/activities/:id" element={<ActivityPage />} />
                <Route path="app/path" element={<OlympPath />} />
                <Route path="app/path/:slug" element={<OlympPath />} />
                <Route path="app/practice" element={<PracticeZone />} />
                <Route path="app/quiz" element={<QuizPage />} />
                <Route path="app/labs" element={<LabsHub />} />
                <Route path="app/flashcards" element={<FlashcardsHub />} />
                <Route path="app/flashcards/:id" element={<DeckStudy />} />
                <Route path="app/mentors" element={<MentorsPage />} />
                <Route path="app/simulator" element={<SimulatorPage />} />
                <Route path="app/labs/bio/:id" element={<BioLabPage />} />
                <Route path="app/labs/math/:tool" element={<MathLabPage />} />
                <Route path="app/assignments" element={<StudentAssignments />} />
                <Route path="app/progress" element={<ProgressPage />} />
                <Route path="app/achievements" element={<Achievements />} />
                <Route path="app/profile" element={<ProfilePage />} />
              </Route>

              <Route element={<RequireAuth roles={['teacher', 'admin']} />}>
                <Route path="teacher" element={<TeacherDashboard />} />
                <Route path="teacher/classes" element={<ClassesPage />} />
                <Route path="teacher/classes/:id" element={<ClassDetail />} />
                <Route path="teacher/students/:id" element={<StudentReport />} />
                <Route path="teacher/assignments" element={<TeacherAssignments />} />
                <Route path="teacher/questions" element={<QuestionBank />} />
                <Route path="teacher/content" element={<ContentPage />} />
                <Route path="teacher/profile" element={<ProfilePage />} />
              </Route>

              <Route element={<RequireAuth roles={['admin']} />}>
                <Route path="admin" element={<AdminDashboard />} />
                <Route path="admin/settings" element={<AdminSettings />} />
              </Route>
            </Routes>
          </Suspense>
        </ErrorBoundary>
      </AuthProvider>
    </HashRouter>
  );
}
