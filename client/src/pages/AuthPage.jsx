import { useState } from 'react';
import { Sun, Moon, ArrowRight, ArrowLeft } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useToast } from '../context/ToastContext';
import { api } from '../api/client';
import { Button, Input, Label, Card } from '../components/ui';
import { AmbientBackdrop } from '../components/layout/AmbientBackdrop';
import { AiOrb } from '../components/ai/AiOrb';

export function AuthPage() {
  const [mode, setMode] = useState('login'); // login | register | forgot | reset
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [resetToken, setResetToken] = useState('');
  const [infoMsg, setInfoMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const { login, register } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { toast } = useToast();

  const switchMode = (next) => {
    setMode(next);
    setError('');
    setInfoMsg('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setInfoMsg('');

    if (mode === 'forgot') {
      if (!email.trim()) {
        setError('Please enter your email address.');
        return;
      }
      setSubmitting(true);
      try {
        const res = await api.auth.forgotPassword({ email: email.trim() });
        setInfoMsg(res.message);
        if (res.resetCode) setResetToken(res.resetCode);
        setMode('reset');
        toast('Reset code sent');
      } catch (err) {
        setError(err.message || 'Could not request reset code.');
      } finally {
        setSubmitting(false);
      }
      return;
    }

    if (mode === 'reset') {
      if (!resetToken.trim() || !password || !confirmPassword) {
        setError('Reset code and both password fields are required.');
        return;
      }
      if (password.length < 6) {
        setError('New password must be at least 6 characters.');
        return;
      }
      if (password !== confirmPassword) {
        setError('Passwords do not match.');
        return;
      }
      setSubmitting(true);
      try {
        const res = await api.auth.resetPassword({ token: resetToken.trim(), newPassword: password });
        toast(res.message || 'Password updated');
        setPassword('');
        setConfirmPassword('');
        setResetToken('');
        setInfoMsg(res.message);
        setMode('login');
      } catch (err) {
        setError(err.message || 'Invalid or expired reset code.');
      } finally {
        setSubmitting(false);
      }
      return;
    }

    if (!email.trim() || !password) {
      setError('Email and password are required.');
      return;
    }
    if (mode === 'register' && !name.trim()) {
      setError('Please enter your name.');
      return;
    }
    if (mode === 'register' && password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    setSubmitting(true);
    try {
      if (mode === 'login') {
        await login({ email: email.trim(), password });
        toast('Welcome back');
      } else {
        await register({ name: name.trim(), email: email.trim(), password });
        toast('Account created');
      }
    } catch (err) {
      setError(err.message || 'Authentication failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 sm:p-6 bg-bg text-text relative overflow-hidden">
      <AmbientBackdrop showGrid />

      <button
        type="button"
        onClick={toggleTheme}
        className="fixed top-4 right-4 z-20 h-9 w-9 rounded-lg border border-border-strong bg-surface text-text-secondary hover:text-text hover:bg-surface-hover flex items-center justify-center transition-colors"
        aria-label="Toggle theme"
      >
        {theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
      </button>

      <div className="relative z-10 w-full max-w-sm space-y-6">
        <div className="flex flex-col items-center text-center gap-2">
          <div className="mb-1">
            <AiOrb size="lg" />
          </div>
          <h1 className="text-2xl font-semibold tracking-tight purple-gradient-text">
            AlgoVault
          </h1>
          <p className="text-xs text-text-secondary">
            Your workspace for DSA problems, C++ solutions, and AI review.
          </p>
        </div>

        <Card className="p-6">
          {(mode === 'forgot' || mode === 'reset') && (
            <button
              type="button"
              onClick={() => switchMode('login')}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-text-muted hover:text-text mb-4"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Back to Sign In
            </button>
          )}

          <h2 className="text-base font-semibold text-text">
            {mode === 'login' && 'Sign in'}
            {mode === 'register' && 'Create account'}
            {mode === 'forgot' && 'Reset password'}
            {mode === 'reset' && 'Set new password'}
          </h2>
          <p className="text-xs text-text-muted mt-0.5 mb-5">
            {mode === 'login' && 'Enter your details to open your workspace.'}
            {mode === 'register' && 'Start organizing your DSA prep in seconds.'}
            {mode === 'forgot' && 'We will send a 15-minute reset code to your email.'}
            {mode === 'reset' && 'Paste the reset code and pick a new password.'}
          </p>

          {(mode === 'login' || mode === 'register') && (
            <div className="grid grid-cols-2 p-1 rounded-lg bg-bg-elevated border border-border mb-5">
              {['login', 'register'].map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => switchMode(tab)}
                  className={`py-1.5 text-xs font-medium rounded-md border transition-colors ${
                    mode === tab
                      ? 'bg-surface text-text border-border-strong shadow-sm'
                      : 'text-text-muted border-transparent hover:text-text'
                  }`}
                >
                  {tab === 'login' ? 'Sign In' : 'Register'}
                </button>
              ))}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="p-3 rounded-lg border border-danger/30 bg-danger/10 text-danger text-xs font-medium">
                {error}
              </div>
            )}

            {infoMsg && (
              <div className="p-3 rounded-lg border border-emerald-500/25 bg-emerald-500/10 text-easy text-xs font-medium leading-relaxed">
                {infoMsg}
              </div>
            )}

            {mode === 'register' && (
              <div>
                <Label required>Full Name</Label>
                <Input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your name"
                  autoComplete="name"
                />
              </div>
            )}

            {(mode === 'login' || mode === 'register' || mode === 'forgot') && (
              <div>
                <Label required>Email</Label>
                <Input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  autoComplete="email"
                />
              </div>
            )}

            {mode === 'reset' && (
              <div>
                <Label required>Reset Code</Label>
                <Input
                  value={resetToken}
                  onChange={(e) => setResetToken(e.target.value)}
                  placeholder="Paste your 15-min reset code"
                  className="font-mono"
                />
              </div>
            )}

            {(mode === 'login' || mode === 'register' || mode === 'reset') && (
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <Label required className="mb-0">
                    {mode === 'reset' ? 'New Password' : 'Password'}
                  </Label>
                  {mode === 'login' && (
                    <button
                      type="button"
                      onClick={() => switchMode('forgot')}
                      className="text-[11px] font-medium text-accent-ink hover:underline"
                    >
                      Forgot password?
                    </button>
                  )}
                </div>
                <Input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                />
              </div>
            )}

            {mode === 'reset' && (
              <div>
                <Label required>Confirm Password</Label>
                <Input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Repeat new password"
                  autoComplete="new-password"
                />
              </div>
            )}

            <Button type="submit" className="w-full" size="lg" disabled={submitting}>
              <span>
                {submitting
                  ? 'Please wait...'
                  : mode === 'login'
                  ? 'Continue'
                  : mode === 'register'
                  ? 'Create Workspace'
                  : mode === 'forgot'
                  ? 'Send Reset Code'
                  : 'Update Password'}
              </span>
              <ArrowRight className="w-4 h-4" />
            </Button>
          </form>
        </Card>
      </div>
    </div>
  );
}
