import { useState, type FormEvent } from 'react';
import { Headphones, Send, X } from 'lucide-react';
import { TRANSLATIONS, type Lang } from '../data/translations';

interface SupportWidgetProps {
  lang: Lang;
  isOpen: boolean;
  onToggle: (open: boolean) => void;
}

interface Message {
  id: string;
  sender: 'bot' | 'user';
  text: string;
}

export function SupportWidget({ lang, isOpen, onToggle }: SupportWidgetProps) {
  const t = TRANSLATIONS[lang];
  const [messages, setMessages] = useState<Message[]>(() => [
    { id: 'welcome', sender: 'bot', text: t.supportWelcome },
  ]);
  const [draft, setDraft] = useState('');
  const [replyIndex, setReplyIndex] = useState(0);

  const sendMessage = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;

    const userMsg: Message = {
      id: `u-${Date.now()}`,
      sender: 'user',
      text: trimmed,
    };

    const quickMatchIndex = t.supportQuick.findIndex((q) => q === trimmed);
    const botReplyText =
      quickMatchIndex >= 0
        ? t.supportReplies[quickMatchIndex]
        : t.supportReplies[replyIndex % t.supportReplies.length];

    const botMsg: Message = {
      id: `b-${Date.now() + 1}`,
      sender: 'bot',
      text: botReplyText,
    };

    setMessages((prev) => [...prev, userMsg, botMsg]);
    setReplyIndex((prev) => prev + 1);
    setDraft('');
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    sendMessage(draft);
  };

  return (
    <div className="fixed bottom-4 end-4 z-50 flex flex-col items-end gap-3">
      {isOpen && (
        <section
          aria-label={t.supportTitle}
          className="flex h-[430px] w-[min(360px,calc(100vw-2rem))] flex-col overflow-hidden rounded-3xl bg-[#111114] ring-1 ring-[#D4AF37]/40 shadow-[0_28px_80px_-20px_rgba(0,0,0,0.95)]"
        >
          {/* Header */}
          <div className="flex items-center justify-between border-b border-white/10 bg-[#171612] px-4 py-3.5">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#D4AF37]/15 text-[#F0D788] ring-1 ring-[#D4AF37]/40">
                <Headphones className="h-4 w-4" />
              </span>
              <div>
                <h2 className="text-sm font-bold text-[#F5F1E6]">
                  {t.supportTitle}
                </h2>
                <p className="text-[11px] text-[#A8A397]">
                  {t.supportSubtitle}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onToggle(false)}
              aria-label={t.close}
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-[#9F9A8E] transition-colors hover:bg-white/5 hover:text-[#F5F1E6]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 space-y-3 overflow-y-auto px-4 py-3.5 text-xs leading-relaxed">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${
                  msg.sender === 'user' ? 'justify-end' : 'justify-start'
                }`}
              >
                <div
                  className={`max-w-[82%] rounded-2xl px-3.5 py-2.5 ${
                    msg.sender === 'user'
                      ? 'bg-[#D4AF37] font-semibold text-[#0B0A07]'
                      : 'bg-[#1B1B20] text-[#EFECE3] ring-1 ring-white/[0.06]'
                  }`}
                >
                  {msg.text}
                </div>
              </div>
            ))}

            {/* Quick replies */}
            <div className="flex flex-wrap gap-1.5 pt-1">
              {t.supportQuick.map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => sendMessage(q)}
                  className="cursor-pointer rounded-full bg-[#181713] px-3 py-1.5 text-[11px] text-[#E6C96D] ring-1 ring-[#D4AF37]/30 transition-colors hover:bg-[#242015]"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>

          {/* Composer */}
          <form
            onSubmit={handleSubmit}
            className="flex items-center gap-2 border-t border-white/10 bg-[#0C0C0F] p-3"
          >
            <input
              type="text"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder={t.supportPlaceholder}
              aria-label={t.supportPlaceholder}
              className="h-10 flex-1 rounded-xl bg-[#151519] px-3.5 text-xs text-[#F5F1E6] placeholder:text-[#6E6A60] ring-1 ring-white/[0.07] focus:outline-none focus:ring-2 focus:ring-[#D4AF37]/70"
            />
            <button
              type="submit"
              aria-label={t.supportSend}
              className="bst-gold-btn flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-xl"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </section>
      )}

      {/* Floating Concierge Pill */}
      <button
        type="button"
        onClick={() => onToggle(!isOpen)}
        aria-expanded={isOpen}
        className="flex h-12 cursor-pointer items-center gap-2.5 rounded-full bg-[#151410] px-4 text-sm font-bold text-[#F0D788] ring-1 ring-[#D4AF37]/50 shadow-[0_14px_34px_-10px_rgba(0,0,0,0.9)] transition-all hover:bg-[#211D12] hover:ring-[#F0D788]/75 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F0D788]"
      >
        <Headphones className="h-4 w-4 text-[#E6C96D]" />
        <span>{t.supportLabel}</span>
      </button>
    </div>
  );
}
