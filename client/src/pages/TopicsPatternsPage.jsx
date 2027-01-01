import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Database, Cpu, Tag, ArrowRight } from 'lucide-react';
import { api } from '../api/client';
import { useToast } from '../context/ToastContext';
import { Button, Input, Skeleton } from '../components/ui';
import { RetroWindow } from '../components/retro/RetroWindow';
import { FolderIcon } from '../components/retro/FolderIcon';

const DATA_STRUCTURE_NAMES = new Set([
  'Arrays',
  'Strings',
  'Linked Lists',
  'Stacks and Queues',
  'Trees',
  'Graphs',
  'Heaps',
  'Hashing',
  'Bit Manipulation',
]);

const ALGORITHM_NAMES = new Set([
  'Binary Search',
  'Sorting',
  'Recursion',
  'Backtracking',
  'Dynamic Programming',
  'Greedy',
  'Sliding Window',
  'Two Pointers',
  'Mathematics',
]);

const TOPIC_DESCRIPTIONS = {
  Arrays: 'Contiguous memory, traversal, prefix sums, and in-place updates.',
  Strings: 'Character sequences, matching, parsing, and manipulation.',
  'Linked Lists': 'Sequential node pointers, reversal, and cycle detection.',
  'Stacks and Queues': 'LIFO/FIFO orderings, monotonic stacks, and BFS queues.',
  Trees: 'Hierarchical nodes, traversals, height, and LCA queries.',
  Graphs: 'Vertices, edges, shortest paths, cycles, and connectivity.',
  Heaps: 'Priority queues, top-K elements, and stream medians.',
  Hashing: 'O(1) lookups with maps, sets, and frequency counting.',
  'Bit Manipulation': 'XOR tricks, bitmasks, shifts, and binary properties.',
  'Binary Search': 'Halving sorted arrays or monotonic answer spaces.',
  Sorting: 'Ordering elements efficiently with comparison or bucket sorts.',
  Recursion: 'Self-referential subproblems, base cases, and call stacks.',
  Backtracking: 'Systematic choice exploration with pruning.',
  'Dynamic Programming': 'Overlapping subproblems via memoization and tabulation.',
  Greedy: 'Locally optimal choices proving a global optimum.',
  'Sliding Window': 'Dynamic subarrays/substrings maintained in linear time.',
  'Two Pointers': 'Paired indices converging or scanning sorted sequences.',
  Mathematics: 'Number theory, primes, GCD, modular math, and combinatorics.',
};

const PATTERN_DESCRIPTIONS = {
  'Prefix Sum': 'Precompute cumulative sums for O(1) range queries.',
  'Kadane Algorithm': 'Track best subarray ending at each index in O(n).',
  'Fast & Slow Pointers': 'Detect cycles or find midpoints without extra space.',
  'Monotonic Stack': 'Next greater or smaller element in linear time.',
  'Binary Search on Answer': 'Search the feasible range of an optimal value.',
  'DFS / BFS': 'Depth-first and breadth-first state exploration.',
  'Topological Sort': 'Linear ordering of directed acyclic graphs.',
  'Union Find': 'Disjoint sets for dynamic connectivity queries.',
  Memoization: 'Top-down DP caching recursive subproblem results.',
  Tabulation: 'Bottom-up DP iteratively filling a state table.',
  Bitmasking: 'Encode subsets or states compactly inside integers.',
  'Meet in the Middle': 'Split exponential search into two half-size halves.',
  Intervals: 'Sort and merge overlapping ranges or schedules.',
  'Trie / Prefix Tree': 'Character tree for fast prefix matching.',
  'Dijkstra / Shortest Path': 'Min-heap weighted shortest paths from a source.',
  'Sliding Window (Variable)': 'Expand right and shrink left to meet constraints.',
  'Sliding Window (Fixed)': 'Slide a constant-width window across a sequence.',
  'Backtracking with Pruning': 'Skip dead branches early during state search.',
};

function TopicCard({ item, onOpen, onDelete }) {
  const desc = TOPIC_DESCRIPTIONS[item.name] || 'Custom topic in your DSA notebook.';
  return (
    <div className="relative group">
      <button
        type="button"
        onClick={onOpen}
        className="w-full h-full ui-card ui-card-interactive p-3.5 text-left flex flex-col gap-2.5 transition-colors"
      >
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <FolderIcon size={34} />
            <div className="min-w-0">
              <div className="text-sm font-bold text-text truncate">{item.name}</div>
              <div className="font-mono text-[11px] text-text-muted">
                {item.solved || 0}/{item.total || 0} solved
              </div>
            </div>
          </div>
          <ArrowRight className="w-3.5 h-3.5 text-text-muted group-hover:text-text shrink-0 mt-1 transition-colors" />
        </div>
        <p className="text-xs text-text-secondary leading-snug line-clamp-2">{desc}</p>
      </button>

      {item.isCustom && (
        <button
          type="button"
          onClick={onDelete}
          className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded bg-[#d94a4a] text-white border border-[#3C342E] text-[11px] font-bold flex items-center justify-center shadow-[1px_1px_0px_#3C342E]"
          title={`Delete custom topic "${item.name}"`}
          aria-label={`Delete custom topic ${item.name}`}
        >
          ×
        </button>
      )}
    </div>
  );
}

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

  const dataStructures = topics.filter(
    (t) => DATA_STRUCTURE_NAMES.has(t.name) || (!ALGORITHM_NAMES.has(t.name) && t.isCustom)
  );
  const algorithms = topics.filter((t) => ALGORITHM_NAMES.has(t.name));
  const otherTopics = topics.filter(
    (t) => !DATA_STRUCTURE_NAMES.has(t.name) && !ALGORITHM_NAMES.has(t.name) && !t.isCustom
  );

  return (
    <RetroWindow title="Topics & Patterns" onClose={() => navigate('/')}>
      <div className="space-y-8">
        {/* Page intro & custom topic form */}
        <div className="flex flex-wrap items-end justify-between gap-4 border-b-2 border-dashed border-border/30 pb-4">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-text">DSA Curriculum</h1>
            <p className="text-xs text-text-muted mt-0.5">
              Browse data structures, algorithms, and problem-solving patterns. Click any card to view saved problems.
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
            <Button type="submit" size="sm">
              <Plus className="w-3.5 h-3.5" /> Add Topic
            </Button>
          </form>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {Array.from({ length: 9 }).map((_, i) => (
              <Skeleton key={i} className="h-24" />
            ))}
          </div>
        ) : (
          <>
            {/* Data Structures */}
            <section className="space-y-3">
              <div className="flex items-center gap-2">
                <Database className="w-4 h-4 text-[#778EE8]" />
                <h2 className="text-sm font-mono font-bold uppercase tracking-wide text-text">
                  Data Structures ({dataStructures.length})
                </h2>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                {dataStructures.map((t) => (
                  <TopicCard
                    key={t.name}
                    item={t}
                    onOpen={() => navigate(`/problems?topic=${encodeURIComponent(t.name)}`)}
                    onDelete={(e) => handleDeleteCustom(e, t)}
                  />
                ))}
              </div>
            </section>

            {/* Algorithms */}
            <section className="space-y-3">
              <div className="flex items-center gap-2">
                <Cpu className="w-4 h-4 text-accent-ink" />
                <h2 className="text-sm font-mono font-bold uppercase tracking-wide text-text">
                  Algorithms ({algorithms.length})
                </h2>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                {algorithms.map((t) => (
                  <TopicCard
                    key={t.name}
                    item={t}
                    onOpen={() => navigate(`/problems?topic=${encodeURIComponent(t.name)}`)}
                    onDelete={(e) => handleDeleteCustom(e, t)}
                  />
                ))}
              </div>
            </section>

            {otherTopics.length > 0 && (
              <section className="space-y-3">
                <h2 className="text-sm font-mono font-bold uppercase tracking-wide text-text">
                  Other Topics ({otherTopics.length})
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                  {otherTopics.map((t) => (
                    <TopicCard
                      key={t.name}
                      item={t}
                      onOpen={() => navigate(`/problems?topic=${encodeURIComponent(t.name)}`)}
                      onDelete={(e) => handleDeleteCustom(e, t)}
                    />
                  ))}
                </div>
              </section>
            )}
          </>
        )}

        {/* Problem-Solving Patterns */}
        <section className="space-y-4 pt-2 border-t-2 border-dashed border-border/30">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Tag className="w-4 h-4 text-[#778EE8]" />
              <h2 className="text-sm font-mono font-bold uppercase tracking-wide text-text">
                Problem-Solving Patterns ({patterns.length})
              </h2>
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
                <Plus className="w-3.5 h-3.5" /> Add Pattern
              </Button>
            </form>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {patterns.map((p) => (
              <div key={p.name} className="relative group">
                <button
                  type="button"
                  onClick={() => navigate(`/problems?pattern=${encodeURIComponent(p.name)}`)}
                  className="w-full h-full ui-card ui-card-interactive p-3.5 text-left flex flex-col gap-1.5 transition-colors"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-bold text-text truncate">{p.name}</span>
                    <span className="px-2 py-0.5 rounded bg-bg-elevated border border-border/50 font-mono text-[11px] font-bold text-text shrink-0">
                      {p.total}
                    </span>
                  </div>
                  <p className="text-xs text-text-secondary leading-snug line-clamp-2">
                    {PATTERN_DESCRIPTIONS[p.name] || 'Custom problem-solving pattern.'}
                  </p>
                </button>
                {p.isCustom && (
                  <button
                    type="button"
                    onClick={(e) => handleDeleteCustom(e, p)}
                    className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded bg-[#d94a4a] text-white border border-[#3C342E] text-[11px] font-bold flex items-center justify-center shadow-[1px_1px_0px_#3C342E]"
                    title={`Delete custom pattern "${p.name}"`}
                    aria-label={`Delete custom pattern ${p.name}`}
                  >
                    ×
                  </button>
                )}
              </div>
            ))}
          </div>
        </section>
      </div>
    </RetroWindow>
  );
}
