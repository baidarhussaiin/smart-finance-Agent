import { useCallback, useEffect, useRef, useState } from 'react';
import { BookmarkCheck, Loader2, Sparkles, User, Zap } from 'lucide-react';
import { AgentOverview } from './components/AgentOverview';
import { CompoundWidget } from './components/CompoundWidget';
import { ExecutionTraceAccordion } from './components/ExecutionTraceAccordion';
import { FloatingPromptDock } from './components/FloatingPromptDock';
import { FinAgentLogo, Header } from './components/Header';
import { HeroBento } from './components/HeroBento';
import { MarketClockMini } from './components/MarketClockMini';
import { NoteModal } from './components/NoteModal';
import { NotesVaultCard } from './components/NotesVaultCard';
import { ToolsMatrixCard } from './components/ToolsMatrixCard';
import { HERO_PROMPT_PRESETS, INITIAL_NOTES } from './lib/initialData';
import type {
  AppView,
  ChatMessage,
  CompoundInterestParams,
  NoteItem,
  PromptPreset,
  ToolDefinition,
  ToolId,
} from './types/finagent';

const API_BASE = 'http://127.0.0.1:8000';
const STORAGE_KEY = 'finagent_ai_notes_v1';

function loadInitialNotes(): NoteItem[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_NOTES;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length >= 0) {
      return parsed;
    }
    return INITIAL_NOTES;
  } catch {
    return INITIAL_NOTES;
  }
}

export default function App() {
  const [activeView, setActiveView] = useState<AppView>('dashboard');
  const [notes, setNotes] = useState<NoteItem[]>(loadInitialNotes);
  const [highlightedNoteId, setHighlightedNoteId] = useState<string | null>(null);

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [promptInput, setPromptInput] = useState('');
  const [toolFilter, setToolFilter] = useState<ToolId | 'all'>('all');

  const [isExecuting, setIsExecuting] = useState(false);
  const [activeToolId, setActiveToolId] = useState<ToolId | null>(null);
  const [lastUsedTools, setLastUsedTools] = useState<ToolId[]>([]);

  const [calcParams, setCalcParams] = useState<CompoundInterestParams>({
    principal: 10000,
    annualRate: 8,
    years: 5,
    monthlyContribution: 0,
    compoundsPerYear: 1,
  });
  const [calcModalOpen, setCalcModalOpen] = useState(false);

  const [noteModalMode, setNoteModalMode] = useState<'view' | 'create' | null>(null);
  const [selectedNote, setSelectedNote] = useState<NoteItem | null>(null);

  const [toast, setToast] = useState<{ message: string; noteId?: string } | null>(null);

  const chatEndRef = useRef<HTMLDivElement | null>(null);
  const runTokenRef = useRef(0);

  // Persist Notes Vault to localStorage
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
    } catch {
      // Ignore quota errors
    }
  }, [notes]);

  // Auto-scroll chat feed when messages change
  useEffect(() => {
    if (messages.length > 0 && activeView === 'dashboard') {
      chatEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
    }
  }, [messages, activeView]);

  const showToast = useCallback((message: string, noteId?: string) => {
    setToast({ message, noteId });
    window.setTimeout(() => {
      setToast((prev) => (prev?.message === message ? null : prev));
    }, 4500);
  }, []);

  // Load real notes from backend (/api/notes) if available
  const syncBackendNotes = useCallback(async () => {
    try {
      const res = await fetch(`${API_BASE}/api/notes`);
      if (!res.ok) return;
      const data = await res.json();
      if (Array.isArray(data.notes) && data.notes.length > 0) {
        const mapped: NoteItem[] = data.notes.map((n: any, idx: number) => ({
          id: n.id || `backend-note-${idx}`,
          title: n.title || n.topic || 'Saved Agent Note',
          date: n.date || 'Today',
          timestamp: Date.now() - idx * 1000,
          tags: Array.isArray(n.tags) ? n.tags : ['LangGraph', 'Vault'],
          snippet: String(n.content || n.note || n.text || '').slice(0, 145),
          content: String(n.content || n.note || n.text || JSON.stringify(n, null, 2)),
          source: 'FastAPI Backend',
        }));
        setNotes(mapped);
      }
    } catch {
      // Keep local notes if backend notes aren't available
    }
  }, []);

  useEffect(() => {
    syncBackendNotes();
  }, [syncBackendNotes]);

  const executePrompt = useCallback(
    async (
      promptText: string,
      options?: { forcedTool?: ToolId | 'all'; forceChallenge?: boolean },
    ) => {
      const cleaned = promptText.trim();
      if (!cleaned || isExecuting) return;

      setActiveView('dashboard');
      setPromptInput('');
      setIsExecuting(true);

      const currentRun = ++runTokenRef.current;
      const nowTime = new Intl.DateTimeFormat('en-US', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: true,
      }).format(new Date());

      const userMsg: ChatMessage = {
        id: `msg-user-${Date.now()}`,
        role: 'user',
        content: cleaned,
        timestamp: nowTime,
        isChallenge: Boolean(options?.forceChallenge),
      };

      const assistantMsgId = `msg-ai-${Date.now() + 1}`;

      const initialAssistantMsg: ChatMessage = {
        id: assistantMsgId,
        role: 'assistant',
        content: '',
        timestamp: nowTime,
        isChallenge: Boolean(options?.forceChallenge),
        routerDecision: 'Calling Live LangGraph Agent (FastAPI)...',
        modelLabel: 'Groq · Live Backend',
        traceSteps: [
          {
            id: 'step-live',
            toolId: (options?.forcedTool && options.forcedTool !== 'all'
              ? options.forcedTool
              : 'tavily_search') as ToolId,
            title: 'Executing LangGraph Agent Graph',
            subtitle: 'POST http://127.0.0.1:8000/api/chat',
            status: 'running',
            latencyMs: 0,
            inputSummary: cleaned,
            outputSummary: 'Waiting for Groq & tools response...',
          } as any,
        ],
        isStreaming: true,
      };

      setMessages((prev) => [...prev, userMsg, initialAssistantMsg]);

      const startTime = performance.now();

      try {
        const res = await fetch(`${API_BASE}/api/chat`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ message: cleaned }),
        });

        if (!res.ok) {
          throw new Error(`Backend error: HTTP ${res.status}`);
        }

        const data: {
          answer: string;
          tools_used?: Array<{ name: string; args?: Record<string, any> }>;
        } = await res.json();

        if (runTokenRef.current !== currentRun) return;

        const elapsedMs = Math.round(performance.now() - startTime);
        const toolsUsed = data.tools_used ?? [];
        const executedToolIds = toolsUsed.map((t) => t.name as ToolId);

        const realTraceSteps =
          toolsUsed.length > 0
            ? toolsUsed.map((tc, idx) => ({
                id: `tool-${idx}-${Date.now()}`,
                toolId: tc.name as ToolId,
                title: `Executed ${tc.name}`,
                subtitle: 'LangGraph Tool Node',
                status: 'completed' as const,
                latencyMs: Math.round(elapsedMs / toolsUsed.length),
                inputSummary: JSON.stringify(tc.args ?? {}),
                outputSummary: 'Completed via FastAPI backend',
              }))
            : [
                {
                  id: `llm-${Date.now()}`,
                  toolId: 'tavily_search' as ToolId,
                  title: 'Direct LLM Synthesis',
                  subtitle: 'No external tool needed',
                  status: 'completed' as const,
                  latencyMs: elapsedMs,
                  inputSummary: cleaned,
                  outputSummary: 'Responded directly from model',
                },
              ];

        setLastUsedTools(Array.from(new Set(executedToolIds)));
        setActiveToolId(null);

        syncBackendNotes();

        setMessages((prev) =>
          prev.map((m) =>
            m.id === assistantMsgId
              ? {
                  ...m,
                  isStreaming: false,
                  totalLatencyMs: elapsedMs,
                  routerDecision:
                    toolsUsed.length > 0
                      ? `Live LangGraph · ${toolsUsed.length} tool(s) called`
                      : 'Live LangGraph · Direct Answer',
                  traceSteps: realTraceSteps as any,
                  response: {
                    title: 'FinAgent Live Response',
                    summary: data.answer || 'No response text returned from agent.',
                  } as any,
                }
              : m,
          ),
        );
      } catch (err: any) {
        if (runTokenRef.current !== currentRun) return;
        const elapsedMs = Math.round(performance.now() - startTime);
        setMessages((prev) =>
          prev.map((m) =>
            m.id === assistantMsgId
              ? {
                  ...m,
                  isStreaming: false,
                  totalLatencyMs: elapsedMs,
                  routerDecision: 'Connection Error',
                  traceSteps: [
                    {
                      id: `err-${Date.now()}`,
                      toolId: 'tavily_search' as ToolId,
                      title: 'Failed to reach FastAPI Backend',
                      subtitle: API_BASE,
                      status: 'completed',
                      latencyMs: elapsedMs,
                      inputSummary: cleaned,
                      outputSummary: err?.message || 'Unknown error',
                    } as any,
                  ],
                  response: {
                    title: 'Backend Connection Failed',
                    summary: `Backend se connect nahi ho saka (${err?.message}). Check karein ke VS Code terminal mein "python -m uvicorn server:app --reload --port 8000" chal raha hai.`,
                  } as any,
                }
              : m,
          ),
        );
      } finally {
        if (runTokenRef.current === currentRun) {
          setIsExecuting(false);
          setActiveToolId(null);
        }
      }
    },
    [isExecuting, syncBackendNotes],
  );

  const handleRunChallenge = useCallback(() => {
    const preset = HERO_PROMPT_PRESETS.find((p) => p.isChallenge) ?? HERO_PROMPT_PRESETS[0];
    executePrompt(preset.prompt, { forceChallenge: true });
  }, [executePrompt]);

  const handleSelectPreset = useCallback(
    (preset: PromptPreset) => {
      executePrompt(preset.prompt, { forceChallenge: preset.isChallenge });
    },
    [executePrompt],
  );

  const handleSelectTool = useCallback(
    (tool: ToolDefinition) => {
      executePrompt(tool.samplePrompt, { forcedTool: tool.id });
    },
    [executePrompt],
  );

  const handleSaveNote = useCallback(
    (payload: { id?: string; title: string; content: string; tags: string[] }) => {
      const dateLabel = new Intl.DateTimeFormat('en-US', {
        month: 'short',
        day: '2-digit',
        year: 'numeric',
      }).format(new Date());

      const snippet = payload.content.replace(/\s+/g, ' ').trim().slice(0, 145);

      if (payload.id) {
        setNotes((prev) =>
          prev.map((n) =>
            n.id === payload.id
              ? { ...n, title: payload.title, content: payload.content, tags: payload.tags, snippet }
              : n,
          ),
        );
        showToast('Note updated in Vault');
      } else {
        const newNote: NoteItem = {
          id: `note-manual-${Date.now()}`,
          title: payload.title,
          date: dateLabel,
          timestamp: Date.now(),
          tags: payload.tags,
          snippet,
          content: payload.content,
          source: 'Manual Entry',
        };
        setNotes((prev) => [newNote, ...prev]);
        setHighlightedNoteId(newNote.id);
        showToast('New note saved to Vault', newNote.id);
        window.setTimeout(() => {
          setHighlightedNoteId((curr) => (curr === newNote.id ? null : curr));
        }, 5000);
      }
    },
    [showToast],
  );

  const handleDeleteNote = useCallback(
    (noteId: string) => {
      setNotes((prev) => prev.filter((n) => n.id !== noteId));
      showToast('Note removed from Vault');
    },
    [showToast],
  );

  const handleOpenNoteById = useCallback(
    (noteId: string) => {
      const match = notes.find((n) => n.id === noteId);
      if (match) {
        setSelectedNote(match);
        setNoteModalMode('view');
      } else {
        showToast('That note is no longer in the Vault.');
      }
    },
    [notes, showToast],
  );

  const handleClearChat = useCallback(() => {
    runTokenRef.current += 1;
    setMessages([]);
    setIsExecuting(false);
    setActiveToolId(null);
    setToolFilter('all');
  }, []);

  const totalAgentRuns = messages.filter((m) => m.role === 'assistant').length;

  return (
    <div className="ambient-canvas dot-grid-bg relative min-h-screen w-full text-[#F4F4F5]">
      <Header
        activeView={activeView}
        onChangeView={setActiveView}
        onRunChallenge={handleRunChallenge}
        isExecuting={isExecuting}
        activeToolId={activeToolId}
      />

      {toast && (
        <div
          className="animate-fade-slide-up fixed right-5 top-20 z-40 flex max-w-sm items-center gap-3 rounded-xl border border-[#10B981]/35 bg-[#0B0F19]/95 px-4 py-3 text-xs text-zinc-100 shadow-2xl backdrop-blur-xl"
          role="status"
          aria-live="polite"
        >
          <BookmarkCheck className="h-4 w-4 shrink-0 text-[#10B981]" />
          <span className="min-w-0 flex-1 truncate">{toast.message}</span>
          {toast.noteId && (
            <button
              type="button"
              onClick={() => {
                handleOpenNoteById(toast.noteId!);
                setToast(null);
              }}
              className="font-mono text-[11px] font-semibold text-[#10B981] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
            >
              View
            </button>
          )}
        </div>
      )}

      <main className="mx-auto max-w-[1480px] px-3 pb-36 pt-4 sm:px-5 sm:pt-5">
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 items-start">
          <aside className="flex flex-col gap-4 lg:col-span-3 lg:sticky lg:top-[84px]">
            <ToolsMatrixCard
              activeToolId={activeToolId}
              lastUsedTools={lastUsedTools}
              onSelectTool={handleSelectTool}
            />
            <NotesVaultCard
              notes={notes}
              highlightedNoteId={highlightedNoteId}
              onSelectNote={(note) => {
                setSelectedNote(note);
                setNoteModalMode('view');
              }}
              onDeleteNote={handleDeleteNote}
              onCreateNote={() => {
                setSelectedNote(null);
                setNoteModalMode('create');
              }}
            />
          </aside>

          <section
            className={`min-w-0 space-y-4 ${
              activeView === 'overview' ? 'lg:col-span-9' : 'lg:col-span-6'
            }`}
          >
            {activeView === 'overview' ? (
              <AgentOverview
                onRunChallenge={handleRunChallenge}
                onSelectTool={handleSelectTool}
                totalRuns={totalAgentRuns}
                notesCount={notes.length}
              />
            ) : messages.length === 0 ? (
              <HeroBento onSelectPreset={handleSelectPreset} />
            ) : (
              <div className="space-y-4">
                {messages.map((msg) => {
                  if (msg.role === 'user') {
                    return (
                      <div
                        key={msg.id}
                        className="animate-fade-slide-up flex items-start justify-end gap-2.5"
                      >
                        <div className="max-w-[88%] rounded-2xl rounded-tr-md border border-[#6366F1]/30 bg-gradient-to-br from-[#6366F1]/22 to-[#111827]/90 px-4 py-3 text-[13.5px] leading-relaxed text-white shadow-sm">
                          <div className="mb-1 flex items-center gap-2 text-[10.5px] font-mono text-indigo-200/80">
                            {msg.isChallenge && (
                              <span className="inline-flex items-center gap-1 text-[#10B981]">
                                <Zap className="h-3 w-3" />
                                Challenge Scenario
                              </span>
                            )}
                            <span>{msg.timestamp}</span>
                          </div>
                          <p>{msg.content}</p>
                        </div>
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-[#111827] text-zinc-300">
                          <User className="h-4 w-4" />
                        </div>
                      </div>
                    );
                  }

                  return (
                    <article
                      key={msg.id}
                      className="animate-fade-slide-up bento-card rounded-2xl p-4 sm:p-5 space-y-4"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.06] pb-3">
                        <div className="flex items-center gap-2.5">
                          <FinAgentLogo />
                          <div>
                            <p className="text-xs font-semibold text-white">FinAgent AI</p>
                            <p className="font-mono text-[10.5px] text-zinc-400">
                              {msg.modelLabel ?? 'Groq · Live Backend'} · {msg.timestamp}
                            </p>
                          </div>
                        </div>

                        {!msg.isStreaming && (
                          <span className="inline-flex items-center gap-1 font-mono text-[11px] font-medium text-[#10B981]">
                            <Sparkles className="h-3.5 w-3.5" />
                            Live Backend
                          </span>
                        )}
                      </div>

                      {msg.traceSteps && msg.traceSteps.length > 0 && (
                        <ExecutionTraceAccordion
                          steps={msg.traceSteps}
                          routerDecision={msg.routerDecision}
                          totalLatencyMs={msg.totalLatencyMs}
                          isStreaming={msg.isStreaming}
                          defaultOpen={true}
                        />
                      )}

                      {msg.isStreaming ? (
                        <div className="flex items-center gap-2.5 rounded-xl border border-white/[0.06] bg-[#09090B]/55 px-4 py-4 text-xs text-zinc-400">
                          <Loader2 className="h-4 w-4 animate-spin text-[#6366F1]" />
                          <span className="font-mono">
                            Running live LangGraph agent on http://127.0.0.1:8000...
                          </span>
                        </div>
                      ) : msg.response ? (
                        <div className="space-y-2 rounded-xl border border-white/[0.08] bg-[#09090B]/60 p-4">
                          <h3 className="text-sm font-semibold text-white">
                            {(msg.response as any).title || 'FinAgent Live Response'}
                          </h3>
                          <p className="whitespace-pre-wrap text-[13.5px] leading-relaxed text-zinc-200">
                            {(msg.response as any).summary}
                          </p>
                        </div>
                      ) : null}
                    </article>
                  );
                })}
                <div ref={chatEndRef} className="h-4" />
              </div>
            )}
          </section>

          {activeView === 'dashboard' && (
            <aside className="flex flex-col gap-4 lg:col-span-3 lg:sticky lg:top-[84px]">
              <CompoundWidget
                params={calcParams}
                onChangeParams={setCalcParams}
                onExpand={() => setCalcModalOpen(true)}
                onAskAgent={(prompt) => executePrompt(prompt, { forcedTool: 'compound_interest' })}
              />
              <MarketClockMini
                onCheckFullClock={() =>
                  executePrompt('Check current Date & Time in UTC and Asia/Karachi (PKT).', {
                    forcedTool: 'get_current_datetime',
                  })
                }
              />
            </aside>
          )}
        </div>
      </main>

      <FloatingPromptDock
        value={promptInput}
        onChange={setPromptInput}
        onSubmit={(prompt, filter) => executePrompt(prompt, { forcedTool: filter })}
        activeFilter={toolFilter}
        onChangeFilter={setToolFilter}
        isExecuting={isExecuting}
        hasMessages={messages.length > 0}
        onClearChat={handleClearChat}
      />

      <NoteModal
        note={selectedNote}
        mode={noteModalMode}
        onClose={() => {
          setNoteModalMode(null);
          setSelectedNote(null);
        }}
        onSave={handleSaveNote}
        onDelete={handleDeleteNote}
      />

      {calcModalOpen && (
        <CompoundWidget
          params={calcParams}
          onChangeParams={setCalcParams}
          isModal={true}
          onCloseModal={() => setCalcModalOpen(false)}
          onAskAgent={(prompt) => executePrompt(prompt, { forcedTool: 'compound_interest' })}
        />
      )}
    </div>
  );
}