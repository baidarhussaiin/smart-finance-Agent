import { Check, Copy, Save, Trash2, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { NoteItem } from '../types/finagent';

interface NoteModalProps {
  note: NoteItem | null;
  mode: 'view' | 'create' | null;
  onClose: () => void;
  onSave: (note: { id?: string; title: string; content: string; tags: string[] }) => void;
  onDelete: (noteId: string) => void;
}

export function NoteModal({ note, mode, onClose, onSave, onDelete }: NoteModalProps) {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [tagsInput, setTagsInput] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (mode === 'create') {
      setTitle('');
      setContent('');
      setTagsInput('Finance, Research');
    } else if (note) {
      setTitle(note.title);
      setContent(note.content);
      setTagsInput(note.tags.join(', '));
    }
    setCopied(false);
  }, [note, mode]);

  if (!mode) return null;

  const isCreate = mode === 'create';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) return;
    const tags = tagsInput
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean)
      .slice(0, 4);
    onSave({
      id: isCreate ? undefined : note?.id,
      title: title.trim(),
      content: content.trim(),
      tags: tags.length ? tags : ['Vault'],
    });
    onClose();
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(`${title}\n\n${content}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard API may be unavailable in restricted contexts
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="note-modal-title"
      onClick={onClose}
    >
      <div
        className="animate-fade-slide-up flex max-h-[88vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-white/[0.12] bg-[#0B0F19] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top bar */}
        <div className="flex items-center justify-between gap-4 border-b border-white/[0.08] px-5 py-4">
          <div className="min-w-0">
            <h2 id="note-modal-title" className="text-base font-semibold text-white truncate">
              {isCreate ? 'Create Vault Note' : 'Smart Note Preview'}
            </h2>
            {!isCreate && note && (
              <p className="mt-0.5 font-mono text-[11px] text-zinc-400">
                {note.date} · {note.source ?? 'Smart Notes Vault'}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-lg p-1.5 text-zinc-400 transition-colors hover:bg-white/[0.06] hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="flex flex-1 flex-col overflow-hidden">
          <div className="bento-scroll flex-1 space-y-4 overflow-y-auto p-5">
            <div>
              <label htmlFor="note-title-input" className="mb-1.5 block text-xs font-medium text-zinc-400">
                Title
              </label>
              <input
                id="note-title-input"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
                placeholder="e.g., Q1 2027 Portfolio Allocation Brief"
                className="w-full rounded-xl border border-white/[0.09] bg-[#111827] px-3.5 py-2.5 text-sm font-medium text-white placeholder-zinc-500 outline-none focus:border-[#6366F1]"
              />
            </div>

            <div>
              <label htmlFor="note-tags-input" className="mb-1.5 block text-xs font-medium text-zinc-400">
                Tags (comma separated)
              </label>
              <input
                id="note-tags-input"
                type="text"
                value={tagsInput}
                onChange={(e) => setTagsInput(e.target.value)}
                placeholder="Inflation, Macro, Strategy"
                className="w-full rounded-xl border border-white/[0.09] bg-[#111827] px-3.5 py-2 font-mono text-xs text-zinc-200 placeholder-zinc-500 outline-none focus:border-[#6366F1]"
              />
            </div>

            <div>
              <label htmlFor="note-content-input" className="mb-1.5 block text-xs font-medium text-zinc-400">
                Content
              </label>
              <textarea
                id="note-content-input"
                value={content}
                onChange={(e) => setContent(e.target.value)}
                required
                rows={11}
                placeholder="Write research notes, key takeaways, or verified calculations..."
                className="w-full resize-none rounded-xl border border-white/[0.09] bg-[#111827] p-3.5 font-mono text-xs leading-relaxed text-zinc-200 placeholder-zinc-500 outline-none focus:border-[#6366F1]"
              />
            </div>
          </div>

          {/* Footer actions */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.08] bg-[#09090B]/60 px-5 py-3.5">
            <div className="flex items-center gap-2">
              {!isCreate && note && (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      onDelete(note.id);
                      onClose();
                    }}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-red-500/25 bg-red-500/10 px-3 py-2 text-xs font-medium text-red-300 transition-colors hover:bg-red-500/20 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete
                  </button>
                  <button
                    type="button"
                    onClick={handleCopy}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-white/[0.1] bg-white/[0.04] px-3 py-2 text-xs font-medium text-zinc-200 transition-colors hover:bg-white/[0.08] cursor-pointer"
                  >
                    {copied ? <Check className="h-3.5 w-3.5 text-[#10B981]" /> : <Copy className="h-3.5 w-3.5" />}
                    {copied ? 'Copied' : 'Copy'}
                  </button>
                </>
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl px-3.5 py-2 text-xs font-medium text-zinc-400 hover:text-white cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#10B981] px-4 py-2 text-xs font-semibold text-[#04130D] transition-opacity hover:opacity-90 cursor-pointer"
              >
                <Save className="h-3.5 w-3.5" />
                {isCreate ? 'Save to Vault' : 'Save Changes'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
