import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  Plus,
  Search,
  ExternalLink,
  Pencil,
  Trash2,
  X,
  BookOpen,
  Code2,
} from 'lucide-react';
import { api } from '../api/client';
import { useToast } from '../context/ToastContext';
import {
  Card,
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
import { PLATFORMS, DIFFICULTIES, STATUSES } from '../constants/dsa';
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
  const [platform, setPlatform] = useState(searchParams.get('platform') || '');
  const [status, setStatus] = useState(searchParams.get('status') || '');
  const [sort, setSort] = useState(searchParams.get('sort') || 'date_added_desc');

  const navigate = useNavigate();
  const { toast } = useToast();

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
        platform: platform || undefined,
        status: status || undefined,
        sort,
      });
      setProblems(res.problems || []);
    } catch (err) {
      toast(err.message || 'Failed to load problems', 'error');
    } finally {
      setLoading(false);
    }
  }, [search, topic, pattern, difficulty, platform, status, sort, toast]);

  useEffect(() => {
    const timer = setTimeout(fetchProblems, 140);
    return () => clearTimeout(timer);
  }, [fetchProblems, refreshKey]);

  const clearFilters = () => {
    setSearch('');
    setTopic('');
    setPattern('');
    setDifficulty('');
    setPlatform('');
    setStatus('');
    setSort('date_added_desc');
    setSearchParams({});
  };

  const hasFilters = Boolean(search || topic || pattern || difficulty || platform || status);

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

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-text">
            All Problems
          </h1>
          <p className="text-sm text-text-muted mt-1">
            <span className="font-semibold text-text">{problems.length}</span> saved problem
            {problems.length === 1 ? '' : 's'}
            {topic ? ` • Topic: ${topic}` : ''}
            {pattern ? ` • Pattern: ${pattern}` : ''}
          </p>
        </div>
        <Button size="sm" onClick={() => onQuickAdd(topic || undefined, pattern || undefined)}>
          <Plus className="w-4 h-4" /> Add Problem
        </Button>
      </div>

      {/* Filters */}
      <Card className="p-4 space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
          <div className="lg:col-span-2 relative">
            <Search className="w-4 h-4 text-text-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search title, topic, pattern, or notes..."
              className="pl-9"
            />
          </div>

          <Select value={topic} onChange={(e) => setTopic(e.target.value)}>
            <option value="">All Topics</option>
            {availableTopics.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </Select>

          <Select value={pattern} onChange={(e) => setPattern(e.target.value)}>
            <option value="">All Patterns</option>
            {availablePatterns.map((pat) => (
              <option key={pat} value={pat}>
                {pat}
              </option>
            ))}
          </Select>

          <Select value={difficulty} onChange={(e) => setDifficulty(e.target.value)}>
            <option value="">All Difficulties</option>
            {DIFFICULTIES.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </Select>

          <Select value={platform} onChange={(e) => setPlatform(e.target.value)}>
            <option value="">All Platforms</option>
            {PLATFORMS.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </Select>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-border/60">
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-text-muted whitespace-nowrap">Status:</span>
              <Select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="w-auto py-1.5 px-3 text-xs"
              >
                <option value="">All</option>
                {STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </Select>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-text-muted whitespace-nowrap">Sort by:</span>
              <Select
                value={sort}
                onChange={(e) => setSort(e.target.value)}
                className="w-auto py-1.5 px-3 text-xs"
              >
                <option value="date_added_desc">Date Added (Newest)</option>
                <option value="date_added_asc">Date Added (Oldest)</option>
                <option value="updated_desc">Recently Updated</option>
                <option value="date_solved_desc">Date Solved</option>
                <option value="difficulty_asc">Difficulty (Easy → Hard)</option>
                <option value="difficulty_desc">Difficulty (Hard → Easy)</option>
                <option value="title_asc">Title (A → Z)</option>
                <option value="title_desc">Title (Z → A)</option>
              </Select>
            </div>
          </div>

          {hasFilters && (
            <Button variant="ghost" size="sm" onClick={clearFilters}>
              <X className="w-3.5 h-3.5" /> Clear filters
            </Button>
          )}
        </div>
      </Card>

      {/* Problem List */}
      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-16 w-full" />
          ))}
        </div>
      ) : problems.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title={hasFilters ? 'No matching problems found' : 'Your notebook is empty'}
          description={
            hasFilters
              ? 'Try clearing or adjusting your filters.'
              : 'Save your first DSA problem to organize multiple C++ solutions and ask AI to explain or review them.'
          }
          action={
            hasFilters ? (
              <Button variant="secondary" onClick={clearFilters}>
                Clear Filters
              </Button>
            ) : (
              <Button onClick={() => onQuickAdd(topic || undefined, pattern || undefined)}>
                <Plus className="w-4 h-4" /> Add Your First Problem
              </Button>
            )
          }
        />
      ) : (
        <>
          <Card className="hidden md:block p-0 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-border bg-surface-muted/60 text-[11px] uppercase tracking-wider text-text-muted font-bold">
                    <th className="py-3.5 px-4">Problem</th>
                    <th className="py-3.5 px-3">Topic</th>
                    <th className="py-3.5 px-3">Patterns</th>
                    <th className="py-3.5 px-3">Difficulty</th>
                    <th className="py-3.5 px-3">Status</th>
                    <th className="py-3.5 px-3">Approaches</th>
                    <th className="py-3.5 px-3">Added</th>
                    <th className="py-3.5 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/60 text-sm">
                  {problems.map((p) => (
                    <tr
                      key={p._id}
                      onClick={() => navigate(`/problems/${p._id}`)}
                      className="hover:bg-surface-hover/70 transition-colors cursor-pointer"
                    >
                      <td className="py-3.5 px-4 max-w-[260px]">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-text truncate">{p.title}</span>
                          {p.url && (
                            <a
                              href={p.url}
                              target="_blank"
                              rel="noreferrer"
                              onClick={(e) => e.stopPropagation()}
                              className="text-text-muted hover:text-accent-ink shrink-0"
                              title="Open original problem"
                            >
                              <ExternalLink className="w-3.5 h-3.5" />
                            </a>
                          )}
                        </div>
                        <div className="text-[11px] text-text-muted mt-0.5">{p.platform}</div>
                      </td>
                      <td className="py-3.5 px-3 whitespace-nowrap">
                        <Badge tone="neutral">{p.topic}</Badge>
                      </td>
                      <td className="py-3.5 px-3 max-w-[200px]">
                        <div className="flex flex-wrap gap-1">
                          {(p.patterns || []).slice(0, 2).map((pat) => (
                            <Badge key={pat} tone="cyan" className="text-[10px] px-2 py-0">
                              {pat}
                            </Badge>
                          ))}
                          {(p.patterns || []).length > 2 && (
                            <span className="text-[10px] text-text-muted font-mono">
                              +{p.patterns.length - 2}
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="py-3.5 px-3 whitespace-nowrap">
                        <DifficultyBadge difficulty={p.difficulty} />
                      </td>
                      <td className="py-3.5 px-3 whitespace-nowrap">
                        <StatusBadge status={p.status} />
                      </td>
                      <td className="py-3.5 px-3 whitespace-nowrap">
                        <span className="inline-flex items-center gap-1 text-xs font-mono text-text-secondary">
                          <Code2 className="w-3.5 h-3.5 text-accent-ink" />
                          {(p.approaches || []).length}
                        </span>
                      </td>
                      <td className="py-3.5 px-3 text-xs text-text-muted font-mono whitespace-nowrap">
                        {formatShortDate(p.createdAt)}
                      </td>
                      <td
                        className="py-3.5 px-4 text-right whitespace-nowrap"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <div className="inline-flex items-center gap-1">
                          <button
                            onClick={() => onEditProblem(p)}
                            className="p-1.5 rounded-lg text-text-muted hover:text-accent-ink hover:bg-surface-muted"
                            title="Edit problem info"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => setDeleteTarget(p)}
                            className="p-1.5 rounded-lg text-text-muted hover:text-rose-500 hover:bg-rose-500/10"
                            title="Delete problem"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>

          <div className="md:hidden space-y-3">
            {problems.map((p) => (
              <Card
                key={p._id}
                interactive
                onClick={() => navigate(`/problems/${p._id}`)}
                className="p-4 space-y-2.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="font-bold text-text truncate">{p.title}</div>
                    <div className="text-xs text-text-muted mt-0.5">
                      {p.platform} • {p.topic} • {(p.approaches || []).length} approaches
                    </div>
                  </div>
                  <DifficultyBadge difficulty={p.difficulty} />
                </div>
                <div className="flex items-center justify-between gap-2 pt-2 border-t border-border/50">
                  <StatusBadge status={p.status} />
                  <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                    <button onClick={() => onEditProblem(p)} className="p-1.5 rounded-lg text-text-muted">
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button onClick={() => setDeleteTarget(p)} className="p-1.5 rounded-lg text-rose-500">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
        title="Delete problem?"
        description={`Permanently delete "${deleteTarget?.title}" and all its saved approaches & AI chats?`}
        confirmText="Delete Problem"
        loading={deleting}
      />
    </div>
  );
}
