import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Layers, Plus, Search } from 'lucide-react';
import { api } from '../api/client';
import { useTheme } from '../context/ThemeContext';
import { Card, Button, Input, ProgressBar, Skeleton } from '../components/ui';
import { DSA_TOPICS } from '../constants/dsa';

export function TopicsPage({ onQuickAdd, refreshKey }) {
  const [topics, setTopics] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all'); // all | active | untouched
  const navigate = useNavigate();
  const { theme } = useTheme();

  useEffect(() => {
    let active = true;
    setLoading(true);
    api.topics
      .summary()
      .then((res) => {
        if (active) setTopics(res.topics || []);
      })
      .catch(() => {
        if (active) setTopics([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [refreshKey]);

  const mergedTopics = useMemo(() => {
    const byName = new Map(topics.map((t) => [t.topic, t]));
    return DSA_TOPICS.map((name, idx) => {
      const stats = byName.get(name) || {
        topic: name,
        total: 0,
        solved: 0,
        remaining: 0,
        percentage: 0,
        easy: 0,
        medium: 0,
        hard: 0,
      };
      return { ...stats, index: idx + 1 };
    });
  }, [topics]);

  const filtered = useMemo(() => {
    return mergedTopics.filter((t) => {
      if (search.trim() && !t.topic.toLowerCase().includes(search.toLowerCase())) return false;
      if (filter === 'active' && t.total === 0) return false;
      if (filter === 'untouched' && t.total > 0) return false;
      return true;
    });
  }, [mergedTopics, search, filter]);

  const totals = useMemo(() => {
    return mergedTopics.reduce(
      (acc, t) => ({
        added: acc.added + t.total,
        solved: acc.solved + t.solved,
        startedTopics: acc.startedTopics + (t.total > 0 ? 1 : 0),
      }),
      { added: 0, solved: 0, startedTopics: 0 }
    );
  }, [mergedTopics]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-text">
            DSA Topic-wise Tracker
          </h1>
          <p className="text-sm text-text-muted mt-1">
            {totals.startedTopics} / {DSA_TOPICS.length} topics started • {totals.solved} solved out of{' '}
            {totals.added} tracked problems
          </p>
        </div>
        <Button size="sm" onClick={() => onQuickAdd()}>
          <Plus className="w-4 h-4" /> Add Problem
        </Button>
      </div>

      {/* Filter Toolbar */}
      <Card className="p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="relative flex-1 min-w-[220px] max-w-md">
          <Search className="w-4 h-4 text-text-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter the 22 DSA topics..."
            className="pl-9"
          />
        </div>
        <div className="inline-flex rounded-xl p-1 bg-surface-muted border border-border">
          {[
            { id: 'all', label: 'All (22)' },
            { id: 'active', label: 'Started' },
            { id: 'untouched', label: 'Not Started' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setFilter(tab.id)}
              className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-colors ${
                filter === tab.id
                  ? theme === 'dark'
                    ? 'bg-violet-500 text-white'
                    : 'bg-[#d4f82d] text-[#111111] border border-[#141414]'
                  : 'text-text-muted hover:text-text'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </Card>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {Array.from({ length: 9 }).map((_, i) => (
            <Skeleton key={i} className="h-44" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((t) => (
            <Card
              key={t.topic}
              interactive
              onClick={() => navigate(`/problems?topic=${encodeURIComponent(t.topic)}`)}
              className="flex flex-col gap-4 group"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className={`w-9 h-9 rounded-xl flex items-center justify-center text-xs font-extrabold font-mono shrink-0 border border-border ${
                      t.solved > 0
                        ? theme === 'dark'
                          ? 'bg-violet-500/20 text-violet-300 border-violet-500/40'
                          : 'bg-[#d4f82d] text-[#111111]'
                        : 'bg-surface-muted text-text-muted'
                    }`}
                  >
                    {String(t.index).padStart(2, '0')}
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-sm font-bold text-text truncate">{t.topic}</h3>
                    <p className="text-[11px] text-text-muted">
                      {t.solved} solved • {t.remaining} remaining
                    </p>
                  </div>
                </div>
                <span className="text-sm font-extrabold font-mono text-text shrink-0">
                  {t.percentage}%
                </span>
              </div>

              <ProgressBar
                value={t.solved}
                max={Math.max(1, t.total)}
                color={theme === 'light' ? '#141414' : undefined}
              />

              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="rounded-xl bg-emerald-500/10 border border-emerald-500/25 py-1.5">
                  <div className="text-xs font-extrabold font-mono text-emerald-500">{t.easy}</div>
                  <div className="text-[10px] font-semibold text-text-muted">Easy</div>
                </div>
                <div className="rounded-xl bg-amber-500/10 border border-amber-500/25 py-1.5">
                  <div className="text-xs font-extrabold font-mono text-amber-500">{t.medium}</div>
                  <div className="text-[10px] font-semibold text-text-muted">Medium</div>
                </div>
                <div className="rounded-xl bg-rose-500/10 border border-rose-500/25 py-1.5">
                  <div className="text-xs font-extrabold font-mono text-rose-500">{t.hard}</div>
                  <div className="text-[10px] font-semibold text-text-muted">Hard</div>
                </div>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-border/50 text-xs">
                <span className="text-text-muted font-medium">
                  {t.total} total problem{t.total === 1 ? '' : 's'}
                </span>
                <span className="inline-flex items-center gap-1 font-bold text-accent-ink group-hover:translate-x-0.5 transition-transform">
                  Open <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </Card>
          ))}
        </div>
      )}

      {!loading && filtered.length === 0 && (
        <Card className="py-12 text-center">
          <Layers className="w-8 h-8 mx-auto text-text-muted mb-2" />
          <p className="text-sm font-semibold text-text">No topics match "{search}"</p>
        </Card>
      )}
    </div>
  );
}
