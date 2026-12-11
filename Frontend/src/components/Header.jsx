import Icon from './Icon';
import { useLanguage } from '../i18n/LanguageContext';

export default function Header({
  inChat,
  onGoHome,
  onGoChat,
  onOpenProfile,
  compareMode,
  onToggleCompare,
}) {
  const { language, setLanguage, t } = useLanguage();

  return (
    <header className="shrink-0 border-b border-line bg-white sticky top-0 z-30">
      <div
        className={`${
          inChat ? 'min-h-[69px] px-4 sm:px-6' : 'page-width min-h-[77px]'
        } flex flex-wrap items-center justify-between gap-x-3 gap-y-1 py-2`}
      >
        {/* Figma Brand */}
        <a
          href="#"
          onClick={(e) => {
            e.preventDefault();
            onGoHome();
          }}
          aria-label={language === 'pa' ? 'ਲੋਕ ਸਹਾਇਕ ਏਆਈ ਮੁੱਖ ਪੰਨਾ' : 'Lok Sahayak AI home'}
          className="flex min-h-11 items-center gap-3 rounded-lg"
        >
          <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-accent text-white">
            <Icon name="brand" size={26} />
          </span>
          <span>
            <span className="block text-[19px] font-extrabold leading-tight tracking-[-.045em] text-ink whitespace-nowrap">
              LOK SAHAYAK <span className="text-accent">AI</span>
            </span>
            <span className="block text-sm font-semibold text-muted leading-relaxed" lang="pa">
              ਲੋਕ ਸਹਾਇਕ ਏਆਈ
            </span>
          </span>
        </a>

        {/* Right Controls */}
        <div className="flex flex-wrap items-center gap-1.5 sm:gap-3">
          <button
            type="button"
            onClick={onOpenProfile}
            className="flex min-h-11 items-center gap-2 rounded-lg px-2 text-sm font-bold text-ink hover:bg-paper sm:px-3 transition-colors"
          >
            <Icon name="user" size={17} />
            <span className="hidden sm:inline">{t.header.myProfile}</span>
          </button>

          <button
            type="button"
            onClick={onToggleCompare}
            role="switch"
            aria-checked={compareMode}
            className={`flex min-h-11 items-center gap-2 rounded-lg px-2 text-sm font-bold sm:px-3 transition-colors ${
              compareMode ? 'bg-accent text-white' : 'text-ink hover:bg-paper'
            }`}
          >
            <Icon name="swap" size={17} />
            <span className="hidden sm:inline">{t.header.compareShort}</span>
          </button>

          {/* Language Switcher */}
          <div
            className="flex items-center gap-1 rounded-xl border border-line bg-paper px-1"
            role="group"
            aria-label={language === 'pa' ? 'ਭਾਸ਼ਾ' : 'Language'}
          >
            <span className="ml-1 hidden text-muted sm:inline-flex">
              <Icon name="globe" size={16} />
            </span>
            {['en', 'pa'].map((langOpt) => (
              <button
                key={langOpt}
                type="button"
                lang={langOpt}
                onClick={() => setLanguage(langOpt)}
                aria-pressed={language === langOpt}
                className={`min-h-11 rounded-lg px-2 text-sm font-extrabold sm:px-3 transition-colors leading-relaxed ${
                  language === langOpt
                    ? 'bg-white text-accent shadow-sm'
                    : 'text-muted hover:text-accent'
                }`}
              >
                {langOpt === 'en' ? 'English' : 'ਪੰਜਾਬੀ'}
              </button>
            ))}
          </div>

          {!inChat && (
            <button
              type="button"
              onClick={() => onGoChat()}
              className="hidden sm:inline-flex min-h-11 items-center gap-2 rounded-xl bg-accent px-3.5 text-sm font-extrabold text-white hover:bg-accent-hover transition-colors"
            >
              <Icon name="chat" size={17} />
              <span>{language === 'pa' ? 'ਸੁਨੇਹਾ' : 'Message'}</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
