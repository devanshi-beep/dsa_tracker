import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Sparkles,
  Send,
  Trash2,
  AlertCircle,
  Loader2,
  MessageSquarePlus,
  Paperclip,
  X,
  ImagePlus,
} from 'lucide-react';
import { api } from '../../api/client';
import { AI_ACTIONS } from '../../constants/dsa';
import { useToast } from '../../context/ToastContext';
import { Button, Badge } from '../ui';
import { CppCodeBlock } from '../code/CppCodeBlock';
import { formatFileSize, prepareImageForUpload } from '../../utils/imageCompress';

/**
 * Lightweight, safe renderer for AI markdown responses (headings, bullets, inline code, ```cpp blocks).
 */
function AiMessageContent({ content = '' }) {
  const blocks = [];
  const codeRegex = /```([a-zA-Z0-9+#_-]*)\n([\s\S]*?)```/g;
  let lastIndex = 0;
  let match;

  while ((match = codeRegex.exec(content)) !== null) {
    if (match.index > lastIndex) {
      blocks.push({ type: 'text', value: content.slice(lastIndex, match.index) });
    }
    blocks.push({ type: 'code', lang: match[1] || 'cpp', value: match[2].trimEnd() });
    lastIndex = match.index + match[0].length;
  }
  if (lastIndex < content.length) {
    blocks.push({ type: 'text', value: content.slice(lastIndex) });
  }

  const renderInline = (text) => {
    const tokens = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
    return tokens.map((tok, i) => {
      if (tok.startsWith('**') && tok.endsWith('**')) {
        return <strong key={i} className="font-bold text-text">{tok.slice(2, -2)}</strong>;
      }
      if (tok.startsWith('`') && tok.endsWith('`')) {
        return (
          <code key={i} className="px-1.5 py-0.5 rounded bg-surface-muted font-mono text-[12px] text-accent-ink">
            {tok.slice(1, -1)}
          </code>
        );
      }
      return <span key={i}>{tok}</span>;
    });
  };

  return (
    <div className="space-y-3 text-sm leading-relaxed text-text-secondary">
      {blocks.map((block, idx) => {
        if (block.type === 'code') {
          return (
            <CppCodeBlock
              key={idx}
              code={block.value}
              title={block.lang || 'code'}
              maxHeight="360px"
            />
          );
        }
        return (
          <div key={idx} className="space-y-1.5">
            {block.value
              .split('\n')
              .map((line, lineIdx) => {
                const trimmed = line.trim();
                if (!trimmed) return <div key={lineIdx} className="h-1" />;
                if (trimmed.startsWith('### ')) {
                  return (
                    <h4 key={lineIdx} className="text-sm font-extrabold text-text pt-1.5">
                      {renderInline(trimmed.slice(4))}
                    </h4>
                  );
                }
                if (trimmed.startsWith('## ')) {
                  return (
                    <h3 key={lineIdx} className="text-base font-extrabold text-text pt-2">
                      {renderInline(trimmed.slice(3))}
                    </h3>
                  );
                }
                if (trimmed.startsWith('# ')) {
                  return (
                    <h3 key={lineIdx} className="text-base font-extrabold text-text pt-2">
                      {renderInline(trimmed.slice(2))}
                    </h3>
                  );
                }
                if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
                  return (
                    <div key={lineIdx} className="flex gap-2 pl-1">
                      <span className="text-accent-ink font-bold">•</span>
                      <span className="flex-1">{renderInline(trimmed.slice(2))}</span>
                    </div>
                  );
                }
                return <p key={lineIdx}>{renderInline(line)}</p>;
              })}
          </div>
        );
      })}
    </div>
  );
}

export function AiChatPanel({
  problemId = null,
  problemTitle = null,
  activeApproachIndex = null,
  compact = false,
  floating = false,
  conversationId: controlledConvId = undefined,
  onConversationCreated,
}) {
  const [aiStatus, setAiStatus] = useState({
    configured: true,
    provider: null,
    model: null,
    maxImageSizeMb: 10,
    maxImagesPerMessage: 4,
  });
  const [conversations, setConversations] = useState([]);
  const [activeConv, setActiveConv] = useState(null);
  const [input, setInput] = useState('');
  const [pendingImages, setPendingImages] = useState([]);
  const [processingImages, setProcessingImages] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [lightboxSrc, setLightboxSrc] = useState(null);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');

  const bottomRef = useRef(null);
  const fileInputRef = useRef(null);
  const { toast } = useToast();
  const navigate = useNavigate();

  const maxSizeMb = aiStatus.maxImageSizeMb || 10;
  const maxImages = aiStatus.maxImagesPerMessage || 4;

  useEffect(() => {
    api.ai.status().then(setAiStatus).catch(() => {});
  }, []);

  // Revoke object URLs on unmount
  useEffect(() => {
    return () => {
      pendingImages.forEach((img) => {
        if (img.previewUrl) URL.revokeObjectURL(img.previewUrl);
      });
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const loadConversations = async () => {
    try {
      const res = await api.ai.conversations(problemId || undefined);
      const list = res.conversations || [];
      setConversations(list);

      if (controlledConvId) {
        const match = list.find((c) => c._id === controlledConvId);
        if (match) {
          setActiveConv(match);
          return;
        }
      }
      if (problemId && list.length > 0 && !activeConv) {
        setActiveConv(list[0]);
      }
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    setActiveConv(null);
    loadConversations();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [problemId]);

  useEffect(() => {
    if (controlledConvId === null) {
      setActiveConv(null);
    } else if (controlledConvId) {
      api.ai
        .getConversation(controlledConvId)
        .then((res) => setActiveConv(res.conversation))
        .catch(() => {});
    }
  }, [controlledConvId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeConv?.messages?.length, sending]);

  const addFiles = async (fileList) => {
    const incoming = Array.from(fileList || []);
    if (incoming.length === 0) return;

    const remainingSlots = maxImages - pendingImages.length;
    if (remainingSlots <= 0) {
      toast(`You can attach up to ${maxImages} images per message.`, 'warning');
      return;
    }

    const slice = incoming.slice(0, remainingSlots);
    if (incoming.length > remainingSlots) {
      toast(`Only the first ${remainingSlots} image(s) were added (max ${maxImages}).`, 'warning');
    }

    setProcessingImages(true);
    setError('');
    try {
      const prepared = [];
      for (const file of slice) {
        try {
          const item = await prepareImageForUpload(file, maxSizeMb);
          prepared.push(item);
        } catch (err) {
          toast(err.message, 'error');
          setError(err.message);
        }
      }
      if (prepared.length > 0) {
        setPendingImages((prev) => [...prev, ...prepared]);
      }
    } finally {
      setProcessingImages(false);
    }
  };

  const removePendingImage = (id) => {
    setPendingImages((prev) => {
      const target = prev.find((i) => i.id === id);
      if (target?.previewUrl) URL.revokeObjectURL(target.previewUrl);
      return prev.filter((i) => i.id !== id);
    });
  };

  const handlePaste = (e) => {
    const items = Array.from(e.clipboardData?.items || []);
    const imageFiles = items
      .filter((item) => item.kind === 'file' && item.type.startsWith('image/'))
      .map((item) => item.getAsFile())
      .filter(Boolean);
    if (imageFiles.length > 0) {
      e.preventDefault();
      addFiles(imageFiles);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragActive(false);
    if (e.dataTransfer?.files?.length) {
      addFiles(e.dataTransfer.files);
    }
  };

  const sendRequest = async ({ action = null, message = '' }) => {
    if (sending || processingImages) return;
    setError('');
    setSending(true);
    try {
      let payload;
      if (pendingImages.length > 0) {
        const fd = new FormData();
        if (activeConv?._id) fd.append('conversationId', activeConv._id);
        if (problemId) fd.append('problemId', problemId);
        if (action) fd.append('action', action);
        if (message) fd.append('message', message);
        if (activeApproachIndex !== null && activeApproachIndex !== undefined) {
          fd.append('activeApproachIndex', String(activeApproachIndex));
        }
        pendingImages.forEach((img) => fd.append('images', img.file, img.name));
        payload = fd;
      } else {
        payload = {
          conversationId: activeConv?._id || null,
          problemId: problemId || null,
          action,
          message,
          activeApproachIndex,
        };
      }

      const res = await api.ai.chat(payload);
      setActiveConv(res.conversation);
      setInput('');
      pendingImages.forEach((img) => {
        if (img.previewUrl) URL.revokeObjectURL(img.previewUrl);
      });
      setPendingImages([]);

      setConversations((prev) => {
        const exists = prev.some((c) => c._id === res.conversation._id);
        return exists
          ? [res.conversation, ...prev.filter((c) => c._id !== res.conversation._id)]
          : [res.conversation, ...prev];
      });
      onConversationCreated?.(res.conversation);
    } catch (err) {
      setError(err.message || 'AI request failed.');
      toast(err.message || 'AI request failed.', 'error');
    } finally {
      setSending(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!input.trim() && pendingImages.length === 0) return;
    sendRequest({ message: input.trim() });
  };

  const handleDeleteCurrent = async () => {
    if (!activeConv?._id) return;
    try {
      await api.ai.deleteConversation(activeConv._id);
      setConversations((prev) => prev.filter((c) => c._id !== activeConv._id));
      setActiveConv(null);
      toast('Conversation deleted', 'info');
    } catch (err) {
      toast(err.message, 'error');
    }
  };

  const canSend = (input.trim().length > 0 || pendingImages.length > 0) && !sending && !processingImages;

  return (
    <div
      className={`flex flex-col relative ${
        floating ? 'flex-1 min-h-0 h-full gap-2.5' : 'h-full gap-3.5'
      }`}
      onDragOver={(e) => {
        e.preventDefault();
        setDragActive(true);
      }}
      onDragLeave={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setDragActive(false);
      }}
      onDrop={handleDrop}
    >
      {/* Drag & drop overlay */}
      {dragActive && (
        <div className="absolute inset-0 z-20 rounded-xl border-2 border-dashed border-accent bg-bg/85 flex flex-col items-center justify-center gap-2 pointer-events-none">
          <ImagePlus className="w-8 h-8 text-accent-ink" />
          <span className="text-sm font-bold text-text">Drop PNG, JPG, or WEBP images here</span>
        </div>
      )}

      {/* Setup notice */}
      {!aiStatus.configured && (
        <div className="p-3 rounded-xl border border-amber-500/40 bg-amber-500/10 flex items-start gap-2.5 text-xs text-text-secondary shrink-0">
          <AlertCircle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
          <div>
            <span className="font-bold text-text">Selected AI provider not configured.</span>{' '}
            Add <code className="font-mono px-1 rounded bg-surface-muted">OPENROUTER_API_KEY</code> or{' '}
            <code className="font-mono px-1 rounded bg-surface-muted">GROQ_API_KEY</code> to{' '}
            <code className="font-mono px-1 rounded bg-surface-muted">server/.env</code> or switch
            providers in{' '}
            <button
              type="button"
              onClick={() => navigate('/settings')}
              className="underline font-bold text-text"
            >
              Settings
            </button>
            .
          </div>
        </div>
      )}

      {/* Header bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 shrink-0">
        <div className="flex flex-wrap items-center gap-2 min-w-0">
          {!floating && (
            <>
              <Sparkles className="w-4 h-4 text-accent-ink shrink-0" />
              <span className="text-sm font-bold text-text truncate">
                {problemTitle ? `AI Mentor • ${problemTitle}` : 'AlgoVault AI Mentor'}
              </span>
            </>
          )}
          {aiStatus.configured && aiStatus.provider && (
            <button
              type="button"
              onClick={() => navigate('/settings')}
              title="Change AI provider in Settings"
            >
              <Badge tone="cyan" className="uppercase text-[10px]">
                {aiStatus.provider}
                {!floating && aiStatus.model ? ` • ${aiStatus.model}` : ''}
              </Badge>
            </button>
          )}
        </div>
        <div className="flex items-center gap-1">
          <Button
            size="sm"
            variant="ghost"
            onClick={() => setActiveConv(null)}
            title="Start fresh thread"
          >
            <MessageSquarePlus className="w-3.5 h-3.5" /> New
          </Button>
          {activeConv && (
            <Button size="sm" variant="ghost" onClick={handleDeleteCurrent} title="Delete thread">
              <Trash2 className="w-3.5 h-3.5 text-rose-500" />
            </Button>
          )}
        </div>
      </div>

      {/* Problem-specific thread switcher */}
      {compact && conversations.length > 1 && (
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 shrink-0">
          {conversations.map((c) => (
            <button
              key={c._id}
              onClick={() => setActiveConv(c)}
              className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border whitespace-nowrap ${
                activeConv?._id === c._id
                  ? 'nav-link-active'
                  : 'bg-surface-muted text-text-muted border-border/50'
              }`}
            >
              {c.title}
            </button>
          ))}
        </div>
      )}

      {/* 8 One-Click AI Action Chips */}
      <div
        className={
          floating
            ? 'flex gap-1.5 overflow-x-auto pb-1 shrink-0'
            : 'flex flex-wrap gap-1.5 shrink-0'
        }
      >
        {AI_ACTIONS.map((act) => (
          <button
            key={act.id}
            type="button"
            disabled={sending}
            onClick={() => sendRequest({ action: act.id })}
            className="px-2.5 py-1 rounded-lg text-[11px] font-bold border border-border bg-surface-muted/60 text-text-secondary hover:text-text hover:border-border-strong hover:bg-surface-hover transition-colors disabled:opacity-50 whitespace-nowrap shrink-0"
            title={act.label}
          >
            {compact ? act.short : act.label}
          </button>
        ))}
      </div>

      {/* Chat Messages Area */}
      <div
        className={`flex-1 overflow-y-auto rounded-xl border border-border bg-bg-elevated/70 space-y-3.5 ${
          floating
            ? 'min-h-0 p-3'
            : compact
            ? 'min-h-[260px] max-h-[420px] p-4'
            : 'min-h-[340px] max-h-[54vh] p-4'
        }`}
      >
        {!activeConv?.messages?.length ? (
          <div className="h-full flex flex-col items-center justify-center text-center py-8 px-4">
            <div className="w-11 h-11 rounded-2xl bg-accent/15 text-accent-ink flex items-center justify-center mb-3 border border-accent/30">
              <Sparkles className="w-5 h-5" />
            </div>
            <p className="text-sm font-bold text-text">Ask with text or upload a screenshot</p>
            <p className="text-xs text-text-muted mt-1 max-w-sm">
              Attach PNG/JPG/WEBP screenshots, paste from clipboard (Ctrl+V), or drag &amp; drop
              handwritten notes, LeetCode problems, tree diagrams, or compiler errors.
            </p>
          </div>
        ) : (
          activeConv.messages.map((msg, i) => (
            <div
              key={msg._id || i}
              className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`rounded-lg px-3.5 py-2.5 ${
                  msg.role === 'user'
                    ? 'max-w-[85%] bg-[#778EE8] text-white border-2 border-[#3C342E] text-sm font-medium space-y-2 shadow-[2px_2px_0px_#3C342E]'
                    : 'w-full rounded-lg border-2 border-border bg-bg-elevated p-3.5'
                }`}
              >
                {msg.role === 'user' && msg.attachments?.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {msg.attachments.map((att, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setLightboxSrc(att.dataUrl)}
                        className="rounded-lg overflow-hidden border border-black/20 hover:opacity-90 transition-opacity text-left bg-black/10"
                        title={`View ${att.filename}`}
                      >
                        <img
                          src={att.dataUrl}
                          alt={att.filename || 'Uploaded attachment'}
                          className="w-32 h-24 object-cover"
                        />
                        <div className="px-1.5 py-0.5 text-[10px] truncate max-w-[128px] opacity-90">
                          {att.filename}
                        </div>
                      </button>
                    ))}
                  </div>
                )}
                {msg.role === 'user' ? (
                  msg.content && <p className="whitespace-pre-wrap">{msg.content}</p>
                ) : (
                  <AiMessageContent content={msg.content} />
                )}
              </div>
            </div>
          ))
        )}

        {sending && (
          <div className="flex items-center gap-2 text-xs font-semibold text-text-muted">
            <Loader2 className="w-4 h-4 animate-spin text-accent-ink" />
            {pendingImages.length > 0
              ? 'Inspecting image(s) and reasoning with AI...'
              : 'Thinking with your problem context...'}
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {error && (
        <div className="p-2.5 rounded-xl border border-rose-500/40 bg-rose-500/10 text-rose-500 text-xs font-semibold flex items-center justify-between gap-2 shrink-0">
          <span>{error}</span>
          {/rate limit/i.test(error) && (
            <button
              type="button"
              onClick={() => navigate('/settings')}
              className="underline font-bold shrink-0"
            >
              Switch Provider
            </button>
          )}
        </div>
      )}

      {/* Pre-Send Image Preview Strip */}
      {(pendingImages.length > 0 || processingImages) && (
        <div className="flex flex-wrap items-center gap-2.5 p-2.5 rounded-xl border border-border bg-surface-muted/40 shrink-0">
          {pendingImages.map((img) => (
            <div
              key={img.id}
              className="relative flex items-center gap-2 p-1.5 pr-7 rounded-lg border border-border bg-surface max-w-[210px]"
            >
              <img
                src={img.previewUrl}
                alt={img.name}
                className="w-11 h-11 rounded object-cover border border-border/60 shrink-0"
              />
              <div className="min-w-0">
                <div className="text-[11px] font-bold text-text truncate">{img.name}</div>
                <div className="text-[10px] text-text-muted font-mono">
                  {formatFileSize(img.size)}
                  {img.compressed ? ' • opt' : ''}
                </div>
              </div>
              <button
                type="button"
                onClick={() => removePendingImage(img.id)}
                className="absolute top-1 right-1 p-0.5 rounded-full bg-surface-muted hover:bg-rose-500 hover:text-white text-text-muted transition-colors"
                aria-label={`Remove ${img.name}`}
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
          {processingImages && (
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-text-muted px-2">
              <Loader2 className="w-3.5 h-3.5 animate-spin" /> Processing image...
            </div>
          )}
        </div>
      )}

      {/* Composer */}
      <form onSubmit={handleSubmit} className="flex gap-2 items-center shrink-0">
        <input
          ref={fileInputRef}
          type="file"
          accept=".png,.jpg,.jpeg,.webp,image/png,image/jpeg,image/webp"
          multiple
          className="hidden"
          onChange={(e) => {
            addFiles(e.target.files);
            e.target.value = '';
          }}
        />
        <Button
          type="button"
          variant="secondary"
          size="icon"
          onClick={() => fileInputRef.current?.click()}
          disabled={sending || processingImages || pendingImages.length >= maxImages}
          title={`Attach images (PNG, JPG, WEBP — max ${maxImages}, ${maxSizeMb} MB each)`}
          aria-label="Attach images"
        >
          <Paperclip className="w-4 h-4" />
        </Button>

        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onPaste={handlePaste}
          placeholder={
            floating ? 'Ask AI or paste screenshot...' : 'Ask a question or paste a screenshot (Ctrl+V)...'
          }
          className="ui-input flex-1 min-w-0 px-3 py-2 text-sm"
          disabled={sending}
        />
        <Button type="submit" variant="orange" disabled={!canSend} aria-label="Send message">
          <Send className="w-4 h-4" />
        </Button>
      </form>

      {/* Click-to-zoom Image Lightbox */}
      {lightboxSrc && (
        <div
          className="fixed inset-0 z-[90] bg-black/85 flex items-center justify-center p-4"
          onClick={() => setLightboxSrc(null)}
        >
          <button
            type="button"
            onClick={() => setLightboxSrc(null)}
            className="absolute top-4 right-4 p-2 rounded-full bg-white/15 text-white hover:bg-white/25"
            aria-label="Close preview"
          >
            <X className="w-5 h-5" />
          </button>
          <img
            src={lightboxSrc}
            alt="Full preview"
            className="max-w-full max-h-[90vh] rounded-xl border border-white/20 object-contain"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </div>
  );
}
