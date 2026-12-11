import { useState } from 'react';
import { toast } from 'sonner';
import Icon from './Icon';
import { useLanguage } from '../i18n/LanguageContext';

const DOMAIN_ACCENT = {
  education: {
    topBar: 'bg-[#2e508c]',
    pill: 'bg-[#e8eef9] text-[#2e508c]',
    progress: 'bg-[#2e508c]',
  },
  rural: {
    topBar: 'bg-[#326348]',
    pill: 'bg-[#e5f0e6] text-[#326348]',
    progress: 'bg-[#326348]',
  },
  law: {
    topBar: 'bg-[#704593]',
    pill: 'bg-[#f0e9f8] text-[#704593]',
    progress: 'bg-[#704593]',
  },
};

const STATUS_CONFIG = {
  eligible: 'bg-[#e5f0e6] text-[#326348]',
  partial: 'bg-[#fcf0df] text-[#893c19]',
  ineligible: 'bg-rose-50 text-rose-800',
};

export default function SchemeCard({ scheme }) {
  const { language, t } = useLanguage();
  const [cardLang, setCardLang] = useState(null);
  const effectiveLang = cardLang || language;
  const [checkedDocs, setCheckedDocs] = useState({});

  const accent = DOMAIN_ACCENT[scheme.domain] || DOMAIN_ACCENT.education;
  const statusClass = STATUS_CONFIG[scheme.eligibility_status] || STATUS_CONFIG.partial;

  const docs = Array.isArray(scheme.documents) ? scheme.documents : [];
  const readyCount = docs.filter((_, idx) => checkedDocs[idx]).length;
  const progressPct = docs.length > 0 ? Math.round((readyCount / docs.length) * 100) : 0;

  const title = effectiveLang === 'pa' ? scheme.name_pa : scheme.name_en;
  const secondaryTitle = effectiveLang === 'pa' ? scheme.name_en : scheme.name_pa;
  const reason = effectiveLang === 'pa' ? scheme.reason_pa : scheme.reason_en;
  const benefits = effectiveLang === 'pa' ? scheme.benefits_pa : scheme.benefits_en;

  const toggleDoc = (idx) => {
    setCheckedDocs((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  const buildShareText = () => {
    return `*${scheme.name_en}* (${scheme.name_pa})\nStatus: ${scheme.eligibility_status.toUpperCase()}\nBenefits: ${benefits}\nDocuments: ${docs.join(', ')}\nPortal: ${scheme.official_link || 'https://www.myscheme.gov.in'}`;
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(buildShareText());
      toast.success(t.scheme.copiedToast);
    } catch {
      toast.error('Clipboard permission denied');
    }
  };

  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(buildShareText())}`;

  return (
    <article className="rounded-[18px] bg-white border border-line shadow-card overflow-hidden">
      <div className={`h-1.5 w-full ${accent.topBar}`} />

      <div className="p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold capitalize leading-relaxed ${accent.pill}`}>
              <Icon name={scheme.domain} size={13} />
              {t.domains[scheme.domain] || scheme.domain}
            </span>
            <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold leading-relaxed ${statusClass}`}>
              {t.scheme.status[scheme.eligibility_status] || scheme.eligibility_status}
            </span>
          </div>

          <button
            type="button"
            onClick={() =>
              setCardLang((prev) =>
                prev === 'pa' ? 'en' : prev === 'en' ? 'pa' : effectiveLang === 'pa' ? 'en' : 'pa'
              )
            }
            className="min-h-[36px] inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-line bg-paper hover:bg-[#f4eee7] text-[11px] font-bold text-ink transition-colors leading-relaxed"
          >
            <Icon name="swap" size={13} className="text-accent" />
            <span>{effectiveLang === 'pa' ? 'English' : 'ਪੰਜਾਬੀ'}</span>
          </button>
        </div>

        <div className="space-y-1">
          <h3 className="text-base sm:text-lg font-extrabold text-ink leading-relaxed">
            {title}
          </h3>
          {secondaryTitle && (
            <p className="text-xs font-semibold text-muted leading-relaxed">
              {secondaryTitle}
            </p>
          )}
          {reason && (
            <p className="text-xs sm:text-sm text-[#59493e] pt-1 leading-relaxed">
              {reason}
            </p>
          )}
        </div>

        <div className="p-3.5 rounded-xl bg-paper border border-line">
          <p className="text-[11px] font-extrabold uppercase tracking-wider text-muted mb-1 leading-relaxed">
            {t.scheme.benefitsLabel}
          </p>
          <p className="text-xs sm:text-sm text-ink leading-relaxed">
            {benefits}
          </p>
        </div>

        {docs.length > 0 && (
          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-extrabold text-ink leading-relaxed">
                {t.scheme.docsLabel}
              </p>
              <span className="text-xs font-bold text-muted tabular-nums leading-relaxed">
                {readyCount}/{docs.length} {t.scheme.docsReady}
              </span>
            </div>

            <div className="h-1.5 w-full rounded-full bg-[#efe8de] overflow-hidden">
              <div
                className={`h-full transition-all duration-300 ${accent.progress}`}
                style={{ width: `${progressPct}%` }}
              />
            </div>

            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
              {docs.map((doc, idx) => {
                const checked = !!checkedDocs[idx];
                return (
                  <li key={idx}>
                    <label
                      className={`min-h-[44px] flex items-center gap-2.5 px-3 py-2 rounded-xl border cursor-pointer transition-colors ${
                        checked
                          ? 'bg-[#e5f0e6]/70 border-[#326348]/30 text-ink'
                          : 'bg-white border-line hover:bg-paper text-ink'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleDoc(idx)}
                        className="sr-only"
                      />
                      <span
                        className={`w-4 h-4 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
                          checked
                            ? 'bg-[#326348] border-[#326348] text-white'
                            : 'border-[#c8bfb4] bg-white'
                        }`}
                      >
                        {checked && <Icon name="check" size={12} />}
                      </span>
                      <span className={`text-xs leading-relaxed ${checked ? 'line-through text-muted' : ''}`}>
                        {doc}
                      </span>
                    </label>
                  </li>
                );
              })}
            </ul>
          </div>
        )}

        <div className="pt-3 border-t border-line grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2">
          <a
            href={scheme.official_link || 'https://www.myscheme.gov.in'}
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[44px] inline-flex items-center justify-center gap-1.5 px-3 sm:px-4 py-2 rounded-xl bg-accent hover:bg-accent-hover text-white text-xs font-extrabold transition-colors leading-relaxed"
          >
            <span className="truncate">{t.scheme.officialPortal}</span>
            <Icon name="diagonal" size={14} />
          </a>

          <button
            type="button"
            onClick={handleCopy}
            className="min-h-[44px] inline-flex items-center justify-center gap-1.5 px-3 sm:px-4 py-2 rounded-xl border border-line bg-white hover:bg-paper text-ink text-xs font-extrabold transition-colors leading-relaxed"
          >
            <Icon name="copy" size={14} className="text-muted" />
            <span className="whitespace-nowrap">{t.scheme.copySummary}</span>
          </button>

          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="col-span-2 sm:col-span-1 sm:ml-auto min-h-[44px] inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl border border-[#326348]/25 bg-[#e5f0e6] hover:bg-[#d7e8d9] text-[#326348] text-xs font-extrabold transition-colors leading-relaxed"
          >
            <Icon name="share" size={15} />
            <span>{t.scheme.shareWhatsApp}</span>
          </a>
        </div>
      </div>
    </article>
  );
}
