import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Flame, CheckCircle2, RotateCcw, BookOpen } from 'lucide-react';
import { motion } from 'framer-motion';
import { api } from '../api/client';
import { Card, ProgressBar, Skeleton, EmptyState, PageHeader } from '../components/ui';

export function ProgressPage({ refreshKey }) {
  const [dash, setDash] = useState(null);
  const [topics, setTopics] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    let active = true;
    setLoading(true);
    Promise.all([api.problems.dashboard(), api.topics.summary()])
      .then(([dRes, tRes]) => {
        if (!active) return;
        setDash(dRes);
        setTopics(tRes.topics || []);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [refreshKey]);

  if (loading && !dash) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-16 w-60" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Skeleton className="h-28" />
          <Skeleton className="h-28" />
          <Skeleton className="h-28" />
        </div>
        <Skeleton className="h-72" />
      </div>
    );
  }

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
  const weekly = dash?.weeklyActivity || [];
  const maxWeek = Math.max(1, ...weekly.map((d) => d.count));

  const startedTopics = topics
    .filter((t) => t.total > 0)
    .sort((a, b) => a.solved / a.total - b.solved / b.total);

  return (
    <div className="space-y-6">
      <PageHeader
        title="My Progress"
        description="Real stats from your saved problems."
      />

      {stats.totalProblems === 0 ? (
        <EmptyState
          icon={BookOpen}
          title="No progress yet"
          description="Add and solve problems to see your breakdown here."
        />
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Card className="p-4 flex items-center justify-between">
              <div>
                <div className="text-xs text-text-muted">Problems Solved</div>
                <div className="text-2xl font-semibold tabular-nums mt-1 text-text">
                  {stats.totalSolved}{' '}
                  <span className="text-xs text-text-muted font-normal">/ {stats.totalProblems}</span>
                </div>
              </div>
              <CheckCircle2 className="w-5 h-5 text-easy" />
            </Card>
            <Card className="p-4 flex items-center justify-between">
              <div>
                <div className="text-xs text-text-muted">Current Streak</div>
                <div className="text-2xl font-semibold tabular-nums mt-1 text-text">
                  {dash?.streak || 0} {dash?.streak === 1 ? 'day' : 'days'}
                </div>
              </div>
              <Flame className="w-5 h-5 text-amber-400" />
            </Card>
            <Card className="p-4 flex items-center justify-between">
              <div>
                <div className="text-xs text-text-muted">Revisions Completed</div>
                <div className="text-2xl font-semibold tabular-nums mt-1 text-text">
                  {dash?.totalRevised || 0}
                </div>
              </div>
              <RotateCcw className="w-5 h-5 text-accent-ink" />
            </Card>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* Difficulty Breakdown */}
            <Card className="p-5 space-y-4">
              <h2 className="text-sm font-semibold text-text">Difficulty Breakdown</h2>
              <div className="space-y-4">
                {[
                  { label: 'Easy', solved: stats.easySolved, total: stats.easy, color: 'bg-easy' },
                  { label: 'Medium', solved: stats.mediumSolved, total: stats.medium, color: 'bg-medium' },
                  { label: 'Hard', solved: stats.hardSolved, total: stats.hard, color: 'bg-hard' },
                ].map((row) => {
                  const pct = row.total > 0 ? Math.round((row.solved / row.total) * 100) : 0;
                  return (
                    <div key={row.label} className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-medium text-text">{row.label}</span>
                        <span className="font-mono text-text-muted tabular-nums">
                          {row.solved} / {row.total} ({pct}%)
                        </span>
                      </div>
                      <ProgressBar value={row.solved} max={row.total} colorClass={row.color} />
                    </div>
                  );
                })}
              </div>
            </Card>

            {/* 7-Day Activity */}
            <Card className="p-5 space-y-4">
              <h2 className="text-sm font-semibold text-text">Last 7 Days</h2>
              <div className="flex items-end justify-between gap-2 h-32 pt-2">
                {weekly.map((day, idx) => {
                  const heightPct = day.count > 0 ? Math.max(14, (day.count / maxWeek) * 100) : 6;
                  return (
                    <div key={day.dateKey} className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
                      <span className="text-[10px] font-mono text-text-muted tabular-nums">
                        {day.count > 0 ? day.count : ''}
                      </span>
                      <div className="w-full max-w-[34px] flex-1 flex items-end">
                        <motion.div
                          initial={{ height: '6%' }}
                          animate={{ height: `${heightPct}%` }}
                          transition={{ duration: 0.4, delay: idx * 0.03 }}
                          className={`w-full rounded-t-md ${
                            day.count > 0
                              ? 'bg-gradient-to-t from-violet-700 via-violet-500 to-fuchsia-400 shadow-[0_0_14px_rgba(139,92,246,0.4)]'
                              : 'bg-surface-muted'
                          }`}
                        />
                      </div>
                      <span className="text-[11px] text-text-muted">{day.label}</span>
                    </div>
                  );
                })}
              </div>
            </Card>
          </div>

          {/* Topic Completion (sorted lowest -> highest so gaps stand out) */}
          <Card className="p-5 space-y-4">
            <div>
              <h2 className="text-sm font-semibold text-text">Topic Completion</h2>
              <p className="text-xs text-text-muted mt-0.5">
                Sorted from lowest to highest completion so you can focus where it helps most.
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {startedTopics.map((t) => {
                const pct = Math.round((t.solved / t.total) * 100);
                return (
                  <button
                    key={t.name}
                    type="button"
                    onClick={() => navigate(`/problems?topic=${encodeURIComponent(t.name)}`)}
                    className="text-left space-y-1.5 group"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-text group-hover:text-accent-ink transition-colors">
                        {t.name}
                      </span>
                      <span className="font-mono text-text-muted tabular-nums">
                        {t.solved}/{t.total} ({pct}%)
                      </span>
                    </div>
                    <ProgressBar
                      value={t.solved}
                      max={t.total}
                      colorClass={pct === 100 ? 'bg-easy' : pct >= 50 ? 'bg-accent' : 'bg-medium'}
                    />
                  </button>
                );
              })}
            </div>
          </Card>
        </>
      )}
    </div>
  );
}
