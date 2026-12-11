import { useEffect } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import Icon from './Icon';
import { useLanguage } from '../i18n/LanguageContext';
import SchemeCard from './SchemeCard';

export default function ChatFeed({ messages, loadingStep, scrollContainerRef }) {
  const { language, t } = useLanguage();

  useEffect(() => {
    const el = scrollContainerRef?.current;
    if (el) {
      el.scrollTop = el.scrollHeight;
    }
  }, [messages, loadingStep, scrollContainerRef]);

  return (
    <div className="mx-auto w-full max-w-[760px] space-y-8 py-6 sm:py-9">
      <h1 id="assistant" className="sr-only">
        {language === 'pa' ? 'ਲੋਕ ਸਹਾਇਕ ਨਾਲ ਗੱਲਬਾਤ' : 'Conversation with Lok Sahayak'}
      </h1>

      {messages.map((msg) => {
        if (msg.role === 'user') {
          return (
            <article key={msg.id} className="grid gap-5">
              <div className="max-w-[88%] justify-self-end rounded-[22px] bg-[#f4eee7] px-4 py-3 text-[15px] leading-relaxed [overflow-wrap:anywhere]">
                {msg.isVoice && (
                  <span className="mb-1 inline-flex items-center gap-1 rounded-full bg-white px-2 py-0.5 text-[11px] font-bold text-accent">
                    <Icon name="microphone" size={12} />
                    {t.chat.voiceTag}
                  </span>
                )}
                <p className="whitespace-pre-wrap">{msg.content}</p>
              </div>
            </article>
          );
        }

        return (
          <article key={msg.id} className="flex items-start gap-3 text-[15px] leading-relaxed">
            <span className="grid size-8 shrink-0 place-items-center rounded-full border border-line text-accent">
              <Icon name="brand" size={18} />
            </span>

            <div className="min-w-0 flex-1 pt-1 space-y-4">
              <div>
                <p className="mb-1 text-sm font-extrabold text-ink">
                  {language === 'pa' ? 'ਲੋਕ ਸਹਾਇਕ ਏਆਈ' : 'Lok Sahayak AI'}
                </p>
                <div className="markdown-body text-ink break-words">
                  <ReactMarkdown remarkPlugins={[remarkGfm]}>
                    {msg.content}
                  </ReactMarkdown>
                </div>
              </div>

              {Array.isArray(msg.schemes) && msg.schemes.length > 0 && (
                <div className="space-y-3">
                  <p className="text-xs font-extrabold uppercase tracking-wider text-muted leading-relaxed">
                    {t.chat.schemesFound} ({msg.schemes.length})
                  </p>
                  <div className="space-y-3.5">
                    {msg.schemes.map((scheme) => (
                      <SchemeCard key={scheme.id} scheme={scheme} />
                    ))}
                  </div>
                </div>
              )}
            </div>
          </article>
        );
      })}

      {loadingStep && (
        <div className="flex items-center gap-3 text-sm font-semibold text-muted">
          <span className="grid size-8 shrink-0 place-items-center rounded-full border border-line text-accent animate-pulse">
            <Icon name="brand" size={18} />
          </span>
          <span className="rounded-xl bg-paper border border-line px-3.5 py-2">
            {loadingStep === 'transcribing' ? t.chat.transcribing : t.chat.searching}
          </span>
        </div>
      )}
    </div>
  );
}
