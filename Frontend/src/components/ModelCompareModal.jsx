import { motion, AnimatePresence } from 'framer-motion';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import Icon from './Icon';
import { useLanguage } from '../i18n/LanguageContext';

export default function ModelCompareModal({ isOpen, baseReply, tunedReply, onClose }) {
  const { t } = useLanguage();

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

          <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4 pointer-events-none">
            <motion.section
              initial={{ y: 40, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 40, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 360, damping: 32 }}
              className="pointer-events-auto w-full sm:max-w-3xl max-h-[88dvh] rounded-t-3xl sm:rounded-[20px] border border-line bg-white shadow-2xl flex flex-col overflow-hidden"
            >
              <div className="sm:hidden flex justify-center pt-2.5 pb-1 bg-paper">
                <span className="w-10 h-1 rounded-full bg-[#d8cfc4]" />
              </div>

              <div className="px-4 sm:px-5 py-3.5 bg-paper border-b border-line flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <h4 className="text-sm sm:text-base font-extrabold text-ink truncate leading-relaxed">
                    {t.compare.title}
                  </h4>
                  <p className="text-xs text-muted truncate leading-relaxed">
                    {t.compare.subtitle}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  className="grid size-11 shrink-0 place-items-center rounded-lg bg-white border border-line hover:bg-[#f9e6d5]"
                  title={t.compare.close}
                  aria-label={t.compare.close}
                >
                  <Icon name="close" size={18} />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto pb-safe grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-line">
                <div className="p-4 sm:p-5 bg-paper/50 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-extrabold text-ink leading-relaxed">
                      {t.compare.baseTitle}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#efe8de] text-muted leading-relaxed">
                      {t.compare.baseTag}
                    </span>
                  </div>
                  <div className="text-xs sm:text-sm text-muted markdown-body leading-relaxed">
                    <ReactMarkdown remarkPlugins={[remarkGfm]}>
                      {baseReply || 'No base model output available for this query.'}
                    </ReactMarkdown>
                  </div>
                </div>

                <div className="p-4 sm:p-5 bg-white space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-extrabold text-[#326348] leading-relaxed">
                      {t.compare.tunedTitle}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#e5f0e6] text-[#326348] leading-relaxed">
                      {t.compare.tunedTag}
                    </span>
                  </div>
                  <div className="text-xs sm:text-sm text-ink markdown-body leading-relaxed">
                    <ReactMarkdown remarkPlugins={[remarkGfm]}>
                      {tunedReply || ''}
                    </ReactMarkdown>
                  </div>
                </div>
              </div>
            </motion.section>
          </div>
        </>
      )}
    </AnimatePresence>
  );
}
