import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Check, RotateCcw, Sparkles, ArrowRight } from 'lucide-react';
import { api } from '../api/client';
import { useToast } from '../context/ToastContext';
import { useAiWidget } from '../context/AiWidgetContext';
import {
  Button,
  Card,
  DifficultyBadge,
  StatusBadge,
  EmptyState,
  Skeleton,
  PageHeader,
} from '../components/ui';
import { formatShortDate } from '../utils/format';

export function RevisionPage({ onDataChanged, refreshKey }) {
  const [problems, setProblems] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const { toast } = useToast();
  const { openWidget } = useAiWidget();

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.problems.list({ sort: 'updated_desc' });
      setProblems(res.problems || []);
    } catch (err) {
      toast(err.message || 'Failed to load revision queue', 'error');
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    load();
  }, [load, refreshKey]);

  const markRevised = async (p) => {
    try {
      const res = await api.problems.toggleRevision(p._id, { markRevised: true, needsRevision: false });
      setProblems((prev) => prev.map((item) => (item._id === p._id ? res.problem : item)));
      toast(`Marked "${p.title}" as revised`);
      onDataChanged?.();
    } catch (err) {
      toast(err.message, 'error');
    }
  };

  const toggleFlag = async (p) => {
    try {
      const res = await api.problems.toggleRevision(p._id, { needsRevision: !p.needsRevision });
      setProblems((prev) => prev.map((item) => (item._id === p._id ? res.problem : item)));
      toast(res.problem.needsRevision ? 'Added to queue' : 'Removed from queue', 'info');
      onDataChanged?.();
    } catch (err) {
      toast(err.message, 'error');
    }
  };

  const dueQueue = problems.filter((p) => p.needsRevision);
  const revisedHistory = problems
    .filter((p) => (p.revisionCount || 0) > 0 && !p.needsRevision)
    .sort((a, b) => new Date(b.lastRevisedAt || 0) - new Date(a.lastRevisedAt || 0));

  return (
    <div className="space-y-6">
      <PageHeader
        title="Revision"
        description="Revisit flagged problems to lock in patterns."
        actions={
          <Button variant="secondary" size="sm" onClick={() => navigate('/problems')}>
            Browse Problems <ArrowRight className="w-3.5 h-3.5" />
          </Button>
        }
      />

      {loading ? (
        <div className="space-y-3">
          <Skeleton className="h-20" />
          <Skeleton className="h-20" />
        </div>
      ) : (
        <>
          <section className="space-y-3">
            <h2 className="text-sm font-semibold text-text">
              Due for Revision ({dueQueue.length})
            </h2>

            {dueQueue.length === 0 ? (
              <EmptyState
                icon={RotateCcw}
                title="Queue is empty"
                description="Flag any problem from All Problems or its detail page to review it here later."
              />
            ) : (
              <div className="space-y-2.5">
                {dueQueue.map((p) => (
                  <Card
                    key={p._id}
                    className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <button
                      type="button"
                      onClick={() => navigate(`/problems/${p._id}`)}
                      className="text-left min-w-0 flex-1 group"
                    >
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-semibold text-text group-hover:text-accent-ink transition-colors truncate">
                          {p.title}
                        </span>
                        <DifficultyBadge difficulty={p.difficulty} />
                        <StatusBadge status={p.status} />
                      </div>
                      <div className="text-xs text-text-muted mt-1">
                        {p.topic}
                        {p.revisionCount > 0 ? ` · Revised ${p.revisionCount}x` : ''}
                        {p.lastRevisedAt ? ` · Last ${formatShortDate(p.lastRevisedAt)}` : ''}
                      </div>
                    </button>

                    <div className="flex items-center gap-2 shrink-0">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() =>
                          openWidget({ problemId: p._id, problemTitle: p.title, activeApproachIndex: null })
                        }
                        title="Ask AI"
                      >
                        <Sparkles className="w-3.5 h-3.5" />
                      </Button>
                      <Button type="button" size="sm" onClick={(e) => { e.stopPropagation(); markRevised(p); }}>
                        <Check className="w-3.5 h-3.5" /> Mark Revised
                      </Button>
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </section>

          {revisedHistory.length > 0 && (
            <section className="space-y-3">
              <h2 className="text-sm font-semibold text-text">Recently Revised</h2>
              <div className="ui-card overflow-hidden p-0 divide-y divide-border">
                {revisedHistory.map((p) => (
                  <div
                    key={p._id}
                    className="px-4 py-3 flex items-center justify-between gap-3 hover:bg-surface-hover transition-colors"
                  >
                    <button
                      type="button"
                      onClick={() => navigate(`/problems/${p._id}`)}
                      className="text-left min-w-0 flex-1"
                    >
                      <div className="text-sm font-medium text-text truncate">{p.title}</div>
                      <div className="text-xs text-text-muted">
                        Revised {p.revisionCount}x · Last {formatShortDate(p.lastRevisedAt)}
                      </div>
                    </button>
                    <Button size="sm" variant="secondary" onClick={() => toggleFlag(p)}>
                      <RotateCcw className="w-3.5 h-3.5" /> Revise Again
                    </Button>
                  </div>
                ))}
              </div>
            </section>
          )}
        </>
      )}
    </div>
  );
}
