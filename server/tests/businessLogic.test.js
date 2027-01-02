import test from 'node:test';
import assert from 'node:assert/strict';
import {
  sanitizeHttpUrl,
  computeDashboardStats,
  computeStreak,
  computeWeeklyActivity,
  pickDailyFocus,
  buildProblemContextText,
  parseDateInput,
} from '../src/utils/calculations.js';
import { buildUserPrompt, getAiStatusSummary } from '../src/services/aiService.js';
import {
  detectImageMimeFromBytes,
  validateAndNormalizeImageBuffer,
} from '../src/utils/imageValidation.js';

test('sanitizeHttpUrl allows only http(s) URLs and empty strings', () => {
  assert.equal(sanitizeHttpUrl('https://leetcode.com/problems/single-number-ii/'), 'https://leetcode.com/problems/single-number-ii/');
  assert.equal(sanitizeHttpUrl('http://example.com'), 'http://example.com');
  assert.equal(sanitizeHttpUrl('javascript:alert(1)'), '');
  assert.equal(sanitizeHttpUrl('data:text/html,x'), '');
  assert.equal(sanitizeHttpUrl('invalid-url'), '');
});

test('parseDateInput parses YYYY-MM-DD cleanly', () => {
  const dt = parseDateInput('2026-12-20');
  assert.ok(dt instanceof Date);
  assert.equal(dt.getFullYear(), 2026);
  assert.equal(dt.getMonth(), 11);
  assert.equal(dt.getDate(), 20);
  assert.equal(parseDateInput('not-a-date'), null);
});

test('computeDashboardStats aggregates totals, solved, and difficulty counts accurately', () => {
  const stats = computeDashboardStats([
    { status: 'Solved', difficulty: 'Easy' },
    { status: 'Solved', difficulty: 'Medium' },
    { status: 'Attempted', difficulty: 'Medium' },
    { status: 'Solved', difficulty: 'Hard' },
    { status: 'Not Started', difficulty: 'Easy' },
  ]);
  assert.deepEqual(stats, {
    totalProblems: 5,
    totalSolved: 3,
    easy: 2,
    medium: 2,
    hard: 1,
    easySolved: 1,
    mediumSolved: 1,
    hardSolved: 1,
  });
});

test('computeStreak and computeWeeklyActivity calculate strictly from real Solved dates', () => {
  const now = new Date(2027, 0, 2, 12, 0, 0); // Jan 2, 2027
  const problems = [
    { status: 'Solved', dateSolved: new Date(2027, 0, 2, 10, 0) },
    { status: 'Solved', dateSolved: new Date(2027, 0, 1, 10, 0) },
    { status: 'Solved', dateSolved: new Date(2026, 11, 31, 10, 0) },
    { status: 'Solved', dateSolved: new Date(2026, 11, 31, 15, 0) },
    { status: 'Attempted', dateSolved: new Date(2026, 11, 30, 10, 0) },
  ];
  assert.equal(computeStreak(problems, now), 3);

  const week = computeWeeklyActivity(problems, now);
  assert.equal(week.length, 7);
  assert.equal(week[6].count, 1); // Jan 2
  assert.equal(week[5].count, 1); // Jan 1
  assert.equal(week[4].count, 2); // Dec 31
  assert.equal(week[3].count, 0); // Dec 30 (Attempted excluded)
});

test('pickDailyFocus prefers revision problems, then unsolved, and returns null when empty', () => {
  assert.equal(pickDailyFocus([]), null);
  const pick = pickDailyFocus([
    { _id: '1', title: 'A', status: 'Solved', needsRevision: false },
    { _id: '2', title: 'B', status: 'Solved', needsRevision: true },
  ]);
  assert.equal(pick._id, '2');
});

test('buildProblemContextText includes metadata and marks active C++ approach', () => {
  const ctx = buildProblemContextText(
    {
      title: 'Single Number II',
      topic: 'Bit Manipulation',
      patterns: ['Bitmasking'],
      difficulty: 'Medium',
      platform: 'LeetCode',
      status: 'Solved',
      approaches: [
        { name: 'Brute Force', timeComplexity: 'O(n^2)', spaceComplexity: 'O(1)', code: 'int f(){}' },
        { name: 'Optimal Bit Count', timeComplexity: 'O(n)', spaceComplexity: 'O(1)', code: 'int ones=0,twos=0;' },
      ],
    },
    1
  );
  assert.match(ctx, /Problem Title: Single Number II/);
  assert.match(ctx, /Patterns: Bitmasking/);
  assert.match(ctx, /Approach 2: Optimal Bit Count \[ACTIVE \/ SELECTED\]/);
});

test('buildUserPrompt handles image-only messages cleanly', () => {
  const prompt = buildUserPrompt({ action: null, userMessage: '', hasImages: true });
  assert.match(prompt, /inspect the attached image/i);
});

test('detectImageMimeFromBytes identifies PNG, JPEG, WEBP and rejects spoofed files', () => {
  const pngHeader = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0]);
  const jpgHeader = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0, 0, 0, 0, 0, 0, 0, 0]);
  const webpHeader = Buffer.from('RIFF\x00\x00\x00\x00WEBP', 'binary');
  const spoofed = Buffer.from('<script>alert(1)</script>');

  assert.equal(detectImageMimeFromBytes(pngHeader), 'image/png');
  assert.equal(detectImageMimeFromBytes(jpgHeader), 'image/jpeg');
  assert.equal(detectImageMimeFromBytes(webpHeader), 'image/webp');
  assert.equal(detectImageMimeFromBytes(spoofed), null);
});

test('validateAndNormalizeImageBuffer rejects spoofed, invalid MIME, and oversized images', () => {
  assert.throws(
    () =>
      validateAndNormalizeImageBuffer({
        originalname: 'notes.txt',
        mimetype: 'text/plain',
        size: 100,
        buffer: Buffer.from('hello world test'),
      }),
    (err) => err.status === 400
  );

  assert.throws(
    () =>
      validateAndNormalizeImageBuffer({
        originalname: 'fake.png',
        mimetype: 'image/png',
        size: 20,
        buffer: Buffer.from('not really a png file'),
      }),
    (err) => err.status === 400
  );

  const huge = Buffer.alloc(11 * 1024 * 1024);
  assert.throws(
    () =>
      validateAndNormalizeImageBuffer({
        originalname: 'huge.png',
        mimetype: 'image/png',
        size: huge.length,
        buffer: huge,
      }),
    (err) => err.status === 413
  );
});

test('getAiStatusSummary supports OpenRouter and Groq, and never leaks keys', () => {
  const keys = [
    'OPENROUTER_API_KEY', 'GROQ_API_KEY',
    'OLLAMA_BASE_URL', 'OLLAMA_MODEL', 'AI_PROVIDER',
  ];
  const saved = Object.fromEntries(keys.map((k) => [k, process.env[k]]));

  for (const k of keys) delete process.env[k];
  process.env.OPENROUTER_API_KEY = 'secret-or';
  process.env.GROQ_API_KEY = 'secret-groq';

  const summary = getAiStatusSummary({ aiProvider: 'openrouter', aiModel: 'openrouter/free' });
  assert.equal(summary.configured, true);
  assert.equal(summary.provider, 'openrouter');
  assert.equal(summary.model, 'openrouter/free');
  assert.ok(!summary.catalog.some((c) => c.id === 'gemini'));

  const serialized = JSON.stringify(summary);
  assert.ok(!serialized.includes('secret-or'));
  assert.ok(!serialized.includes('secret-groq'));

  for (const k of keys) {
    if (saved[k] !== undefined) process.env[k] = saved[k];
    else delete process.env[k];
  }
});
