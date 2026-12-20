import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Trash2, ArrowRight, Layers, Tag } from 'lucide-react';
import { api } from '../api/client';
import { useToast } from '../context/ToastContext';
import { Card, Button, Input, Badge, Skeleton } from '../components/ui';

export function TopicsPatternsPage({ onTaxonomyChanged, refreshKey }) {
  const [topics, setTopics] = useState([]);
  const [patterns, setPatterns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newTopic, setNewTopic] = useState('');
  const [newPattern, setNewPattern] = useState('');
  const navigate = useNavigate();
  const { toast } = useToast();

  const load = async () => {
    setLoading(true);
    try {
      const res = await api.topics.summary();
      setTopics(res.topics || []);
      setPatterns(res.patterns || []);
    } catch (err) {
      toast(err.message || 'Failed to load topics & patterns', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [refreshKey]);

  const handleAdd = async (type, value, reset) => {
    const clean = value.trim();
    if (!clean) return;
    try {
      await api.topics.create({ type, name: clean });
      reset('');
      toast(`Added custom ${type} "${clean}"`);
      await load();
      onTaxonomyChanged?.();
    } catch (err) {
      toast(err.message, 'error');
    }
  };

  const handleDeleteCustom = async (e, item) => {
    e.stopPropagation();
    if (!item.customId) return;
    try {
      await api.topics.remove(item.customId);
      toast(`Removed custom entry "${item.name}"`, 'info');
      await load();
      onTaxonomyChanged?.();
    } catch (err) {
      toast(err.message, 'error');
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-text">
          Topics & Patterns
        </h1>
        <p className="text-sm text-text-muted mt-1">
          Organize problems by main topic and reusable patterns. Click any card to view its problems.
        </p>
      </div>

      {/* Topics Section */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Layers className="w-5 h-5 text-accent-ink" />
            <h2 className="text-lg font-extrabold text-text">Topics ({topics.length})</h2>
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleAdd('topic', newTopic, setNewTopic);
            }}
            className="flex gap-2"
          >
            <Input
              value={newTopic}
              onChange={(e) => setNewTopic(e.target.value)}
              placeholder="New custom topic..."
              className="py-1.5 w-48 sm:w-56 text-xs"
            />
            <Button type="submit" size="sm" variant="secondary">
              <Plus className="w-3.5 h-3.5" /> Add
            </Button>
          </form>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-24" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {topics.map((t) => (
              <Card
                key={t.name}
                interactive
                onClick={() => navigate(`/problems?topic=${encodeURIComponent(t.name)}`)}
                className="p-4 flex items-center justify-between gap-3 group"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-sm text-text truncate">{t.name}</span>
                    {t.isCustom && (
                      <Badge tone="accent" className="text-[9px] px-1.5 py-0">
                        Custom
                      </Badge>
                    )}
                  </div>
                  <div className="text-xs text-text-muted mt-1">
                    {t.total} saved • {t.solved} solved
                  </div>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  {t.isCustom && (
                    <button
                      onClick={(e) => handleDeleteCustom(e, t)}
                      className="p-1.5 rounded-lg text-text-muted hover:text-rose-500"
                      title="Delete custom topic"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                  <ArrowRight className="w-4 h-4 text-accent-ink group-hover:translate-x-0.5 transition-transform" />
                </div>
              </Card>
            ))}
          </div>
        )}
      </section>

      {/* Patterns Section */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Tag className="w-5 h-5 text-cyan-400" />
            <h2 className="text-lg font-extrabold text-text">Patterns ({patterns.length})</h2>
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleAdd('pattern', newPattern, setNewPattern);
            }}
            className="flex gap-2"
          >
            <Input
              value={newPattern}
              onChange={(e) => setNewPattern(e.target.value)}
              placeholder="New custom pattern..."
              className="py-1.5 w-48 sm:w-56 text-xs"
            />
            <Button type="submit" size="sm" variant="secondary">
              <Plus className="w-3.5 h-3.5" /> Add
            </Button>
          </form>
        </div>

        <div className="flex flex-wrap gap-2.5">
          {patterns.map((p) => (
            <button
              key={p.name}
              onClick={() => navigate(`/problems?pattern=${encodeURIComponent(p.name)}`)}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-border bg-surface hover:bg-surface-hover hover:border-border-strong transition-colors text-xs font-semibold text-text"
            >
              <span>{p.name}</span>
              <span className="font-mono text-[11px] px-1.5 py-0.5 rounded bg-surface-muted text-text-muted">
                {p.total}
              </span>
              {p.isCustom && (
                <span
                  onClick={(e) => handleDeleteCustom(e, p)}
                  className="text-text-muted hover:text-rose-500 ml-0.5"
                  title="Delete custom pattern"
                >
                  ×
                </span>
              )}
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
