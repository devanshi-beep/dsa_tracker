import crypto from 'crypto';
import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { User } from '../models/User.js';
import { requireAuth } from '../middleware/auth.js';
import { getEmailConfig, sendPasswordResetEmail } from '../services/emailService.js';

const router = express.Router();

function signToken(userId) {
  return jwt.sign({ userId }, process.env.JWT_SECRET, { expiresIn: '30d' });
}

function sanitizeUser(user) {
  return {
    _id: user._id,
    name: user.name,
    email: user.email,
    preferences: {
      theme: user.preferences?.theme === 'light' ? 'light' : 'dark',
      aiProvider: ['auto', 'openrouter', 'groq', 'ollama'].includes(
        user.preferences?.aiProvider
      )
        ? user.preferences.aiProvider
        : 'auto',
      aiModel: typeof user.preferences?.aiModel === 'string' ? user.preferences.aiModel : '',
    },
    createdAt: user.createdAt,
  };
}

function hashResetToken(rawToken) {
  return crypto.createHash('sha256').update(String(rawToken)).digest('hex');
}

router.post('/register', async (req, res, next) => {
  try {
    const { name, email, password } = req.body || {};
    if (!name?.trim() || !email?.trim() || !password) {
      return res.status(400).json({ message: 'Name, email, and password are required.' });
    }
    if (password.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters.' });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const existing = await User.findOne({ email: normalizedEmail });
    if (existing) {
      return res.status(409).json({ message: 'An account with this email already exists.' });
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      passwordHash,
    });

    res.status(201).json({ token: signToken(user._id), user: sanitizeUser(user) });
  } catch (err) {
    next(err);
  }
});

router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body || {};
    if (!email?.trim() || !password) {
      return res.status(400).json({ message: 'Email and password are required.' });
    }

    const user = await User.findOne({ email: email.trim().toLowerCase() }).select('+passwordHash');
    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    const match = await bcrypt.compare(password, user.passwordHash);
    if (!match) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    res.json({ token: signToken(user._id), user: sanitizeUser(user) });
  } catch (err) {
    next(err);
  }
});

// Forgot password: generates a 15-minute single-use reset token (stored hashed in MongoDB)
router.post('/forgot-password', async (req, res, next) => {
  try {
    const email = req.body?.email?.trim().toLowerCase();
    if (!email) {
      return res.status(400).json({ message: 'Please enter your email address.' });
    }

    const user = await User.findOne({ email });
    const genericMsg =
      'If an account exists for that email, a password reset code has been generated (valid for 15 minutes).';

    if (!user) {
      return res.json({ message: genericMsg });
    }

    const rawToken = crypto.randomBytes(16).toString('hex');
    user.resetPasswordTokenHash = hashResetToken(rawToken);
    user.resetPasswordExpiresAt = new Date(Date.now() + 15 * 60 * 1000);
    await user.save();

    const emailCfg = getEmailConfig();
    const isDev = process.env.NODE_ENV !== 'production';

    if (emailCfg.configured) {
      try {
        await sendPasswordResetEmail({
          to: user.email,
          name: user.name,
          resetCode: rawToken,
        });
        return res.json({
          message:
            'A password reset code has been sent to your email inbox (valid for 15 minutes). Check Spam/Promotions if you do not see it.',
          emailSent: true,
        });
      } catch (mailErr) {
        console.error('[AUTH] Failed to send reset email:', mailErr.message);
        return res.status(502).json({
          message: `Could not send email: ${mailErr.message}. For Gmail SMTP use a 16-character App Password (EMAIL_APP_PASSWORD). On Render free tier, use BREVO_API_KEY + EMAIL_FROM_ADDRESS instead (SMTP ports are blocked).`,
        });
      }
    }

    // Fallback when Gmail SMTP is not yet configured in server/.env
    console.log(`[AUTH] Email not configured. Reset code for ${user.email}: ${rawToken} (expires in 15 min)`);
    res.json({
      message: isDev
        ? 'Email sending is not configured yet (add EMAIL_USER and EMAIL_APP_PASSWORD to server/.env). Local dev reset code is pre-filled below.'
        : 'Email service is not configured on the server yet. Please contact the administrator.',
      emailSent: false,
      ...(isDev ? { resetCode: rawToken } : {}),
    });
  } catch (err) {
    next(err);
  }
});

// Reset password using the 15-minute single-use reset token
router.post('/reset-password', async (req, res, next) => {
  try {
    const { token, newPassword } = req.body || {};
    if (!token?.trim() || !newPassword) {
      return res.status(400).json({ message: 'Reset code and new password are required.' });
    }
    if (newPassword.length < 6) {
      return res.status(400).json({ message: 'New password must be at least 6 characters.' });
    }

    const tokenHash = hashResetToken(token.trim());
    const user = await User.findOne({
      resetPasswordTokenHash: tokenHash,
      resetPasswordExpiresAt: { $gt: new Date() },
    }).select('+passwordHash +resetPasswordTokenHash +resetPasswordExpiresAt');

    if (!user) {
      return res.status(400).json({ message: 'Invalid or expired reset code.' });
    }

    user.passwordHash = await bcrypt.hash(newPassword, 12);
    user.resetPasswordTokenHash = null;
    user.resetPasswordExpiresAt = null;
    await user.save();

    res.json({
      message: 'Password updated successfully! You can now sign in with your new password.',
    });
  } catch (err) {
    next(err);
  }
});

router.get('/me', requireAuth, async (req, res) => {
  res.json({ user: sanitizeUser(req.user) });
});

router.patch('/profile', requireAuth, async (req, res, next) => {
  try {
    const { name, preferences } = req.body || {};
    const user = await User.findById(req.userId);
    if (!user) return res.status(404).json({ message: 'User not found' });

    if (typeof name === 'string' && name.trim()) {
      user.name = name.trim().slice(0, 80);
    }
    if (preferences && typeof preferences === 'object') {
      if (preferences.theme === 'dark' || preferences.theme === 'light') {
        user.preferences.theme = preferences.theme;
      }
      if (['auto', 'openrouter', 'groq', 'ollama'].includes(preferences.aiProvider)) {
        user.preferences.aiProvider = preferences.aiProvider;
      }
      if (typeof preferences.aiModel === 'string') {
        user.preferences.aiModel = preferences.aiModel.trim().slice(0, 120);
      }
    }

    await user.save();
    res.json({ user: sanitizeUser(user) });
  } catch (err) {
    next(err);
  }
});

// Change / set password for logged-in user
router.patch('/password', requireAuth, async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body || {};
    if (!currentPassword || !newPassword) {
      return res.status(400).json({ message: 'Current password and new password are required.' });
    }
    if (newPassword.length < 6) {
      return res.status(400).json({ message: 'New password must be at least 6 characters.' });
    }

    const user = await User.findById(req.userId).select('+passwordHash');
    if (!user) return res.status(404).json({ message: 'User not found' });

    const match = await bcrypt.compare(currentPassword, user.passwordHash);
    if (!match) {
      return res.status(400).json({ message: 'Current password is incorrect.' });
    }

    user.passwordHash = await bcrypt.hash(newPassword, 12);
    await user.save();

    res.json({ message: 'Password updated successfully!' });
  } catch (err) {
    next(err);
  }
});

export default router;
