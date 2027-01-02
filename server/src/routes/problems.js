import express from 'express';
import { Problem } from '../models/Problem.js';
import { AiConversation } from '../models/AiConversation.js';
import { requireAuth } from '../middleware/auth.js';
import {
  computeDashboardStats,
  computeStreak,
  computeWeeklyActivity,
  pickDailyFocus,
  parseDateInput,
  sanitizeHttpUrl,
} from '../utils/calculations.js';

const router = express.Router();
router.use(requireAuth);

const DIFF_RANK = { Easy: 1, Medium: 2, Hard: 3 };

function normalizeProblem(doc) {
  const p = doc.toJSON ? doc.toJSON() : { ...doc };
  if (!p.title && p.name) p.title = p.name;
  if (!p.url && p.link) p.url = p.link;
  if (!Array.isArray(p.patterns)) p.patterns = [];
  if (!Array.isArray(p.approaches)) p.approaches = [];
  return p;
}

// Dashboard summary endpoint (all values derived from real MongoDB records)
router.get('/summary/dashboard', async (req, res, next) => {
  try {
    const problemsRaw = await Problem.find({ user: req.userId }).lean();
    const problems = problemsRaw.map(normalizeProblem);
    const stats = computeDashboardStats(problems);
    const streak = computeStreak(problems);
    const weeklyActivity = computeWeeklyActivity(problems);
    const dailyFocus = pickDailyFocus(problems);

    const recentlyAdded = [...problems]
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .slice(0, 6);

    const recentlyUpdated = [...problems]
      .sort((a, b) => new Date(b.updatedAt || b.createdAt) - new Date(a.updatedAt || a.createdAt))
      .slice(0, 6);

    const recentlySolved = [...problems]
      .filter((p) => p.status === 'Solved')
      .sort((a, b) => new Date(b.dateSolved || b.updatedAt || b.createdAt) - new Date(a.dateSolved || a.updatedAt || a.createdAt))
      .slice(0, 5);

    const continueLearning = [...problems]
      .filter((p) => p.status !== 'Solved')
      .sort((a, b) => new Date(b.updatedAt || b.createdAt) - new Date(a.updatedAt || a.createdAt))
      .slice(0, 4);

    const revisionCount = problems.filter((p) => p.needsRevision).length;
    const totalRevised = problems.reduce((sum, p) => sum + (p.revisionCount || 0), 0);

    res.json({
      stats,
      streak,
      weeklyActivity,
      dailyFocus,
      recentlyAdded,
      recentlyUpdated,
      recentlySolved,
      continueLearning,
      revisionCount,
      totalRevised,
    });
  } catch (err) {
    next(err);
  }
});

router.get('/', async (req, res, next) => {
  try {
    const { search, topic, pattern, difficulty, platform, status, revision, sort = 'date_added_desc' } = req.query;
    const filter = { user: req.userId };

    if (topic) filter.topic = topic;
    if (pattern) filter.patterns = pattern;
    if (difficulty) filter.difficulty = difficulty;
    if (platform) filter.platform = platform;
    if (status) filter.status = status;
    if (revision === '1' || revision === 'true') filter.needsRevision = true;

    if (search && search.trim()) {
      const safe = search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(safe, 'i');
      filter.$or = [
        { title: regex },
        { name: regex },
        { topic: regex },
        { patterns: regex },
        { notes: regex },
        { description: regex },
      ];
    }

    const docs = await Problem.find(filter).sort({ createdAt: -1 }).lean();
    const problems = docs.map(normalizeProblem);

    switch (sort) {
      case 'date_added_asc':
        problems.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
        break;
      case 'updated_desc':
        problems.sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
        break;
      case 'date_solved_desc':
        problems.sort(
          (a, b) => new Date(b.dateSolved || 0) - new Date(a.dateSolved || 0)
        );
        break;
      case 'difficulty_asc':
        problems.sort((a, b) => (DIFF_RANK[a.difficulty] || 0) - (DIFF_RANK[b.difficulty] || 0));
        break;
      case 'difficulty_desc':
        problems.sort((a, b) => (DIFF_RANK[b.difficulty] || 0) - (DIFF_RANK[a.difficulty] || 0));
        break;
      case 'title_asc':
        problems.sort((a, b) => (a.title || '').localeCompare(b.title || ''));
        break;
      case 'title_desc':
        problems.sort((a, b) => (b.title || '').localeCompare(a.title || ''));
        break;
      case 'date_added_desc':
      default:
        problems.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        break;
    }

    res.json({ problems });
  } catch (err) {
    next(err);
  }
});

router.get('/:id', async (req, res, next) => {
  try {
    const doc = await Problem.findOne({ _id: req.params.id, user: req.userId }).lean();
    if (!doc) return res.status(404).json({ message: 'Problem not found' });
    res.json({ problem: normalizeProblem(doc) });
  } catch (err) {
    next(err);
  }
});

router.post('/', async (req, res, next) => {
  try {
    const body = req.body || {};
    const title = (body.title || body.name || '').trim();
    if (!title) return res.status(400).json({ message: 'Problem title is required.' });

    const status = body.status || 'Solved';
    const parsedSolved = parseDateInput(body.dateSolved);
    const patterns = Array.isArray(body.patterns)
      ? body.patterns.map((p) => String(p).trim()).filter(Boolean)
      : [];

    const doc = await Problem.create({
      user: req.userId,
      title,
      url: sanitizeHttpUrl(body.url || body.link || ''),
      platform: body.platform || 'LeetCode',
      topic: body.topic?.trim() || 'Arrays',
      patterns,
      difficulty: body.difficulty || 'Medium',
      status,
      description: body.description || '',
      dateSolved: status === 'Solved' ? parsedSolved || new Date() : parsedSolved,
      notes: body.notes || '',
      needsRevision: Boolean(body.needsRevision),
      approaches: Array.isArray(body.approaches) ? body.approaches : [],
    });

    res.status(201).json({ problem: normalizeProblem(doc) });
  } catch (err) {
    next(err);
  }
});

router.put('/:id', async (req, res, next) => {
  try {
    const problem = await Problem.findOne({ _id: req.params.id, user: req.userId });
    if (!problem) return res.status(404).json({ message: 'Problem not found' });

    const body = req.body || {};
    if (body.title !== undefined || body.name !== undefined) {
      const nextTitle = (body.title ?? body.name ?? '').trim();
      if (!nextTitle) return res.status(400).json({ message: 'Problem title cannot be empty.' });
      problem.title = nextTitle;
    }
    if (body.url !== undefined || body.link !== undefined) {
      problem.url = sanitizeHttpUrl(body.url ?? body.link ?? '');
    }
    for (const field of ['platform', 'topic', 'difficulty', 'status', 'description', 'notes']) {
      if (body[field] !== undefined) problem[field] = body[field];
    }
    if (body.needsRevision !== undefined) {
      problem.needsRevision = Boolean(body.needsRevision);
    }
    if (Array.isArray(body.patterns)) {
      problem.patterns = body.patterns.map((p) => String(p).trim()).filter(Boolean);
    }
    if (body.dateSolved !== undefined) {
      problem.dateSolved = parseDateInput(body.dateSolved);
    }
    if (problem.status === 'Solved' && !problem.dateSolved) {
      problem.dateSolved = new Date();
    }

    await problem.save();
    res.json({ problem: normalizeProblem(problem) });
  } catch (err) {
    next(err);
  }
});

router.patch('/:id/revision', async (req, res, next) => {
  try {
    const problem = await Problem.findOne({ _id: req.params.id, user: req.userId });
    if (!problem) return res.status(404).json({ message: 'Problem not found' });

    const { needsRevision, markRevised } = req.body || {};
    if (markRevised) {
      problem.revisionCount = (problem.revisionCount || 0) + 1;
      problem.lastRevisedAt = new Date();
      problem.needsRevision = needsRevision !== undefined ? Boolean(needsRevision) : false;
    } else if (needsRevision !== undefined) {
      problem.needsRevision = Boolean(needsRevision);
    } else {
      problem.needsRevision = !problem.needsRevision;
    }

    await problem.save();
    res.json({ problem: normalizeProblem(problem) });
  } catch (err) {
    next(err);
  }
});

router.delete('/:id', async (req, res, next) => {
  try {
    const problem = await Problem.findOneAndDelete({ _id: req.params.id, user: req.userId });
    if (!problem) return res.status(404).json({ message: 'Problem not found' });
    await AiConversation.deleteMany({ user: req.userId, problem: problem._id });
    res.json({ deleted: true, id: problem._id });
  } catch (err) {
    next(err);
  }
});

// === MULTIPLE APPROACHES CRUD & REORDER ===

router.post('/:id/approaches', async (req, res, next) => {
  try {
    const problem = await Problem.findOne({ _id: req.params.id, user: req.userId });
    if (!problem) return res.status(404).json({ message: 'Problem not found' });

    const body = req.body || {};
    const name = String(body.name || '').trim();
    if (!name) return res.status(400).json({ message: 'Approach name is required.' });

    problem.approaches.push({
      name,
      explanation: body.explanation || '',
      code: body.code || '',
      language: body.language || 'cpp',
      timeComplexity: body.timeComplexity || '',
      spaceComplexity: body.spaceComplexity || '',
      observations: body.observations || '',
      mistakes: body.mistakes || '',
    });

    await problem.save();
    res.status(201).json({ problem: normalizeProblem(problem) });
  } catch (err) {
    next(err);
  }
});

router.put('/:id/approaches/:approachId', async (req, res, next) => {
  try {
    const problem = await Problem.findOne({ _id: req.params.id, user: req.userId });
    if (!problem) return res.status(404).json({ message: 'Problem not found' });

    const ap = problem.approaches.id(req.params.approachId);
    if (!ap) return res.status(404).json({ message: 'Approach not found' });

    const body = req.body || {};
    for (const f of ['name', 'explanation', 'code', 'language', 'timeComplexity', 'spaceComplexity', 'observations', 'mistakes']) {
      if (body[f] !== undefined) ap[f] = body[f];
    }

    await problem.save();
    res.json({ problem: normalizeProblem(problem) });
  } catch (err) {
    next(err);
  }
});

router.delete('/:id/approaches/:approachId', async (req, res, next) => {
  try {
    const problem = await Problem.findOne({ _id: req.params.id, user: req.userId });
    if (!problem) return res.status(404).json({ message: 'Problem not found' });

    const ap = problem.approaches.id(req.params.approachId);
    if (!ap) return res.status(404).json({ message: 'Approach not found' });

    ap.deleteOne();
    await problem.save();
    res.json({ problem: normalizeProblem(problem) });
  } catch (err) {
    next(err);
  }
});

router.patch('/:id/approaches/reorder', async (req, res, next) => {
  try {
    const problem = await Problem.findOne({ _id: req.params.id, user: req.userId });
    if (!problem) return res.status(404).json({ message: 'Problem not found' });

    const orderIds = Array.isArray(req.body?.order) ? req.body.order.map(String) : [];
    const byId = new Map(problem.approaches.map((a) => [String(a._id), a]));
    const reordered = [];

    for (const id of orderIds) {
      if (byId.has(id)) {
        reordered.push(byId.get(id));
        byId.delete(id);
      }
    }
    // Append any unmentioned approaches so none are ever lost
    for (const leftover of byId.values()) reordered.push(leftover);

    problem.approaches = reordered;
    await problem.save();
    res.json({ problem: normalizeProblem(problem) });
  } catch (err) {
    next(err);
  }
});

export default router;
