import express from 'express';
import { Problem } from '../models/Problem.js';
import { Taxonomy } from '../models/Taxonomy.js';
import { requireAuth } from '../middleware/auth.js';
import { DEFAULT_TOPICS, DEFAULT_PATTERNS } from '../constants/dsa.js';

const router = express.Router();
router.use(requireAuth);

router.get('/summary', async (req, res, next) => {
  try {
    const [problems, customItems] = await Promise.all([
      Problem.find({ user: req.userId }).select('topic patterns status difficulty').lean(),
      Taxonomy.find({ user: req.userId }).lean(),
    ]);

    const customTopics = customItems.filter((i) => i.type === 'topic');
    const customPatterns = customItems.filter((i) => i.type === 'pattern');

    const topicNames = Array.from(
      new Set([
        ...DEFAULT_TOPICS,
        ...customTopics.map((t) => t.name),
        ...problems.map((p) => p.topic).filter(Boolean),
      ])
    );

    const patternNames = Array.from(
      new Set([
        ...DEFAULT_PATTERNS,
        ...customPatterns.map((p) => p.name),
        ...problems.flatMap((p) => (Array.isArray(p.patterns) ? p.patterns : [])).filter(Boolean),
      ])
    );

    const customTopicIdMap = new Map(customTopics.map((t) => [t.name, t._id]));
    const customPatternIdMap = new Map(customPatterns.map((p) => [p.name, p._id]));

    const topics = topicNames.map((name) => {
      const matched = problems.filter((p) => p.topic === name);
      return {
        name,
        isCustom: customTopicIdMap.has(name),
        customId: customTopicIdMap.get(name) || null,
        total: matched.length,
        solved: matched.filter((p) => p.status === 'Solved').length,
      };
    });

    const patterns = patternNames.map((name) => {
      const matched = problems.filter((p) => Array.isArray(p.patterns) && p.patterns.includes(name));
      return {
        name,
        isCustom: customPatternIdMap.has(name),
        customId: customPatternIdMap.get(name) || null,
        total: matched.length,
        solved: matched.filter((p) => p.status === 'Solved').length,
      };
    });

    res.json({ topics, patterns });
  } catch (err) {
    next(err);
  }
});

router.post('/', async (req, res, next) => {
  try {
    const { type, name } = req.body || {};
    if (type !== 'topic' && type !== 'pattern') {
      return res.status(400).json({ message: 'Type must be "topic" or "pattern".' });
    }
    const clean = String(name || '').trim();
    if (!clean) return res.status(400).json({ message: 'Name is required.' });

    const item = await Taxonomy.create({ user: req.userId, type, name: clean });
    res.status(201).json({ item });
  } catch (err) {
    next(err);
  }
});

router.delete('/:id', async (req, res, next) => {
  try {
    const item = await Taxonomy.findOneAndDelete({ _id: req.params.id, user: req.userId });
    if (!item) return res.status(404).json({ message: 'Custom entry not found.' });
    res.json({ deleted: true, id: item._id });
  } catch (err) {
    next(err);
  }
});

export default router;
