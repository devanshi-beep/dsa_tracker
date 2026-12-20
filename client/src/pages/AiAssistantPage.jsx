import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MessageSquare, Trash2, Plus } from 'lucide-react';
import { api } from '../api/client';
import { useToast } from '../context/ToastContext';
import { Button, Select, Label, Badge } from '../components/ui';
import { RetroWindow } from '../components/retro/RetroWindow';
import { AiChatPanel } from '../components/ai/AiChatPanel';

export function AiAssistantPage() {
  const [problems, setProblems] = useState([]);
  const [conversations, setConversations] = useState([]);
  const [selectedProblemId, setSelectedProblemId] = useState('');
  const [selectedConvId, setSelectedConvId] = useState(null);
  const { toast } = useToast();
  const navigate = useNavigate();

  const loadData = async () => {
    try {
      const [probRes, convRes] = await Promise.all([
        api.problems.list({ sort: 'title_asc' }),
        api.ai.conversations(),
      ]);
      setProblems(probRes.problems || []);
      setConversations(convRes.conversations || []);
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const activeProblem = problems.find((p) => p._id === selectedProblemId) || null;

  const handleDeleteConv = async (e, id) => {
    e.stopPropagation();
    try {
      await api.ai.deleteConversation(id);
      setConversations((prev) => prev.filter((c) => c._id !== id));
      if (selectedConvId === id) setSelectedConvId(null);
      toast('Conversation deleted', 'info');
    } catch (err) {
      toast(err.message, 'error');
    }
  };

  return (
    <RetroWindow
      title="C:\ALGOVAULT\AI_ASSISTANT.EXE"
      onClose={() => navigate('/')}
      rightSlot={
        <span className="hidden sm:inline font-mono text-[10px] opacity-90">
          MULTIMODAL MESSENGER
        </span>
      }
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Saved Message Logs */}
        <div className="lg:col-span-4 space-y-4 p-3.5 rounded-lg border-[1.5px] border-[#424B32] bg-bg-elevated h-fit">
          <div>
            <Label>Attach Problem Context</Label>
            <Select
              value={selectedProblemId}
              onChange={(e) => {
                setSelectedProblemId(e.target.value);
                setSelectedConvId(null);
              }}
              className="text-xs"
            >
              <option value="">General DSA Question</option>
              {problems.map((p) => (
                <option key={p._id} value={p._id}>
                  {p.title} ({p.topic})
                </option>
              ))}
            </Select>
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-border/50">
            <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-text-muted">
              Chat Logs ({conversations.length})
            </span>
            <Button size="sm" variant="secondary" onClick={() => setSelectedConvId(null)}>
              <Plus className="w-3 h-3" /> NEW
            </Button>
          </div>

          <div className="space-y-1.5 max-h-[420px] overflow-y-auto">
            {conversations.length === 0 ? (
              <p className="font-mono text-[11px] text-text-muted py-4 text-center">
                No saved chat logs yet.
              </p>
            ) : (
              conversations.map((c) => (
                <div
                  key={c._id}
                  onClick={() => {
                    setSelectedConvId(c._id);
                    if (c.problem?._id) setSelectedProblemId(c.problem._id);
                  }}
                  className={`p-2.5 rounded-md border-[1.5px] cursor-pointer flex items-start justify-between gap-2 transition-colors ${
                    selectedConvId === c._id
                      ? 'nav-link-active'
                      : 'border-[#424B32]/40 bg-surface hover:bg-surface-hover'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <MessageSquare className="w-3 h-3 shrink-0 opacity-75" />
                      <span className="text-xs font-bold truncate">{c.title}</span>
                    </div>
                    <div className="flex items-center gap-1.5 mt-1">
                      {c.problem?.topic && (
                        <Badge tone="olive" className="text-[9px] px-1.5 py-0">
                          {c.problem.topic}
                        </Badge>
                      )}
                      <span className="font-mono text-[10px] opacity-75">
                        {c.messages?.length || 0} msgs
                      </span>
                    </div>
                  </div>
                  <button
                    onClick={(e) => handleDeleteConv(e, c._id)}
                    className="p-1 rounded hover:text-[#d65a4f] opacity-65 hover:opacity-100 shrink-0"
                    title="Delete chat"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Main Vintage Messaging Panel */}
        <div className="lg:col-span-8 p-4 rounded-lg border-[1.5px] border-[#424B32] bg-surface">
          <AiChatPanel
            problemId={activeProblem?._id || null}
            problemTitle={activeProblem?.title || null}
            conversationId={selectedConvId}
            onConversationCreated={(conv) => {
              setSelectedConvId(conv._id);
              setConversations((prev) => {
                const exists = prev.some((x) => x._id === conv._id);
                return exists
                  ? [conv, ...prev.filter((x) => x._id !== conv._id)]
                  : [conv, ...prev];
              });
            }}
          />
        </div>
      </div>
    </RetroWindow>
  );
}
