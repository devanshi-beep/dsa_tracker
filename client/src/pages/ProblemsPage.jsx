import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Plus, Search, ExternalLink, Pencil, Trash2, X, BookOpen, Code2 } from 'lucide-react';
import { api } from '../api/client';
import { useToast } from '../context/ToastContext';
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

  const windowTitle = topic
    ? `C:\\ALGOVAULT\\PROBLEMS\\${topic.toUpperCase().replace(/\s+/g, '_')}`
    : pattern
    ? `C:\\ALGOVAULT\\PATTERNS\\${pattern.toUpperCase().replace(/\s+/g, '_')}`
    : 'C:\\ALGOVAULT\\PROBLEMS';

  return (
    <RetroWindow
      title={windowTitle}
      onClose={() => navigate('/')}
      rightSlot={
        <span className="hidden sm:inline font-mono text-[10px] opacity-90">
          {problems.length} FILE{problems.length === 1 ? '' : 'S'}
        </span>
      }
    >
      <div className="space-y-5">
        {/* Top Action Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold text-text">My Problems Directory</h2>
            <p className="font-mono text-xs text-text-muted">
              {problems.length} record{problems.length === 1 ? '' : 's'}
              {topic ? ` • Topic: ${topic}` : ''}
              {pattern ? ` • Pattern: ${pattern}` : ''}
            </p>
          </div>
          <Button
            variant="orange"
            onClick={() => onQuickAdd(topic || undefined, pattern || undefined)}
          >
            <Plus className="w-4 h-4" />
            <span className="font-mono uppercase text-xs">+ ADD NEW PROBLEM</span>
          </Button>
        </div>

        {/* Filter Panel */}
        <div className="p-3.5 rounded-lg border-[1.5px] border-[#424B32] bg-bg-elevated space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-2.5">
            <div className="lg:col-span-2 relative">
              <Search className="w-4 h-4 text-text-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search title, topic, pattern, notes..."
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
              <option value="">All Difficulties</option>
              {DIFFICULTIES.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </Select>
            <Select value={platform} onChange={(e) => setPlatform(e.target.value)} className="text-xs">
              <option value="">All Platforms</option>
              {PLATFORMS.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </Select>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-border/40">
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-1.5">
                <span className="font-mono text-[10px] font-bold uppercase text-text-muted whitespace-nowrap">
                  Status:
                </span>
                <Select
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  className="w-auto py-1 px-2.5 text-xs"
                >
                  <option value="">All</option>
                  {STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </Select>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="font-mono text-[10px] font-bold uppercase text-text-muted whitespace-nowrap">
                  Sort:
                </span>
                <Select
                  value={sort}
                  onChange={(e) => setSort(e.target.value)}
                  className="w-auto py-1 px-2.5 text-xs"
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
                <X className="w-3.5 h-3.5" /> CLEAR
              </Button>
            )}
          </div>
        </div>

        {/* Table / Cards */}
        {loading ? (
          <div className="space-y-2.5">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-14 w-full" />
            ))}
          </div>
        ) : problems.length === 0 ? (
          <EmptyState
            icon={BookOpen}
            title={hasFilters ? 'No matching files found' : 'This folder is empty'}
            description={
              hasFilters
                ? 'Try clearing or adjusting your search filters.'
                : 'Click + ADD NEW PROBLEM to save your first DSA document.'
            }
            action={
              hasFilters ? (
                <Button variant="secondary" onClick={clearFilters}>
                  Clear Filters
                </Button>
              ) : (
                <Button variant="orange" onClick={() => onQuickAdd(topic || undefined, pattern || undefined)}>
                  <Plus className="w-4 h-4" /> ADD NEW PROBLEM
                </Button>
              )
            }
          />
        ) : (
          <>
            <div className="hidden md:block rounded-lg border-[1.5px] border-[#424B32] overflow-hidden bg-surface">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-[#69734D]/20 border-b-[1.5px] border-[#424B32] font-mono text-[10px] uppercase tracking-wider text-text font-bold">
                      <th className="py-2.5 px-3.5">Problem</th>
                      <th className="py-2.5 px-3">Topic</th>
                      <th className="py-2.5 px-3">Pattern</th>
                      <th className="py-2.5 px-3">Difficulty</th>
                      <th className="py-2.5 px-3">Platform</th>
                      <th className="py-2.5 px-3">Status</th>
                      <th className="py-2.5 px-3">Code</th>
                      <th className="py-2.5 px-3.5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/40 text-sm">
                    {problems.map((p) => (
                      <tr
                        key={p._id}
                        onClick={() => navigate(`/problems/${p._id}`)}
                        className="hover:bg-surface-hover cursor-pointer transition-colors"
                      >
                        <td className="py-3 px-3.5 max-w-[240px]">
                          <div className="flex items-center gap-1.5">
                            <span className="font-bold text-text truncate">{p.title}</span>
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
                          <div className="font-mono text-[10px] text-text-muted mt-0.5">
                            {formatShortDate(p.createdAt)}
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
                        <td className="py-3 px-3 font-mono text-[11px] text-text-secondary whitespace-nowrap">
                          {p.platform}
                        </td>
                        <td className="py-3 px-3 whitespace-nowrap">
                          <StatusBadge status={p.status} />
                        </td>
                        <td className="py-3 px-3 font-mono text-xs text-text-secondary whitespace-nowrap">
                          <span className="inline-flex items-center gap-1">
                            <Code2 className="w-3.5 h-3.5 text-[#E58A35]" />
                            {(p.approaches || []).length}
                          </span>
                        </td>
                        <td
                          className="py-3 px-3.5 text-right whitespace-nowrap"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <div className="inline-flex items-center gap-1">
                            <button
                              onClick={() => onEditProblem(p)}
                              className="p-1.5 rounded border border-transparent hover:border-[#424B32] hover:bg-surface-muted text-text-muted hover:text-text"
                              title="Edit"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => setDeleteTarget(p)}
                              className="p-1.5 rounded border border-transparent hover:border-[#b83b36] hover:bg-[#f6d6d4] text-text-muted hover:text-[#8e2925]"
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
                        {p.platform} • {p.topic} • {(p.approaches || []).length} approaches
                      </div>
                    </div>
                    <DifficultyBadge difficulty={p.difficulty} />
                  </div>
                  <div className="flex items-center justify-between pt-2 border-t border-border/40">
                    <StatusBadge status={p.status} />
                    <div className="flex gap-1" onClick={(e) => e.stopPropagation()}>
                      <button onClick={() => onEditProblem(p)} className="p-1.5 text-text-muted">
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button onClick={() => setDeleteTarget(p)} className="p-1.5 text-[#b83b36]">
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
        title="Delete problem?"
        description={`Permanently delete "${deleteTarget?.title}" and all its saved approaches & AI chats?`}
        confirmText="Delete Problem"
        loading={deleting}
      />
    </RetroWindow>
  );
}
