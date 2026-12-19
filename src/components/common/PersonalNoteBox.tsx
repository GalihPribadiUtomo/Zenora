import React, { useEffect, useState } from 'react';
import { StickyNote, Check } from 'lucide-react';
import { getPersonalNote, savePersonalNote } from '../../utils/notesService';
import { sound } from '../../utils/audio';

interface PersonalNoteBoxProps {
  itemKey: string;
  label?: string;
  placeholder?: string;
}

export const PersonalNoteBox: React.FC<PersonalNoteBoxProps> = ({
  itemKey,
  label = 'Catatan Belajar Pribadi (Mnemonik / Tips)',
  placeholder = 'Tulis trik hafalan atau catatan pribadimu di sini...',
}) => {
  const [note, setNote] = useState<string>(() => getPersonalNote(itemKey));
  const [savedFlag, setSavedFlag] = useState(false);

  useEffect(() => {
    setNote(getPersonalNote(itemKey));
    setSavedFlag(false);
  }, [itemKey]);

  const handleSave = () => {
    sound.playCorrect();
    savePersonalNote(itemKey, note);
    setSavedFlag(true);
    window.setTimeout(() => setSavedFlag(false), 1800);
  };

  return (
    <div className="p-4 rounded-2xl bg-[var(--surface-secondary)] border border-[var(--border)] space-y-2.5 text-left">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-bold text-[var(--text-primary)] flex items-center gap-1.5">
          <StickyNote className="w-3.5 h-3.5 text-[var(--accent)]" />
          <span>{label}</span>
        </span>
        {savedFlag && (
          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[var(--success)]">
            <Check className="w-3 h-3" />
            <span>Tersimpan</span>
          </span>
        )}
      </div>
      <textarea
        rows={2}
        value={note}
        onChange={(e) => setNote(e.target.value)}
        placeholder={placeholder}
        className="w-full p-2.5 rounded-xl bg-[var(--bg-input)] border border-[var(--border)] text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--accent)] resize-none"
      />
      <div className="flex justify-end">
        <button
          type="button"
          onClick={handleSave}
          className="px-3.5 py-1.5 rounded-full bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-[var(--primary-foreground)] text-xs font-bold cursor-pointer"
        >
          Simpan Catatan
        </button>
      </div>
    </div>
  );
};
