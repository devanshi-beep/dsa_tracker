import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      maxlength: 80,
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Please enter a valid email address'],
    },
    passwordHash: {
      type: String,
      required: true,
      select: false,
    },
    preferences: {
      theme: {
        type: String,
        enum: ['dark', 'light'],
        default: 'light',
      },
      aiProvider: {
        type: String,
        enum: ['auto', 'openrouter', 'groq', 'ollama'],
        default: 'auto',
      },
      aiModel: {
        type: String,
        trim: true,
        default: '',
        maxlength: 120,
      },
    },
    resetPasswordTokenHash: {
      type: String,
      default: null,
      select: false,
    },
    resetPasswordExpiresAt: {
      type: Date,
      default: null,
      select: false,
    },
  },
  { timestamps: true }
);

export const User = mongoose.model('User', userSchema);
