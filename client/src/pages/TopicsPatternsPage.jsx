import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Tag } from 'lucide-react';
import { api } from '../api/client';
import { useToast } from '../context/ToastContext';
import { Button, Input, Skeleton } from '../components/ui';
import { RetroWindow } from '../components/retro/RetroWindow';
import { DesktopIcon } from '../components/retro/DesktopIcon';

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
      toast(`Removed "${item.name}"`, 'info');
      await load();
      onTaxonomyChanged?.();
    } catch (err) {
      toast(err.message, 'error');
    }
  };

  return (
    <RetroWindow title="Topics & Patterns" onClose={() => navigate('/')}>
      <div className="space-y-8">
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-dashed border-border/30 pb-3">
            <h2 className="text-base font-bold text-text">Topics ({topics.length})</h2>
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
                placeholder="Add custom topic..."
                className="py-1.5 w-44 sm:w-52 text-xs"
              />
              <Button type="submit" size="sm">
                <Plus className="w-3.5 h-3.5" /> Add
              </Button>
            </form>
          </div>

          {loading ? (
            <div className="grid grid-cols-3 sm:grid-cols-5 lg:grid-cols-6 gap-4">
              {Array.from({ length: 12 }).map((_, i) => (
                <Skeleton key={i} className="h-24" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-2 sm:gap-3">
              {topics.map((t) => (
                <div key={t.name} className="relative flex justify-center">
                  <DesktopIcon
                    label={t.name}
                    badge={t.total || null}
                    onClick={() => navigate(`/problems?topic=${encodeURIComponent(t.name)}`)}
                    size={50}
                  />
                  {t.isCustom && (
                    <button
                      type="button"
                      onClick={(e) => handleDeleteCustom(e, t)}
                      className="absolute top-1 right-2 w-5 h-5 rounded bg-[#d94a4a] text-white border border-[#3C342E] text-[10px] font-bold"
                      title="Delete custom topic"
                    >
                      ×
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-dashed border-border/30 pb-3">
            <div className="flex items-center gap-2">
              <Tag className="w-4 h-4 text-[#778EE8]" />
              <h2 className="text-base font-bold text-text">Patterns ({patterns.length})</h2>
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
                placeholder="Add custom pattern..."
                className="py-1.5 w-44 sm:w-52 text-xs"
              />
              <Button type="submit" size="sm" variant="secondary">
                <Plus className="w-3.5 h-3.5" /> Add
              </Button>
            </form>
          </div>

          <div className="flex flex-wrap gap-2">
            {patterns.map((p) => (
              <button
                key={p.name}
                onClick={() => navigate(`/problems?pattern=${encodeURIComponent(p.name)}`)}
                className="inline-flex items-center gap-2 px-3 py-1.5 rounded-md border-2 border-border bg-bg-elevated hover:bg-[#778EE8] hover:text-white transition-colors font-mono text-xs font-bold text-text"
              >
                <span>{p.name}</span>
                <span className="px-1.5 py-0.5 rounded bg-surface border border-border/40 text-text text-[10px]">
                  {p.total}
                </span>
                {p.isCustom && (
                  <span
                    onClick={(e) => handleDeleteCustom(e, p)}
                    className="text-[#d94a4a] font-extrabold ml-0.5"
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
    </RetroWindow>
  );
}
