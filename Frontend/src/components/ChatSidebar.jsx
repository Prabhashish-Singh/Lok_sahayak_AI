import { useState } from 'react';
import Icon from './Icon';
import { useLanguage } from '../i18n/LanguageContext';

const SIDEBAR_DOMAINS = [
  { id: 'education', theme: 'bg-[#e8eef9] text-[#2e508c]' },
  { id: 'rural', theme: 'bg-[#e5f0e6] text-[#326348]' },
  { id: 'law', theme: 'bg-[#f0e9f8] text-[#704593]' },
];

export default function ChatSidebar({
  activeDomain,
  onSelectDomain,
  threads,
  activeThreadId,
  onSelectThread,
  onNewChat,
  onBackHome,
}) {
  const { language, t } = useLanguage();
  const isPa = language === 'pa';
  const [topicsOpen, setTopicsOpen] = useState(false);

  const nonEmptyThreads = threads.filter((th) => th.messages.length > 0);

  return (
    <aside
      aria-label={isPa ? 'ਚੈਟ ਨੇਵੀਗੇਸ਼ਨ' : 'Chat navigation'}
      className="shrink-0 border-b border-line bg-[#faf8f4] md:flex md:w-[242px] md:flex-col md:overflow-y-auto md:border-r md:border-b-0"
    >
      <div className="flex items-center gap-2 p-2.5 md:p-4">
        <button
          type="button"
          onClick={() => {
            onNewChat();
            setTopicsOpen(false);
          }}
          className="flex min-h-11 flex-1 items-center gap-2.5 rounded-xl border border-line bg-white px-3 text-start text-sm font-extrabold text-ink hover:border-accent transition-colors"
        >
          <Icon name="chat" size={18} />
          <span>{isPa ? 'ਨਵੀਂ ਚੈਟ' : 'New chat'}</span>
        </button>

        <button
          type="button"
          onClick={() => setTopicsOpen((v) => !v)}
          aria-expanded={topicsOpen}
          aria-controls="chat-navigation"
          className="flex min-h-11 items-center gap-1.5 rounded-xl px-3 text-sm font-bold text-ink hover:bg-[#f2eae0] md:hidden"
        >
          <span>{isPa ? 'ਵਿਸ਼ੇ ਅਤੇ ਚੈਟਾਂ' : 'Topics & chats'}</span>
          <span className={topicsOpen ? '-rotate-90' : 'rotate-90'}>
            <Icon name="arrow" size={15} />
          </span>
        </button>
      </div>

      <div
        id="chat-navigation"
        className={`${
          topicsOpen ? 'block max-h-[32dvh] overflow-y-auto' : 'hidden'
        } px-3 pb-4 md:block md:max-h-none md:overflow-visible`}
      >
        <p className="px-2 pb-1 text-sm font-extrabold text-muted leading-relaxed">
          {isPa ? 'ਵਿਸ਼ੇ ਵੇਖੋ' : 'Explore topics'}
        </p>

        {SIDEBAR_DOMAINS.map(({ id, theme }) => {
          const isActive = activeDomain === id;
          return (
            <button
              key={id}
              type="button"
              aria-pressed={isActive}
              onClick={() => {
                onSelectDomain(isActive ? 'all' : id);
                setTopicsOpen(false);
              }}
              className={`flex min-h-11 w-full items-center gap-2.5 rounded-lg px-2 text-start text-sm font-bold transition-colors leading-relaxed ${
                isActive ? 'bg-[#f4e6d7] text-accent' : 'text-ink hover:bg-[#f2eae0]'
              }`}
            >
              <span className={`grid size-7 shrink-0 place-items-center rounded-md ${theme}`}>
                <Icon name={id} size={15} />
              </span>
              <span>{t.domains[id]}</span>
            </button>
          );
        })}

        {nonEmptyThreads.length > 0 && (
          <div className="mt-5">
            <p className="px-2 pb-1 text-sm font-extrabold text-muted leading-relaxed">
              {isPa ? 'ਇਹ ਸੈਸ਼ਨ' : 'This session'}
            </p>
            {nonEmptyThreads.map((thread) => (
              <button
                key={thread.id}
                type="button"
                aria-current={activeThreadId === thread.id ? 'true' : undefined}
                onClick={() => {
                  onSelectThread(thread.id);
                  setTopicsOpen(false);
                }}
                className={`flex min-h-11 w-full items-center gap-2 rounded-lg px-2 text-start text-sm font-semibold hover:bg-[#f2eae0] transition-colors ${
                  activeThreadId === thread.id ? 'bg-[#efebe5] text-ink' : 'text-ink'
                }`}
              >
                <Icon name="chat" size={15} />
                <span className="truncate">{thread.messages[0].content}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      <button
        type="button"
        onClick={onBackHome}
        className="mt-auto hidden min-h-11 items-center gap-2 self-start rounded-lg px-3 text-sm font-bold text-muted hover:text-accent md:mx-3 md:mb-3 md:inline-flex transition-colors"
      >
        <span className="rotate-180">
          <Icon name="arrow" size={15} />
        </span>
        <span>{isPa ? 'ਮੁੱਖ ਪੰਨੇ ’ਤੇ ਜਾਓ' : 'Back to home'}</span>
      </button>
    </aside>
  );
}
