import { Plus, Search, Trash2, FileText, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import type { NoteItem } from '../types/finagent';

interface NotesVaultCardProps {
  notes: NoteItem[];
  highlightedNoteId: string | null;
  onSelectNote: (note: NoteItem) => void;
  onDeleteNote: (noteId: string) => void;
  onCreateNote: () => void;
}

export function NotesVaultCard({
  notes,
  highlightedNoteId,
  onSelectNote,
  onDeleteNote,
  onCreateNote,
}: NotesVaultCardProps) {
  const [query, setQuery] = useState('');

  const filteredNotes = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return notes;
    return notes.filter((n) => {
      const hay = `${n.title} ${n.snippet} ${n.content} ${n.date} ${n.tags.join(' ')}`.toLowerCase();
      return hay.includes(q);
    });
  }, [notes, query]);

  return (
    <section
      className="bento-card flex flex-1 flex-col rounded-2xl p-4 min-h-[280px]"
      aria-labelledby="notes-vault-heading"
    >
      {/* Header */}
      <div className="mb-3 flex items-center justify-between gap-2">
        <div className="min-w-0">
          <h2 id="notes-vault-heading" className="text-[13px] font-semibold tracking-tight text-white">
            Smart Notes Vault
          </h2>
          <p className="mt-0.5 font-mono text-[11px] text-zinc-400 tabular-nums">
            {notes.length} saved {notes.length === 1 ? 'record' : 'records'}
          </p>
        </div>

        <button
          type="button"
          onClick={onCreateNote}
          className="inline-flex items-center gap-1 rounded-lg border border-white/[0.1] bg-white/[0.04] px-2.5 py-1.5 text-[11px] font-medium text-zinc-200 transition-colors hover:border-[#10B981]/40 hover:bg-[#10B981]/10 hover:text-white cursor-pointer whitespace-nowrap shrink-0"
        >
          <Plus className="h-3.5 w-3.5" />
          New Note
        </button>
      </div>

      {/* Live Search Input */}
      <div className="relative mb-3">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-500" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search notes, topics, dates..."
          aria-label="Search saved notes"
          className="w-full rounded-xl border border-white/[0.08] bg-[#09090B]/70 py-2 pl-8 pr-8 text-xs text-zinc-100 placeholder-zinc-500 outline-none transition-colors focus:border-[#6366F1]/60"
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery('')}
            aria-label="Clear search"
            className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-0.5 text-zinc-500 hover:text-zinc-200 cursor-pointer"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      {/* Scrollable Notes List */}
      <div className="bento-scroll flex-1 space-y-2 overflow-y-auto pr-1 max-h-[380px]">
        {filteredNotes.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-white/[0.09] bg-[#09090B]/40 px-4 py-8 text-center">
            <FileText className="h-5 w-5 text-zinc-500" />
            <p className="mt-2 text-xs font-medium text-zinc-300">
              {query ? 'No matching notes' : 'Vault is empty'}
            </p>
            <p className="mt-1 text-[11px] text-zinc-500">
              {query
                ? 'Try a different keyword like "Inflation" or "2026".'
                : 'Run the Challenge Scenario to save a brief automatically.'}
            </p>
          </div>
        ) : (
          filteredNotes.map((note) => {
            const isHighlighted = highlightedNoteId === note.id;
            return (
              <div
                key={note.id}
                role="button"
                tabIndex={0}
                onClick={() => onSelectNote(note)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelectNote(note);
                  }
                }}
                className={`group relative rounded-xl border p-3 transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#10B981] ${
                  isHighlighted
                    ? 'border-[#10B981]/60 bg-[#10B981]/[0.09] shadow-[0_0_20px_rgba(16,185,129,0.18)]'
                    : 'border-white/[0.07] bg-[#0B0F19]/65 hover:border-white/20 hover:bg-[#151F32]/70'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5 text-[10.5px] font-mono text-zinc-400">
                      <span className="truncate">{note.date}</span>
                      {isHighlighted && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="text-[#10B981] font-medium">New</span>
                        </>
                      )}
                    </div>
                    <h3 className="mt-1 line-clamp-2 text-xs font-semibold leading-snug text-zinc-100 group-hover:text-white">
                      {note.title}
                    </h3>
                  </div>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onDeleteNote(note.id);
                    }}
                    aria-label={`Delete note ${note.title}`}
                    className="rounded-lg p-1.5 text-zinc-500 opacity-75 transition-colors hover:bg-red-500/15 hover:text-red-400 hover:opacity-100 cursor-pointer shrink-0"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>

                <p className="mt-1.5 line-clamp-2 text-[11px] leading-relaxed text-zinc-400">
                  {note.snippet}
                </p>

                {note.tags.length > 0 && (
                  <div className="mt-2 flex items-center gap-1.5 text-[10px] text-zinc-500 truncate">
                    {note.tags.slice(0, 3).map((tag, i) => (
                      <span key={tag} className="inline-flex items-center gap-1.5">
                        {i > 0 && <span aria-hidden="true">·</span>}
                        <span>{tag}</span>
                      </span>
                    ))}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </section>
  );
}
