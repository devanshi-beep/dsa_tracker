import { useEffect, useState } from 'react';
import { ExternalLink } from 'lucide-react';
import { Modal, Button, Input, Textarea, Select, Label } from '../ui';
import { DEFAULT_TOPICS, DEFAULT_PATTERNS, PLATFORMS, DIFFICULTIES, STATUSES } from '../../constants/dsa';
import { detectPlatform, toDateKey } from '../../utils/format';

const createEmpty = (defaultTopic, defaultPattern) => ({
  title: '',
  url: '',
  platform: 'LeetCode',
  topic: defaultTopic || DEFAULT_TOPICS[0],
  patterns: defaultPattern ? [defaultPattern] : [],
  difficulty: 'Medium',
  status: 'Solved',
  dateSolved: toDateKey(new Date()),
  description: '',
  notes: '',
});

export function ProblemModal({
  open,
  onClose,
  problem,
  defaultTopic,
  defaultPattern,
  availableTopics = DEFAULT_TOPICS,
  availablePatterns = DEFAULT_PATTERNS,
  onSubmit,
}) {
  const [form, setForm] = useState(() => createEmpty(defaultTopic, defaultPattern));
  const [customPatternInput, setCustomPatternInput] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [readyToSubmit, setReadyToSubmit] = useState(false);

  useEffect(() => {
    if (!open) {
      setReadyToSubmit(false);
      return;
    }
    setError('');
    setCustomPatternInput('');
    const t = setTimeout(() => setReadyToSubmit(true), 120);
    if (problem) {
      setForm({
        title: problem.title || problem.name || '',
        url: problem.url || problem.link || '',
        platform: problem.platform || 'LeetCode',
        topic: problem.topic || availableTopics[0] || 'Arrays',
        patterns: Array.isArray(problem.patterns) ? problem.patterns : [],
        difficulty: problem.difficulty || 'Medium',
        status: problem.status || 'Solved',
        dateSolved: problem.dateSolved ? toDateKey(problem.dateSolved) : '',
        description: problem.description || '',
        notes: problem.notes || '',
      });
    } else {
      setForm(createEmpty(defaultTopic, defaultPattern));
    }
    return () => clearTimeout(t);
  }, [open, problem, defaultTopic, defaultPattern, availableTopics]);

  const set = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));

  const togglePattern = (name) => {
    setForm((prev) => ({
      ...prev,
      patterns: prev.patterns.includes(name)
        ? prev.patterns.filter((p) => p !== name)
        : [...prev.patterns, name],
    }));
  };

  const addCustomPattern = () => {
    const clean = customPatternInput.trim();
    if (!clean) return;
    if (!form.patterns.includes(clean)) {
      set('patterns', [...form.patterns, clean]);
    }
    setCustomPatternInput('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!readyToSubmit) return;
    if (!form.title.trim()) {
      setError('Problem title is required.');
      return;
    }
    setSaving(true);
    setError('');
    try {
      await onSubmit({
        ...form,
        title: form.title.trim(),
        url: form.url.trim(),
        dateSolved:
          form.status === 'Solved' ? form.dateSolved || toDateKey(new Date()) : form.dateSolved || null,
      });
      onClose();
    } catch (err) {
      setError(err.message || 'Could not save problem.');
    } finally {
      setSaving(false);
    }
  };

  const allPatternOptions = Array.from(new Set([...availablePatterns, ...form.patterns]));

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={problem ? 'Edit Problem' : 'Add DSA Problem'}
      subtitle={
        problem
          ? 'Update problem metadata. Edit approaches and C++ code on the problem notebook page.'
          : 'Create the problem entry, then add Brute-Force, Better, and Optimal C++ approaches inside.'
      }
      size="lg"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="p-3 rounded-xl border border-rose-500/40 bg-rose-500/10 text-rose-500 text-xs font-semibold">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="md:col-span-2">
            <Label required>Problem Title</Label>
            <Input
              value={form.title}
              onChange={(e) => set('title', e.target.value)}
              placeholder="e.g., Single Number II, LRU Cache, Rotten Oranges"
              autoFocus
            />
          </div>

          <div className="md:col-span-2">
            <Label>Problem URL</Label>
            <div className="relative">
              <Input
                type="url"
                value={form.url}
                onChange={(e) => {
                  const val = e.target.value;
                  const detected = detectPlatform(val);
                  setForm((prev) => ({ ...prev, url: val, platform: detected || prev.platform }));
                }}
                placeholder="https://leetcode.com/problems/single-number-ii/"
                className="pr-10"
              />
              {form.url && (
                <a
                  href={form.url}
                  target="_blank"
                  rel="noreferrer"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted hover:text-accent-ink"
                >
                  <ExternalLink className="w-4 h-4" />
                </a>
              )}
            </div>
          </div>

          <div>
            <Label required>Platform</Label>
            <Select value={form.platform} onChange={(e) => set('platform', e.target.value)}>
              {PLATFORMS.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </Select>
          </div>

          <div>
            <Label required>Main Topic</Label>
            <Select value={form.topic} onChange={(e) => set('topic', e.target.value)}>
              {availableTopics.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </Select>
          </div>

          <div>
            <Label>Difficulty</Label>
            <Select value={form.difficulty} onChange={(e) => set('difficulty', e.target.value)}>
              {DIFFICULTIES.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </Select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label>Status</Label>
              <Select
                value={form.status}
                onChange={(e) => {
                  const status = e.target.value;
                  setForm((prev) => ({
                    ...prev,
                    status,
                    dateSolved:
                      status === 'Solved' && !prev.dateSolved ? toDateKey(new Date()) : prev.dateSolved,
                  }));
                }}
              >
                {STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </Select>
            </div>
            <div>
              <Label>Date Solved</Label>
              <Input
                type="date"
                value={form.dateSolved}
                onChange={(e) => set('dateSolved', e.target.value)}
              />
            </div>
          </div>
        </div>

        {/* Multiple Patterns Selector */}
        <div className="space-y-2">
          <Label>Patterns (select one or more)</Label>
          <div className="flex flex-wrap gap-1.5 max-h-28 overflow-y-auto p-2.5 rounded-xl border border-border bg-bg-elevated">
            {allPatternOptions.map((pat) => {
              const active = form.patterns.includes(pat);
              return (
                <button
                  key={pat}
                  type="button"
                  onClick={() => togglePattern(pat)}
                  className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border transition-colors ${
                    active
                      ? 'bg-accent text-accent-foreground border-border'
                      : 'bg-surface text-text-muted border-border/60 hover:text-text'
                  }`}
                >
                  {pat}
                </button>
              );
            })}
          </div>
          <div className="flex gap-2">
            <Input
              value={customPatternInput}
              onChange={(e) => setCustomPatternInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  addCustomPattern();
                }
              }}
              placeholder="Add custom pattern tag..."
              className="py-1.5 text-xs"
            />
            <Button type="button" variant="secondary" size="sm" onClick={addCustomPattern}>
              Add
            </Button>
          </div>
        </div>

        <div>
          <Label>Problem Statement / Constraints (optional — helps AI Assistant)</Label>
          <Textarea
            value={form.description}
            onChange={(e) => set('description', e.target.value)}
            placeholder="Paste a short problem summary, examples, or constraints..."
            className="min-h-[68px]"
          />
        </div>

        <div>
          <Label>Personal Notes</Label>
          <Textarea
            value={form.notes}
            onChange={(e) => set('notes', e.target.value)}
            placeholder="High-level intuition, key reminder, or link notes..."
            className="min-h-[68px]"
          />
        </div>

        <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-border">
          <Button type="button" variant="secondary" onClick={onClose} disabled={saving}>
            Cancel
          </Button>
          <Button type="submit" disabled={saving}>
            {saving ? 'Saving...' : problem ? 'Save Changes' : 'Create Problem'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
