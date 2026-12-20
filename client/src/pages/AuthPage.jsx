import { useState } from 'react';
import { Sun, Moon, ArrowRight, ArrowLeft } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useToast } from '../context/ToastContext';
import { api } from '../api/client';
import { Button, Input, Label } from '../components/ui';
import { RetroWindow } from '../components/retro/RetroWindow';
import { FolderIcon } from '../components/retro/FolderIcon';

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
    <div className="min-h-screen flex flex-col items-center justify-center p-4 sm:p-6 relative">
      <button
        onClick={toggleTheme}
        className="fixed top-4 right-4 p-2 rounded-lg border-[1.5px] border-[#424B32] bg-[#69734D] text-[#F7F2E5] hover:bg-[#E58A35] hover:text-[#282A22] shadow-[2px_2px_0px_#424B32] transition-colors"
        aria-label="Toggle theme"
      >
        {theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
      </button>

      {/* Retro Wordmark */}
      <div className="text-center mb-6 space-y-1.5">
        <div className="flex items-center justify-center gap-3 mb-2">
          <FolderIcon size={48} />
        </div>
        <h1 className="font-sans font-light text-4xl sm:text-5xl tracking-[0.16em] text-text leading-none">
          ALGO<span className="text-[#E58A35] font-normal">VAULT</span>
        </h1>
        <p className="font-mono text-xs sm:text-sm text-text-muted">
          Your personal algorithm knowledge system.
        </p>
      </div>

      {/* Nostalgic OS Login Window */}
      <div className="w-full max-w-md">
        <RetroWindow
          title={
            mode === 'login'
              ? 'C:\\ALGOVAULT\\LOGIN.EXE'
              : mode === 'register'
              ? 'C:\\ALGOVAULT\\REGISTER.EXE'
              : mode === 'forgot'
              ? 'C:\\ALGOVAULT\\FORGOT_PW.EXE'
              : 'C:\\ALGOVAULT\\RESET_PW.EXE'
          }
          contentClassName="p-6"
        >
          {(mode === 'forgot' || mode === 'reset') && (
            <button
              type="button"
              onClick={() => switchMode('login')}
              className="inline-flex items-center gap-1.5 text-xs font-mono font-bold text-text-muted hover:text-text mb-4"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> BACK TO SIGN IN
            </button>
          )}

          <h2 className="text-xl font-bold text-text">
            {mode === 'login' && 'Sign In'}
            {mode === 'register' && 'Create Account'}
            {mode === 'forgot' && 'Forgot Password'}
            {mode === 'reset' && 'Set New Password'}
          </h2>
          <p className="text-xs text-text-muted mt-0.5 mb-5">
            {mode === 'login' && 'Access your saved problems, C++ solutions & AI mentor.'}
            {mode === 'register' && 'Initialize your personal algorithm workspace.'}
            {mode === 'forgot' && 'Enter your email to receive a 15-minute reset code.'}
            {mode === 'reset' && 'Paste the reset code and choose a new password.'}
          </p>

          {(mode === 'login' || mode === 'register') && (
            <div className="grid grid-cols-2 p-1 rounded-lg bg-surface-muted border-[1.5px] border-[#424B32] mb-5">
              {['login', 'register'].map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => switchMode(tab)}
                  className={`py-1.5 text-xs font-mono font-bold rounded uppercase ${
                    mode === tab ? 'nav-link-active' : 'text-text-muted hover:text-text'
                  }`}
                >
                  {tab === 'login' ? 'Sign In' : 'Register'}
                </button>
              ))}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="p-3 rounded-lg border-[1.5px] border-[#b83b36] bg-[#f6d6d4] text-[#8e2925] text-xs font-semibold">
                {error}
              </div>
            )}

            {infoMsg && (
              <div className="p-3 rounded-lg border-[1.5px] border-[#3f6f3b] bg-[#dce8cf] text-[#2f5228] text-xs font-semibold leading-relaxed">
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
                      className="text-[11px] font-mono font-bold text-accent-ink hover:underline"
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

            <Button type="submit" variant="orange" className="w-full" size="lg" disabled={submitting}>
              <span className="font-mono uppercase tracking-wide">
                {submitting
                  ? 'Please wait...'
                  : mode === 'login'
                  ? 'Launch Workspace'
                  : mode === 'register'
                  ? 'Create Workspace'
                  : mode === 'forgot'
                  ? 'Send Reset Code'
                  : 'Update Password'}
              </span>
              <ArrowRight className="w-4 h-4" />
            </Button>
          </form>
        </RetroWindow>
      </div>
    </div>
  );
}
