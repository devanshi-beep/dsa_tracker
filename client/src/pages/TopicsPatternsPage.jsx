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
    <RetroWindow
      title="C:\ALGOVAULT\TOPICS_AND_PATTERNS"
      onClose={() => navigate('/')}
      rightSlot={
        <span className="hidden sm:inline font-mono text-[10px] opacity-90">
          {topics.length} FOLDERS
        </span>
      }
    >
      <div className="space-y-8">
        {/* Topics Folder Grid */}
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b-[1.5px] border-dashed border-[#424B32]/40 pb-3">
            <div>
              <h2 className="text-lg font-bold text-text">Topic Folders ({topics.length})</h2>
              <p className="font-mono text-[11px] text-text-muted">
                Click any yellow folder to browse its saved problems.
              </p>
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
                className="py-1.5 w-44 sm:w-52 text-xs"
              />
              <Button type="submit" size="sm" variant="orange">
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
            <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-2 sm:gap-4">
              {topics.map((t) => (
                <div key={t.name} className="relative group flex justify-center">
                  <DesktopIcon
                    label={t.name}
                    badge={t.total || null}
                    onClick={() => navigate(`/problems?topic=${encodeURIComponent(t.name)}`)}
                    size={54}
                  />
                  {t.isCustom && (
                    <button
                      type="button"
                      onClick={(e) => handleDeleteCustom(e, t)}
                      className="absolute top-1 right-2 w-5 h-5 rounded bg-[#d65a4f] text-white border border-[#282A22] text-[10px] font-bold opacity-80 hover:opacity-100"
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

        {/* Patterns Section */}
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b-[1.5px] border-dashed border-[#424B32]/40 pb-3">
            <div className="flex items-center gap-2">
              <Tag className="w-4 h-4 text-[#E58A35]" />
              <h2 className="text-lg font-bold text-text">Reusable Patterns ({patterns.length})</h2>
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
                className="inline-flex items-center gap-2 px-3 py-1.5 rounded-md border-[1.5px] border-[#424B32] bg-bg-elevated hover:bg-[#F4D75E] hover:text-[#282A22] transition-colors font-mono text-xs font-bold text-text shadow-[2px_2px_0px_rgba(66,75,50,0.2)]"
              >
                <span>{p.name}</span>
                <span className="px-1.5 py-0.5 rounded bg-[#69734D] text-[#F7F2E5] text-[10px]">
                  {p.total}
                </span>
                {p.isCustom && (
                  <span
                    onClick={(e) => handleDeleteCustom(e, p)}
                    className="text-[#b83b36] hover:font-extrabold ml-0.5"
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
