import { useCallback, useEffect, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useNavigate } from 'react-router-dom';
import { Code2 } from 'lucide-react';
import { ThemeProvider } from './context/ThemeContext';
import { ToastProvider, useToast } from './context/ToastContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import { AiWidgetProvider } from './context/AiWidgetContext';
import { DesktopLayout } from './components/layout/DesktopLayout';
import { ProblemModal } from './components/problems/ProblemModal';
import { DashboardPage } from './pages/DashboardPage';
import { ProblemsPage } from './pages/ProblemsPage';
import { ProblemDetailPage } from './pages/ProblemDetailPage';
import { TopicsPage } from './pages/TopicsPage';
import { PatternsPage } from './pages/PatternsPage';
import { ProgressPage } from './pages/ProgressPage';
import { RevisionPage } from './pages/RevisionPage';
import { AiAssistantPage } from './pages/AiAssistantPage';
import { SettingsPage } from './pages/SettingsPage';
import { AuthPage } from './pages/AuthPage';
import { api } from './api/client';
import { DEFAULT_TOPICS, DEFAULT_PATTERNS } from './constants/dsa';

function AuthenticatedApp() {
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProblem, setEditingProblem] = useState(null);
  const [defaultTopic, setDefaultTopic] = useState(undefined);
  const [defaultPattern, setDefaultPattern] = useState(undefined);
  const [availableTopics, setAvailableTopics] = useState(DEFAULT_TOPICS);
  const [availablePatterns, setAvailablePatterns] = useState(DEFAULT_PATTERNS);
  const [refreshKey, setRefreshKey] = useState(0);
  const { toast } = useToast();
  const navigate = useNavigate();

  const bumpRefresh = useCallback(() => setRefreshKey((k) => k + 1), []);

  const loadTaxonomy = useCallback(() => {
    api.topics
      .summary()
      .then((res) => {
        if (res.topics?.length) setAvailableTopics(res.topics.map((t) => t.name));
        if (res.patterns?.length) setAvailablePatterns(res.patterns.map((p) => p.name));
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    loadTaxonomy();
  }, [loadTaxonomy, refreshKey]);

  const openQuickAdd = useCallback((topic, pattern) => {
    setEditingProblem(null);
    setDefaultTopic(typeof topic === 'string' ? topic : undefined);
    setDefaultPattern(typeof pattern === 'string' ? pattern : undefined);
    setModalOpen(true);
  }, []);

  const openEditProblem = useCallback((problem) => {
    setEditingProblem(problem);
    setDefaultTopic(undefined);
    setDefaultPattern(undefined);
    setModalOpen(true);
  }, []);

  const handleSaveProblem = async (payload) => {
    if (editingProblem) {
      await api.problems.update(editingProblem._id, payload);
      toast(`Updated "${payload.title}"`);
      bumpRefresh();
    } else {
      const res = await api.problems.create(payload);
      toast(`Saved "${payload.title}"`);
      bumpRefresh();
      if (res.problem?._id) {
        navigate(`/problems/${res.problem._id}`);
      }
    }
  };

  return (
    <AiWidgetProvider>
      <Routes>
        <Route element={<DesktopLayout onQuickAdd={() => openQuickAdd()} />}>
          <Route
            path="/"
            element={<DashboardPage onQuickAdd={() => openQuickAdd()} refreshKey={refreshKey} />}
          />
          <Route
            path="/problems"
            element={
              <ProblemsPage
                onQuickAdd={openQuickAdd}
                onEditProblem={openEditProblem}
                onDataChanged={bumpRefresh}
                availableTopics={availableTopics}
                availablePatterns={availablePatterns}
                refreshKey={refreshKey}
              />
            }
          />
          <Route
            path="/problems/:id"
            element={
              <ProblemDetailPage
                onEditProblem={openEditProblem}
                onDataChanged={bumpRefresh}
                refreshKey={refreshKey}
              />
            }
          />
          <Route
            path="/topics"
            element={<TopicsPage onTaxonomyChanged={loadTaxonomy} refreshKey={refreshKey} />}
          />
          <Route
            path="/patterns"
            element={<PatternsPage onTaxonomyChanged={loadTaxonomy} refreshKey={refreshKey} />}
          />
          <Route path="/progress" element={<ProgressPage refreshKey={refreshKey} />} />
          <Route
            path="/revision"
            element={<RevisionPage onDataChanged={bumpRefresh} refreshKey={refreshKey} />}
          />
          <Route path="/assistant" element={<AiAssistantPage />} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>

      <ProblemModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        problem={editingProblem}
        defaultTopic={defaultTopic}
        defaultPattern={defaultPattern}
        availableTopics={availableTopics}
        availablePatterns={availablePatterns}
        onSubmit={handleSaveProblem}
      />
    </AiWidgetProvider>
  );
}

function RootRouter() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-bg">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-accent-soft border border-accent/30 flex items-center justify-center text-accent-ink">
            <Code2 className="w-5 h-5" />
          </div>
          <span className="text-xs font-medium text-text-muted">Loading AlgoVault...</span>
        </div>
      </div>
    );
  }

  return user ? <AuthenticatedApp /> : <AuthPage />;
}

export default function App() {
  return (
    <ThemeProvider>
      <ToastProvider>
        <AuthProvider>
          <BrowserRouter>
            <RootRouter />
          </BrowserRouter>
        </AuthProvider>
      </ToastProvider>
    </ThemeProvider>
  );
}
