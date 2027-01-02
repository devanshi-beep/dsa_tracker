import { useEffect, useState } from 'react';
import { Sun, Moon, Keyboard, Save, User, Sparkles, Lock } from 'lucide-react';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useToast } from '../context/ToastContext';
import { Card, Button, Input, Label, Badge, Select, PageHeader } from '../components/ui';
import { KEYBOARD_SHORTCUTS } from '../constants/dsa';

export function SettingsPage() {
  const { user, updateProfile } = useAuth();
  const { theme, setTheme } = useTheme();
  const { toast } = useToast();

  const [name, setName] = useState(user?.name || '');
  const [aiStatus, setAiStatus] = useState(null);
  const [aiProvider, setAiProvider] = useState(user?.preferences?.aiProvider || 'auto');
  const [aiModel, setAiModel] = useState(user?.preferences?.aiModel || '');
  const [savingAi, setSavingAi] = useState(false);
  const [saving, setSaving] = useState(false);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [savingPassword, setSavingPassword] = useState(false);
  const [passwordError, setPasswordError] = useState('');

  const loadAiStatus = () => {
    api.ai
      .status()
      .then((res) => {
        setAiStatus(res);
        setAiProvider(res.selectedProvider || 'auto');
        setAiModel(res.selectedModel || '');
      })
      .catch(() => {});
  };

  useEffect(() => {
    loadAiStatus();
  }, []);

  const handleSaveAiSettings = async () => {
    setSavingAi(true);
    try {
      await updateProfile({
        preferences: { theme, aiProvider, aiModel: aiProvider === 'auto' ? '' : aiModel },
      });
      loadAiStatus();
      toast('AI preferences saved');
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setSavingAi(false);
    }
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updateProfile({ name: name.trim() || user?.name, preferences: { theme } });
      toast('Profile saved');
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setPasswordError('');
    if (!currentPassword || !newPassword || !confirmPassword) {
      setPasswordError('Please fill in all password fields.');
      return;
    }
    if (newPassword.length < 6) {
      setPasswordError('New password must be at least 6 characters.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordError('New passwords do not match.');
      return;
    }

    setSavingPassword(true);
    try {
      const res = await api.auth.changePassword({ currentPassword, newPassword });
      toast(res.message || 'Password updated');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err) {
      setPasswordError(err.message || 'Could not update password.');
    } finally {
      setSavingPassword(false);
    }
  };

  const handleSelectTheme = async (next) => {
    setTheme(next);
    try {
      await updateProfile({ preferences: { theme: next } });
      toast(`Switched to ${next === 'dark' ? 'Dark' : 'Light'} mode`);
    } catch {
      // ignore
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Settings"
        description="Theme, AI provider, account, and shortcuts."
      />

      {/* Appearance */}
      <Card className="space-y-4">
        <h2 className="text-sm font-semibold text-text">Appearance</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => handleSelectTheme('dark')}
            className={`p-4 rounded-xl border text-left transition-colors ${
              theme === 'dark'
                ? 'border-accent/40 bg-accent-soft/60'
                : 'border-border bg-bg-elevated hover:border-border-strong'
            }`}
          >
            <div className="flex items-center justify-between mb-1">
              <span className="inline-flex items-center gap-2 text-sm font-medium text-text">
                <Moon className="w-4 h-4 text-accent-ink" /> Dark
              </span>
              {theme === 'dark' && <Badge tone="accent">Active</Badge>}
            </div>
            <p className="text-xs text-text-muted">Cosmic purple workspace with live ambient effects.</p>
          </button>

          <button
            type="button"
            onClick={() => handleSelectTheme('light')}
            className={`p-4 rounded-xl border text-left transition-colors ${
              theme === 'light'
                ? 'border-accent/40 bg-accent-soft/60'
                : 'border-border bg-bg-elevated hover:border-border-strong'
            }`}
          >
            <div className="flex items-center justify-between mb-1">
              <span className="inline-flex items-center gap-2 text-sm font-medium text-text">
                <Sun className="w-4 h-4 text-amber-500" /> Light
              </span>
              {theme === 'light' && <Badge tone="accent">Active</Badge>}
            </div>
            <p className="text-xs text-text-muted">Clean daylight surface with subtle borders.</p>
          </button>
        </div>
      </Card>

      {/* AI Provider */}
      <Card className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-accent-ink" />
            <h2 className="text-sm font-semibold text-text">AI Provider</h2>
          </div>
          <Badge tone={aiStatus?.configured ? 'easy' : 'medium'}>
            {aiStatus?.configured
              ? `${aiStatus.provider.toUpperCase()} · ${aiStatus.model}`
              : 'Not configured'}
          </Badge>
        </div>

        <p className="text-xs text-text-muted leading-relaxed">
          API keys stay strictly on the backend (<code className="font-mono px-1 rounded bg-surface-muted">server/.env</code>).
          Max image size: {aiStatus?.maxImageSizeMb || 10} MB (PNG, JPG, WEBP).
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
          {[
            { id: 'auto', label: 'Auto (Free Fallback)', configured: (aiStatus?.providers?.length || 0) > 0 },
            ...(aiStatus?.catalog || []).filter((c) => c.id !== 'ollama' || c.configured),
          ].map((opt) => {
            const active = aiProvider === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => {
                  setAiProvider(opt.id);
                  if (opt.id !== 'auto') {
                    setAiModel(opt.activeModel || opt.defaultModel || '');
                  } else {
                    setAiModel('');
                  }
                }}
                className={`p-3 rounded-xl border text-left transition-colors ${
                  active
                    ? 'border-accent/40 bg-accent-soft/60 text-text'
                    : 'border-border bg-bg-elevated hover:border-border-strong text-text-secondary'
                }`}
              >
                <div className="text-xs font-semibold text-text">{opt.label}</div>
                <div className="text-[11px] text-text-muted mt-0.5">
                  {opt.configured ? 'Configured' : `Add ${opt.envKey}`}
                </div>
              </button>
            );
          })}
        </div>

        {aiProvider !== 'auto' && (() => {
          const entry = (aiStatus?.catalog || []).find((c) => c.id === aiProvider);
          if (!entry) return null;
          return (
            <div className="p-3.5 rounded-xl border border-border bg-bg-elevated space-y-3">
              {!entry.configured && (
                <div className="text-xs text-medium">
                  Add <code className="font-mono">{entry.envKey}</code> to{' '}
                  <code className="font-mono">server/.env</code>. Get a key at{' '}
                  <a href={entry.keyUrl} target="_blank" rel="noreferrer" className="underline">
                    {entry.keyUrl}
                  </a>
                  .
                </div>
              )}
              <div>
                <Label>Model</Label>
                <Select
                  value={aiModel || entry.defaultModel}
                  onChange={(e) => setAiModel(e.target.value)}
                >
                  {entry.models.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.label}
                    </option>
                  ))}
                </Select>
              </div>
            </div>
          );
        })()}

        <div className="flex justify-end">
          <Button size="sm" onClick={handleSaveAiSettings} disabled={savingAi}>
            <Save className="w-3.5 h-3.5" /> {savingAi ? 'Saving...' : 'Save AI Settings'}
          </Button>
        </div>
      </Card>

      {/* Profile */}
      <Card>
        <div className="flex items-center gap-2 mb-4">
          <User className="w-4 h-4 text-accent-ink" />
          <h2 className="text-sm font-semibold text-text">Profile</h2>
        </div>
        <form onSubmit={handleSaveProfile} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <Label>Name</Label>
            <Input value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <div>
            <Label>Email</Label>
            <Input value={user?.email || ''} disabled className="opacity-60" />
          </div>
          <div className="sm:col-span-2 flex justify-end">
            <Button type="submit" size="sm" disabled={saving}>
              <Save className="w-3.5 h-3.5" /> {saving ? 'Saving...' : 'Save Profile'}
            </Button>
          </div>
        </form>
      </Card>

      {/* Change Password */}
      <Card>
        <div className="flex items-center gap-2 mb-4">
          <Lock className="w-4 h-4 text-accent-ink" />
          <h2 className="text-sm font-semibold text-text">Password</h2>
        </div>
        <form onSubmit={handleChangePassword} className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {passwordError && (
            <div className="sm:col-span-3 p-3 rounded-lg border border-danger/30 bg-danger/10 text-danger text-xs font-medium">
              {passwordError}
            </div>
          )}
          <div>
            <Label required>Current Password</Label>
            <Input
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              placeholder="••••••••"
              autoComplete="current-password"
            />
          </div>
          <div>
            <Label required>New Password</Label>
            <Input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Min 6 characters"
              autoComplete="new-password"
            />
          </div>
          <div>
            <Label required>Confirm Password</Label>
            <Input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Repeat password"
              autoComplete="new-password"
            />
          </div>
          <div className="sm:col-span-3 flex justify-end">
            <Button type="submit" size="sm" disabled={savingPassword}>
              <Lock className="w-3.5 h-3.5" /> {savingPassword ? 'Updating...' : 'Update Password'}
            </Button>
          </div>
        </form>
      </Card>

      {/* Keyboard Shortcuts */}
      <Card className="space-y-3">
        <div className="flex items-center gap-2">
          <Keyboard className="w-4 h-4 text-accent-ink" />
          <h2 className="text-sm font-semibold text-text">Shortcuts</h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {KEYBOARD_SHORTCUTS.map((sc) => (
            <div
              key={sc.label}
              className="flex items-center justify-between gap-3 px-3 py-2 rounded-lg bg-bg-elevated border border-border"
            >
              <span className="text-xs text-text-secondary">{sc.label}</span>
              <div className="flex items-center gap-1 shrink-0">
                {sc.keys.map((k) => (
                  <kbd
                    key={k}
                    className="px-1.5 py-0.5 text-[10px] font-mono font-medium rounded bg-surface border border-border-strong text-text"
                  >
                    {k}
                  </kbd>
                ))}
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
