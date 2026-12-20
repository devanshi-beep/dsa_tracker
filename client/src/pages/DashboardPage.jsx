import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, BookOpen, CheckCircle2, ArrowRight, ExternalLink, Clock } from 'lucide-react';
import { api } from '../api/client';
import { Card, Button, DifficultyBadge, StatusBadge, Badge, EmptyState, Skeleton } from '../components/ui';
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

  if (loading && !data) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-16 w-72" />
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-24" />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <Skeleton className="h-64" />
          <Skeleton className="h-64" />
        </div>
      </div>
    );
  }

  const stats = data?.stats || {
    totalProblems: 0,
    totalSolved: 0,
    easy: 0,
    medium: 0,
    hard: 0,
  };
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
            <Button size="sm" onClick={onQuickAdd}>
              <Plus className="w-4 h-4" /> Add First Problem
            </Button>
          }
          className="border-0 shadow-none bg-transparent py-8"
        />
      );
    }
    return (
      <div className="divide-y divide-border/60">
        {items.map((p) => (
          <div
            key={p._id}
            onClick={() => navigate(`/problems/${p._id}`)}
            className="py-3 flex items-center justify-between gap-3 cursor-pointer hover:bg-surface-hover/50 px-2 -mx-2 rounded-lg transition-colors"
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
                    title="Open problem link"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>
              <div className="flex flex-wrap items-center gap-2 mt-1 text-xs text-text-muted">
                <span>{p.topic}</span>
                <span>•</span>
                <span>{(p.approaches || []).length} approach{(p.approaches || []).length === 1 ? '' : 'es'}</span>
                <span>•</span>
                <span className="font-mono text-[11px]">{formatShortDate(p[dateField])}</span>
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
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-text">
            DSA Problem Notebook
          </h1>
          <p className="text-sm text-text-muted mt-1">
            Save problems, store multiple C++ approaches, and review with AI.
          </p>
        </div>
        <Button onClick={onQuickAdd}>
          <Plus className="w-4 h-4" /> Quick Add Problem
        </Button>
      </div>

      {/* Minimal Core Counters */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3.5">
        <Card className="p-4">
          <div className="flex items-center justify-between text-xs font-semibold text-text-muted">
            <span>Total Saved</span>
            <BookOpen className="w-4 h-4 text-accent-ink" />
          </div>
          <div className="text-3xl font-extrabold font-mono text-text mt-2">
            {stats.totalProblems}
          </div>
        </Card>

        <Card className="p-4">
          <div className="flex items-center justify-between text-xs font-semibold text-text-muted">
            <span>Problems Solved</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="text-3xl font-extrabold font-mono text-emerald-500 mt-2">
            {stats.totalSolved}
          </div>
        </Card>

        <Card className="p-4">
          <div className="text-xs font-semibold text-text-muted">Easy</div>
          <div className="text-3xl font-extrabold font-mono text-emerald-500 mt-2">{stats.easy}</div>
          <div className="text-[11px] text-text-muted mt-0.5">{stats.easySolved} solved</div>
        </Card>

        <Card className="p-4">
          <div className="text-xs font-semibold text-text-muted">Medium</div>
          <div className="text-3xl font-extrabold font-mono text-amber-500 mt-2">{stats.medium}</div>
          <div className="text-[11px] text-text-muted mt-0.5">{stats.mediumSolved} solved</div>
        </Card>

        <Card className="p-4 col-span-2 lg:col-span-1">
          <div className="text-xs font-semibold text-text-muted">Hard</div>
          <div className="text-3xl font-extrabold font-mono text-rose-500 mt-2">{stats.hard}</div>
          <div className="text-[11px] text-text-muted mt-0.5">{stats.hardSolved} solved</div>
        </Card>
      </div>

      {/* Recently Added & Recently Updated */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <Card>
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-accent-ink" />
              <h2 className="text-base font-bold text-text">Recently Added</h2>
            </div>
            <Button variant="ghost" size="sm" onClick={() => navigate('/problems')}>
              View all <ArrowRight className="w-3.5 h-3.5" />
            </Button>
          </div>
          {renderList(
            recentlyAdded,
            'createdAt',
            'No problems saved yet',
            'Add your first DSA problem to start building your C++ notebook.'
          )}
        </Card>

        <Card>
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Badge tone="cyan" className="px-2 py-0.5">Updated</Badge>
              <h2 className="text-base font-bold text-text">Recently Updated</h2>
            </div>
            <Button variant="ghost" size="sm" onClick={() => navigate('/assistant')}>
              Ask AI <ArrowRight className="w-3.5 h-3.5" />
            </Button>
          </div>
          {renderList(
            recentlyUpdated,
            'updatedAt',
            'No recent updates',
            'Edit notes or add a new approach to see updates here.'
          )}
        </Card>
      </div>
    </div>
  );
}
