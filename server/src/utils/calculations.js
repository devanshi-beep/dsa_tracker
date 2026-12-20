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
