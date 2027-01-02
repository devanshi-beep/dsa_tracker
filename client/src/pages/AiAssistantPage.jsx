import { useEffect, useState } from 'react';
import { MessageSquare, Trash2, Plus } from 'lucide-react';
import { api } from '../api/client';
import { useToast } from '../context/ToastContext';
import { Button, Select, Label, Badge, Card, PageHeader } from '../components/ui';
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
      toast('Chat deleted', 'info');
    } catch (err) {
      toast(err.message, 'error');
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="AI Assistant"
        description="Explain, dry-run, review, or optimize your C++ solutions — text or screenshots."
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Sidebar: Context & Saved Threads */}
        <Card className="lg:col-span-4 p-4 space-y-4">
          <div>
            <Label>Problem Context</Label>
            <Select
              value={selectedProblemId}
              onChange={(e) => {
                setSelectedProblemId(e.target.value);
                setSelectedConvId(null);
              }}
              className="text-xs h-9"
            >
              <option value="">General DSA Question</option>
              {problems.map((p) => (
                <option key={p._id} value={p._id}>
                  {p.title} ({p.topic})
                </option>
              ))}
            </Select>
          </div>

          <div className="flex items-center justify-between pt-3 border-t border-border">
            <span className="text-xs font-medium text-text-muted">
              Chats ({conversations.length})
            </span>
            <Button size="sm" variant="secondary" onClick={() => setSelectedConvId(null)}>
              <Plus className="w-3.5 h-3.5" /> New
            </Button>
          </div>

          <div className="space-y-1.5 max-h-[420px] overflow-y-auto">
            {conversations.length === 0 ? (
              <p className="text-xs text-text-muted py-6 text-center">
                No saved chats yet.
              </p>
            ) : (
              conversations.map((c) => (
                <div
                  key={c._id}
                  onClick={() => {
                    setSelectedConvId(c._id);
                    if (c.problem?._id) setSelectedProblemId(c.problem._id);
                  }}
                  className={`p-2.5 rounded-lg border cursor-pointer flex items-start justify-between gap-2 transition-colors ${
                    selectedConvId === c._id
                      ? 'nav-link-active'
                      : 'border-transparent bg-bg-elevated hover:bg-surface-hover'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <MessageSquare className="w-3.5 h-3.5 shrink-0 opacity-70" />
                      <span className="text-xs font-medium truncate">{c.title}</span>
                    </div>
                    <div className="flex items-center gap-1.5 mt-1">
                      {c.problem?.topic && (
                        <Badge tone="neutral" className="text-[10px] px-1.5 py-0">
                          {c.problem.topic}
                        </Badge>
                      )}
                      <span className="text-[10px] text-text-muted tabular-nums">
                        {c.messages?.length || 0} msgs
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={(e) => handleDeleteConv(e, c._id)}
                    className="p-1 rounded text-text-muted hover:text-danger transition-colors shrink-0"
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
        <Card className="lg:col-span-8 min-w-0 p-4 sm:p-5">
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
