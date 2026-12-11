import { useState, useEffect, useRef } from 'react';
import { Toaster, toast } from 'sonner';
import { LanguageProvider, useLanguage } from './i18n/LanguageContext';
import Header from './components/Header';
import HomeLanding from './components/HomeLanding';
import ChatSidebar from './components/ChatSidebar';
import EmptyState from './components/EmptyState';
import ChatFeed from './components/ChatFeed';
import InputDock from './components/InputDock';
import ProfileDrawer, { DEFAULT_PROFILE } from './components/ProfileDrawer';
import ModelCompareModal from './components/ModelCompareModal';
import { checkBackendHealth, sendChatQuery } from './services/api';

const PROFILE_STORAGE_KEY = 'loksahayak_citizen_profile';

function LokSahayakApp() {
  const { language, t } = useLanguage();

  const [inChat, setInChat] = useState(() => window.location.hash === '#messages');
  const [activeDomain, setActiveDomain] = useState('all');
  const [compareMode, setCompareMode] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [loadingStep, setLoadingStep] = useState(null);

  const [threads, setThreads] = useState([{ id: 1, messages: [] }]);
  const [activeThreadId, setActiveThreadId] = useState(1);
  const nextThreadRef = useRef(2);
  const inputRef = useRef(null);
  const chatScrollRef = useRef(null);

  const [profile, setProfile] = useState(() => {
    try {
      const saved = localStorage.getItem(PROFILE_STORAGE_KEY);
      return saved ? { ...DEFAULT_PROFILE, ...JSON.parse(saved) } : DEFAULT_PROFILE;
    } catch {
      return DEFAULT_PROFILE;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(profile));
    } catch {
      // ignore storage quota errors
    }
  }, [profile]);

  useEffect(() => {
    const onHashChange = () => setInChat(window.location.hash === '#messages');
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    let active = true;
    checkBackendHealth().catch((error) => {
      if (active) toast.error(error.message);
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    document.body.style.overflow = inChat ? 'hidden' : '';
    if (inChat) window.scrollTo(0, 0);
    return () => {
      document.body.style.overflow = '';
    };
  }, [inChat]);

  const currentThread = threads.find((th) => th.id === activeThreadId) || threads[0];
  const messages = currentThread?.messages || [];
  const hasAnyMessages = threads.some((th) => th.messages.length > 0);

  const enterChat = (domain = null) => {
    if (domain) setActiveDomain(domain);
    window.location.hash = '#messages';
    setInChat(true);
    setTimeout(() => inputRef.current?.focus({ preventScroll: true }), 80);
  };

  const goHome = () => {
    window.location.hash = '';
    setInChat(false);
  };

  const handleNewChat = () => {
    setCompareMode(false);
    if (messages.length === 0) {
      setActiveDomain('all');
      inputRef.current?.focus({ preventScroll: true });
      return;
    }
    const newId = nextThreadRef.current++;
    setThreads((prev) => [{ id: newId, messages: [] }, ...prev.filter((th) => th.messages.length > 0)]);
    setActiveThreadId(newId);
    setActiveDomain('all');
    inputRef.current?.focus({ preventScroll: true });
  };

  const handleSelectThread = (id) => {
    setActiveThreadId(id);
    setCompareMode(false);
    inputRef.current?.focus({ preventScroll: true });
  };

  const handleSendMessage = async (text, { isVoice = false, overrideDomain } = {}) => {
    const domainToUse = overrideDomain || activeDomain;
    const userMsg = {
      id: `user_${Date.now()}`,
      role: 'user',
      content: text,
      isVoice,
    };

    const nextMessages = [...messages, userMsg];
    setThreads((prev) =>
      prev.map((th) => (th.id === activeThreadId ? { ...th, messages: nextMessages } : th))
    );
    setLoadingStep('searching');

    try {
      const historyPayload = nextMessages.slice(-6).map((m) => ({
        role: m.role,
        content: m.content,
      }));

      const data = await sendChatQuery({
        message: text,
        domain: domainToUse,
        language,
        user_profile: profile,
        history: historyPayload,
      });

      const botMsg = {
        id: `bot_${Date.now()}`,
        role: 'assistant',
        content: data.reply,
        baseModelReply: data.base_model_reply,
        schemes: data.schemes || [],
      };

      setThreads((prev) =>
        prev.map((th) =>
          th.id === activeThreadId ? { ...th, messages: [...th.messages, botMsg] } : th
        )
      );
    } catch (err) {
      toast.error(err.message || 'Failed to fetch scheme recommendations.');
    } finally {
      setLoadingStep(null);
    }
  };

  const handleSelectStarter = (starter) => {
    setActiveDomain(starter.domain);
    handleSendMessage(starter.query, { overrideDomain: starter.domain });
  };

  const latestBotMsg = [...messages].reverse().find((m) => m.role === 'assistant');

  const handleToggleCompare = () => {
    if (!compareMode && !latestBotMsg) {
      toast.info(t.compare.noQuery);
      return;
    }
    setCompareMode((prev) => !prev);
  };

  return (
    <div
      className={`${
        inChat ? 'flex h-[100dvh] flex-col overflow-hidden bg-white' : 'flex min-h-[100dvh] flex-col overflow-x-hidden bg-[#fcf9f4]'
      } text-ink`}
    >
      <Toaster position="top-center" richColors />

      <Header
        inChat={inChat}
        onGoHome={goHome}
        onGoChat={() => enterChat(null)}
        onOpenProfile={() => setProfileOpen(true)}
        compareMode={compareMode}
        onToggleCompare={handleToggleCompare}
      />

      {!inChat ? (
        <HomeLanding onEnterChat={enterChat} hasMessages={hasAnyMessages} />
      ) : (
        <main className="flex min-h-0 flex-1 flex-col overflow-hidden md:flex-row">
          <ChatSidebar
            activeDomain={activeDomain}
            onSelectDomain={setActiveDomain}
            threads={threads}
            activeThreadId={activeThreadId}
            onSelectThread={handleSelectThread}
            onNewChat={handleNewChat}
            onBackHome={goHome}
          />

          <section
            aria-labelledby="assistant"
            className={`flex min-h-0 min-w-0 flex-1 flex-col bg-white px-4 sm:px-6 ${
              messages.length === 0 ? 'overflow-y-auto' : 'overflow-hidden'
            }`}
          >
            {messages.length === 0 ? (
              <EmptyState />
            ) : (
              <div
                ref={chatScrollRef}
                className="flex-1 min-h-0 overflow-y-auto -mx-4 sm:-mx-6 px-4 sm:px-6"
              >
                <ChatFeed
                  messages={messages}
                  loadingStep={loadingStep}
                  scrollContainerRef={chatScrollRef}
                />
              </div>
            )}

            <InputDock
              inputRef={inputRef}
              onSendMessage={handleSendMessage}
              disabled={loadingStep === 'searching'}
              onTranscribingChange={(active) => setLoadingStep(active ? 'transcribing' : null)}
              hasMessages={messages.length > 0}
              activeDomain={activeDomain}
              onSelectStarter={handleSelectStarter}
              lastUserMessage={
                [...messages].reverse().find((m) => m.role === 'user')?.content || ''
              }
            />
            {messages.length === 0 && <div aria-hidden="true" className="hidden flex-[0.7] sm:block" />}
          </section>
        </main>
      )}

      <ProfileDrawer
        isOpen={profileOpen}
        onClose={() => setProfileOpen(false)}
        profile={profile}
        onSaveProfile={setProfile}
      />

      <ModelCompareModal
        isOpen={compareMode && !!latestBotMsg}
        baseReply={latestBotMsg?.baseModelReply}
        tunedReply={latestBotMsg?.content}
        onClose={() => setCompareMode(false)}
      />
    </div>
  );
}

export default function App() {
  return (
    <LanguageProvider>
      <LokSahayakApp />
    </LanguageProvider>
  );
}
