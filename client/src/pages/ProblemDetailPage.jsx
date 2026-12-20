import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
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
} from 'lucide-react';
import { api } from '../api/client';
import { useToast } from '../context/ToastContext';
import {
  Card,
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
import { CppCodeBlock } from '../components/code/CppCodeBlock';
import { AiChatPanel } from '../components/ai/AiChatPanel';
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
  const navigate = useNavigate();
  const { toast } = useToast();

  const [problem, setProblem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeIdx, setActiveIdx] = useState(0);
  const [showAi, setShowAi] = useState(true);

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
        if (len === 0) return 0;
        return Math.min(prev, len - 1);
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

  const openAddApproach = () => {
    const count = (problem?.approaches || []).length;
    const suggested =
      count === 0 ? 'Brute Force' : count === 1 ? 'Better Approach' : count === 2 ? 'Optimal Approach' : `Approach ${count + 1}`;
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
        toast(`Added "${approachForm.name}"!`);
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
      toast('Reordered approaches', 'info');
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
      <div className="space-y-5">
        <Skeleton className="h-28 w-full" />
        <Skeleton className="h-96 w-full" />
      </div>
    );
  }

  if (!problem) return null;

  const approaches = problem.approaches || [];
  const activeApproach = approaches[activeIdx] || null;

  return (
    <div className="space-y-6">
      {/* Top Breadcrumb + Problem Header */}
      <div className="space-y-4">
        <button
          onClick={() => navigate('/problems')}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-text-muted hover:text-text transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to All Problems
        </button>

        <Card className="p-6">
          <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
            <div className="space-y-2.5 min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <DifficultyBadge difficulty={problem.difficulty} />
                <StatusBadge status={problem.status} />
                <Badge tone="neutral">{problem.platform}</Badge>
                <Badge tone="accent">{problem.topic}</Badge>
                {(problem.patterns || []).map((pat) => (
                  <button
                    key={pat}
                    onClick={() => navigate(`/problems?pattern=${encodeURIComponent(pat)}`)}
                  >
                    <Badge tone="cyan">{pat}</Badge>
                  </button>
                ))}
              </div>

              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-text">
                {problem.title}
              </h1>

              <div className="flex flex-wrap items-center gap-3 text-xs text-text-muted font-mono">
                <span>Added: {formatShortDate(problem.createdAt)}</span>
                <span>•</span>
                <span>Solved: {formatShortDate(problem.dateSolved)}</span>
                <span>•</span>
                <span>Updated: {formatShortDate(problem.updatedAt)}</span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              {problem.url && (
                <a
                  href={problem.url}
                  target="_blank"
                  rel="noreferrer"
                  className="ui-btn-primary inline-flex items-center gap-1.5 px-3.5 py-2 text-xs"
                >
                  <ExternalLink className="w-3.5 h-3.5" /> Open Problem
                </a>
              )}
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setShowAi((s) => !s)}
              >
                <Sparkles className="w-3.5 h-3.5" /> {showAi ? 'Hide AI' : 'Show AI'}
              </Button>
              <Button variant="secondary" size="sm" onClick={() => onEditProblem(problem)}>
                <Pencil className="w-3.5 h-3.5" /> Edit
              </Button>
              <Button variant="danger" size="sm" onClick={() => setDeleteProblemOpen(true)}>
                <Trash2 className="w-3.5 h-3.5" />
              </Button>
            </div>
          </div>

          {(problem.description || problem.notes) && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-5 pt-5 border-t border-border/60">
              {problem.description && (
                <div>
                  <div className="text-[11px] font-bold uppercase tracking-wider text-text-muted mb-1.5">
                    Problem Summary
                  </div>
                  <p className="text-sm text-text-secondary whitespace-pre-wrap leading-relaxed">
                    {problem.description}
                  </p>
                </div>
              )}
              {problem.notes && (
                <div>
                  <div className="text-[11px] font-bold uppercase tracking-wider text-text-muted mb-1.5">
                    Personal Notes
                  </div>
                  <p className="text-sm text-text-secondary whitespace-pre-wrap leading-relaxed">
                    {problem.notes}
                  </p>
                </div>
              )}
            </div>
          )}
        </Card>
      </div>

      {/* Main Split Layout: Approaches Notebook + AI Panel */}
      <div className={`grid grid-cols-1 gap-6 ${showAi ? 'xl:grid-cols-12' : ''}`}>
        {/* Left: Multiple Approaches Notebook */}
        <div className={showAi ? 'xl:col-span-7 space-y-4' : 'space-y-4'}>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Code2 className="w-5 h-5 text-accent-ink" />
              <h2 className="text-lg font-extrabold text-text">
                Solution Approaches ({approaches.length})
              </h2>
            </div>
            <Button size="sm" onClick={openAddApproach}>
              <Plus className="w-4 h-4" /> Add Approach
            </Button>
          </div>

          {approaches.length === 0 ? (
            <Card className="py-12 text-center space-y-3">
              <Code2 className="w-8 h-8 text-accent-ink mx-auto" />
              <h3 className="text-base font-bold text-text">No approaches saved yet</h3>
              <p className="text-sm text-text-muted max-w-md mx-auto">
                Save your Brute Force, Better, and Optimal C++ solutions with logic, complexity, and edge cases.
              </p>
              <Button size="sm" onClick={openAddApproach}>
                <Plus className="w-4 h-4" /> Add First Approach
              </Button>
            </Card>
          ) : (
            <Card className="space-y-5">
              {/* Approach Tabs */}
              <div className="flex flex-wrap items-center gap-2 pb-4 border-b border-border/60">
                {approaches.map((ap, idx) => (
                  <button
                    key={ap._id}
                    onClick={() => setActiveIdx(idx)}
                    className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition-colors ${
                      idx === activeIdx
                        ? 'nav-link-active'
                        : 'bg-surface-muted/60 text-text-secondary border-border/60 hover:text-text'
                    }`}
                  >
                    <span className="font-mono opacity-60 mr-1.5">{idx + 1}.</span>
                    {ap.name}
                  </button>
                ))}
              </div>

              {activeApproach && (
                <div className="space-y-5">
                  {/* Active Approach Header + Reorder/Edit/Delete */}
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-xl font-extrabold text-text">{activeApproach.name}</h3>
                      {activeApproach.timeComplexity && (
                        <Badge tone="cyan" className="font-mono">
                          Time: {activeApproach.timeComplexity}
                        </Badge>
                      )}
                      {activeApproach.spaceComplexity && (
                        <Badge tone="accent" className="font-mono">
                          Space: {activeApproach.spaceComplexity}
                        </Badge>
                      )}
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => handleMoveApproach(activeIdx, -1)}
                        disabled={activeIdx === 0}
                        className="p-1.5 rounded-lg border border-border text-text-muted hover:text-text disabled:opacity-35"
                        title="Move left"
                      >
                        <ChevronLeft className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleMoveApproach(activeIdx, 1)}
                        disabled={activeIdx === approaches.length - 1}
                        className="p-1.5 rounded-lg border border-border text-text-muted hover:text-text disabled:opacity-35"
                        title="Move right"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                      <Button size="sm" variant="secondary" onClick={() => openEditApproach(activeApproach)}>
                        <Pencil className="w-3.5 h-3.5" /> Edit
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => setDeleteApproachTarget(activeApproach)}
                        title="Delete approach"
                      >
                        <Trash2 className="w-3.5 h-3.5 text-rose-500" />
                      </Button>
                    </div>
                  </div>

                  {/* Logic Explanation */}
                  {activeApproach.explanation && (
                    <div>
                      <div className="text-[11px] font-bold uppercase tracking-wider text-text-muted mb-1.5">
                        Logic Explanation
                      </div>
                      <p className="text-sm text-text-secondary whitespace-pre-wrap leading-relaxed bg-surface-muted/40 p-4 rounded-xl border border-border/60">
                        {activeApproach.explanation}
                      </p>
                    </div>
                  )}

                  {/* Syntax-Highlighted C++ Code */}
                  <div>
                    <div className="text-[11px] font-bold uppercase tracking-wider text-text-muted mb-1.5">
                      C++ Implementation
                    </div>
                    <CppCodeBlock code={activeApproach.code} title={activeApproach.language || 'cpp'} />
                  </div>

                  {/* Observations & Mistakes */}
                  {(activeApproach.observations || activeApproach.mistakes) && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {activeApproach.observations && (
                        <div className="p-4 rounded-xl border border-emerald-500/30 bg-emerald-500/5 space-y-1">
                          <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-500">
                            <Lightbulb className="w-3.5 h-3.5" /> Observations
                          </div>
                          <p className="text-sm text-text-secondary whitespace-pre-wrap leading-relaxed">
                            {activeApproach.observations}
                          </p>
                        </div>
                      )}
                      {activeApproach.mistakes && (
                        <div className="p-4 rounded-xl border border-rose-500/30 bg-rose-500/5 space-y-1">
                          <div className="flex items-center gap-1.5 text-xs font-bold text-rose-500">
                            <AlertTriangle className="w-3.5 h-3.5" /> Mistakes & Edge Cases
                          </div>
                          <p className="text-sm text-text-secondary whitespace-pre-wrap leading-relaxed">
                            {activeApproach.mistakes}
                          </p>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}
            </Card>
          )}
        </div>

        {/* Right: Embedded Problem AI Panel */}
        {showAi && (
          <div className="xl:col-span-5">
            <Card className="sticky top-20 p-4 sm:p-5">
              <AiChatPanel
                problemId={problem._id}
                problemTitle={problem.title}
                activeApproachIndex={approaches.length > 0 ? activeIdx : null}
                compact
              />
            </Card>
          </div>
        )}
      </div>

      {/* Add / Edit Approach Modal */}
      <Modal
        open={approachModalOpen}
        onClose={() => setApproachModalOpen(false)}
        title={editingApproach ? 'Edit Approach' : 'Add Solution Approach'}
        subtitle={`For: ${problem.title}`}
        size="xl"
      >
        <form onSubmit={handleSaveApproach} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <Label required>Approach Name</Label>
              <Input
                value={approachForm.name}
                onChange={(e) => setApproachForm((f) => ({ ...f, name: e.target.value }))}
                placeholder="e.g., Optimal Bit Manipulation"
              />
            </div>
            <div>
              <Label>Time Complexity</Label>
              <Input
                value={approachForm.timeComplexity}
                onChange={(e) => setApproachForm((f) => ({ ...f, timeComplexity: e.target.value }))}
                placeholder="e.g., O(n)"
                className="font-mono"
              />
            </div>
            <div>
              <Label>Space Complexity</Label>
              <Input
                value={approachForm.spaceComplexity}
                onChange={(e) => setApproachForm((f) => ({ ...f, spaceComplexity: e.target.value }))}
                placeholder="e.g., O(1)"
                className="font-mono"
              />
            </div>
          </div>

          <div>
            <Label>Explanation of the Logic</Label>
            <Textarea
              value={approachForm.explanation}
              onChange={(e) => setApproachForm((f) => ({ ...f, explanation: e.target.value }))}
              placeholder="Explain the intuition, invariant, and why it works..."
              className="min-h-[82px]"
            />
          </div>

          <div>
            <Label>C++ Source Code</Label>
            <Textarea
              value={approachForm.code}
              onChange={(e) => setApproachForm((f) => ({ ...f, code: e.target.value }))}
              placeholder={`class Solution {\npublic:\n    int singleNumber(vector<int>& nums) {\n        // Write your C++ code here\n    }\n};`}
              className="font-mono text-xs min-h-[200px] leading-5"
              spellCheck={false}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label>Personal Observations</Label>
              <Textarea
                value={approachForm.observations}
                onChange={(e) => setApproachForm((f) => ({ ...f, observations: e.target.value }))}
                placeholder="Key insight or pattern trigger..."
              />
            </div>
            <div>
              <Label>Mistakes / Edge Cases</Label>
              <Textarea
                value={approachForm.mistakes}
                onChange={(e) => setApproachForm((f) => ({ ...f, mistakes: e.target.value }))}
                placeholder="Negative numbers, integer overflow, empty input..."
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-border">
            <Button type="button" variant="secondary" onClick={() => setApproachModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={savingApproach}>
              {savingApproach ? 'Saving...' : editingApproach ? 'Save Changes' : 'Add Approach'}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={deleteProblemOpen}
        onClose={() => setDeleteProblemOpen(false)}
        onConfirm={handleDeleteProblem}
        title="Delete problem?"
        description={`Permanently delete "${problem.title}" along with all approaches and AI chats?`}
        confirmText="Delete Problem"
      />

      <ConfirmDialog
        open={Boolean(deleteApproachTarget)}
        onClose={() => setDeleteApproachTarget(null)}
        onConfirm={handleDeleteApproach}
        title="Delete approach?"
        description={`Remove "${deleteApproachTarget?.name}" from this problem?`}
        confirmText="Delete Approach"
      />
    </div>
  );
}
