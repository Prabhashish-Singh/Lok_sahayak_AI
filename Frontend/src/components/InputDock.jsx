import { useState, useRef, useEffect } from 'react';
import { toast } from 'sonner';
import Icon from './Icon';
import { useLanguage } from '../i18n/LanguageContext';
import { transcribeAudio, isDemoMode } from '../services/api';

const LOCALE = { en: 'en-IN', pa: 'pa-IN' };

export default function InputDock({
  onSendMessage,
  disabled,
  onTranscribingChange,
  inputRef,
  hasMessages,
  activeDomain,
  onSelectStarter,
  lastUserMessage = '',
}) {
  const { language, t } = useLanguage();
  const isPa = language === 'pa';
  const [text, setText] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [wasVoiceInput, setWasVoiceInput] = useState(false);

  const localTextareaRef = useRef(null);
  const textareaRef = inputRef || localTextareaRef;
  const fileInputRef = useRef(null);
  const mediaRecorderRef = useRef(null);
  const recognitionRef = useRef(null);
  const chunksRef = useRef([]);
  const timerRef = useRef(null);

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    const nextHeight = Math.min(el.scrollHeight, 140);
    el.style.height = `${nextHeight}px`;
    el.style.overflowY = el.scrollHeight > 140 ? 'auto' : 'hidden';
  }, [text, textareaRef]);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      recognitionRef.current?.stop();
    };
  }, []);

  const formatTime = (secs) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}:${String(s).padStart(2, '0')}`;
  };

  const handleTranscriptionBlob = async (blob) => {
    setIsTranscribing(true);
    onTranscribingChange?.(true);
    try {
      const res = await transcribeAudio(blob, language);
      if (res?.text) {
        setText((prev) => (prev.trim() ? `${prev.trim()} ${res.text}` : res.text));
        setWasVoiceInput(true);
        toast.success(t.input.transcribedToast);
        textareaRef.current?.focus();
      }
    } catch {
      toast.error(t.input.transcribeError);
    } finally {
      setIsTranscribing(false);
      onTranscribingChange?.(false);
    }
  };

  const startRecording = async () => {
    // In Demo Mode, prefer live Web Speech API (just like Figma) so real spoken words transcribe into the box
    const Speech =
      typeof window !== 'undefined'
        ? window.SpeechRecognition || window.webkitSpeechRecognition
        : null;

    if (isDemoMode() && Speech) {
      try {
        const session = new Speech();
        session.lang = LOCALE[language] || 'en-IN';
        session.interimResults = true;
        session.continuous = false;

        let finalTranscript = '';
        session.onresult = (event) => {
          let combined = '';
          for (let i = 0; i < event.results.length; i++) {
            combined += event.results[i][0]?.transcript || '';
          }
          if (combined.trim()) {
            finalTranscript = combined.trim();
            setText(finalTranscript);
            setWasVoiceInput(true);
          }
        };

        session.onend = () => {
          recognitionRef.current = null;
          setIsRecording(false);
          if (finalTranscript) {
            toast.success(t.input.transcribedToast);
            textareaRef.current?.focus();
          }
        };

        session.onerror = () => {
          recognitionRef.current = null;
          setIsRecording(false);
          toast.error(t.input.micError);
        };

        recognitionRef.current = session;
        session.start();
        setIsRecording(true);
        return;
      } catch {
        // Fall through to MediaRecorder
      }
    }

    // Backend API or fallback: MediaRecorder -> POST /api/transcribe
    if (!navigator.mediaDevices?.getUserMedia) {
      toast.error(t.input.micError);
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      chunksRef.current = [];

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };

      recorder.onstop = async () => {
        stream.getTracks().forEach((track) => track.stop());
        const audioBlob = new Blob(chunksRef.current, { type: 'audio/webm' });
        await handleTranscriptionBlob(audioBlob);
      };

      mediaRecorderRef.current = recorder;
      recorder.start();
      setIsRecording(true);
      setSeconds(0);
      timerRef.current = setInterval(() => {
        setSeconds((s) => s + 1);
      }, 1000);
    } catch {
      toast.error(t.input.micError);
    }
  };

  const stopRecording = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
      recognitionRef.current = null;
      setIsRecording(false);
      return;
    }
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
    setIsRecording(false);
  };

  const handleAudioUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = '';
    await handleTranscriptionBlob(file);
  };

  const handleSubmit = (e) => {
    e?.preventDefault();
    const trimmed = text.trim();
    if (!trimmed || disabled || isTranscribing) return;
    onSendMessage(trimmed, { isVoice: wasVoiceInput });
    setText('');
    setWasVoiceInput(false);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const baseStarters =
    activeDomain && activeDomain !== 'all'
      ? t.empty.starters.filter((s) => s.domain === activeDomain)
      : t.empty.starters;

  const filteredStarters = hasMessages
    ? baseStarters.filter((s) => s.query !== lastUserMessage)
    : baseStarters;

  const promptList = (
    <div
      role="group"
      aria-label={t.empty.starterTitle}
      className={`flex items-center gap-2 ${
        hasMessages
          ? 'mb-2 overflow-x-auto px-1 py-1 no-scrollbar'
          : 'mt-5 flex-wrap justify-center'
      }`}
    >
      {filteredStarters.map((starter) => (
        <button
          key={starter.id}
          type="button"
          onClick={() => onSelectStarter(starter)}
          className={`inline-flex min-h-11 items-center gap-1.5 rounded-full border border-line bg-white px-3.5 py-1 text-start text-sm font-bold text-ink hover:border-accent hover:bg-paper transition-colors ${
            hasMessages ? 'shrink-0' : ''
          }`}
        >
          <span className="text-accent">
            <Icon name={hasMessages ? 'diagonal' : starter.domain} size={15} />
          </span>
          <span className="leading-relaxed">{starter.label}</span>
        </button>
      ))}
    </div>
  );

  return (
    <div className={`mx-auto flex w-full max-w-[760px] shrink-0 flex-col bg-white ${hasMessages ? 'pb-3 pt-2 pb-safe' : 'pb-8'}`}>
      {hasMessages && filteredStarters.length > 0 && activeDomain && activeDomain !== 'all' && promptList}

      <form
        onSubmit={handleSubmit}
        className="flex items-end gap-1.5 rounded-[27px] border border-[#ded6cb] bg-white p-2 shadow-dock focus-within:border-accent transition-colors"
      >
        <textarea
          ref={textareaRef}
          rows={1}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={disabled || isTranscribing}
          aria-label={isPa ? 'ਤੁਹਾਡਾ ਸਵਾਲ' : 'Your question'}
          placeholder={isPa ? 'ਲੋਕ ਸਹਾਇਕ ਨੂੰ ਸੁਨੇਹਾ ਭੇਜੋ…' : 'Message Lok Sahayak…'}
          className="min-h-11 min-w-0 flex-1 resize-none overflow-hidden rounded-xl bg-transparent px-2.5 py-2.5 text-base text-ink placeholder:text-muted focus:outline-none leading-relaxed max-h-[140px]"
        />

        <div className="flex items-center gap-1 shrink-0">
          {isRecording && seconds > 0 && (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#f9e6d5] text-accent text-xs font-extrabold tabular-nums">
              <span className="w-2 h-2 rounded-full bg-accent animate-pulse" />
              {formatTime(seconds)}
            </span>
          )}

          {/* Venue Audio Upload Fallback (.mp3 / .wav) */}
          <input
            ref={fileInputRef}
            type="file"
            accept="audio/*,.mp3,.wav,.m4a,.webm"
            onChange={handleAudioUpload}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={isRecording || isTranscribing || disabled}
            title={t.input.uploadAudio}
            aria-label={t.input.uploadAudio}
            className="grid size-11 shrink-0 place-items-center rounded-full text-muted hover:bg-[#f4eee7] hover:text-ink disabled:opacity-40 transition-colors"
          >
            <Icon name="upload" size={18} />
          </button>

          {/* Mic Button (Audio-to-Text) */}
          <button
            type="button"
            onClick={isRecording ? stopRecording : startRecording}
            disabled={isTranscribing || disabled}
            aria-pressed={isRecording}
            title={isRecording ? t.input.stopRecording : t.input.startRecording}
            aria-label={isRecording ? t.input.stopRecording : t.input.startRecording}
            className={`grid size-11 shrink-0 place-items-center rounded-full transition-colors ${
              isRecording ? 'bg-accent text-white' : 'text-ink hover:bg-[#f4eee7]'
            } disabled:opacity-40`}
          >
            <Icon name={isRecording ? 'stop' : 'microphone'} size={20} />
          </button>

          {/* Send Button (Figma rotated arrow) */}
          <button
            type="submit"
            disabled={!text.trim() || disabled || isTranscribing}
            aria-label={t.input.send}
            className="grid size-11 shrink-0 place-items-center rounded-full bg-accent text-white hover:bg-accent-hover disabled:cursor-default disabled:bg-[#eee8e0] disabled:text-muted transition-colors"
          >
            <span className="-rotate-90">
              <Icon name="arrow" size={22} />
            </span>
          </button>
        </div>
      </form>

      <p role="status" className="mt-2 text-center text-sm leading-snug text-muted">
        {isRecording
          ? isPa
            ? 'ਸੁਣ ਰਿਹਾ ਹੈ… ਰੋਕਣ ਲਈ ਮਾਈਕ ਦੁਬਾਰਾ ਚੁਣੋ।'
            : 'Listening… select the mic again to stop.'
          : isPa
          ? 'ਯੋਗਤਾ ਅਤੇ ਵੇਰਵਿਆਂ ਦੀ ਸਰਕਾਰੀ ਪੋਰਟਲਾਂ ’ਤੇ ਪੁਸ਼ਟੀ ਕਰੋ।'
          : 'Verify eligibility and details on official portals.'}
      </p>

      {!hasMessages && promptList}
    </div>
  );
}
