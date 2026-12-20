import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Sun,
  Moon,
  Keyboard,
  Save,
  User,
  Sparkles,
  Lock,
} from 'lucide-react';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useToast } from '../context/ToastContext';
import { Card, Button, Input, Label, Badge } from '../components/ui';
import { RetroWindow } from '../components/retro/RetroWindow';
import { KEYBOARD_SHORTCUTS } from '../constants/dsa';

export function SettingsPage() {
  const { user, updateProfile } = useAuth();
  const { theme, setTheme } = useTheme();
  const { toast } = useToast();
  const navigate = useNavigate();

  const [name, setName] = useState(user?.name || '');
  const [aiStatus, setAiStatus] = useState(null);
  const [aiProvider, setAiProvider] = useState(user?.preferences?.aiProvider || 'auto');
  const [aiModel, setAiModel] = useState(user?.preferences?.aiModel || '');
  const [savingAi, setSavingAi] = useState(false);
  const [saving, setSaving] = useState(false);

  // Set / Change Password state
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
      toast('AI provider preferences saved!');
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
      toast('Profile saved!');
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
      toast(res.message || 'Password updated!');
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
      toast(`Switched to ${next === 'dark' ? 'Dark' : 'Neo-Brutalist Light'} theme`);
    } catch {
      // ignore
    }
  };

  return (
    <RetroWindow title="C:\ALGOVAULT\SETTINGS.INI" onClose={() => navigate('/')}>
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-text">Settings</h1>
        <p className="text-sm text-text-muted mt-1">
          Manage your profile, password, theme, and AI provider preferences.
        </p>
      </div>

      {/* AI Provider & Model Selector */}
      <Card className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-accent-ink" />
            <h2 className="text-base font-bold text-text">AI Provider & Model (Free Tier)</h2>
          </div>
          <Badge tone={aiStatus?.configured ? 'easy' : 'medium'}>
            {aiStatus?.configured
              ? `Active: ${aiStatus.provider.toUpperCase()} (${aiStatus.model})`
              : 'Not Configured'}
          </Badge>
        </div>

        <p className="text-xs text-text-muted leading-relaxed">
          Choose your preferred free-tier provider. API keys are stored strictly in{' '}
          <code className="font-mono px-1 rounded bg-surface-muted">server/.env</code> and never
          exposed to the browser. Max upload: {aiStatus?.maxImageSizeMb || 10} MB per image (PNG,
          JPG/JPEG, WEBP).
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
                className={`p-3 rounded-xl border-2 text-left transition-colors ${
                  active ? 'nav-link-active' : 'border-border bg-surface-muted/40 hover:border-text-muted'
                }`}
              >
                <div className="text-xs font-bold">{opt.label}</div>
                <div className="text-[10px] opacity-80 mt-1">
                  {opt.configured ? 'Key configured ✓' : `Set ${opt.envKey} in .env`}
                </div>
              </button>
            );
          })}
        </div>

        {aiProvider !== 'auto' && (() => {
          const entry = (aiStatus?.catalog || []).find((c) => c.id === aiProvider);
          if (!entry) return null;
          return (
            <div className="p-4 rounded-xl border border-border bg-surface-muted/30 space-y-3">
              {!entry.configured && (
                <div className="text-xs text-amber-500 font-semibold">
                  {entry.label} is not configured yet. Get a free key at{' '}
                  <a href={entry.keyUrl} target="_blank" rel="noreferrer" className="underline">
                    {entry.keyUrl}
                  </a>{' '}
                  and add <code className="font-mono">{entry.envKey}=your_key</code> to{' '}
                  <code className="font-mono">server/.env</code>.
                </div>
              )}
              <div>
                <Label>Select Model for {entry.label}</Label>
                <select
                  value={aiModel || entry.defaultModel}
                  onChange={(e) => setAiModel(e.target.value)}
                  className="ui-input w-full px-3.5 py-2.5 text-sm cursor-pointer"
                >
                  {entry.models.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          );
        })()}

        <div className="flex justify-end">
          <Button size="sm" onClick={handleSaveAiSettings} disabled={savingAi}>
            <Save className="w-3.5 h-3.5" /> {savingAi ? 'Saving...' : 'Save AI Preferences'}
          </Button>
        </div>
      </Card>

      {/* Appearance Theme */}
      <Card className="space-y-4">
        <h2 className="text-base font-bold text-text">Appearance Theme</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <button
            onClick={() => handleSelectTheme('dark')}
            className={`p-4 rounded-2xl border-2 text-left transition-colors ${
              theme === 'dark'
                ? 'border-violet-500 bg-[#0b1120]'
                : 'border-border bg-surface-muted/40 hover:border-text-muted'
            }`}
          >
            <div className="flex items-center justify-between mb-1.5">
              <div className="inline-flex items-center gap-2 font-bold text-sm text-text">
                <Moon className="w-4 h-4 text-[#E58A35]" /> CRT Olive Night
              </div>
              {theme === 'dark' && <Badge tone="olive">Active</Badge>}
            </div>
            <p className="text-xs text-text-muted">
              Muted olive-charcoal terminal aesthetic for late-night coding.
            </p>
          </button>

          <button
            onClick={() => handleSelectTheme('light')}
            className={`p-4 rounded-2xl border-2 text-left transition-colors ${
              theme === 'light'
                ? 'border-[#141414] bg-[#f6f4ec] shadow-[4px_4px_0px_#141414]'
                : 'border-border bg-surface-muted/40 hover:border-text-muted'
            }`}
          >
            <div className="flex items-center justify-between mb-1.5">
              <div className="inline-flex items-center gap-2 font-bold text-sm text-text">
                <Sun className="w-4 h-4 text-[#E58A35]" /> Cream Graph Desktop
              </div>
              {theme === 'light' && <Badge tone="lime">Active</Badge>}
            </div>
            <p className="text-xs text-text-muted">
              Warm cream graph paper, olive title bars & vintage yellow folders.
            </p>
          </button>
        </div>
      </Card>

      {/* Profile */}
      <Card>
        <div className="flex items-center gap-2 mb-4">
          <User className="w-4 h-4 text-accent-ink" />
          <h2 className="text-base font-bold text-text">Profile</h2>
        </div>
        <form onSubmit={handleSaveProfile} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <Label>Display Name</Label>
            <Input value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <div>
            <Label>Email</Label>
            <Input value={user?.email || ''} disabled className="opacity-70" />
          </div>
          <div className="sm:col-span-2 flex justify-end pt-2">
            <Button type="submit" disabled={saving}>
              <Save className="w-4 h-4" />
              {saving ? 'Saving...' : 'Save Profile'}
            </Button>
          </div>
        </form>
      </Card>

      {/* Set / Change Password */}
      <Card>
        <div className="flex items-center gap-2 mb-4">
          <Lock className="w-4 h-4 text-accent-ink" />
          <h2 className="text-base font-bold text-text">Set / Change Password</h2>
        </div>
        <form onSubmit={handleChangePassword} className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {passwordError && (
            <div className="sm:col-span-3 p-3 rounded-xl border border-rose-500/40 bg-rose-500/10 text-rose-500 text-xs font-semibold">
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
            <Label required>Confirm New Password</Label>
            <Input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Repeat password"
              autoComplete="new-password"
            />
          </div>
          <div className="sm:col-span-3 flex justify-end pt-1">
            <Button type="submit" disabled={savingPassword}>
              <Lock className="w-4 h-4" />
              {savingPassword ? 'Updating...' : 'Update Password'}
            </Button>
          </div>
        </form>
      </Card>

      {/* Keyboard Shortcuts */}
      <Card className="space-y-3">
        <div className="flex items-center gap-2">
          <Keyboard className="w-4 h-4 text-accent-ink" />
          <h2 className="text-base font-bold text-text">Keyboard Shortcuts</h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {KEYBOARD_SHORTCUTS.map((sc) => (
            <div
              key={sc.label}
              className="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl bg-surface-muted/50 border border-border/60"
            >
              <span className="text-xs font-medium text-text-secondary">{sc.label}</span>
              <div className="flex items-center gap-1 shrink-0">
                {sc.keys.map((k) => (
                  <kbd
                    key={k}
                    className="px-2 py-0.5 text-[10px] font-mono font-bold rounded bg-surface border border-border text-text"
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
    </RetroWindow>
  );
}
