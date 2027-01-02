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
  RotateCcw,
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
  Card,
} from '../components/ui';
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

  useEffect(() => {
    if (problem && searchParams.get('ai') === '1') {
      openWidget({
        problemId: problem._id,
        problemTitle: problem.title,
        activeApproachIndex: (problem.approaches || []).length > 0 ? activeIdx : null,
      });
    }
  }, [problem, searchParams, openWidget, activeIdx]);

  const handleToggleRevision = async () => {
    try {
      const res = await api.problems.toggleRevision(problem._id, {
        needsRevision: !problem.needsRevision,
      });
      setProblem(res.problem);
      toast(res.problem.needsRevision ? 'Flagged for revision' : 'Removed from revision', 'info');
      onDataChanged?.();
    } catch (err) {
      toast(err.message, 'error');
    }
  };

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
      toast('Solution removed', 'info');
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
      <div className="space-y-6">
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-72 w-full" />
      </div>
    );
  }
  if (!problem) return null;

  const approaches = problem.approaches || [];
  const activeApproach = approaches[activeIdx] || null;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="space-y-4 pb-6 border-b border-border">
        <button
          type="button"
          onClick={() => navigate('/problems')}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-text-muted hover:text-text transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Problems
        </button>

        <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
          <div className="space-y-2.5 min-w-0">
            <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-text">
              {problem.title}
            </h1>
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
            <div className="text-xs text-text-muted">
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
                className="ui-btn-secondary h-8 px-2.5 text-xs inline-flex items-center gap-1.5"
              >
                <ExternalLink className="w-3.5 h-3.5" /> Problem Link
              </a>
            )}
            <Button
              variant={problem.needsRevision ? 'primary' : 'secondary'}
              size="sm"
              onClick={handleToggleRevision}
            >
              <RotateCcw className="w-3.5 h-3.5" />
              {problem.needsRevision ? 'Flagged' : 'Revise'}
            </Button>
            <Button
              variant="secondary"
              size="sm"
              onClick={() =>
                openWidget({
                  problemId: problem._id,
                  problemTitle: problem.title,
                  activeApproachIndex: approaches.length > 0 ? activeIdx : null,
                })
              }
            >
              <Sparkles className="w-3.5 h-3.5 text-accent-ink" /> Ask AI
            </Button>
            <Button variant="ghost" size="icon" onClick={() => onEditProblem(problem)} title="Edit problem">
              <Pencil className="w-4 h-4" />
            </Button>
            <Button variant="ghost" size="icon" onClick={() => setDeleteProblemOpen(true)} title="Delete problem">
              <Trash2 className="w-4 h-4 text-danger" />
            </Button>
          </div>
        </div>
      </div>

      {/* Problem Description & Personal Notes */}
      {(problem.description || problem.notes) && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {problem.description && (
            <Card className="p-4 space-y-1.5">
              <div className="text-xs font-medium text-text-muted">Problem Explanation</div>
              <p className="text-sm text-text-secondary whitespace-pre-wrap leading-relaxed">
                {problem.description}
              </p>
            </Card>
          )}
          {problem.notes && (
            <Card className="p-4 space-y-1.5 border-accent/25 bg-accent-soft/40">
              <div className="text-xs font-medium text-accent-ink">Notes</div>
              <p className="text-sm text-text whitespace-pre-wrap leading-relaxed">
                {problem.notes}
              </p>
            </Card>
          )}
        </div>
      )}

      {/* Solutions Workspace */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-semibold text-text">
            Solutions ({approaches.length})
          </h2>
          <Button size="sm" onClick={openAddApproach}>
            <Plus className="w-3.5 h-3.5" /> Add Solution
          </Button>
        </div>

        {approaches.length === 0 ? (
          <Card className="p-10 text-center border-dashed space-y-2.5">
            <Code2 className="w-7 h-7 text-text-muted mx-auto" />
            <p className="text-sm font-semibold text-text">No solutions yet</p>
            <p className="text-xs text-text-muted max-w-sm mx-auto">
              Add your Brute Force, Better, or Optimal C++ solution to keep everything organized.
            </p>
            <div className="pt-1">
              <Button size="sm" onClick={openAddApproach}>
                <Plus className="w-3.5 h-3.5" /> Add First Solution
              </Button>
            </div>
          </Card>
        ) : (
          <div className="space-y-5">
            {/* Approach Tabs */}
            <div className="flex flex-wrap gap-1 border-b border-border pb-2.5">
              {approaches.map((ap, idx) => (
                <button
                  key={ap._id}
                  type="button"
                  onClick={() => setActiveIdx(idx)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                    idx === activeIdx
                      ? 'nav-link-active'
                      : 'text-text-secondary hover:text-text hover:bg-surface-hover'
                  }`}
                >
                  {idx + 1}. {ap.name}
                </button>
              ))}
            </div>

            {activeApproach && (
              <div className="space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h3 className="text-lg font-semibold text-text">{activeApproach.name}</h3>
                  <div className="flex items-center gap-1">
                    <Button
                      size="icon"
                      variant="ghost"
                      onClick={() => handleMoveApproach(activeIdx, -1)}
                      disabled={activeIdx === 0}
                      title="Move left"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </Button>
                    <Button
                      size="icon"
                      variant="ghost"
                      onClick={() => handleMoveApproach(activeIdx, 1)}
                      disabled={activeIdx === approaches.length - 1}
                      title="Move right"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </Button>
                    <Button size="sm" variant="secondary" onClick={() => openEditApproach(activeApproach)}>
                      <Pencil className="w-3.5 h-3.5" /> Edit
                    </Button>
                    <Button
                      size="icon"
                      variant="ghost"
                      onClick={() => setDeleteApproachTarget(activeApproach)}
                      title="Delete solution"
                    >
                      <Trash2 className="w-4 h-4 text-danger" />
                    </Button>
                  </div>
                </div>

                {(activeApproach.timeComplexity || activeApproach.spaceComplexity) && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-lg">
                    <Card className="p-3.5 flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-accent-soft text-accent-ink flex items-center justify-center shrink-0">
                        <Clock className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="text-[11px] text-text-muted">Time Complexity</div>
                        <div className="font-mono text-sm font-semibold text-text">
                          {activeApproach.timeComplexity || '—'}
                        </div>
                      </div>
                    </Card>
                    <Card className="p-3.5 flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-emerald-500/10 text-easy flex items-center justify-center shrink-0">
                        <HardDrive className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="text-[11px] text-text-muted">Space Complexity</div>
                        <div className="font-mono text-sm font-semibold text-text">
                          {activeApproach.spaceComplexity || '—'}
                        </div>
                      </div>
                    </Card>
                  </div>
                )}

                {activeApproach.explanation && (
                  <Card className="p-4 space-y-1.5">
                    <div className="text-xs font-medium text-text-muted">Approach & Algorithm</div>
                    <p className="text-sm text-text-secondary whitespace-pre-wrap leading-relaxed">
                      {activeApproach.explanation}
                    </p>
                  </Card>
                )}

                <div className="space-y-1.5">
                  <div className="text-xs font-medium text-text-muted">C++ Solution</div>
                  <CppCodeBlock
                    code={activeApproach.code}
                    title={`${activeApproach.name.toLowerCase().replace(/[^a-z0-9]+/g, '_')}.cpp`}
                    maxHeight="560px"
                  />
                </div>

                {(activeApproach.observations || activeApproach.mistakes) && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {activeApproach.observations && (
                      <Card className="p-4 space-y-1.5 border-emerald-500/25 bg-emerald-500/5">
                        <div className="flex items-center gap-1.5 text-xs font-medium text-easy">
                          <Lightbulb className="w-3.5 h-3.5" /> Observations & Dry Run
                        </div>
                        <p className="text-sm text-text-secondary whitespace-pre-wrap leading-relaxed">
                          {activeApproach.observations}
                        </p>
                      </Card>
                    )}
                    {activeApproach.mistakes && (
                      <Card className="p-4 space-y-1.5 border-rose-500/25 bg-rose-500/5">
                        <div className="flex items-center gap-1.5 text-xs font-medium text-hard">
                          <AlertTriangle className="w-3.5 h-3.5" /> Edge Cases & Mistakes
                        </div>
                        <p className="text-sm text-text-secondary whitespace-pre-wrap leading-relaxed">
                          {activeApproach.mistakes}
                        </p>
                      </Card>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </section>

      {/* Add / Edit Solution Modal */}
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
            <Label>C++ Code</Label>
            <CppCodeEditor
              value={approachForm.code}
              onChange={(code) => setApproachForm((f) => ({ ...f, code }))}
              filename={`${(approachForm.name || 'solution').toLowerCase().replace(/[^a-z0-9]+/g, '_')}.cpp`}
              minHeight="280px"
              maxHeight="420px"
            />
          </div>

          <div>
            <Label>Approach & Algorithm</Label>
            <Textarea
              value={approachForm.explanation}
              onChange={(e) => setApproachForm((f) => ({ ...f, explanation: e.target.value }))}
              placeholder="Explain the intuition and step-by-step algorithm..."
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label>Observations / Dry Run</Label>
              <Textarea
                value={approachForm.observations}
                onChange={(e) => setApproachForm((f) => ({ ...f, observations: e.target.value }))}
                placeholder="Example trace or key takeaway..."
              />
            </div>
            <div>
              <Label>Edge Cases / Mistakes</Label>
              <Textarea
                value={approachForm.mistakes}
                onChange={(e) => setApproachForm((f) => ({ ...f, mistakes: e.target.value }))}
                placeholder="Empty input, overflow, duplicates..."
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-border">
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
        description={`Delete "${problem.title}" and all saved solutions?`}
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
