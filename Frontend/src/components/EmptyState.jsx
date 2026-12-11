import Icon from './Icon';
import { useLanguage } from '../i18n/LanguageContext';

export default function EmptyState() {
  const { language } = useLanguage();
  const isPa = language === 'pa';

  return (
    <div className="flex min-w-0 flex-1 flex-col justify-end pt-8 text-center sm:pt-12">
      <div className="mx-auto mb-6 max-w-[620px]">
        <span className="mx-auto mb-4 grid size-[54px] place-items-center rounded-[17px] bg-[#f9e6d5] text-accent">
          <Icon name="brand" size={28} />
        </span>

        <h1
          id="assistant"
          className="text-[clamp(1.7rem,4vw,2.65rem)] font-extrabold leading-tight tracking-[-.05em] text-ink"
        >
          {isPa
            ? 'ਸਤਿ ਸ੍ਰੀ ਅਕਾਲ! ਅੱਜ ਮੈਂ ਤੁਹਾਡੀ ਕੀ ਮਦਦ ਕਰ ਸਕਦਾ ਹਾਂ?'
            : 'Sat Sri Akal! How can I help you today?'}
        </h1>

        <p className="mx-auto mt-2 max-w-[460px] text-sm leading-relaxed text-muted sm:text-base">
          {isPa
            ? 'ਵਜ਼ੀਫ਼ਿਆਂ, ਪੇਂਡੂ ਵਿਕਾਸ ਯੋਜਨਾਵਾਂ ਜਾਂ ਮੁਫ਼ਤ ਕਾਨੂੰਨੀ ਮਦਦ ਬਾਰੇ ਪੁੱਛੋ। ਤੁਸੀਂ ਪੰਜਾਬੀ ਜਾਂ ਅੰਗਰੇਜ਼ੀ ਵਿੱਚ ਲਿਖ ਜਾਂ ਬੋਲ ਸਕਦੇ ਹੋ।'
            : 'Ask me about scholarships, rural development schemes, or free legal aid. You can type or speak in Punjabi or English.'}
        </p>
      </div>
    </div>
  );
}
