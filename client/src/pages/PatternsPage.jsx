import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Search } from 'lucide-react';
import { api } from '../api/client';
import { useToast } from '../context/ToastContext';
import { Button, Input, Skeleton, PageHeader } from '../components/ui';

const PATTERN_DESC = {
  'Prefix Sum': 'Precompute cumulative sums for O(1) range queries.',
  'Kadane Algorithm': 'Track best subarray ending at each index.',
  'Fast & Slow Pointers': 'Cycle detection and midpoints in O(1) space.',
  'Monotonic Stack': 'Next greater or smaller element in linear time.',
  'Binary Search on Answer': 'Binary search over the feasible answer range.',
  'DFS / BFS': 'Depth-first and breadth-first traversal.',
  'Topological Sort': 'Linear ordering for DAG dependencies.',
  'Union Find': 'Disjoint sets for dynamic connectivity.',
  Memoization: 'Top-down DP caching subproblem results.',
  Tabulation: 'Bottom-up DP filling a state table.',
  Bitmasking: 'Compactly encode subsets inside integers.',
  'Meet in the Middle': 'Split exponential search into two halves.',
  Intervals: 'Sort and merge overlapping ranges.',
  'Trie / Prefix Tree': 'Character tree for fast prefix lookup.',
  'Dijkstra / Shortest Path': 'Min-heap weighted shortest paths.',
  'Sliding Window (Variable)': 'Expand right, shrink left to maintain constraints.',
  'Sliding Window (Fixed)': 'Slide a constant-width window.',
  'Backtracking with Pruning': 'Skip invalid branches early in search.',
};

export function PatternsPage({ onTaxonomyChanged, refreshKey }) {
  const [patterns, setPatterns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [newPattern, setNewPattern] = useState('');
  const navigate = useNavigate();
  const { toast } = useToast();

  const load = async () => {
    setLoading(true);
    try {
      const res = await api.topics.summary();
      setPatterns(res.patterns || []);
    } catch (err) {
      toast(err.message || 'Failed to load patterns', 'error');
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
    const clean = newPattern.trim();
    if (!clean) return;
    try {
      await api.topics.create({ type: 'pattern', name: clean });
      setNewPattern('');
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

  const filtered = patterns.filter((p) =>
    p.name.toLowerCase().includes(search.trim().toLowerCase())
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Patterns"
        description="Reusable techniques that apply across problems."
        actions={
          <form onSubmit={handleAdd} className="flex gap-2">
            <Input
              value={newPattern}
              onChange={(e) => setNewPattern(e.target.value)}
              placeholder="Custom pattern..."
              className="h-8 w-40 text-xs"
            />
            <Button type="submit" size="sm" variant="secondary">
              <Plus className="w-3.5 h-3.5" /> Add
            </Button>
          </form>
        }
      />

      <div className="relative max-w-sm">
        <Search className="w-4 h-4 text-text-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Filter patterns..."
          className="pl-9 h-9 text-sm"
        />
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {Array.from({ length: 9 }).map((_, i) => (
            <Skeleton key={i} className="h-20" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {filtered.map((p) => (
            <div key={p.name} className="relative group">
              <button
                type="button"
                onClick={() => navigate(`/problems?pattern=${encodeURIComponent(p.name)}`)}
                className="w-full h-full ui-card ui-card-interactive p-4 text-left flex flex-col gap-1.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-text group-hover:text-accent-ink transition-colors truncate">
                    {p.name}
                  </span>
                  <span className="px-2 py-0.5 rounded-md bg-surface-muted border border-border font-mono text-[11px] text-text-secondary tabular-nums shrink-0">
                    {p.total}
                  </span>
                </div>
                <p className="text-xs text-text-muted leading-snug line-clamp-2">
                  {PATTERN_DESC[p.name] || 'Custom pattern.'}
                </p>
              </button>
              {p.isCustom && (
                <button
                  type="button"
                  onClick={(e) => handleDelete(e, p)}
                  className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-danger text-white text-[11px] font-bold flex items-center justify-center opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity"
                  title={`Delete "${p.name}"`}
                  aria-label={`Delete custom pattern ${p.name}`}
                >
                  ×
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
