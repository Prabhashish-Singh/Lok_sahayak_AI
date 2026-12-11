import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';
import Icon from './Icon';
import { useLanguage } from '../i18n/LanguageContext';

export const DEFAULT_PROFILE = {
  age: 20,
  state: 'Punjab',
  annualIncome: 180000,
  category: 'General',
  occupation: 'Student',
};

const INDIAN_STATES = [
  'Punjab',
  'Haryana',
  'Himachal Pradesh',
  'Chandigarh',
  'Delhi',
  'Rajasthan',
  'Uttar Pradesh',
  'Maharashtra',
  'Karnataka',
  'Other',
];

export default function ProfileDrawer({ isOpen, onClose, profile, onSaveProfile }) {
  const { t } = useLanguage();
  const [form, setForm] = useState(profile);

  useEffect(() => {
    setForm(profile);
  }, [profile, isOpen]);

  const handleSubmit = (e) => {
    e.preventDefault();
    onSaveProfile({
      ...form,
      age: Number(form.age) || 20,
      annualIncome: Number(form.annualIncome) || 0,
    });
    toast.success(t.profile.savedToast);
    onClose();
  };

  const handleReset = () => {
    setForm(DEFAULT_PROFILE);
    onSaveProfile(DEFAULT_PROFILE);
    toast.info(t.profile.resetToast);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-40 bg-[#24160c]/45 backdrop-blur-xs"
          />

          <motion.aside
            initial={{ y: '100%', opacity: 0.9 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: '100%', opacity: 0.9 }}
            transition={{ type: 'spring', stiffness: 360, damping: 34 }}
            className="fixed inset-x-0 bottom-0 sm:inset-x-auto sm:right-0 sm:top-0 sm:bottom-0 z-50 w-full sm:max-w-md max-h-[88dvh] sm:max-h-none rounded-t-3xl sm:rounded-none bg-white border-t sm:border-t-0 sm:border-l border-line shadow-2xl flex flex-col overflow-hidden"
          >
            <div className="sm:hidden flex justify-center pt-2.5 pb-1 bg-paper">
              <span className="w-10 h-1 rounded-full bg-[#d8cfc4]" />
            </div>

            <div className="px-5 py-3.5 sm:py-4 border-b border-line flex items-start justify-between gap-3 bg-paper">
              <div>
                <h2 className="text-base font-extrabold text-ink leading-relaxed">
                  {t.profile.title}
                </h2>
                <p className="text-xs text-muted mt-0.5 leading-relaxed">
                  {t.profile.subtitle}
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="grid size-11 shrink-0 place-items-center rounded-lg bg-white border border-line hover:bg-[#f9e6d5]"
                aria-label="Close"
              >
                <Icon name="close" size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-5 pb-safe space-y-4">
              <div>
                <label className="block text-xs font-bold text-ink mb-1.5 leading-relaxed">
                  {t.profile.age}
                </label>
                <input
                  type="number"
                  min={1}
                  max={120}
                  value={form.age}
                  onChange={(e) => setForm({ ...form, age: e.target.value })}
                  className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-line bg-paper/60 text-sm text-ink focus:outline-none focus:border-accent"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-ink mb-1.5 leading-relaxed">
                  {t.profile.state}
                </label>
                <select
                  value={form.state}
                  onChange={(e) => setForm({ ...form, state: e.target.value })}
                  className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-line bg-paper/60 text-sm text-ink focus:outline-none focus:border-accent"
                >
                  {INDIAN_STATES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-ink mb-1.5 leading-relaxed">
                  {t.profile.annualIncome}
                </label>
                <input
                  type="number"
                  min={0}
                  step={5000}
                  value={form.annualIncome}
                  onChange={(e) => setForm({ ...form, annualIncome: e.target.value })}
                  className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-line bg-paper/60 text-sm text-ink focus:outline-none focus:border-accent"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-ink mb-1.5 leading-relaxed">
                  {t.profile.category}
                </label>
                <select
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-line bg-paper/60 text-sm text-ink focus:outline-none focus:border-accent"
                >
                  {t.profile.categories.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-ink mb-1.5 leading-relaxed">
                  {t.profile.occupation}
                </label>
                <select
                  value={form.occupation}
                  onChange={(e) => setForm({ ...form, occupation: e.target.value })}
                  className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-line bg-paper/60 text-sm text-ink focus:outline-none focus:border-accent leading-relaxed"
                >
                  {t.profile.occupations.map((occ) => (
                    <option key={occ} value={occ}>
                      {occ}
                    </option>
                  ))}
                </select>
              </div>

              <div className="pt-3 flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={handleReset}
                  className="min-h-[44px] px-4 py-2.5 rounded-xl border border-line text-xs font-bold text-muted hover:bg-paper transition-colors leading-relaxed"
                >
                  {t.profile.reset}
                </button>
                <button
                  type="submit"
                  className="min-h-[44px] flex-1 px-5 py-2.5 rounded-xl bg-accent hover:bg-accent-hover text-white text-sm font-extrabold shadow-xs transition-colors leading-relaxed"
                >
                  {t.profile.save}
                </button>
              </div>
            </form>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
