import Icon from './Icon';
import Artwork from './Artwork';
import { useLanguage } from '../i18n/LanguageContext';

const DOMAIN_CARDS = [
  {
    id: 'education',
    theme: 'bg-[#e8eef9] text-[#2e508c]',
    descEn: 'Scholarships, post-matric aid, and student fee support.',
    descPa: 'ਵਜ਼ੀਫ਼ੇ, ਪੋਸਟ-ਮੈਟ੍ਰਿਕ ਸਹਾਇਤਾ ਅਤੇ ਵਿਦਿਆਰਥੀ ਫੀਸ ਮਦਦ।',
  },
  {
    id: 'rural',
    theme: 'bg-[#e5f0e6] text-[#326348]',
    descEn: 'PM-KISAN income support, rural housing, and MGNREGA.',
    descPa: 'PM-KISAN ਆਮਦਨ ਸਹਾਇਤਾ, ਪੇਂਡੂ ਆਵਾਸ ਅਤੇ ਮਨਰੇਗਾ।',
  },
  {
    id: 'law',
    theme: 'bg-[#f0e9f8] text-[#704593]',
    descEn: 'NALSA free legal aid, Lok Adalat, and citizen rights.',
    descPa: 'NALSA ਮੁਫ਼ਤ ਕਾਨੂੰਨੀ ਮਦਦ, ਲੋਕ ਅਦਾਲਤ ਅਤੇ ਨਾਗਰਿਕ ਅਧਿਕਾਰ।',
  },
];

export default function HomeLanding({ onEnterChat, hasMessages }) {
  const { language, t } = useLanguage();
  const isPa = language === 'pa';

  return (
    <>
      <main className="page-width flex-1 pt-5 sm:pt-6">
        <section className="hero relative isolate flex min-h-[228px] items-center overflow-hidden rounded-[24px] border border-[#ecd6bd]">
          <div className="relative z-10 px-6 py-6 sm:px-10 lg:w-[65%]">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#e7c7a6] bg-[#fff7ed] px-3 py-1.5 text-xs font-extrabold tracking-[.11em] text-[#893c19] leading-relaxed">
              <span className="size-1.5 rounded-full bg-accent" />
              <span>{isPa ? 'ਦੋਭਾਸ਼ੀ ਨਾਗਰਿਕ ਸਹਾਇਕ' : 'BILINGUAL CITIZEN ASSISTANT'}</span>
            </div>

            <h1 className="text-[clamp(2.15rem,4.1vw,3.8rem)] font-extrabold leading-[1.08] tracking-[-.05em] text-ink">
              {isPa ? 'ਸਰਕਾਰੀ ਯੋਜਨਾਵਾਂ।' : 'Public schemes.'}
              <br />
              <span className="text-accent">
                {isPa ? 'ਤੁਹਾਡੀ ਭਾਸ਼ਾ ਵਿੱਚ।' : 'In your language.'}
              </span>
            </h1>

            <p className="mt-4 max-w-[450px] text-[15px] font-semibold leading-relaxed text-[#59493e]">
              {isPa
                ? 'ਸਿੱਖਿਆ, ਪੇਂਡੂ ਵਿਕਾਸ ਅਤੇ ਕਾਨੂੰਨੀ ਮਦਦ ਬਾਰੇ ਸਪਸ਼ਟ ਜਵਾਬ ਲਵੋ। ਅੰਗਰੇਜ਼ੀ ਜਾਂ ਪੰਜਾਬੀ ਵਿੱਚ ਪੁੱਛੋ।'
                : 'Get clear answers on education, rural development, and legal aid. Just ask in English or Punjabi.'}
            </p>

            <button
              type="button"
              onClick={() => onEnterChat(null)}
              className="mt-6 inline-flex min-h-11 items-center gap-2.5 rounded-xl bg-accent px-4 text-sm font-extrabold text-white hover:bg-accent-hover transition-colors"
            >
              <Icon name="chat" size={18} />
              <span>
                {hasMessages
                  ? isPa
                    ? 'ਸੁਨੇਹੇ ਜਾਰੀ ਰੱਖੋ'
                    : 'Continue messaging'
                  : isPa
                  ? 'ਸਹਾਇਕ ਨੂੰ ਸੁਨੇਹਾ ਭੇਜੋ'
                  : 'Message the assistant'}
              </span>
              <Icon name="arrow" size={16} />
            </button>
          </div>

          <div className="pointer-events-none absolute right-0 top-1/2 hidden w-[47%] max-w-[490px] -translate-y-1/2 md:block md:max-lg:opacity-55">
            <Artwork />
          </div>
        </section>

        <section className="mt-6" aria-labelledby="topics">
          <h2 id="topics" className="text-[21px] font-extrabold tracking-tight text-ink leading-relaxed">
            {isPa ? 'ਵਿਸ਼ੇ ਵੇਖੋ' : 'Explore topics'}
          </h2>
          <p className="mt-0.5 mb-3 text-sm font-semibold text-muted leading-relaxed">
            {isPa ? 'ਸ਼ੁਰੂ ਕਰਨ ਲਈ ਕੋਈ ਵਿਸ਼ਾ ਚੁਣੋ।' : 'Choose a domain to get started.'}
          </p>

          <div className="grid gap-3 md:grid-cols-3">
            {DOMAIN_CARDS.map((card) => (
              <button
                key={card.id}
                type="button"
                onClick={() => onEnterChat(card.id)}
                className="group flex min-h-[84px] w-full items-center gap-3 rounded-[15px] border border-line bg-white px-4 py-2.5 text-start hover:border-accent transition-colors"
              >
                <span className={`grid size-10 shrink-0 place-items-center rounded-[10px] ${card.theme}`}>
                  <Icon name={card.id} size={21} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-extrabold text-ink leading-relaxed">
                    {t.domains[card.id]}
                  </span>
                  <span className="mt-0.5 block text-sm leading-snug text-muted">
                    {isPa ? card.descPa : card.descEn}
                  </span>
                </span>
                <span className="text-muted group-hover:text-accent transition-colors">
                  <Icon name="arrow" size={15} />
                </span>
              </button>
            ))}
          </div>

          <div className="mt-4 flex gap-2.5 rounded-[14px] border border-[#ebdecb] bg-[#f7efe3] p-3 text-sm leading-relaxed text-[#605044]">
            <span className="mt-0.5 text-accent">
              <Icon name="shield" size={19} />
            </span>
            <p>
              <strong className="block text-ink">
                {isPa ? 'ਮਾਰਗਦਰਸ਼ਨ, ਅਧਿਕਾਰਤ ਸਲਾਹ ਨਹੀਂ' : 'Guidance, not official advice'}
              </strong>
              {isPa
                ? 'ਯੋਗਤਾ ਅਤੇ ਵੇਰਵਿਆਂ ਦੀ ਸਰਕਾਰੀ ਪੋਰਟਲਾਂ ’ਤੇ ਪੁਸ਼ਟੀ ਕਰੋ।'
                : 'Verify eligibility and details on official portals.'}
            </p>
          </div>
        </section>
      </main>

      <footer className="page-width mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-line py-3.5 text-sm font-semibold text-muted">
        <span className="inline-flex items-center gap-2">
          <span className="text-accent">
            <Icon name="chat" size={16} />
          </span>
          {isPa ? 'ਲੋਕ ਸਹਾਇਕ ਏਆਈ · ਨਾਗਰਿਕ ਯੋਜਨਾ ਗਾਈਡ' : 'Lok Sahayak AI · Citizen scheme guide'}
        </span>
        <span>
          {isPa ? 'ਅੰਗਰੇਜ਼ੀ ਅਤੇ ਪੰਜਾਬੀ ਬੋਲਣ ਵਾਲਿਆਂ ਲਈ' : 'Built for English and Punjabi speakers'}
        </span>
      </footer>
    </>
  );
}
