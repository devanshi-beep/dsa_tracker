import { useEffect, useState } from 'react';
import { MessageSquare, Trash2, Plus } from 'lucide-react';
import { api } from '../api/client';
import { useToast } from '../context/ToastContext';
import { Card, Button, Select, Label, Badge } from '../components/ui';
import { AiChatPanel } from '../components/ai/AiChatPanel';

export function AiAssistantPage() {
  const [problems, setProblems] = useState([]);
  const [conversations, setConversations] = useState([]);
  const [selectedProblemId, setSelectedProblemId] = useState('');
  const [selectedConvId, setSelectedConvId] = useState(null);
  const { toast } = useToast();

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
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-text">
          AI Assistant
        </h1>
        <p className="text-sm text-text-muted mt-1">
          Explain, dry-run, review, optimise, compare approaches, or generate revision notes from your notebook.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Conversation History Sidebar */}
        <Card className="lg:col-span-4 space-y-4 h-fit">
          <div>
            <Label>Attach Problem Context (optional)</Label>
            <Select
              value={selectedProblemId}
              onChange={(e) => {
                setSelectedProblemId(e.target.value);
                setSelectedConvId(null);
              }}
            >
              <option value="">General DSA Question</option>
              {problems.map((p) => (
                <option key={p._id} value={p._id}>
                  {p.title} ({p.topic})
                </option>
              ))}
            </Select>
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-border/60">
            <span className="text-xs font-bold uppercase tracking-wider text-text-muted">
              Saved Conversations
            </span>
            <Button size="sm" variant="ghost" onClick={() => setSelectedConvId(null)}>
              <Plus className="w-3.5 h-3.5" /> New
            </Button>
          </div>

          <div className="space-y-1.5 max-h-[420px] overflow-y-auto">
            {conversations.length === 0 ? (
              <p className="text-xs text-text-muted py-4 text-center">
                No conversations yet. Ask a question to save history.
              </p>
            ) : (
              conversations.map((c) => (
                <div
                  key={c._id}
                  onClick={() => {
                    setSelectedConvId(c._id);
                    if (c.problem?._id) setSelectedProblemId(c.problem._id);
                  }}
                  className={`p-3 rounded-xl border cursor-pointer flex items-start justify-between gap-2 transition-colors ${
                    selectedConvId === c._id
                      ? 'nav-link-active'
                      : 'border-border/50 bg-surface-muted/30 hover:bg-surface-muted'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <MessageSquare className="w-3.5 h-3.5 shrink-0 opacity-70" />
                      <span className="text-xs font-bold truncate">{c.title}</span>
                    </div>
                    <div className="flex items-center gap-1.5 mt-1">
                      {c.problem?.topic && (
                        <Badge tone="neutral" className="text-[10px] px-1.5 py-0">
                          {c.problem.topic}
                        </Badge>
                      )}
                      <span className="text-[10px] opacity-70 font-mono">
                        {c.messages?.length || 0} msgs
                      </span>
                    </div>
                  </div>
                  <button
                    onClick={(e) => handleDeleteConv(e, c._id)}
                    className="p-1 rounded hover:text-rose-500 opacity-60 hover:opacity-100 shrink-0"
                    title="Delete chat"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))
            )}
          </div>
        </Card>

        {/* Main Chat Panel */}
        <Card className="lg:col-span-8 p-5">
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
        </Card>
      </div>
    </div>
  );
}
