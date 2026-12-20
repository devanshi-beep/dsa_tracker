import { useState } from 'react';
import { Code2, Sun, Moon, ArrowRight, CheckCircle2, ArrowLeft } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useToast } from '../context/ToastContext';
import { api } from '../api/client';
import { Button, Input, Label } from '../components/ui';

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
        if (res.resetCode) {
          setResetToken(res.resetCode);
        }
        setMode('reset');
        toast('Reset code generated!');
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
        toast(res.message || 'Password updated!');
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
        toast('Welcome back!');
      } else {
        await register({ name: name.trim(), email: email.trim(), password });
        toast('Account created! Welcome to AlgoVault.');
      }
    } catch (err) {
      setError(err.message || 'Authentication failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 sm:p-6">
      <button
        onClick={toggleTheme}
        className="fixed top-5 right-5 p-2.5 rounded-xl border border-border bg-surface text-text hover:bg-surface-hover transition-colors"
        aria-label="Toggle theme"
      >
        {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
      </button>

      <div className="w-full max-w-4xl grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
        <div className="hidden lg:flex ui-card p-8 flex-col justify-between">
          <div>
            <div className="flex items-center gap-3 mb-8">
              <div
                className={`w-10 h-10 rounded-xl flex items-center justify-center border border-border ${
                  theme === 'dark'
                    ? 'bg-violet-600 text-white'
                    : 'bg-[#d4f82d] text-[#111111] shadow-[3px_3px_0px_#141414]'
                }`}
              >
                <Code2 className="w-5 h-5" />
              </div>
              <div>
                <div className="text-xl font-extrabold tracking-tight text-text">AlgoVault</div>
                <div className="text-[11px] font-medium text-text-muted">
                  Personal DSA Problem Notebook
                </div>
              </div>
            </div>

            <h1 className="text-3xl font-extrabold tracking-tight text-text leading-tight">
              Your clean <span className="gradient-text">C++ DSA notebook</span> with AI mentoring.
            </h1>
            <p className="text-sm text-text-muted mt-3 leading-relaxed">
              Save multiple approaches per problem, organize by topics and custom patterns, and ask
              AI to explain, dry-run, review, or optimize your solutions — even from screenshots.
            </p>
          </div>

          <div className="space-y-3 pt-8">
            {[
              'Multiple approaches per problem (Brute, Better, Optimal)',
              'Syntax-highlighted C++ viewer with one-click copy',
              'Custom topics and multi-pattern organization',
              'Multimodal AI Assistant with image upload & saved history',
            ].map((feat) => (
              <div key={feat} className="flex items-center gap-2.5 text-sm text-text-secondary">
                <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                <span>{feat}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="ui-card p-6 sm:p-8 flex flex-col justify-center">
          <div className="lg:hidden flex items-center gap-2.5 mb-6">
            <div
              className={`w-9 h-9 rounded-xl flex items-center justify-center border border-border ${
                theme === 'dark' ? 'bg-violet-600 text-white' : 'bg-[#d4f82d] text-[#111111]'
              }`}
            >
              <Code2 className="w-5 h-5" />
            </div>
            <span className="text-lg font-extrabold text-text">AlgoVault</span>
          </div>

          {(mode === 'forgot' || mode === 'reset') && (
            <button
              type="button"
              onClick={() => switchMode('login')}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-text-muted hover:text-text mb-4 w-fit"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Back to Sign In
            </button>
          )}

          <h2 className="text-2xl font-extrabold text-text">
            {mode === 'login' && 'Welcome back'}
            {mode === 'register' && 'Create your account'}
            {mode === 'forgot' && 'Forgot password?'}
            {mode === 'reset' && 'Set new password'}
          </h2>
          <p className="text-xs text-text-muted mt-1 mb-6">
            {mode === 'login' && 'Sign in to access your DSA notebook.'}
            {mode === 'register' && 'Start organizing your problems and C++ solutions.'}
            {mode === 'forgot' && 'Enter your email to receive a 15-minute password reset code.'}
            {mode === 'reset' && 'Enter your reset code and choose a new password.'}
          </p>

          {(mode === 'login' || mode === 'register') && (
            <div className="grid grid-cols-2 p-1 rounded-xl bg-surface-muted border border-border mb-5">
              {['login', 'register'].map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => switchMode(tab)}
                  className={`py-2 text-xs font-bold rounded-lg capitalize ${
                    mode === tab ? 'nav-link-active' : 'text-text-muted hover:text-text'
                  }`}
                >
                  {tab === 'login' ? 'Sign In' : 'Create Account'}
                </button>
              ))}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="p-3 rounded-xl border border-rose-500/40 bg-rose-500/10 text-rose-500 text-xs font-semibold">
                {error}
              </div>
            )}

            {infoMsg && (
              <div className="p-3 rounded-xl border border-emerald-500/40 bg-emerald-500/10 text-emerald-500 text-xs font-semibold leading-relaxed">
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
                <Label required>Email Address</Label>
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
                      className="text-[11px] font-semibold text-accent-ink hover:underline"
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
                <Label required>Confirm New Password</Label>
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
                  ? 'Sign In'
                  : mode === 'register'
                  ? 'Get Started'
                  : mode === 'forgot'
                  ? 'Send Reset Code'
                  : 'Update Password'}
              </span>
              <ArrowRight className="w-4 h-4" />
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
