import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, BookOpen, ArrowRight, ExternalLink, Clock, CheckCircle2 } from 'lucide-react';
import { api } from '../api/client';
import { Card, Button, DifficultyBadge, StatusBadge, Badge, EmptyState, Skeleton } from '../components/ui';
import { RetroWindow } from '../components/retro/RetroWindow';
import { formatShortDate } from '../utils/format';

export function DashboardPage({ onQuickAdd, refreshKey }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    let active = true;
    setLoading(true);
    api.problems
      .dashboard()
      .then((res) => {
        if (active) setData(res);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [refreshKey]);

  const stats = data?.stats || { totalProblems: 0, totalSolved: 0, easy: 0, medium: 0, hard: 0 };
  const recentlyAdded = data?.recentlyAdded || [];
  const recentlyUpdated = data?.recentlyUpdated || [];

  const renderList = (items, dateField, emptyTitle, emptyDesc) => {
    if (items.length === 0) {
      return (
        <EmptyState
          icon={BookOpen}
          title={emptyTitle}
          description={emptyDesc}
          action={
            <Button size="sm" variant="orange" onClick={onQuickAdd}>
              <Plus className="w-4 h-4" /> + ADD NEW PROBLEM
            </Button>
          }
          className="border-0 shadow-none bg-transparent py-6"
        />
      );
    }
    return (
      <div className="divide-y divide-border/40">
        {items.map((p) => (
          <div
            key={p._id}
            onClick={() => navigate(`/problems/${p._id}`)}
            className="py-2.5 px-2 -mx-2 flex items-center justify-between gap-3 cursor-pointer hover:bg-surface-hover rounded-md transition-colors"
          >
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-sm font-bold text-text truncate">{p.title}</span>
                {p.url && (
                  <a
                    href={p.url}
                    target="_blank"
                    rel="noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    className="text-text-muted hover:text-accent-ink shrink-0"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>
              <div className="font-mono text-[11px] text-text-muted mt-0.5">
                {p.topic} • {(p.approaches || []).length} approach{(p.approaches || []).length === 1 ? '' : 'es'} •{' '}
                {formatShortDate(p[dateField])}
              </div>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <DifficultyBadge difficulty={p.difficulty} />
              <StatusBadge status={p.status} />
            </div>
          </div>
        ))}
      </div>
    );
  };

  return (
    <RetroWindow
      title="C:\ALGOVAULT\DASHBOARD"
      rightSlot={
        <Button size="sm" variant="orange" onClick={onQuickAdd} className="py-0.5 px-2.5 text-[10px] font-mono">
          + ADD PROBLEM
        </Button>
      }
    >
      {loading && !data ? (
        <div className="space-y-4">
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} className="h-20" />
            ))}
          </div>
          <Skeleton className="h-56" />
        </div>
      ) : (
        <div className="space-y-6">
          {/* Core System Counters */}
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
            <Card className="p-4">
              <div className="flex items-center justify-between font-mono text-[10px] font-bold uppercase text-text-muted">
                <span>Total Saved</span>
                <BookOpen className="w-3.5 h-3.5 text-[#69734D]" />
              </div>
              <div className="text-3xl font-mono font-bold text-text mt-1.5">{stats.totalProblems}</div>
            </Card>

            <Card className="p-4">
              <div className="flex items-center justify-between font-mono text-[10px] font-bold uppercase text-text-muted">
                <span>Solved</span>
                <CheckCircle2 className="w-3.5 h-3.5 text-[#3f6f3b]" />
              </div>
              <div className="text-3xl font-mono font-bold text-[#3f6f3b] dark:text-[#88c070] mt-1.5">
                {stats.totalSolved}
              </div>
            </Card>

            <Card className="p-4">
              <div className="font-mono text-[10px] font-bold uppercase text-text-muted">Easy</div>
              <div className="text-3xl font-mono font-bold text-[#3f6f3b] dark:text-[#88c070] mt-1.5">
                {stats.easy}
              </div>
              <div className="font-mono text-[10px] text-text-muted">{stats.easySolved} solved</div>
            </Card>

            <Card className="p-4">
              <div className="font-mono text-[10px] font-bold uppercase text-text-muted">Medium</div>
              <div className="text-3xl font-mono font-bold text-[#E58A35] mt-1.5">{stats.medium}</div>
              <div className="font-mono text-[10px] text-text-muted">{stats.mediumSolved} solved</div>
            </Card>

            <Card className="p-4 col-span-2 lg:col-span-1">
              <div className="font-mono text-[10px] font-bold uppercase text-text-muted">Hard</div>
              <div className="text-3xl font-mono font-bold text-[#b83b36] dark:text-[#eb7a74] mt-1.5">
                {stats.hard}
              </div>
              <div className="font-mono text-[10px] text-text-muted">{stats.hardSolved} solved</div>
            </Card>
          </div>

          {/* Recently Added & Updated */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <Card className="space-y-3">
              <div className="flex items-center justify-between border-b border-border/50 pb-2">
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-[#E58A35]" />
                  <h2 className="font-mono text-xs font-bold uppercase tracking-wide text-text">
                    Recently Added
                  </h2>
                </div>
                <button
                  onClick={() => navigate('/problems')}
                  className="inline-flex items-center gap-1 font-mono text-[11px] font-bold text-accent-ink hover:underline"
                >
                  VIEW ALL <ArrowRight className="w-3 h-3" />
                </button>
              </div>
              {renderList(
                recentlyAdded,
                'createdAt',
                'No problems saved yet',
                'Click + ADD NEW PROBLEM to start your DSA notebook.'
              )}
            </Card>

            <Card className="space-y-3">
              <div className="flex items-center justify-between border-b border-border/50 pb-2">
                <div className="flex items-center gap-2">
                  <Badge tone="olive">UPDATED</Badge>
                  <h2 className="font-mono text-xs font-bold uppercase tracking-wide text-text">
                    Recently Updated
                  </h2>
                </div>
                <button
                  onClick={() => navigate('/assistant')}
                  className="inline-flex items-center gap-1 font-mono text-[11px] font-bold text-accent-ink hover:underline"
                >
                  OPEN AI <ArrowRight className="w-3 h-3" />
                </button>
              </div>
              {renderList(
                recentlyUpdated,
                'updatedAt',
                'No recent updates',
                'Add C++ solutions or notes to any problem to track updates here.'
              )}
            </Card>
          </div>
        </div>
      )}
    </RetroWindow>
  );
}
