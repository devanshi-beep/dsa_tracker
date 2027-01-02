import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Flame,
  RotateCcw,
  CheckCircle2,
  BookOpen,
  Plus,
  ExternalLink,
  Target,
} from 'lucide-react';
import { motion } from 'framer-motion';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useAiWidget } from '../context/AiWidgetContext';
import { AiOrb } from '../components/ai/AiOrb';
import {
  Card,
  Button,
  DifficultyBadge,
  StatusBadge,
  ProgressBar,
  EmptyState,
  Skeleton,
} from '../components/ui';
import { formatShortDate } from '../utils/format';

function WeeklyActivityChart({ data = [] }) {
  const max = Math.max(1, ...data.map((d) => d.count));
  const totalWeek = data.reduce((sum, d) => sum + d.count, 0);

  return (
    <Card className="p-5 flex flex-col gap-4">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h2 className="text-sm font-semibold text-text">Your Activity</h2>
          <p className="text-xs text-text-muted mt-0.5">
            {totalWeek} solved in the last 7 days
          </p>
        </div>
      </div>

      <div className="flex items-end justify-between gap-2 h-32 pt-2">
        {data.map((day, idx) => {
          const heightPct = day.count > 0 ? Math.max(14, (day.count / max) * 100) : 6;
          return (
            <div key={day.dateKey || idx} className="flex-1 flex flex-col items-center gap-2 group relative h-full justify-end">
              <div className="opacity-0 group-hover:opacity-100 transition-opacity absolute -top-1 px-1.5 py-0.5 rounded bg-surface-muted border border-border-strong text-[10px] font-mono text-text whitespace-nowrap pointer-events-none z-10">
                {day.count} solved
              </div>
              <div className="w-full max-w-[36px] flex-1 flex items-end">
                <motion.div
                  initial={{ height: '6%' }}
                  animate={{ height: `${heightPct}%` }}
                  transition={{ duration: 0.45, delay: idx * 0.035, ease: [0.22, 1, 0.36, 1] }}
                  className={`w-full rounded-t-md transition-all ${
                    day.count > 0
                      ? 'bg-gradient-to-t from-violet-700 via-violet-500 to-fuchsia-400 shadow-[0_0_16px_rgba(139,92,246,0.45)] group-hover:brightness-110'
                      : 'bg-surface-muted'
                  }`}
                />
              </div>
              <span className="text-[11px] font-medium text-text-muted">{day.label}</span>
            </div>
          );
        })}
      </div>
    </Card>
  );
}

export function DashboardPage({ onQuickAdd, refreshKey }) {
  const [dash, setDash] = useState(null);
  const [topics, setTopics] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const { user } = useAuth();
  const { openWidget } = useAiWidget();

  useEffect(() => {
    let active = true;
    setLoading(true);
    Promise.all([api.problems.dashboard(), api.topics.summary()])
      .then(([dRes, tRes]) => {
        if (!active) return;
        setDash(dRes);
        setTopics((tRes.topics || []).filter((t) => t.total > 0).sort((a, b) => b.total - a.total));
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [refreshKey]);

  const firstName = (user?.name || 'there').split(' ')[0];
  const stats = dash?.stats || {
    totalProblems: 0,
    totalSolved: 0,
    easy: 0,
    medium: 0,
    hard: 0,
    easySolved: 0,
    mediumSolved: 0,
    hardSolved: 0,
  };
  const streak = dash?.streak || 0;
  const revisionCount = dash?.revisionCount || 0;
  const weeklyActivity = dash?.weeklyActivity || [];
  const recentlySolved = dash?.recentlySolved || [];
  const continueLearning = dash?.continueLearning || [];
  const dailyFocus = dash?.dailyFocus || null;

  const totalPct = stats.totalProblems > 0 ? Math.round((stats.totalSolved / stats.totalProblems) * 100) : 0;

  if (loading && !dash) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-16 w-64" />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-28" />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <Skeleton className="h-52 lg:col-span-2" />
          <Skeleton className="h-52" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Live Welcome Header with Animated AI Orb */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-border">
        <div className="min-w-0">
          <div className="inline-flex items-center gap-2 text-[11px] font-mono font-medium text-accent-ink mb-1.5">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-violet-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-violet-400" />
            </span>
            <span>WORKSPACE LIVE</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight purple-gradient-text">
            Welcome back, {firstName}
          </h1>
          <p className="text-sm text-text-secondary mt-1">
            Your problems, progress, and next steps.
          </p>
        </div>

        <button
          type="button"
          onClick={() => openWidget()}
          className="ui-card ui-card-interactive px-4 py-2.5 flex items-center gap-3 text-left shrink-0 group"
        >
          <AiOrb size="sm" />
          <div className="leading-tight">
            <div className="text-xs font-semibold text-text group-hover:text-accent-ink transition-colors">
              Ask AlgoVault AI
            </div>
            <div className="text-[11px] text-text-muted">Explain, dry-run & review</div>
          </div>
        </button>
      </div>

      {stats.totalProblems === 0 ? (
        <EmptyState
          icon={BookOpen}
          title="Start your workspace"
          description="Save your first DSA problem to track progress, organize C++ solutions, and review with AI."
          action={
            <Button onClick={onQuickAdd}>
              <Plus className="w-4 h-4" /> Add First Problem
            </Button>
          }
        />
      ) : (
        <>
          {/* Compact KPI Strip */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            <Card className="p-4 flex flex-col justify-between gap-3">
              <div className="flex items-center justify-between text-text-muted">
                <span className="text-xs font-medium">Problems Solved</span>
                <CheckCircle2 className="w-4 h-4 text-easy" />
              </div>
              <div>
                <div className="flex items-baseline gap-1.5">
                  <span className="text-2xl font-semibold tabular-nums text-text">
                    {stats.totalSolved}
                  </span>
                  <span className="text-xs text-text-muted tabular-nums">
                    / {stats.totalProblems} ({totalPct}%)
                  </span>
                </div>
                <ProgressBar value={stats.totalSolved} max={stats.totalProblems} colorClass="bg-easy" className="mt-2.5" />
              </div>
            </Card>

            <Card className="p-4 flex flex-col justify-between gap-3">
              <span className="text-xs font-medium text-text-muted">By Difficulty</span>
              <div className="space-y-1.5 text-xs tabular-nums">
                <div className="flex items-center justify-between">
                  <span className="text-easy font-medium">Easy</span>
                  <span className="font-mono text-text-secondary">
                    {stats.easySolved}/{stats.easy}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-medium font-medium">Medium</span>
                  <span className="font-mono text-text-secondary">
                    {stats.mediumSolved}/{stats.medium}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-hard font-medium">Hard</span>
                  <span className="font-mono text-text-secondary">
                    {stats.hardSolved}/{stats.hard}
                  </span>
                </div>
              </div>
            </Card>

            <Card className="p-4 flex flex-col justify-between gap-3">
              <div className="flex items-center justify-between text-text-muted">
                <span className="text-xs font-medium">Current Streak</span>
                <Flame className={`w-4 h-4 ${streak > 0 ? 'text-amber-400' : 'text-text-muted'}`} />
              </div>
              <div>
                <div className="text-2xl font-semibold tabular-nums text-text">
                  {streak} {streak === 1 ? 'day' : 'days'}
                </div>
                <div className="text-xs text-text-muted mt-1">
                  {streak > 0 ? 'Keep the momentum going' : 'Solve one today to start'}
                </div>
              </div>
            </Card>

            <Card
              interactive
              onClick={() => navigate('/revision')}
              className="p-4 flex flex-col justify-between gap-3"
            >
              <div className="flex items-center justify-between text-text-muted">
                <span className="text-xs font-medium">To Revise</span>
                <RotateCcw className="w-4 h-4 text-accent-ink" />
              </div>
              <div>
                <div className="text-2xl font-semibold tabular-nums text-text">
                  {revisionCount}
                </div>
                <div className="text-xs text-accent-ink mt-1 inline-flex items-center gap-1">
                  Open queue <ArrowRight className="w-3 h-3" />
                </div>
              </div>
            </Card>
          </div>

          {/* Activity Chart + Today's Focus */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <div className="lg:col-span-2">
              <WeeklyActivityChart data={weeklyActivity} />
            </div>

            <Card className="p-5 flex flex-col justify-between gap-4">
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-accent-ink">
                  <Target className="w-4 h-4" />
                  <h2 className="text-sm font-semibold text-text">Daily Focus</h2>
                </div>
                {dailyFocus ? (
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <DifficultyBadge difficulty={dailyFocus.difficulty} />
                      <StatusBadge status={dailyFocus.status} />
                    </div>
                    <h3 className="text-base font-semibold text-text leading-snug">
                      {dailyFocus.title}
                    </h3>
                    <p className="text-xs text-text-muted">
                      {dailyFocus.topic}
                      {dailyFocus.needsRevision ? ' · Flagged for revision' : ''}
                    </p>
                  </div>
                ) : (
                  <p className="text-xs text-text-muted">All caught up.</p>
                )}
              </div>

              {dailyFocus && (
                <div className="flex items-center gap-2">
                  <Button
                    size="sm"
                    onClick={() => navigate(`/problems/${dailyFocus._id}`)}
                    className="flex-1"
                  >
                    Open Problem <ArrowRight className="w-3.5 h-3.5" />
                  </Button>
                  {dailyFocus.url && (
                    <a
                      href={dailyFocus.url}
                      target="_blank"
                      rel="noreferrer"
                      className="ui-btn-secondary h-8 w-8 inline-flex items-center justify-center shrink-0"
                      title="Open original link"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )}
                </div>
              )}
            </Card>
          </div>

          {/* Topic Progress + Lists */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <Card className="p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold text-text">Topic Progress</h2>
                <button
                  type="button"
                  onClick={() => navigate('/topics')}
                  className="text-xs font-medium text-accent-ink hover:underline"
                >
                  All topics
                </button>
              </div>
              <div className="space-y-3">
                {topics.slice(0, 5).map((t) => (
                  <button
                    key={t.name}
                    type="button"
                    onClick={() => navigate(`/problems?topic=${encodeURIComponent(t.name)}`)}
                    className="w-full text-left space-y-1.5 group"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-text group-hover:text-accent-ink transition-colors truncate">
                        {t.name}
                      </span>
                      <span className="font-mono text-text-muted tabular-nums">
                        {t.solved}/{t.total}
                      </span>
                    </div>
                    <ProgressBar value={t.solved} max={t.total} />
                  </button>
                ))}
              </div>
            </Card>

            <Card className="p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold text-text">Recently Solved</h2>
                <button
                  type="button"
                  onClick={() => navigate('/problems?status=Solved')}
                  className="text-xs font-medium text-accent-ink hover:underline"
                >
                  View all
                </button>
              </div>
              {recentlySolved.length === 0 ? (
                <p className="text-xs text-text-muted py-4">No solved problems yet.</p>
              ) : (
                <div className="divide-y divide-border">
                  {recentlySolved.map((p) => (
                    <button
                      key={p._id}
                      type="button"
                      onClick={() => navigate(`/problems/${p._id}`)}
                      className="w-full py-2.5 flex items-center justify-between gap-2 text-left hover:opacity-80 transition-opacity"
                    >
                      <div className="min-w-0">
                        <div className="text-sm font-medium text-text truncate">{p.title}</div>
                        <div className="text-[11px] text-text-muted">
                          {p.topic} · {formatShortDate(p.dateSolved || p.createdAt)}
                        </div>
                      </div>
                      <DifficultyBadge difficulty={p.difficulty} />
                    </button>
                  ))}
                </div>
              )}
            </Card>

            <Card className="p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold text-text">Continue Learning</h2>
                <button
                  type="button"
                  onClick={() => navigate('/problems')}
                  className="text-xs font-medium text-accent-ink hover:underline"
                >
                  All problems
                </button>
              </div>
              {continueLearning.length === 0 ? (
                <p className="text-xs text-text-muted py-4">
                  Every saved problem is marked solved.
                </p>
              ) : (
                <div className="divide-y divide-border">
                  {continueLearning.map((p) => (
                    <button
                      key={p._id}
                      type="button"
                      onClick={() => navigate(`/problems/${p._id}`)}
                      className="w-full py-2.5 flex items-center justify-between gap-2 text-left hover:opacity-80 transition-opacity"
                    >
                      <div className="min-w-0">
                        <div className="text-sm font-medium text-text truncate">{p.title}</div>
                        <div className="text-[11px] text-text-muted">{p.topic}</div>
                      </div>
                      <StatusBadge status={p.status} />
                    </button>
                  ))}
                </div>
              )}
            </Card>
          </div>
        </>
      )}
    </div>
  );
}
