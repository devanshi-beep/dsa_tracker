import mongoose from 'mongoose';
import { PLATFORMS, DIFFICULTIES, STATUSES } from '../constants/dsa.js';
import { sanitizeHttpUrl } from '../utils/calculations.js';

const approachSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Approach name is required'],
      trim: true,
      maxlength: 120,
    },
    explanation: {
      type: String,
      default: '',
    },
    code: {
      type: String,
      default: '',
    },
    language: {
      type: String,
      default: 'cpp',
      trim: true,
    },
    timeComplexity: {
      type: String,
      trim: true,
      default: '',
      maxlength: 80,
    },
    spaceComplexity: {
      type: String,
      trim: true,
      default: '',
      maxlength: 80,
    },
    observations: {
      type: String,
      default: '',
    },
    mistakes: {
      type: String,
      default: '',
    },
  },
  { timestamps: true }
);

const problemSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: [true, 'Problem title is required'],
      trim: true,
      maxlength: 180,
    },
    // Preserved as fallback alias if reading legacy records
    name: {
      type: String,
      trim: true,
      default: undefined,
    },
    url: {
      type: String,
      trim: true,
      default: '',
      set: sanitizeHttpUrl,
    },
    link: {
      type: String,
      trim: true,
      default: undefined,
    },
    platform: {
      type: String,
      enum: PLATFORMS,
      default: 'LeetCode',
    },
    topic: {
      type: String,
      required: [true, 'Topic is required'],
      trim: true,
      maxlength: 80,
      index: true,
    },
    patterns: {
      type: [{ type: String, trim: true, maxlength: 80 }],
      default: [],
      index: true,
    },
    difficulty: {
      type: String,
      enum: DIFFICULTIES,
      default: 'Medium',
      index: true,
    },
    status: {
      type: String,
      enum: STATUSES,
      default: 'Solved',
      index: true,
    },
    description: {
      type: String,
      default: '',
    },
    dateSolved: {
      type: Date,
      default: null,
      index: true,
    },
    notes: {
      type: String,
      default: '',
    },
    needsRevision: {
      type: Boolean,
      default: false,
      index: true,
    },
    lastRevisedAt: {
      type: Date,
      default: null,
    },
    revisionCount: {
      type: Number,
      default: 0,
    },
    approaches: {
      type: [approachSchema],
      default: [],
    },
  },
  { timestamps: true }
);

problemSchema.index({ user: 1, topic: 1 });
problemSchema.index({ user: 1, updatedAt: -1 });
problemSchema.index({ user: 1, createdAt: -1 });

// Normalize legacy records transparently when serialized
problemSchema.set('toJSON', {
  transform: (_doc, ret) => {
    if (!ret.title && ret.name) ret.title = ret.name;
    if (!ret.url && ret.link) ret.url = ret.link;
    return ret;
  },
});

export const Problem = mongoose.model('Problem', problemSchema);
