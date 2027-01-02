import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Plus,
  Search,
  ExternalLink,
  Pencil,
  Trash2,
  X,
  BookOpen,
  Sparkles,
  RotateCcw,
  SlidersHorizontal,
  LayoutGrid,
  List,
} from 'lucide-react';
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
  PageHeader,
} from '../components/ui';
import { DIFFICULTIES, STATUSES, PLATFORMS } from '../constants/dsa';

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
  const [platform, setPlatform] = useState(searchParams.get('platform') || '');
  const [revisionOnly, setRevisionOnly] = useState(searchParams.get('revision') === '1');
  const [sort, setSort] = useState(searchParams.get('sort') || 'date_added_desc');
  const [showFilters, setShowFilters] = useState(
    Boolean(searchParams.get('topic') || searchParams.get('pattern') || searchParams.get('platform'))
  );
  const [viewMode, setViewMode] = useState(() => {
    try {
      return localStorage.getItem('algovault-problems-view') || 'list';
    } catch {
      return 'list';
    }
  });

  const navigate = useNavigate();
  const { toast } = useToast();
  const { openWidget } = useAiWidget();

  useEffect(() => {
    const t = searchParams.get('topic');
    const p = searchParams.get('pattern');
    const s = searchParams.get('status');
    const q = searchParams.get('search');
    const r = searchParams.get('revision');
    if (t !== null) { setTopic(t); if (t) setShowFilters(true); }
    if (p !== null) { setPattern(p); if (p) setShowFilters(true); }
    if (s !== null) setStatus(s);
    if (q !== null) setSearch(q);
    if (r !== null) setRevisionOnly(r === '1');
  }, [searchParams]);

  const setView = (mode) => {
    setViewMode(mode);
    try {
      localStorage.setItem('algovault-problems-view', mode);
    } catch {
      // ignore
    }
  };

  const fetchProblems = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.problems.list({
        search: search.trim() || undefined,
        topic: topic || undefined,
        pattern: pattern || undefined,
        difficulty: difficulty || undefined,
        status: status || undefined,
        platform: platform || undefined,
        revision: revisionOnly ? '1' : undefined,
        sort,
      });
      setProblems(res.problems || []);
    } catch (err) {
      toast(err.message || 'Failed to load problems', 'error');
    } finally {
      setLoading(false);
    }
  }, [search, topic, pattern, difficulty, status, platform, revisionOnly, sort, toast]);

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
    setPlatform('');
    setRevisionOnly(false);
    setSort('date_added_desc');
    setSearchParams({});
  };

  const hasFilters = Boolean(search || topic || pattern || difficulty || status || platform || revisionOnly);
  const advancedFilterCount = [topic, pattern, platform, revisionOnly].filter(Boolean).length;

  const handleToggleRevision = async (e, p) => {
    e.stopPropagation();
    try {
      const res = await api.problems.toggleRevision(p._id, { needsRevision: !p.needsRevision });
      setProblems((prev) => prev.map((item) => (item._id === p._id ? res.problem : item)));
      toast(res.problem.needsRevision ? 'Added to revision queue' : 'Removed from revision queue', 'info');
      onDataChanged?.();
    } catch (err) {
      toast(err.message, 'error');
    }
  };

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
      <PageHeader
        title="All Problems"
        description={`${problems.length} ${problems.length === 1 ? 'problem' : 'problems'}${
          topic ? ` in ${topic}` : pattern ? ` using ${pattern}` : ''
        }`}
        actions={
          <Button size="sm" onClick={() => onQuickAdd(topic || undefined, pattern || undefined)}>
            <Plus className="w-4 h-4" /> Add Problem
          </Button>
        }
      />

      {/* Primary Compact Toolbar */}
      <div className="space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center gap-2.5">
          <div className="relative flex-1 min-w-0">
            <Search className="w-4 h-4 text-text-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search problems..."
              className="pl-9 h-9 text-sm"
            />
          </div>

          <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap shrink-0">
            <Select
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value)}
              className="w-auto min-w-[120px] h-9 py-0 text-xs shrink-0"
              aria-label="Filter by difficulty"
            >
              <option value="">Difficulty</option>
              {DIFFICULTIES.map((d) => (
                <option key={d} value={d}>{d}</option>
              ))}
            </Select>

            <Select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="w-auto min-w-[112px] h-9 py-0 text-xs shrink-0"
              aria-label="Filter by status"
            >
              <option value="">Status</option>
              {STATUSES.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </Select>

            <button
              type="button"
              onClick={() => setShowFilters((s) => !s)}
              className={`h-9 px-3 rounded-lg border text-xs font-medium inline-flex items-center gap-1.5 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-accent/60 shrink-0 ${
                showFilters || advancedFilterCount > 0
                  ? 'border-accent/40 bg-accent-soft text-accent-ink'
                  : 'border-border-strong bg-surface text-text-secondary hover:text-text hover:bg-surface-hover'
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>Filters</span>
              {advancedFilterCount > 0 && (
                <span className="px-1.5 py-0.2 rounded-full bg-accent text-white text-[10px]">
                  {advancedFilterCount}
                </span>
              )}
            </button>

            {/* List / Grid View Toggle */}
            <div className="inline-flex rounded-lg border border-border-strong bg-bg-elevated p-0.5 shrink-0">
              <button
                type="button"
                onClick={() => setView('list')}
                className={`h-7 w-7 rounded-md flex items-center justify-center transition-colors ${
                  viewMode === 'list' ? 'bg-surface text-text shadow-sm' : 'text-text-muted hover:text-text'
                }`}
                title="List view"
                aria-label="List view"
              >
                <List className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setView('grid')}
                className={`h-7 w-7 rounded-md flex items-center justify-center transition-colors ${
                  viewMode === 'grid' ? 'bg-surface text-text shadow-sm' : 'text-text-muted hover:text-text'
                }`}
                title="Grid view"
                aria-label="Grid view"
              >
                <LayoutGrid className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Progressive-disclosure secondary filters */}
        <AnimatePresence>
          {showFilters && (
            <motion.div
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.14 }}
              className="p-3.5 rounded-xl border border-border bg-bg-elevated grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5 items-center"
            >
              <Select value={topic} onChange={(e) => setTopic(e.target.value)} className="h-9 py-0 text-xs">
                <option value="">All Topics</option>
                {availableTopics.map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </Select>
              <Select value={pattern} onChange={(e) => setPattern(e.target.value)} className="h-9 py-0 text-xs">
                <option value="">All Patterns</option>
                {availablePatterns.map((pat) => (
                  <option key={pat} value={pat}>{pat}</option>
                ))}
              </Select>
              <Select value={platform} onChange={(e) => setPlatform(e.target.value)} className="h-9 py-0 text-xs">
                <option value="">All Platforms</option>
                {PLATFORMS.map((pl) => (
                  <option key={pl} value={pl}>{pl}</option>
                ))}
              </Select>
              <Select value={sort} onChange={(e) => setSort(e.target.value)} className="h-9 py-0 text-xs">
                <option value="date_added_desc">Newest first</option>
                <option value="date_added_asc">Oldest first</option>
                <option value="updated_desc">Recently updated</option>
                <option value="difficulty_asc">Easy → Hard</option>
                <option value="difficulty_desc">Hard → Easy</option>
                <option value="title_asc">Title A → Z</option>
              </Select>
              <button
                type="button"
                onClick={() => setRevisionOnly((r) => !r)}
                className={`h-9 px-3 rounded-lg border text-xs font-medium inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap ${
                  revisionOnly
                    ? 'border-accent/40 bg-accent-soft text-accent-ink'
                    : 'border-border-strong bg-surface text-text-secondary hover:text-text'
                }`}
              >
                <RotateCcw className="w-3.5 h-3.5" /> Revision only
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {hasFilters && (
          <div className="flex items-center justify-end">
            <button
              type="button"
              onClick={clearFilters}
              className="inline-flex items-center gap-1 text-xs font-medium text-accent-ink hover:underline"
            >
              <X className="w-3.5 h-3.5" /> Reset filters
            </button>
          </div>
        )}
      </div>

      {/* Content */}
      {loading ? (
        <div className="space-y-2.5">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-14 w-full" />
          ))}
        </div>
      ) : problems.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title={hasFilters ? 'No matching problems' : 'No problems yet'}
          description={
            hasFilters ? 'Try clearing a filter or searching differently.' : 'Add your first problem to start tracking.'
          }
          action={
            hasFilters ? (
              <Button variant="secondary" size="sm" onClick={clearFilters}>
                Reset filters
              </Button>
            ) : (
              <Button size="sm" onClick={() => onQuickAdd()}>
                <Plus className="w-4 h-4" /> Add Problem
              </Button>
            )
          }
        />
      ) : viewMode === 'grid' ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {problems.map((p) => (
            <div
              key={p._id}
              onClick={() => navigate(`/problems/${p._id}`)}
              className="ui-card ui-card-interactive p-4 flex flex-col justify-between gap-3 cursor-pointer"
            >
              <div className="space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="text-sm font-semibold text-text leading-snug line-clamp-2">
                    {p.title}
                  </h3>
                  <DifficultyBadge difficulty={p.difficulty} />
                </div>
                <div className="flex flex-wrap gap-1.5">
                  <Badge tone="neutral">{p.topic}</Badge>
                  {(p.patterns || []).slice(0, 2).map((pat) => (
                    <Badge key={pat} tone="cyan">{pat}</Badge>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-border">
                <div className="flex items-center gap-1.5">
                  <StatusBadge status={p.status} />
                  {p.needsRevision && (
                    <Badge tone="accent">Revise</Badge>
                  )}
                </div>
                <div className="flex items-center gap-0.5" onClick={(e) => e.stopPropagation()}>
                  <button
                    type="button"
                    onClick={(e) => handleToggleRevision(e, p)}
                    className={`p-1.5 rounded-md transition-colors ${
                      p.needsRevision ? 'text-accent-ink bg-accent-soft' : 'text-text-muted hover:text-text hover:bg-surface-muted'
                    }`}
                    title={p.needsRevision ? 'Remove from revision' : 'Mark for revision'}
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => openWidget({ problemId: p._id, problemTitle: p.title, activeApproachIndex: null })}
                    className="p-1.5 rounded-md text-text-muted hover:text-accent-ink hover:bg-accent-soft transition-colors"
                    title="Ask AI"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onEditProblem(p)}
                    className="p-1.5 rounded-md text-text-muted hover:text-text hover:bg-surface-muted transition-colors"
                    title="Edit"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <>
          {/* Compact Desktop Table */}
          <div className="hidden md:block ui-card overflow-hidden p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-border bg-bg-elevated text-[11px] font-medium text-text-muted">
                    <th className="py-2.5 px-4">Problem</th>
                    <th className="py-2.5 px-3">Difficulty</th>
                    <th className="py-2.5 px-3">Topic</th>
                    <th className="py-2.5 px-3">Pattern</th>
                    <th className="py-2.5 px-3">Status</th>
                    <th className="py-2.5 px-3 text-center">Revision</th>
                    <th className="py-2.5 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border text-sm">
                  {problems.map((p) => (
                    <tr
                      key={p._id}
                      onClick={() => navigate(`/problems/${p._id}`)}
                      className="hover:bg-surface-hover cursor-pointer transition-colors"
                    >
                      <td className="py-3 px-4 max-w-[280px]">
                        <div className="flex items-center gap-1.5 min-w-0">
                          <span className="font-medium text-text truncate">{p.title}</span>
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
                      </td>
                      <td className="py-3 px-3 whitespace-nowrap">
                        <DifficultyBadge difficulty={p.difficulty} />
                      </td>
                      <td className="py-3 px-3 whitespace-nowrap text-xs text-text-secondary">
                        {p.topic}
                      </td>
                      <td className="py-3 px-3 max-w-[180px]">
                        <div className="flex flex-wrap gap-1">
                          {(p.patterns || []).slice(0, 1).map((pat) => (
                            <Badge key={pat} tone="cyan">{pat}</Badge>
                          ))}
                          {(p.patterns || []).length > 1 && (
                            <span className="text-[11px] text-text-muted font-mono">
                              +{p.patterns.length - 1}
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="py-3 px-3 whitespace-nowrap">
                        <StatusBadge status={p.status} />
                      </td>
                      <td className="py-3 px-3 text-center whitespace-nowrap">
                        <button
                          type="button"
                          onClick={(e) => handleToggleRevision(e, p)}
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-medium border transition-colors ${
                            p.needsRevision
                              ? 'bg-accent-soft text-accent-ink border-accent/25'
                              : 'bg-transparent text-text-muted border-transparent hover:border-border hover:text-text'
                          }`}
                          title={p.needsRevision ? 'Remove from revision queue' : 'Add to revision queue'}
                        >
                          <RotateCcw className="w-3 h-3" />
                          {p.needsRevision ? 'Due' : '—'}
                        </button>
                      </td>
                      <td
                        className="py-3 px-4 text-right whitespace-nowrap"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <div className="inline-flex items-center gap-0.5">
                          <button
                            type="button"
                            onClick={() => openWidget({ problemId: p._id, problemTitle: p.title, activeApproachIndex: null })}
                            className="p-1.5 rounded-md text-text-muted hover:text-accent-ink hover:bg-accent-soft transition-colors"
                            title="Ask AI"
                          >
                            <Sparkles className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onEditProblem(p)}
                            className="p-1.5 rounded-md text-text-muted hover:text-text hover:bg-surface-muted transition-colors"
                            title="Edit"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(p)}
                            className="p-1.5 rounded-md text-text-muted hover:text-danger hover:bg-danger/10 transition-colors"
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

          {/* Mobile Stacked List */}
          <div className="md:hidden space-y-2.5">
            {problems.map((p) => (
              <div
                key={p._id}
                onClick={() => navigate(`/problems/${p._id}`)}
                className="ui-card ui-card-interactive p-3.5 space-y-2.5 cursor-pointer"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-text truncate">{p.title}</div>
                    <div className="text-xs text-text-muted mt-0.5">
                      {p.topic}
                      {(p.patterns || [])[0] ? ` · ${p.patterns[0]}` : ''}
                    </div>
                  </div>
                  <DifficultyBadge difficulty={p.difficulty} />
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-border">
                  <div className="flex items-center gap-1.5">
                    <StatusBadge status={p.status} />
                    {p.needsRevision && <Badge tone="accent">Revise</Badge>}
                  </div>
                  <div className="flex items-center gap-0.5" onClick={(e) => e.stopPropagation()}>
                    <button
                      type="button"
                      onClick={(e) => handleToggleRevision(e, p)}
                      className={`p-1.5 rounded-md ${p.needsRevision ? 'text-accent-ink' : 'text-text-muted'}`}
                      aria-label="Toggle revision"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => openWidget({ problemId: p._id, problemTitle: p.title, activeApproachIndex: null })}
                      className="p-1.5 text-accent-ink"
                      aria-label="Ask AI"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onEditProblem(p)}
                      className="p-1.5 text-text-muted"
                      aria-label="Edit"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
        title="Delete Problem"
        description={`Delete "${deleteTarget?.title}" and its saved solutions?`}
        confirmText="Delete"
        loading={deleting}
      />
    </div>
  );
}
