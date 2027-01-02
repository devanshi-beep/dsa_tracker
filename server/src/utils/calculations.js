/**
 * Allows only empty strings or http(s) URLs to prevent javascript:/data: XSS links.
 */
export function sanitizeHttpUrl(raw) {
  if (typeof raw !== 'string') return '';
  const trimmed = raw.trim();
  if (!trimmed) return '';
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return trimmed;
    }
    return '';
  } catch {
    return '';
  }
}

export function parseDateInput(str) {
  if (!str) return null;
  if (str instanceof Date) return Number.isNaN(str.getTime()) ? null : str;
  if (typeof str === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(str)) {
    const [y, m, d] = str.split('-').map(Number);
    return new Date(y, m - 1, d, 12, 0, 0, 0);
  }
  const parsed = new Date(str);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

/**
 * Pure dashboard statistics calculator from actual Problem documents.
 */
export function computeDashboardStats(problems = []) {
  const solved = problems.filter((p) => p.status === 'Solved');
  return {
    totalProblems: problems.length,
    totalSolved: solved.length,
    easy: problems.filter((p) => p.difficulty === 'Easy').length,
    medium: problems.filter((p) => p.difficulty === 'Medium').length,
    hard: problems.filter((p) => p.difficulty === 'Hard').length,
    easySolved: solved.filter((p) => p.difficulty === 'Easy').length,
    mediumSolved: solved.filter((p) => p.difficulty === 'Medium').length,
    hardSolved: solved.filter((p) => p.difficulty === 'Hard').length,
  };
}

export function toLocalDateKey(date) {
  const d = date instanceof Date ? date : new Date(date);
  if (Number.isNaN(d.getTime())) return '';
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

/**
 * Computes current consecutive solving streak (days) from real Solved dateSolved records.
 */
export function computeStreak(problems = [], now = new Date()) {
  const solvedDays = new Set();
  for (const p of problems) {
    if (p.status === 'Solved' && p.dateSolved) {
      const key = toLocalDateKey(p.dateSolved);
      if (key) solvedDays.add(key);
    }
  }
  if (solvedDays.size === 0) return 0;

  const cursor = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 12, 0, 0, 0);
  if (!solvedDays.has(toLocalDateKey(cursor))) {
    cursor.setDate(cursor.getDate() - 1);
    if (!solvedDays.has(toLocalDateKey(cursor))) return 0;
  }

  let streak = 0;
  while (solvedDays.has(toLocalDateKey(cursor))) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

/**
 * Counts problems solved per day across the last 7 calendar days (real DB dates only).
 */
export function computeWeeklyActivity(problems = [], now = new Date()) {
  const counts = new Map();
  for (const p of problems) {
    if (p.status === 'Solved' && p.dateSolved) {
      const key = toLocalDateKey(p.dateSolved);
      if (key) counts.set(key, (counts.get(key) || 0) + 1);
    }
  }

  const days = [];
  for (let offset = 6; offset >= 0; offset -= 1) {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - offset, 12, 0, 0, 0);
    const key = toLocalDateKey(d);
    days.push({
      dateKey: key,
      label: d.toLocaleDateString('en-US', { weekday: 'short' }),
      count: counts.get(key) || 0,
    });
  }
  return days;
}

/**
 * Picks a deterministic daily focus problem from the user's OWN saved problems (never fake data).
 */
export function pickDailyFocus(problems = [], now = new Date()) {
  if (!problems.length) return null;
  const revisionPool = problems.filter((p) => p.needsRevision);
  const unsolvedPool = problems.filter((p) => p.status !== 'Solved');
  const pool = revisionPool.length > 0 ? revisionPool : unsolvedPool.length > 0 ? unsolvedPool : problems;

  const seedStr = toLocalDateKey(now);
  let hash = 0;
  for (let i = 0; i < seedStr.length; i += 1) {
    hash = (hash * 31 + seedStr.charCodeAt(i)) >>> 0;
  }
  const sorted = [...pool].sort((a, b) => String(a._id || a.title).localeCompare(String(b._id || b.title)));
  return sorted[hash % sorted.length] || null;
}

/**
 * Builds structured problem context for the AI assistant (strictly server-side).
 */
export function buildProblemContextText(problem, activeApproachIndex = null) {
  if (!problem) return '';
  const parts = [
    `Problem Title: ${problem.title || problem.name || 'Untitled'}`,
    `Topic: ${problem.topic || 'General'}`,
    problem.patterns?.length ? `Patterns: ${problem.patterns.join(', ')}` : null,
    `Difficulty: ${problem.difficulty || 'Medium'}`,
    `Platform: ${problem.platform || 'LeetCode'}`,
    `Status: ${problem.status || 'Not Started'}`,
    problem.description?.trim() ? `Problem Description:\n${problem.description.trim()}` : null,
    problem.notes?.trim() ? `Personal Notes:\n${problem.notes.trim()}` : null,
  ].filter(Boolean);

  const approaches = Array.isArray(problem.approaches) ? problem.approaches : [];
  if (approaches.length > 0) {
    parts.push('\nSaved Approaches:');
    approaches.forEach((ap, idx) => {
      const marker = activeApproachIndex === idx ? ' [ACTIVE / SELECTED]' : '';
      parts.push(
        `\n--- Approach ${idx + 1}: ${ap.name || 'Untitled'}${marker} ---`,
        ap.timeComplexity ? `Time Complexity: ${ap.timeComplexity}` : null,
        ap.spaceComplexity ? `Space Complexity: ${ap.spaceComplexity}` : null,
        ap.explanation?.trim() ? `Explanation:\n${ap.explanation.trim()}` : null,
        ap.code?.trim() ? `Code (${ap.language || 'cpp'}):\n\`\`\`cpp\n${ap.code.trim()}\n\`\`\`` : null,
        ap.observations?.trim() ? `Observations:\n${ap.observations.trim()}` : null,
        ap.mistakes?.trim() ? `Mistakes / Edge Cases:\n${ap.mistakes.trim()}` : null
      );
    });
  }

  return parts.filter(Boolean).join('\n');
}
