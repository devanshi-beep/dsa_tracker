import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Plus, Search, ExternalLink, Pencil, Trash2, X, BookOpen, Code2, Sparkles } from 'lucide-react';
import { api } from '../api/client';
import { useToast } from '../context/ToastContext';
import { useAiWidget } from '../context/AiWidgetContext';
import {
  Button,
  Input,
  Select,
  DifficultyBadge,
  StatusBadge,
  Badge,
  EmptyState,
  ConfirmDialog,
  Skeleton,
} from '../components/ui';
import { RetroWindow } from '../components/retro/RetroWindow';
import { DIFFICULTIES, STATUSES } from '../constants/dsa';
import { formatShortDate } from '../utils/format';

export function ProblemsPage({
  onQuickAdd,
  onEditProblem,
  onDataChanged,
  availableTopics = [],
  availablePatterns = [],
  refreshKey,
}) {
  const [searchParams, setSearchParams] = useSearchParams();
  const [problems, setProblems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [topic, setTopic] = useState(searchParams.get('topic') || '');
  const [pattern, setPattern] = useState(searchParams.get('pattern') || '');
  const [difficulty, setDifficulty] = useState(searchParams.get('difficulty') || '');
  const [status, setStatus] = useState(searchParams.get('status') || '');
  const [sort, setSort] = useState(searchParams.get('sort') || 'date_added_desc');

  const navigate = useNavigate();
  const { toast } = useToast();
  const { openWidget } = useAiWidget();

  useEffect(() => {
    const t = searchParams.get('topic');
    const p = searchParams.get('pattern');
    const q = searchParams.get('search');
    if (t !== null) setTopic(t);
    if (p !== null) setPattern(p);
    if (q !== null) setSearch(q);
  }, [searchParams]);

  const fetchProblems = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.problems.list({
        search: search.trim() || undefined,
        topic: topic || undefined,
        pattern: pattern || undefined,
        difficulty: difficulty || undefined,
        status: status || undefined,
        sort,
      });
      setProblems(res.problems || []);
    } catch (err) {
      toast(err.message || 'Failed to load problems', 'error');
    } finally {
      setLoading(false);
    }
  }, [search, topic, pattern, difficulty, status, sort, toast]);

  useEffect(() => {
    const timer = setTimeout(fetchProblems, 140);
    return () => clearTimeout(timer);
  }, [fetchProblems, refreshKey]);

  const clearFilters = () => {
    setSearch('');
    setTopic('');
    setPattern('');
    setDifficulty('');
    setStatus('');
    setSort('date_added_desc');
    setSearchParams({});
  };

  const hasFilters = Boolean(search || topic || pattern || difficulty || status);

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.problems.remove(deleteTarget._id);
      toast(`Deleted "${deleteTarget.title}"`);
      setDeleteTarget(null);
      fetchProblems();
      onDataChanged?.();
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setDeleting(false);
    }
  };

  const windowTitle = topic
    ? `Problems — ${topic}`
    : pattern
    ? `Problems — ${pattern}`
    : 'My Problems';

  return (
    <RetroWindow title={windowTitle} onClose={() => navigate('/')}>
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="text-xs font-mono text-text-muted">
            {problems.length} problem{problems.length === 1 ? '' : 's'}
          </div>
          <Button size="sm" onClick={() => onQuickAdd(topic || undefined, pattern || undefined)}>
            <Plus className="w-4 h-4" /> Add Problem
          </Button>
        </div>

        {/* Clean compact filter bar */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-2.5">
          <div className="lg:col-span-2 relative">
            <Search className="w-4 h-4 text-text-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search problems..."
              className="pl-9 text-xs"
            />
          </div>
          <Select value={topic} onChange={(e) => setTopic(e.target.value)} className="text-xs">
            <option value="">All Topics</option>
            {availableTopics.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </Select>
          <Select value={pattern} onChange={(e) => setPattern(e.target.value)} className="text-xs">
            <option value="">All Patterns</option>
            {availablePatterns.map((pat) => (
              <option key={pat} value={pat}>
                {pat}
              </option>
            ))}
          </Select>
          <Select value={difficulty} onChange={(e) => setDifficulty(e.target.value)} className="text-xs">
            <option value="">Difficulty</option>
            {DIFFICULTIES.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </Select>
          <Select value={status} onChange={(e) => setStatus(e.target.value)} className="text-xs">
            <option value="">Status</option>
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </Select>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-mono text-text-muted">Sort:</span>
            <Select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="w-auto py-1 px-2.5 text-xs"
            >
              <option value="date_added_desc">Newest first</option>
              <option value="date_added_asc">Oldest first</option>
              <option value="updated_desc">Recently updated</option>
              <option value="difficulty_asc">Easy → Hard</option>
              <option value="difficulty_desc">Hard → Easy</option>
              <option value="title_asc">Title A → Z</option>
            </Select>
          </div>
          {hasFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className="inline-flex items-center gap-1 text-xs font-mono font-bold text-accent-ink hover:underline"
            >
              <X className="w-3.5 h-3.5" /> Reset filters
            </button>
          )}
        </div>

        {loading ? (
          <div className="space-y-2.5">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-14 w-full" />
            ))}
          </div>
        ) : problems.length === 0 ? (
          <EmptyState
            icon={BookOpen}
            title={hasFilters ? 'No matching problems' : 'No problems added yet'}
            description={
              hasFilters
                ? 'Try resetting your filters.'
                : 'Add your first problem using the Add Problem button above.'
            }
          />
        ) : (
          <>
            <div className="hidden md:block rounded-lg border-2 border-border overflow-hidden bg-surface">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-bg-elevated border-b-2 border-border font-mono text-[10px] uppercase tracking-wider text-text font-bold">
                      <th className="py-2.5 px-3.5">Problem</th>
                      <th className="py-2.5 px-3">Topic</th>
                      <th className="py-2.5 px-3">Pattern</th>
                      <th className="py-2.5 px-3">Difficulty</th>
                      <th className="py-2.5 px-3">Status</th>
                      <th className="py-2.5 px-3">C++</th>
                      <th className="py-2.5 px-3.5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/30 text-sm">
                    {problems.map((p) => (
                      <tr
                        key={p._id}
                        onClick={() => navigate(`/problems/${p._id}`)}
                        className="hover:bg-surface-hover cursor-pointer transition-colors"
                      >
                        <td className="py-3 px-3.5 max-w-[260px]">
                          <div className="flex items-center gap-1.5">
                            <span className="font-bold text-text truncate">{p.title}</span>
                            {p.url && (
                              <a
                                href={p.url}
                                target="_blank"
                                rel="noreferrer"
                                onClick={(e) => e.stopPropagation()}
                                className="text-text-muted hover:text-accent-ink shrink-0"
                                title="Open link"
                              >
                                <ExternalLink className="w-3.5 h-3.5" />
                              </a>
                            )}
                          </div>
                          <div className="font-mono text-[10px] text-text-muted mt-0.5">
                            {p.platform} · {formatShortDate(p.createdAt)}
                          </div>
                        </td>
                        <td className="py-3 px-3 whitespace-nowrap">
                          <Badge tone="neutral">{p.topic}</Badge>
                        </td>
                        <td className="py-3 px-3 max-w-[180px]">
                          <div className="flex flex-wrap gap-1">
                            {(p.patterns || []).slice(0, 2).map((pat) => (
                              <Badge key={pat} tone="cyan" className="text-[9px]">
                                {pat}
                              </Badge>
                            ))}
                            {(p.patterns || []).length > 2 && (
                              <span className="font-mono text-[10px] text-text-muted">
                                +{p.patterns.length - 2}
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="py-3 px-3 whitespace-nowrap">
                          <DifficultyBadge difficulty={p.difficulty} />
                        </td>
                        <td className="py-3 px-3 whitespace-nowrap">
                          <StatusBadge status={p.status} />
                        </td>
                        <td className="py-3 px-3 font-mono text-xs text-text-secondary whitespace-nowrap">
                          <span className="inline-flex items-center gap-1">
                            <Code2 className="w-3.5 h-3.5 text-[#778EE8]" />
                            {(p.approaches || []).length}
                          </span>
                        </td>
                        <td
                          className="py-3 px-3.5 text-right whitespace-nowrap"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <div className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() =>
                                openWidget({
                                  problemId: p._id,
                                  problemTitle: p.title,
                                  activeApproachIndex: null,
                                })
                              }
                              className="p-1.5 rounded hover:bg-[#778EE8]/20 text-[#495DC4] hover:text-[#2E3E8C]"
                              title="Open AI Mentor for this problem"
                            >
                              <Sparkles className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => onEditProblem(p)}
                              className="p-1.5 rounded hover:bg-surface-muted text-text-muted hover:text-text"
                              title="Edit"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => setDeleteTarget(p)}
                              className="p-1.5 rounded hover:bg-[#fadbd8] text-text-muted hover:text-[#8c2626]"
                              title="Delete"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="md:hidden space-y-2.5">
              {problems.map((p) => (
                <div
                  key={p._id}
                  onClick={() => navigate(`/problems/${p._id}`)}
                  className="ui-card ui-card-interactive p-3.5 space-y-2 cursor-pointer"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="font-bold text-text truncate">{p.title}</div>
                      <div className="font-mono text-[10px] text-text-muted mt-0.5">
                        {p.topic} · {(p.approaches || []).length} C++
                      </div>
                    </div>
                    <DifficultyBadge difficulty={p.difficulty} />
                  </div>
                  <div className="flex items-center justify-between pt-2 border-t border-border/30">
                    <StatusBadge status={p.status} />
                    <div className="flex gap-1" onClick={(e) => e.stopPropagation()}>
                      <button
                        type="button"
                        onClick={() =>
                          openWidget({
                            problemId: p._id,
                            problemTitle: p.title,
                            activeApproachIndex: null,
                          })
                        }
                        className="p-1.5 text-[#495DC4]"
                        title="Ask AI"
                      >
                        <Sparkles className="w-3.5 h-3.5" />
                      </button>
                      <button onClick={() => onEditProblem(p)} className="p-1.5 text-text-muted">
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button onClick={() => setDeleteTarget(p)} className="p-1.5 text-[#bf3636]">
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
        title="Delete Problem"
        description={`Permanently delete "${deleteTarget?.title}" and its saved solutions?`}
        confirmText="Delete"
        loading={deleting}
      />
    </RetroWindow>
  );
}
