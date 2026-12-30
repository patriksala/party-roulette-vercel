import React, { useRef, useState } from 'react';
import {
  ArrowLeft,
  Download,
  Pencil,
  Plus,
  Trash2,
  Upload,
} from 'lucide-react';
import { GameCard, IntensityLevel, Language, PlayableCategoryId } from '../types/game';
import { getT } from '../i18n/translations';
import { CATEGORIES, INTENSITY_META, PLAYABLE_CATEGORIES } from '../data/categories';

interface CustomCardsEditorProps {
  lang: Language;
  customCards: GameCard[];
  onSaveCard: (card: GameCard) => void;
  onDeleteCard: (id: string) => void;
  onImportCards: (cards: GameCard[]) => void;
  onBack: () => void;
}

export const CustomCardsEditor: React.FC<CustomCardsEditorProps> = ({
  lang,
  customCards,
  onSaveCard,
  onDeleteCard,
  onImportCards,
  onBack,
}) => {
  const t = getT(lang);
  const fileRef = useRef<HTMLInputElement>(null);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [category, setCategory] = useState<PlayableCategoryId>('classic');
  const [intensity, setIntensity] = useState<IntensityLevel>('party');
  const [sk, setSk] = useState('');
  const [en, setEn] = useState('');
  const [feedback, setFeedback] = useState('');

  const resetForm = () => {
    setEditingId(null);
    setSk('');
    setEn('');
    setCategory('classic');
    setIntensity('party');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanSk = sk.trim();
    const cleanEn = en.trim();
    if (!cleanSk || !cleanEn) {
      setFeedback(lang === 'sk' ? 'Vyplň text v slovenčine aj angličtine.' : 'Fill in both Slovak and English text.');
      return;
    }
    const card: GameCard = {
      id: editingId || `custom_${Date.now()}_${Math.floor(Math.random() * 999)}`,
      category,
      type: 'prompt',
      sk: cleanSk.slice(0, 340),
      en: cleanEn.slice(0, 340),
      intensity,
      minPlayers: 2,
      interactionType: 'flip',
      visibility: 'all',
      isCustom: true,
      enabled: true,
    };
    onSaveCard(card);
    setFeedback(lang === 'sk' ? 'Karta uložená!' : 'Card saved!');
    resetForm();
  };

  const handleEdit = (card: GameCard) => {
    setEditingId(card.id);
    setCategory(card.category);
    setIntensity(card.intensity);
    setSk(card.sk);
    setEn(card.en);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleExport = () => {
    const blob = new Blob([JSON.stringify(customCards, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'party-roulette-custom-cards.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      if (!Array.isArray(parsed)) throw new Error('Invalid');
      const valid: GameCard[] = parsed
        .filter((c) => c && typeof c.sk === 'string' && typeof c.en === 'string')
        .slice(0, 200)
        .map((c, idx) => ({
          id: typeof c.id === 'string' ? c.id.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64) || `imp_${Date.now()}_${idx}` : `imp_${Date.now()}_${idx}`,
          category: PLAYABLE_CATEGORIES.includes(c.category) ? c.category : 'classic',
          type: 'prompt',
          sk: String(c.sk).slice(0, 340),
          en: String(c.en).slice(0, 340),
          intensity: c.intensity in INTENSITY_META ? c.intensity : 'party',
          minPlayers: 2,
          interactionType: 'flip',
          visibility: 'all',
          isCustom: true,
          enabled: true,
        }));
      onImportCards(valid);
      setFeedback(lang === 'sk' ? `Importovaných kariet: ${valid.length}` : `Imported ${valid.length} cards`);
    } catch {
      setFeedback(t.errors.invalidJson);
    } finally {
      e.target.value = '';
    }
  };

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-5 px-4 pb-16 pt-4">
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3.5 text-sm font-semibold text-slate-200 hover:bg-white/10"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>{t.back}</span>
        </button>
        <h2 className="font-display text-xl font-bold text-white">{t.customCardsTitle}</h2>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-white/5 text-slate-200 hover:bg-white/10"
            title={t.importJson}
            aria-label={t.importJson}
          >
            <Upload className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={handleExport}
            disabled={customCards.length === 0}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-white/5 text-slate-200 hover:bg-white/10 disabled:opacity-40"
            title={t.exportJson}
            aria-label={t.exportJson}
          >
            <Download className="h-4 w-4" />
          </button>
          <input ref={fileRef} type="file" accept="application/json" className="hidden" onChange={handleImportFile} />
        </div>
      </div>

      {/* Editor Form */}
      <form onSubmit={handleSubmit} className="glass-panel-strong rounded-3xl p-5 space-y-4">
        <p className="text-xs text-slate-400">{t.playerPlaceholderHint}</p>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <label className="space-y-1.5 text-xs font-semibold text-slate-300">
            <span>{t.categories}</span>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as PlayableCategoryId)}
              className="w-full min-h-[44px] rounded-xl border border-white/15 bg-[#120924] px-3 text-sm text-white"
            >
              {CATEGORIES.filter((c) => c.id !== 'mixed').map((c) => (
                <option key={c.id} value={c.id}>
                  {lang === 'sk' ? c.nameSk : c.nameEn}
                </option>
              ))}
            </select>
          </label>

          <label className="space-y-1.5 text-xs font-semibold text-slate-300">
            <span>{t.intensity}</span>
            <select
              value={intensity}
              onChange={(e) => setIntensity(e.target.value as IntensityLevel)}
              className="w-full min-h-[44px] rounded-xl border border-white/15 bg-[#120924] px-3 text-sm text-white"
            >
              {Object.entries(INTENSITY_META).map(([id, meta]) => (
                <option key={id} value={id}>
                  {lang === 'sk' ? meta.nameSk : meta.nameEn}
                </option>
              ))}
            </select>
          </label>
        </div>

        <label className="block space-y-1.5">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-300">
            <span>{t.textSkLabel}</span>
          </div>
          <textarea
            value={sk}
            onChange={(e) => setSk(e.target.value)}
            rows={2}
            maxLength={340}
            className="w-full rounded-xl border border-white/15 bg-black/30 px-3.5 py-2.5 text-sm text-white placeholder-slate-500"
            placeholder="Napr. PLAYER_1, povedz najvtipnejšiu príhodu z leta."
          />
        </label>

        <label className="block space-y-1.5">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-300">
            <span>{t.textEnLabel}</span>
          </div>
          <textarea
            value={en}
            onChange={(e) => setEn(e.target.value)}
            rows={2}
            maxLength={340}
            className="w-full rounded-xl border border-white/15 bg-black/30 px-3.5 py-2.5 text-sm text-white placeholder-slate-500"
            placeholder="e.g. PLAYER_1, tell your funniest summer story."
          />
        </label>

        <div className="flex gap-2.5">
          <button type="submit" className="btn-neon inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-xl text-sm font-bold text-white">
            <Plus className="h-4 w-4" />
            <span>{editingId ? t.save : t.addCustomCard}</span>
          </button>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="min-h-[48px] rounded-xl border border-white/15 bg-white/5 px-4 text-sm font-semibold text-slate-200"
            >
              {t.cancel}
            </button>
          )}
        </div>
      </form>

      {feedback && <p role="status" className="text-sm font-medium text-emerald-300">{feedback}</p>}

      {/* List of custom cards */}
      <div className="space-y-2.5">
        {customCards.length === 0 ? (
          <div className="glass-panel rounded-2xl p-8 text-center text-sm text-slate-400">
            {t.noCustomCards}
          </div>
        ) : (
          customCards.map((c) => (
            <div key={c.id} className="glass-panel flex items-start justify-between gap-3 rounded-2xl p-4">
              <div className="min-w-0 flex-1 space-y-1">
                <p className="text-xs text-purple-300">
                  {lang === 'sk'
                    ? CATEGORIES.find((x) => x.id === c.category)?.nameSk
                    : CATEGORIES.find((x) => x.id === c.category)?.nameEn}
                  {' · '}
                  {lang === 'sk' ? INTENSITY_META[c.intensity].nameSk : INTENSITY_META[c.intensity].nameEn}
                </p>
                <p className="text-sm font-semibold text-white">{c.sk}</p>
                <p className="text-xs text-slate-400">{c.en}</p>
              </div>
              <div className="flex shrink-0 items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => onSaveCard({ ...c, enabled: c.enabled === false ? true : false })}
                  className={`min-h-[36px] rounded-lg border px-2.5 text-xs font-bold ${
                    c.enabled !== false
                      ? 'border-emerald-400/40 bg-emerald-500/15 text-emerald-200'
                      : 'border-white/10 bg-white/5 text-slate-400'
                  }`}
                >
                  {c.enabled !== false ? 'ON' : 'OFF'}
                </button>
                <button
                  type="button"
                  onClick={() => handleEdit(c)}
                  className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-slate-200 hover:bg-white/10"
                  aria-label={t.edit}
                >
                  <Pencil className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onDeleteCard(c.id)}
                  className="flex h-9 w-9 items-center justify-center rounded-lg border border-rose-500/20 bg-rose-500/10 text-rose-300 hover:bg-rose-500/20"
                  aria-label={t.delete}
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
