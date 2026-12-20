import express from 'express';
import multer from 'multer';
import { AiConversation } from '../models/AiConversation.js';
import { Problem } from '../models/Problem.js';
import { requireAuth } from '../middleware/auth.js';
import { AI_ACTIONS } from '../constants/dsa.js';
import {
  buildUserPrompt,
  generateAiReply,
  getAiStatusSummary,
} from '../services/aiService.js';
import {
  getMaxImageSizeBytes,
  getMaxImagesPerMessage,
  validateAndNormalizeImageBuffer,
} from '../utils/imageValidation.js';

const router = express.Router();
router.use(requireAuth);

// Memory storage avoids writing temporary images to disk (zero leftover temp files)
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: getMaxImageSizeBytes(),
    files: getMaxImagesPerMessage(),
  },
});

function handleUpload(req, res, next) {
  const contentType = req.headers['content-type'] || '';
  if (!contentType.includes('multipart/form-data')) {
    return next();
  }
  upload.array('images', getMaxImagesPerMessage())(req, res, (err) => {
    if (!err) return next();
    if (err.code === 'LIMIT_FILE_SIZE') {
      const mb = Math.round(getMaxImageSizeBytes() / (1024 * 1024));
      return res.status(413).json({ message: `Each image must be ${mb} MB or smaller.` });
    }
    if (err.code === 'LIMIT_FILE_COUNT') {
      return res
        .status(400)
        .json({ message: `Maximum ${getMaxImagesPerMessage()} images per message.` });
    }
    return res.status(400).json({ message: err.message || 'Image upload failed.' });
  });
}

router.get('/status', (req, res) => {
  const summary = getAiStatusSummary(req.user?.preferences);
  res.json({
    ...summary,
    maxImageSizeMb: Math.round(getMaxImageSizeBytes() / (1024 * 1024)),
    maxImagesPerMessage: getMaxImagesPerMessage(),
    allowedFormats: ['PNG', 'JPG/JPEG', 'WEBP'],
    actions: AI_ACTIONS,
  });
});

router.get('/conversations', async (req, res, next) => {
  try {
    const query = { user: req.userId };
    if (req.query.problemId) {
      query.problem = req.query.problemId;
    }
    const conversations = await AiConversation.find(query)
      .populate('problem', 'title name topic difficulty')
      .sort({ updatedAt: -1 })
      .lean();
    res.json({ conversations });
  } catch (err) {
    next(err);
  }
});

router.get('/conversations/:id', async (req, res, next) => {
  try {
    const conversation = await AiConversation.findOne({ _id: req.params.id, user: req.userId })
      .populate('problem', 'title name topic difficulty')
      .lean();
    if (!conversation) return res.status(404).json({ message: 'Conversation not found' });
    res.json({ conversation });
  } catch (err) {
    next(err);
  }
});

router.post('/chat', handleUpload, async (req, res, next) => {
  try {
    const body = req.body || {};
    const conversationId = body.conversationId || null;
    const problemId = body.problemId || null;
    const action = body.action || null;
    const message = typeof body.message === 'string' ? body.message : '';
    const activeApproachIndex =
      body.activeApproachIndex !== undefined && body.activeApproachIndex !== '' && body.activeApproachIndex !== null
        ? Number(body.activeApproachIndex)
        : null;

    // Validate & normalize uploaded images (magic bytes + MIME + size)
    const attachments = (req.files || []).map(validateAndNormalizeImageBuffer);

    let problem = null;
    if (problemId) {
      problem = await Problem.findOne({ _id: problemId, user: req.userId }).lean();
      if (!problem) return res.status(404).json({ message: 'Referenced problem not found' });
    }

    let conversation = null;
    if (conversationId) {
      conversation = await AiConversation.findOne({ _id: conversationId, user: req.userId });
    }

    const actionMeta = AI_ACTIONS.find((a) => a.id === action);
    const displayUserMessage =
      message.trim() ||
      (actionMeta
        ? `${actionMeta.label}${problem ? ` (${problem.title || problem.name})` : ''}`
        : attachments.length > 0
        ? `Sent ${attachments.length} image${attachments.length === 1 ? '' : 's'} for explanation`
        : '');

    if (!displayUserMessage && attachments.length === 0) {
      return res
        .status(400)
        .json({ message: 'Please enter a message, choose an AI action, or attach an image.' });
    }

    if (!conversation) {
      const baseTitle = problem
        ? `${problem.title || problem.name}${actionMeta ? ` — ${actionMeta.label}` : ''}`
        : actionMeta?.label ||
          (message.trim().slice(0, 60) ||
            (attachments.length ? `Image: ${attachments[0].filename}` : 'DSA Mentor Chat'));

      conversation = await AiConversation.create({
        user: req.userId,
        problem: problem?._id || null,
        title: baseTitle.slice(0, 140),
        messages: [],
      });
    }

    const prompt = buildUserPrompt({
      action,
      userMessage: message,
      problem,
      activeApproachIndex: Number.isFinite(activeApproachIndex) ? activeApproachIndex : null,
      hasImages: attachments.length > 0,
    });

    const aiRes = await generateAiReply({
      history: conversation.messages,
      prompt,
      attachments,
      userPrefs: req.user?.preferences,
    });

    // Save attachment thumbnails/dataUrls so image previews persist & follow-ups keep context
    const savedAttachments = attachments.map(({ filename, mimeType, size, dataUrl }) => ({
      filename,
      mimeType,
      size,
      dataUrl,
    }));

    conversation.messages.push(
      {
        role: 'user',
        content: displayUserMessage,
        attachments: savedAttachments,
        action: action || 'chat',
      },
      {
        role: 'assistant',
        content: aiRes.text,
        attachments: [],
        action: action || 'chat',
      }
    );
    await conversation.save();

    const populated = await AiConversation.findById(conversation._id)
      .populate('problem', 'title name topic difficulty')
      .lean();

    res.json({
      conversation: populated,
      reply: aiRes.text,
      provider: aiRes.provider,
      model: aiRes.model,
    });
  } catch (err) {
    next(err);
  }
});

router.delete('/conversations/:id', async (req, res, next) => {
  try {
    const deleted = await AiConversation.findOneAndDelete({ _id: req.params.id, user: req.userId });
    if (!deleted) return res.status(404).json({ message: 'Conversation not found' });
    res.json({ deleted: true, id: deleted._id });
  } catch (err) {
    next(err);
  }
});

export default router;
