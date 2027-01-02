import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, ArrowRight, Database, Cpu } from 'lucide-react';
import { api } from '../api/client';
import { useToast } from '../context/ToastContext';
import { Button, Input, ProgressBar, Skeleton, PageHeader } from '../components/ui';

const DATA_STRUCTURE_NAMES = new Set([
  'Arrays', 'Strings', 'Linked Lists', 'Stacks and Queues',
  'Trees', 'Graphs', 'Heaps', 'Hashing', 'Bit Manipulation',
]);

const ALGORITHM_NAMES = new Set([
  'Binary Search', 'Sorting', 'Recursion', 'Backtracking',
  'Dynamic Programming', 'Greedy', 'Sliding Window', 'Two Pointers', 'Mathematics',
]);

const TOPIC_DESC = {
  Arrays: 'Traversal, prefix sums, and in-place updates.',
  Strings: 'Matching, parsing, and sequence transforms.',
  'Linked Lists': 'Pointer reversal and cycle detection.',
  'Stacks and Queues': 'LIFO/FIFO orderings and monotonic stacks.',
  Trees: 'Traversals, height, and LCA queries.',
  Graphs: 'Shortest paths, cycles, and connectivity.',
  Heaps: 'Priority queues and top-K elements.',
  Hashing: 'Maps, sets, and frequency counting.',
  'Bit Manipulation': 'XOR, bitmasks, and binary properties.',
  'Binary Search': 'Halving sorted or monotonic search spaces.',
  Sorting: 'Comparison and linear-time ordering.',
  Recursion: 'Subproblems, base cases, and call stacks.',
  Backtracking: 'Choice exploration with pruning.',
  'Dynamic Programming': 'Memoization and bottom-up state tables.',
  Greedy: 'Locally optimal steps for global optimum.',
  'Sliding Window': 'Dynamic subarrays in linear time.',
  'Two Pointers': 'Paired indices scanning sequences.',
  Mathematics: 'Primes, GCD, modular math, combinatorics.',
};

function TopicCard({ item, onOpen, onDelete }) {
  return (
    <div className="relative group">
      <button
        type="button"
        onClick={onOpen}
        className="w-full h-full ui-card ui-card-interactive p-4 text-left flex flex-col gap-3"
      >
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <h3 className="text-sm font-semibold text-text truncate group-hover:text-accent-ink transition-colors">
              {item.name}
            </h3>
            <p className="text-xs text-text-muted mt-0.5 line-clamp-1">
              {TOPIC_DESC[item.name] || 'Custom topic'}
            </p>
          </div>
          <ArrowRight className="w-3.5 h-3.5 text-text-muted group-hover:text-accent-ink shrink-0 mt-0.5 transition-colors" />
        </div>

        <div className="space-y-1.5 mt-auto">
          <div className="flex items-center justify-between text-[11px] font-mono text-text-muted tabular-nums">
            <span>{item.solved || 0} / {item.total || 0} solved</span>
            <span>{item.total > 0 ? `${Math.round((item.solved / item.total) * 100)}%` : '—'}</span>
          </div>
          <ProgressBar value={item.solved || 0} max={item.total || 1} />
        </div>
      </button>

      {item.isCustom && (
        <button
          type="button"
          onClick={onDelete}
          className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-danger text-white text-[11px] font-bold flex items-center justify-center opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity"
          title={`Delete "${item.name}"`}
          aria-label={`Delete custom topic ${item.name}`}
        >
          ×
        </button>
      )}
    </div>
  );
}

export function TopicsPage({ onTaxonomyChanged, refreshKey }) {
  const [topics, setTopics] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newTopic, setNewTopic] = useState('');
  const navigate = useNavigate();
  const { toast } = useToast();

  const load = async () => {
    setLoading(true);
    try {
      const res = await api.topics.summary();
      setTopics(res.topics || []);
    } catch (err) {
      toast(err.message || 'Failed to load topics', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [refreshKey]);

  const handleAdd = async (e) => {
    e.preventDefault();
    const clean = newTopic.trim();
    if (!clean) return;
    try {
      await api.topics.create({ type: 'topic', name: clean });
      setNewTopic('');
      toast(`Added "${clean}"`);
      await load();
      onTaxonomyChanged?.();
    } catch (err) {
      toast(err.message, 'error');
    }
  };

  const handleDelete = async (e, item) => {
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

  const dataStructures = topics.filter(
    (t) => DATA_STRUCTURE_NAMES.has(t.name) || (!ALGORITHM_NAMES.has(t.name) && t.isCustom)
  );
  const algorithms = topics.filter((t) => ALGORITHM_NAMES.has(t.name));

  return (
    <div className="space-y-8">
      <PageHeader
        title="Explore Topics"
        description="Jump into problems grouped by data structure or algorithm."
        actions={
          <form onSubmit={handleAdd} className="flex gap-2">
            <Input
              value={newTopic}
              onChange={(e) => setNewTopic(e.target.value)}
              placeholder="Custom topic..."
              className="h-8 w-40 text-xs"
            />
            <Button type="submit" size="sm" variant="secondary">
              <Plus className="w-3.5 h-3.5" /> Add
            </Button>
          </form>
        }
      />

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {Array.from({ length: 9 }).map((_, i) => (
            <Skeleton key={i} className="h-24" />
          ))}
        </div>
      ) : (
        <>
          <section className="space-y-3">
            <div className="flex items-center gap-2 text-xs font-medium text-text-secondary">
              <Database className="w-3.5 h-3.5 text-accent-ink" />
              <span>Data Structures ({dataStructures.length})</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {dataStructures.map((t) => (
                <TopicCard
                  key={t.name}
                  item={t}
                  onOpen={() => navigate(`/problems?topic=${encodeURIComponent(t.name)}`)}
                  onDelete={(e) => handleDelete(e, t)}
                />
              ))}
            </div>
          </section>

          <section className="space-y-3">
            <div className="flex items-center gap-2 text-xs font-medium text-text-secondary">
              <Cpu className="w-3.5 h-3.5 text-accent-ink" />
              <span>Algorithms ({algorithms.length})</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {algorithms.map((t) => (
                <TopicCard
                  key={t.name}
                  item={t}
                  onOpen={() => navigate(`/problems?topic=${encodeURIComponent(t.name)}`)}
                  onDelete={(e) => handleDelete(e, t)}
                />
              ))}
            </div>
          </section>
        </>
      )}
    </div>
  );
}
