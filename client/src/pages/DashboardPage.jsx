import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, ArrowRight, ExternalLink, BookOpen, Sparkles } from 'lucide-react';
import { api } from '../api/client';
import { useAiWidget } from '../context/AiWidgetContext';
import { Card, Button, DifficultyBadge, StatusBadge, EmptyState, Skeleton } from '../components/ui';
import { RetroWindow } from '../components/retro/RetroWindow';
import { FolderIcon } from '../components/retro/FolderIcon';
import { formatShortDate } from '../utils/format';

export function DashboardPage({ onQuickAdd, refreshKey }) {
  const [dash, setDash] = useState(null);
  const [topics, setTopics] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const { openWidget } = useAiWidget();

  useEffect(() => {
    let active = true;
    setLoading(true);
    Promise.all([api.problems.dashboard(), api.topics.summary()])
      .then(([dRes, tRes]) => {
        if (!active) return;
        setDash(dRes);
        setTopics((tRes.topics || []).filter((t) => t.total > 0));
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [refreshKey]);

  const stats = dash?.stats || { totalProblems: 0, totalSolved: 0 };
  const recent = dash?.recentlyAdded || [];

  return (
    <RetroWindow title="AlgoVault — Dashboard">
      {loading && !dash ? (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Skeleton className="h-24" />
            <Skeleton className="h-24" />
          </div>
          <Skeleton className="h-52" />
        </div>
      ) : (
        <div className="space-y-6">
          {/* Header with single primary action */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="text-2xl font-bold text-text">Overview</h1>
              <p className="text-xs text-text-muted mt-0.5">
                Your DSA problems, topics, and C++ solutions in one place.
              </p>
            </div>
            <Button onClick={onQuickAdd}>
              <Plus className="w-4 h-4" /> Add Problem
            </Button>
          </div>

          {/* Minimal Essential Stats: Total & Solved */}
          <div className="grid grid-cols-2 gap-4 max-w-lg">
            <Card className="p-4">
              <div className="text-xs font-mono uppercase text-text-muted font-bold">
                Total Problems
              </div>
              <div className="text-4xl font-mono font-bold text-text mt-1">
                {stats.totalProblems}
              </div>
            </Card>
            <Card className="p-4">
              <div className="text-xs font-mono uppercase text-text-muted font-bold">
                Solved Problems
              </div>
              <div className="text-4xl font-mono font-bold text-easy mt-1">
                {stats.totalSolved}
              </div>
            </Card>
          </div>

          {/* Topic-wise Organization (only started topics, clean folder grid) */}
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-mono font-bold uppercase tracking-wide text-text-secondary">
                Topics
              </h2>
              <button
                type="button"
                onClick={() => navigate('/topics')}
                className="inline-flex items-center gap-1 text-xs font-bold text-accent-ink hover:underline"
              >
                All topics <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
            {topics.length === 0 ? (
              <p className="text-xs text-text-muted p-4 rounded-lg border-2 border-dashed border-border/50 bg-bg-elevated">
                No topics populated yet. Topics appear here as soon as you add problems.
              </p>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 gap-3">
                {topics.map((t) => (
                  <button
                    key={t.name}
                    type="button"
                    onClick={() => navigate(`/problems?topic=${encodeURIComponent(t.name)}`)}
                    className="ui-card ui-card-interactive p-3 flex items-center gap-2.5 text-left"
                  >
                    <FolderIcon size={34} />
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-text truncate">{t.name}</div>
                      <div className="text-[11px] font-mono text-text-muted">
                        {t.solved}/{t.total}
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </section>

          {/* Recently Added / Practiced */}
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-mono font-bold uppercase tracking-wide text-text-secondary">
                Recently Added
              </h2>
              {recent.length > 0 && (
                <button
                  type="button"
                  onClick={() => navigate('/problems')}
                  className="inline-flex items-center gap-1 text-xs font-bold text-accent-ink hover:underline"
                >
                  View all <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {recent.length === 0 ? (
              <EmptyState
                icon={BookOpen}
                title="No problems yet"
                description="Save your first DSA problem to organize topics, patterns, and C++ solutions."
              />
            ) : (
              <div className="rounded-lg border-2 border-border overflow-hidden divide-y divide-border/30 bg-surface">
                {recent.map((p) => (
                  <div
                    key={p._id}
                    onClick={() => navigate(`/problems/${p._id}`)}
                    className="px-4 py-3 flex items-center justify-between gap-3 cursor-pointer hover:bg-surface-hover transition-colors"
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
                      <div className="text-xs font-mono text-text-muted mt-0.5">
                        {p.topic} · {formatShortDate(p.createdAt)}
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <DifficultyBadge difficulty={p.difficulty} />
                      <StatusBadge status={p.status} />
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          openWidget({
                            problemId: p._id,
                            problemTitle: p.title,
                            activeApproachIndex: null,
                          });
                        }}
                        className="p-1.5 rounded hover:bg-[#778EE8]/20 text-[#495DC4] hover:text-[#2E3E8C]"
                        title="Ask AI about this problem"
                      >
                        <Sparkles className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}
    </RetroWindow>
  );
}
