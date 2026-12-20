export function toDateKey(date = new Date()) {
  const d = typeof date === 'string' ? new Date(date) : date;
  if (Number.isNaN(d.getTime())) return '';
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function formatShortDate(value) {
  if (!value) return '—';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

export function exportProblemsToCsv(problems = []) {
  const headers = [
    'Title',
    'URL',
    'Platform',
    'Topic',
    'Patterns',
    'Difficulty',
    'Status',
    'Date Added',
    'Date Solved',
    'Notes',
    'Approaches Count',
    'Approaches Summary',
  ];

  const escape = (val) => {
    const str = val === null || val === undefined ? '' : String(val);
    return /[",\n]/.test(str) ? `"${str.replace(/"/g, '""')}"` : str;
  };

  const rows = problems.map((p) => {
    const approachesSummary = (p.approaches || [])
      .map((a) => `${a.name} (${a.timeComplexity || '?'} / ${a.spaceComplexity || '?'})`)
      .join(' | ');
    return [
      p.title || p.name,
      p.url || p.link,
      p.platform,
      p.topic,
      (p.patterns || []).join('; '),
      p.difficulty,
      p.status,
      p.createdAt ? toDateKey(p.createdAt) : '',
      p.dateSolved ? toDateKey(p.dateSolved) : '',
      p.notes,
      (p.approaches || []).length,
      approachesSummary,
    ]
      .map(escape)
      .join(',');
  });

  const csv = [headers.join(','), ...rows].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', `algovault-problems-${toDateKey(new Date())}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function downloadJson(data, filename) {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function cn(...classes) {
  return classes.filter(Boolean).join(' ');
}

export function detectPlatform(url) {
  if (!url) return null;
  const lower = url.toLowerCase();
  if (lower.includes('leetcode.com')) return 'LeetCode';
  if (lower.includes('geeksforgeeks.org')) return 'GeeksforGeeks';
  if (lower.includes('codeforces.com')) return 'Codeforces';
  if (lower.includes('naukri.com') || lower.includes('codingninjas.com') || lower.includes('code360'))
    return 'Coding Ninjas / Code360';
  if (lower.includes('hackerrank.com')) return 'HackerRank';
  return null;
}
