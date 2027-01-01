import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  ExternalLink,
  Pencil,
  Trash2,
  Plus,
  ChevronLeft,
  ChevronRight,
  Code2,
  Sparkles,
  AlertTriangle,
  Lightbulb,
  Clock,
  HardDrive,
} from 'lucide-react';
import { api } from '../api/client';
import { useToast } from '../context/ToastContext';
import { useAiWidget } from '../context/AiWidgetContext';
import {
  Button,
  Badge,
  DifficultyBadge,
  StatusBadge,
  Modal,
  Input,
  Textarea,
  Label,
  ConfirmDialog,
  Skeleton,
} from '../components/ui';
import { RetroWindow } from '../components/retro/RetroWindow';
import { CppCodeBlock } from '../components/code/CppCodeBlock';
import { CppCodeEditor } from '../components/code/CppCodeEditor';
import { formatShortDate } from '../utils/format';

const EMPTY_APPROACH = {
  name: '',
  explanation: '',
  code: '',
  language: 'cpp',
  timeComplexity: '',
  spaceComplexity: '',
  observations: '',
  mistakes: '',
};

export function ProblemDetailPage({ onEditProblem, onDataChanged, refreshKey }) {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const { openWidget, setActiveProblemContext, clearActiveProblemContext } = useAiWidget();

  const [problem, setProblem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeIdx, setActiveIdx] = useState(0);

  const [approachModalOpen, setApproachModalOpen] = useState(false);
  const [editingApproach, setEditingApproach] = useState(null);
  const [approachForm, setApproachForm] = useState(EMPTY_APPROACH);
  const [savingApproach, setSavingApproach] = useState(false);

  const [deleteProblemOpen, setDeleteProblemOpen] = useState(false);
  const [deleteApproachTarget, setDeleteApproachTarget] = useState(null);

  const loadProblem = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.problems.get(id);
      setProblem(res.problem);
      setActiveIdx((prev) => {
        const len = res.problem?.approaches?.length || 0;
        return len === 0 ? 0 : Math.min(prev, len - 1);
      });
    } catch (err) {
      toast(err.message || 'Problem not found', 'error');
      navigate('/problems');
    } finally {
      setLoading(false);
    }
  }, [id, navigate, toast]);

  useEffect(() => {
    loadProblem();
  }, [loadProblem, refreshKey]);

  // Share the currently viewed problem & approach tab with the floating AI widget
  useEffect(() => {
    if (!problem) return;
    setActiveProblemContext({
      problemId: problem._id,
      problemTitle: problem.title,
      activeApproachIndex: (problem.approaches || []).length > 0 ? activeIdx : null,
    });
  }, [problem, activeIdx, setActiveProblemContext]);

  useEffect(() => {
    return () => clearActiveProblemContext();
  }, [clearActiveProblemContext]);

  // Legacy ?ai=1 support opens the floating widget cleanly
  useEffect(() => {
    if (problem && searchParams.get('ai') === '1') {
      openWidget({
        problemId: problem._id,
        problemTitle: problem.title,
        activeApproachIndex: (problem.approaches || []).length > 0 ? activeIdx : null,
      });
    }
  }, [problem, searchParams, openWidget, activeIdx]);

  const openAddApproach = () => {
    const count = (problem?.approaches || []).length;
    const suggested =
      count === 0
        ? 'Brute Force'
        : count === 1
        ? 'Better Approach'
        : count === 2
        ? 'Optimal Approach'
        : `Approach ${count + 1}`;
    setEditingApproach(null);
    setApproachForm({ ...EMPTY_APPROACH, name: suggested });
    setApproachModalOpen(true);
  };

  const openEditApproach = (ap) => {
    setEditingApproach(ap);
    setApproachForm({
      name: ap.name || '',
      explanation: ap.explanation || '',
      code: ap.code || '',
      language: ap.language || 'cpp',
      timeComplexity: ap.timeComplexity || '',
      spaceComplexity: ap.spaceComplexity || '',
      observations: ap.observations || '',
      mistakes: ap.mistakes || '',
    });
    setApproachModalOpen(true);
  };

  const handleSaveApproach = async (e) => {
    e.preventDefault();
    if (!approachForm.name.trim()) {
      toast('Approach name is required.', 'warning');
      return;
    }
    setSavingApproach(true);
    try {
      if (editingApproach) {
        const res = await api.problems.updateApproach(problem._id, editingApproach._id, {
          ...approachForm,
          name: approachForm.name.trim(),
        });
        setProblem(res.problem);
        toast(`Updated "${approachForm.name}"`);
      } else {
        const res = await api.problems.addApproach(problem._id, {
          ...approachForm,
          name: approachForm.name.trim(),
        });
        setProblem(res.problem);
        setActiveIdx((res.problem.approaches || []).length - 1);
        toast(`Added "${approachForm.name}"`);
      }
      setApproachModalOpen(false);
      onDataChanged?.();
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setSavingApproach(false);
    }
  };

  const handleDeleteApproach = async () => {
    if (!deleteApproachTarget) return;
    try {
      const res = await api.problems.deleteApproach(problem._id, deleteApproachTarget._id);
      setProblem(res.problem);
      setActiveIdx((prev) => Math.max(0, Math.min(prev, (res.problem.approaches?.length || 1) - 1)));
      setDeleteApproachTarget(null);
      toast('Approach removed', 'info');
      onDataChanged?.();
    } catch (err) {
      toast(err.message, 'error');
    }
  };

  const handleMoveApproach = async (index, direction) => {
    const list = [...(problem.approaches || [])];
    const target = index + direction;
    if (target < 0 || target >= list.length) return;
    [list[index], list[target]] = [list[target], list[index]];
    try {
      const res = await api.problems.reorderApproaches(
        problem._id,
        list.map((a) => a._id)
      );
      setProblem(res.problem);
      setActiveIdx(target);
    } catch (err) {
      toast(err.message, 'error');
    }
  };

  const handleDeleteProblem = async () => {
    try {
      await api.problems.remove(problem._id);
      toast(`Deleted "${problem.title}"`);
      onDataChanged?.();
      navigate('/problems');
    } catch (err) {
      toast(err.message, 'error');
    }
  };

  if (loading && !problem) {
    return (
      <RetroWindow title="Loading..." onClose={() => navigate('/problems')}>
        <Skeleton className="h-64 w-full" />
      </RetroWindow>
    );
  }
  if (!problem) return null;

  const approaches = problem.approaches || [];
  const activeApproach = approaches[activeIdx] || null;

  return (
    <div className="space-y-4">
      <RetroWindow title={problem.title} onClose={() => navigate('/problems')}>
        <div className="space-y-6">
          {/* Problem Header */}
          <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 pb-5 border-b-2 border-dashed border-border/30">
            <div className="space-y-2.5 min-w-0">
              <button
                type="button"
                onClick={() => navigate('/problems')}
                className="inline-flex items-center gap-1 text-xs font-mono font-bold text-text-muted hover:text-text"
              >
                <ArrowLeft className="w-3.5 h-3.5" /> Back to Problems
              </button>
              <div className="flex flex-wrap items-center gap-1.5">
                <DifficultyBadge difficulty={problem.difficulty} />
                <StatusBadge status={problem.status} />
                <Badge tone="neutral">{problem.topic}</Badge>
                {(problem.patterns || []).map((pat) => (
                  <button
                    key={pat}
                    type="button"
                    onClick={() => navigate(`/problems?pattern=${encodeURIComponent(pat)}`)}
                  >
                    <Badge tone="cyan">{pat}</Badge>
                  </button>
                ))}
              </div>
              <h1 className="text-2xl sm:text-3xl font-bold text-text tracking-tight">
                {problem.title}
              </h1>
              <div className="font-mono text-[11px] text-text-muted">
                {problem.platform} · Added {formatShortDate(problem.createdAt)}
                {problem.dateSolved ? ` · Solved ${formatShortDate(problem.dateSolved)}` : ''}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              {problem.url && (
                <a
                  href={problem.url}
                  target="_blank"
                  rel="noreferrer"
                  className="ui-btn-secondary inline-flex items-center gap-1.5 px-3 py-1.5 text-xs"
                >
                  <ExternalLink className="w-3.5 h-3.5" /> Problem Link
                </a>
              )}
              <Button
                variant="primary"
                size="sm"
                onClick={() =>
                  openWidget({
                    problemId: problem._id,
                    problemTitle: problem.title,
                    activeApproachIndex: approaches.length > 0 ? activeIdx : null,
                  })
                }
              >
                <Sparkles className="w-3.5 h-3.5" /> Ask AI
              </Button>
              <Button variant="secondary" size="sm" onClick={() => onEditProblem(problem)}>
                <Pencil className="w-3.5 h-3.5" /> Edit
              </Button>
              <Button
                variant="danger"
                size="sm"
                onClick={() => setDeleteProblemOpen(true)}
                title="Delete problem"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </Button>
            </div>
          </div>

          {/* Description & Notes */}
          {(problem.description || problem.notes) && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {problem.description && (
                <div className="p-4 rounded-lg border-2 border-border bg-bg-elevated">
                  <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-text-muted mb-1.5">
                    Problem Statement / Summary
                  </div>
                  <p className="text-sm text-text-secondary whitespace-pre-wrap leading-relaxed">
                    {problem.description}
                  </p>
                </div>
              )}
              {problem.notes && (
                <div className="p-4 rounded-lg border-2 border-border bg-[#FCE9CF]/75">
                  <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#8D4E08] mb-1.5">
                    Personal Notes
                  </div>
                  <p className="text-sm text-[#3C342E] whitespace-pre-wrap leading-relaxed">
                    {problem.notes}
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Full-Width C++ Solutions Workspace */}
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Code2 className="w-4 h-4 text-[#778EE8]" />
                <h2 className="text-sm font-mono font-bold uppercase tracking-wide text-text">
                  C++ Solutions ({approaches.length})
                </h2>
              </div>
              <Button size="sm" onClick={openAddApproach}>
                <Plus className="w-3.5 h-3.5" /> Add Solution
              </Button>
            </div>

            {approaches.length === 0 ? (
              <div className="p-10 rounded-lg border-2 border-dashed border-border/60 bg-bg-elevated text-center space-y-2.5">
                <Code2 className="w-8 h-8 text-text-muted mx-auto" />
                <p className="text-sm font-bold text-text">No solutions saved yet</p>
                <p className="text-xs text-text-muted max-w-md mx-auto">
                  Add your Brute Force, Better, or Optimal C++17 implementation using the syntax-highlighted editor.
                </p>
                <div className="pt-1">
                  <Button size="sm" onClick={openAddApproach}>
                    <Plus className="w-3.5 h-3.5" /> Add First Solution
                  </Button>
                </div>
              </div>
            ) : (
              <div className="space-y-5">
                {/* Approach Tabs */}
                <div className="flex flex-wrap gap-1.5 border-b-2 border-border pb-2.5">
                  {approaches.map((ap, idx) => (
                    <button
                      key={ap._id}
                      type="button"
                      onClick={() => setActiveIdx(idx)}
                      className={`px-3.5 py-1.5 rounded-lg border-2 font-mono text-xs font-bold transition-colors ${
                        idx === activeIdx
                          ? 'bg-[#778EE8] text-white border-[#3C342E] shadow-[2px_2px_0px_#3C342E]'
                          : 'bg-bg-elevated text-text-secondary border-border/40 hover:bg-surface-hover hover:text-text'
                      }`}
                    >
                      {idx + 1}. {ap.name}
                    </button>
                  ))}
                </div>

                {activeApproach && (
                  <div className="space-y-5">
                    {/* Approach title + reorder/edit controls */}
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <h3 className="text-xl font-bold text-text">{activeApproach.name}</h3>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleMoveApproach(activeIdx, -1)}
                          disabled={activeIdx === 0}
                          className="p-1.5 rounded border-[1.5px] border-border bg-surface hover:bg-surface-hover disabled:opacity-35"
                          title="Move left"
                        >
                          <ChevronLeft className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleMoveApproach(activeIdx, 1)}
                          disabled={activeIdx === approaches.length - 1}
                          className="p-1.5 rounded border-[1.5px] border-border bg-surface hover:bg-surface-hover disabled:opacity-35"
                          title="Move right"
                        >
                          <ChevronRight className="w-3.5 h-3.5" />
                        </button>
                        <Button size="sm" variant="secondary" onClick={() => openEditApproach(activeApproach)}>
                          <Pencil className="w-3 h-3" /> Edit
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => setDeleteApproachTarget(activeApproach)}
                          title="Delete solution"
                        >
                          <Trash2 className="w-3.5 h-3.5 text-[#bf3636]" />
                        </Button>
                      </div>
                    </div>

                    {/* Clear Complexity Analysis Row */}
                    {(activeApproach.timeComplexity || activeApproach.spaceComplexity) && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-xl">
                        <div className="p-3 rounded-lg border-2 border-border bg-bg-elevated flex items-center gap-3">
                          <div className="w-8 h-8 rounded-md bg-[#778EE8]/20 text-[#3F52A8] dark:text-[#9CB0FA] flex items-center justify-center shrink-0">
                            <Clock className="w-4 h-4" />
                          </div>
                          <div>
                            <div className="font-mono text-[10px] font-bold uppercase text-text-muted">
                              Time Complexity
                            </div>
                            <div className="font-mono text-sm font-bold text-text">
                              {activeApproach.timeComplexity || '—'}
                            </div>
                          </div>
                        </div>
                        <div className="p-3 rounded-lg border-2 border-border bg-bg-elevated flex items-center gap-3">
                          <div className="w-8 h-8 rounded-md bg-[#3f7d47]/15 text-easy flex items-center justify-center shrink-0">
                            <HardDrive className="w-4 h-4" />
                          </div>
                          <div>
                            <div className="font-mono text-[10px] font-bold uppercase text-text-muted">
                              Space Complexity
                            </div>
                            <div className="font-mono text-sm font-bold text-text">
                              {activeApproach.spaceComplexity || '—'}
                            </div>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Explanation Section */}
                    {activeApproach.explanation && (
                      <div className="p-4 rounded-lg border-2 border-border bg-bg-elevated space-y-1.5">
                        <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-text-muted">
                          Algorithm Explanation
                        </div>
                        <p className="text-sm text-text-secondary whitespace-pre-wrap leading-relaxed">
                          {activeApproach.explanation}
                        </p>
                      </div>
                    )}

                    {/* Full-Width C++17 Implementation */}
                    <div className="space-y-1.5">
                      <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-text-muted">
                        C++17 Implementation
                      </div>
                      <CppCodeBlock
                        code={activeApproach.code}
                        title={`${activeApproach.name.toLowerCase().replace(/[^a-z0-9]+/g, '_')}.cpp`}
                        maxHeight="560px"
                      />
                    </div>

                    {/* Observations & Mistakes */}
                    {(activeApproach.observations || activeApproach.mistakes) && (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {activeApproach.observations && (
                          <div className="p-4 rounded-lg border-2 border-[#3f7d47] bg-[#dff0e0] space-y-1.5">
                            <div className="flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase text-[#2c5c33]">
                              <Lightbulb className="w-3.5 h-3.5" /> Key Observations
                            </div>
                            <p className="text-sm text-[#2b231d] whitespace-pre-wrap leading-relaxed">
                              {activeApproach.observations}
                            </p>
                          </div>
                        )}
                        {activeApproach.mistakes && (
                          <div className="p-4 rounded-lg border-2 border-[#bf3636] bg-[#fadbd8] space-y-1.5">
                            <div className="flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase text-[#8c2626]">
                              <AlertTriangle className="w-3.5 h-3.5" /> Mistakes / Edge Cases
                            </div>
                            <p className="text-sm text-[#2b231d] whitespace-pre-wrap leading-relaxed">
                              {activeApproach.mistakes}
                            </p>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </RetroWindow>

      {/* Add / Edit Solution Modal with VS Code Dark+ Live C++17 Code Editor */}
      <Modal
        open={approachModalOpen}
        onClose={() => setApproachModalOpen(false)}
        title={editingApproach ? 'Edit Solution' : 'Add Solution'}
        subtitle={problem.title}
        size="xl"
      >
        <form onSubmit={handleSaveApproach} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <Label required>Approach Name</Label>
              <Input
                value={approachForm.name}
                onChange={(e) => setApproachForm((f) => ({ ...f, name: e.target.value }))}
                placeholder="e.g., Optimal Approach"
              />
            </div>
            <div>
              <Label>Time Complexity</Label>
              <Input
                value={approachForm.timeComplexity}
                onChange={(e) => setApproachForm((f) => ({ ...f, timeComplexity: e.target.value }))}
                placeholder="O(n)"
                className="font-mono"
              />
            </div>
            <div>
              <Label>Space Complexity</Label>
              <Input
                value={approachForm.spaceComplexity}
                onChange={(e) => setApproachForm((f) => ({ ...f, spaceComplexity: e.target.value }))}
                placeholder="O(1)"
                className="font-mono"
              />
            </div>
          </div>

          <div>
            <Label>C++17 Code Editor</Label>
            <CppCodeEditor
              value={approachForm.code}
              onChange={(code) => setApproachForm((f) => ({ ...f, code }))}
              filename={`${(approachForm.name || 'solution').toLowerCase().replace(/[^a-z0-9]+/g, '_')}.cpp`}
              minHeight="280px"
              maxHeight="420px"
            />
          </div>

          <div>
            <Label>Explanation</Label>
            <Textarea
              value={approachForm.explanation}
              onChange={(e) => setApproachForm((f) => ({ ...f, explanation: e.target.value }))}
              placeholder="Explain the logic and why this approach works..."
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label>Observations</Label>
              <Textarea
                value={approachForm.observations}
                onChange={(e) => setApproachForm((f) => ({ ...f, observations: e.target.value }))}
              />
            </div>
            <div>
              <Label>Mistakes / Edge Cases</Label>
              <Textarea
                value={approachForm.mistakes}
                onChange={(e) => setApproachForm((f) => ({ ...f, mistakes: e.target.value }))}
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-border/30">
            <Button type="button" variant="secondary" onClick={() => setApproachModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={savingApproach}>
              {savingApproach ? 'Saving...' : editingApproach ? 'Save Changes' : 'Save Solution'}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={deleteProblemOpen}
        onClose={() => setDeleteProblemOpen(false)}
        onConfirm={handleDeleteProblem}
        title="Delete Problem"
        description={`Permanently delete "${problem.title}" and all saved solutions?`}
        confirmText="Delete"
      />

      <ConfirmDialog
        open={Boolean(deleteApproachTarget)}
        onClose={() => setDeleteApproachTarget(null)}
        onConfirm={handleDeleteApproach}
        title="Delete Solution"
        description={`Remove "${deleteApproachTarget?.name}" from this problem?`}
        confirmText="Delete"
      />
    </div>
  );
}
