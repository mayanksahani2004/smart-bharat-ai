'use client';
/* eslint-disable react-hooks/set-state-in-effect */
// app/assistant/page.tsx – Translated AI Chat Interface with Scheme Recommender
import { useState, useRef, useEffect, useCallback, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import {
  Bot, Send, Plus, MessageSquare, Sparkles,
  FileText, Search, MapPin, HelpCircle,
  RefreshCw, Copy, ThumbsUp, Target
} from 'lucide-react';
import { useApp } from '@/lib/context/AppContext';
import { useTranslation } from '@/lib/hooks/useTranslation';
import type { ChatMessage, ChatSession } from '@/lib/types';
import { generateId, formatDate } from '@/lib/utils';
import { cn } from '@/lib/utils';

function MarkdownText({ content }: { content: string }) {
  const html = content
    .replace(/\*\*(.*?)\*\*/g, '<strong class="text-text-accent font-semibold">$1</strong>')
    .replace(/^### (.*$)/gm, '<h4 class="text-text-primary font-semibold mt-3 mb-1 text-sm">$1</h4>')
    .replace(/^## (.*$)/gm, '<h3 class="text-text-primary font-bold mt-4 mb-2 text-base">$1</h3>')
    .replace(/^# (.*$)/gm, '<h2 class="text-text-primary font-bold text-lg mt-4 mb-2">$1</h2>')
    .replace(/^\* (.*$)/gm, '<li class="ml-4 list-disc text-text-secondary">$1</li>')
    .replace(/^- (.*$)/gm, '<li class="ml-4 list-disc text-text-secondary">$1</li>')
    .replace(/^\d+\. (.*$)/gm, '<li class="ml-4 list-decimal text-text-secondary">$1</li>')
    .replace(/✅/g, '<span class="text-emerald-400">✅</span>')
    .replace(/❌/g, '<span class="text-red-400">❌</span>')
    .replace(/⚠️/g, '<span class="text-amber-400">⚠️</span>')
    .replace(/\n\n/g, '<br/><br/>')
    .replace(/\n/g, '<br/>');
  return (
    <div className="prose-ai text-sm" dangerouslySetInnerHTML={{ __html: html }} />
  );
}

function TypingIndicator() {
  return (
    <div className="flex items-center gap-1.5 px-4 py-3">
      {[0, 1, 2].map(i => (
        <motion.div key={i} className="w-1.5 h-1.5 rounded-full bg-brand-light" animate={{ y: [0, -5, 0] }} transition={{ repeat: Infinity, duration: 0.8, delay: i * 0.15 }} />
      ))}
    </div>
  );
}

function MessageBubble({ message }: { message: ChatMessage }) {
  const { t } = useTranslation();
  const isUser = message.role === 'user';
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(message.content);
    setCopied(true);
    toast.success(t('ai.copied', 'Copied to clipboard!'));
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className={cn('flex gap-3', isUser ? 'flex-row-reverse' : 'flex-row')}>
      <div className={cn(
        'w-8 h-8 rounded-full flex items-center justify-center shrink-0 mt-1',
        isUser ? 'bg-brand-primary text-white text-xs font-bold' : 'bg-bg-card2 border border-bg-border'
      )}>
        {isUser ? 'U' : <Bot size={14} className="text-brand-light" />}
      </div>
      <div className={cn('max-w-[80%] group', isUser ? 'items-end' : 'items-start')}>
        <div className={cn('px-4 py-3 rounded-2xl text-sm', isUser ? 'chat-user text-white' : 'chat-ai')}>
          {isUser ? <p>{message.content}</p> : <MarkdownText content={message.content} />}
        </div>
        <div className={cn('flex items-center gap-2 mt-1 opacity-0 group-hover:opacity-100 transition-opacity', isUser ? 'justify-end' : 'justify-start')}>
          <span className="text-text-muted text-xs">
            {new Date(message.timestamp).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
          </span>
          {!isUser && (
            <>
              <button onClick={handleCopy} className="text-text-muted hover:text-text-secondary transition-colors" title="Copy">
                <Copy size={11} />
              </button>
              {copied && <span className="text-emerald-400 text-xs">{t('ai.copied', 'Copied!')}</span>}
              <button className="text-text-muted hover:text-emerald-400 transition-colors" title="Helpful" onClick={() => toast.success('Thanks for the feedback!')}>
                <ThumbsUp size={11} />
              </button>
            </>
          )}
        </div>
      </div>
    </motion.div>
  );
}

function AssistantContent() {
  const searchParams = useSearchParams();
  const { state, saveChatSession } = useApp();
  const { t } = useTranslation();
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [currentSession, setCurrentSession] = useState<ChatSession | null>(null);

  const getWelcomeMessage = useCallback(() => {
    return {
      id: 'welcome',
      role: 'assistant' as const,
      content: `Namaste! 🙏 I'm **Smart Bharat AI**, your intelligent civic companion — powered by Gemini AI.

I can help you with:
• **Government Schemes** — Find schemes you qualify for, personalized to your profile
• **Document Checklists** — Know exactly what to bring for any government service
• **Complaint Guidance** — How and where to file public complaints, with escalation steps
• **Your Rights** — RTI, consumer rights, legal protections explained simply
• **Multilingual** — Ask me in हिन्दी, தமிழ், বাংলা, తెలుగు, or मराठी

**Try clicking a quick action below, or ask me anything!** 🇮🇳`,
      timestamp: new Date().toISOString(),
    };
  }, []);

  const [messages, setMessages] = useState<ChatMessage[]>([]);

  // Initialize and translate welcome message on language change
  useEffect(() => {
    setMessages(prev => {
      if (prev.length === 0 || (prev.length === 1 && prev[0].id === 'welcome')) {
        return [getWelcomeMessage()];
      }
      return prev.map(m => m.id === 'welcome' ? getWelcomeMessage() : m);
    });
  }, [state.language, getWelcomeMessage]);

  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const initialQuerySent = useRef(false);

  const detectMode = (content: string): string | undefined => {
    const lower = content.toLowerCase();
    if (lower.includes('recommend') && lower.includes('scheme')) return 'scheme_recommender';
    if (lower.includes('eligible') && (lower.includes('scheme') || lower.includes('yojana'))) return 'scheme_recommender';
    if (lower.includes('document') && (lower.includes('need') || lower.includes('require') || lower.includes('checklist'))) return 'document_checklist';
    if (lower.includes('complaint') && (lower.includes('file') || lower.includes('how') || lower.includes('where'))) return 'complaint_guidance';
    return undefined;
  };

  const sendMessage = useCallback(async (content: string, mode?: string) => {
    if (!content.trim() || isLoading) return;

    const userMsg: ChatMessage = {
      id: generateId(),
      role: 'user',
      content: content.trim(),
      timestamp: new Date().toISOString(),
    };

    const newMessages = [...messages, userMsg];
    setMessages(newMessages);
    setInput('');
    setIsLoading(true);

    try {
      const apiMessages = newMessages
        .filter(m => m.id !== 'welcome')
        .map(m => ({ role: m.role, content: m.content }));

      const detectedMode = mode || detectMode(content);

      const res = await fetch('/api/ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: apiMessages,
          language: state.language,
          mode: detectedMode,
        }),
      });

      const data = await res.json();

      const aiMsg: ChatMessage = {
        id: generateId(),
        role: 'assistant',
        content: data.content,
        timestamp: new Date().toISOString(),
      };

      const finalMessages = [...newMessages, aiMsg];
      setMessages(finalMessages);

      const session: ChatSession = {
        id: currentSession?.id || generateId(),
        title: content.substring(0, 40) + (content.length > 40 ? '...' : ''),
        messages: finalMessages.filter(m => m.id !== 'welcome'),
        createdAt: currentSession?.createdAt || new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      setCurrentSession(session);
      saveChatSession(session);

    } catch {
      toast.error('Failed to get response. Please try again.');
      setMessages(prev => prev.filter(m => m.id !== userMsg.id));
    } finally {
      setIsLoading(false);
      inputRef.current?.focus();
    }
  }, [messages, isLoading, state.language, currentSession, saveChatSession]);

  const QUICK_ACTIONS = [
    { icon: Target, label: t('ai.actionRecommend', 'Recommend schemes for me'), query: 'I want personalized scheme recommendations. I am a 30-year old farmer from Maharashtra with annual income of ₹2 lakh.', mode: 'scheme_recommender' },
    { icon: Search, label: t('ai.actionEligible', 'Find eligible schemes'), query: 'What government schemes am I eligible for as a student from UP with family income ₹3 lakh?', mode: 'scheme_recommender' },
    { icon: FileText, label: t('ai.actionPassportDocs', 'Passport documents'), query: 'What documents do I need to apply for a passport?', mode: 'document_checklist' },
    { icon: Sparkles, label: t('ai.actionKisan', 'PM-KISAN help'), query: 'Tell me about PM-KISAN scheme, eligibility, benefits, and how to apply.', mode: undefined },
    { icon: MapPin, label: t('ai.actionFileComplaint', 'File a complaint'), query: 'How do I file a complaint about a broken road in my area? What are the steps and escalation options?', mode: 'complaint_guidance' },
    { icon: HelpCircle, label: t('ai.actionAyushman', 'Ayushman Bharat card'), query: 'How can I get an Ayushman Bharat health card? Am I eligible?', mode: undefined },
    { icon: Bot, label: t('ai.actionHindi', 'हिंदी में पूछें'), query: 'नमस्ते! मुझे सरकारी योजनाओं के बारे में विस्तार से जानकारी चाहिए। मैं एक किसान हूँ।', mode: undefined },
    { icon: FileText, label: t('ai.actionRTI', 'RTI guidance'), query: 'How do I file an RTI application? What are my rights under the Right to Information Act?', mode: undefined },
  ];

  useEffect(() => {
    setSessions(state.chatSessions);
  }, [state.chatSessions]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  // Handle ?q= URL parameter (from Services "Ask AI" button)
  useEffect(() => {
    const q = searchParams.get('q');
    if (q && !initialQuerySent.current) {
      initialQuerySent.current = true;
      // Small delay to ensure component is ready
      setTimeout(() => sendMessage(q), 300);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  const newChat = () => {
    setMessages([getWelcomeMessage()]);
    setCurrentSession(null);
    initialQuerySent.current = false;
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage(input);
    }
  };

  return (
    <div className="flex h-[calc(100vh-64px)]">
      {/* Sidebar */}
      <aside className="w-64 border-r border-bg-border bg-bg-secondary flex-col hidden md:flex">
        <div className="p-3 border-b border-bg-border">
          <button onClick={newChat} className="btn-primary w-full flex items-center justify-center gap-2 text-xs py-2">
            <Plus size={13} /> {t('ai.newChat', 'New Chat')}
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-2">
          {sessions.length === 0 ? (
            <div className="text-center py-8 text-text-muted text-xs">
              <MessageSquare size={24} className="mx-auto mb-2 opacity-30" />
              {t('ai.noConversations', 'No conversations yet')}
            </div>
          ) : (
            sessions.map(s => (
              <button
                key={s.id}
                onClick={() => { setCurrentSession(s); setMessages([getWelcomeMessage(), ...s.messages]); }}
                className={cn(
                  'w-full text-left px-3 py-2.5 rounded-lg text-xs text-text-secondary hover:bg-bg-hover transition-colors mb-1 truncate',
                  currentSession?.id === s.id && 'bg-brand-primary/10 text-brand-light'
                )}
              >
                <div className="truncate font-medium">{s.title}</div>
                <div className="text-text-muted text-xs mt-0.5">{formatDate(s.updatedAt)}</div>
              </button>
            ))
          )}
        </div>
      </aside>

      {/* Chat Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <div className="h-12 border-b border-bg-border px-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-brand-primary/20 flex items-center justify-center">
              <Bot size={14} className="text-brand-light" />
            </div>
            <span className="text-sm font-semibold text-text-primary">{t('ai.title', 'Smart Bharat AI')}</span>
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-xs text-text-muted hidden sm:inline">· Gemini 2.5 Flash</span>
          </div>
          <div className="flex gap-2">
            <button onClick={newChat} className="p-1.5 rounded-lg text-text-muted hover:text-text-primary hover:bg-bg-hover transition-colors" title="New chat">
              <RefreshCw size={14} />
            </button>
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto px-4 py-6 space-y-4">
          {messages.map(msg => <MessageBubble key={msg.id} message={msg} />)}
          {isLoading && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex gap-3">
              <div className="w-8 h-8 rounded-full bg-bg-card2 border border-bg-border flex items-center justify-center shrink-0">
                <Bot size={14} className="text-brand-light" />
              </div>
              <div className="chat-ai px-1">
                <TypingIndicator />
              </div>
            </motion.div>
          )}
          <div ref={bottomRef} />
        </div>

        {/* Quick Actions */}
        <AnimatePresence>
          {messages.length <= 1 && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="px-4 pb-2">
              <p className="text-text-muted text-xs mb-2 font-medium">{t('ai.quickActions', 'Quick actions:')}</p>
              <div className="flex gap-2 flex-wrap">
                {QUICK_ACTIONS.map(action => (
                  <button
                    key={action.label}
                    onClick={() => sendMessage(action.query, action.mode)}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-bg-card border border-bg-border text-text-secondary hover:text-text-primary hover:border-brand-primary/30 text-xs transition-all"
                  >
                    <action.icon size={11} className="text-brand-light" />
                    {action.label}
                  </button>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Input */}
        <div className="p-4 border-t border-bg-border">
          <div className="flex gap-3 items-end">
            <div className="flex-1 relative">
              <textarea
                ref={inputRef}
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder={t('ai.inputPlaceholder', 'Ask about schemes, documents, complaints, your rights... (Enter to send)')}
                rows={1}
                className="w-full bg-bg-card border border-bg-border rounded-2xl px-4 py-3 text-sm text-text-primary placeholder-text-muted resize-none focus:outline-none focus:border-brand-primary/50 focus:ring-1 focus:ring-brand-primary/25 transition-all max-h-32"
                style={{ minHeight: '48px' }}
                onInput={e => {
                  const tElement = e.currentTarget;
                  tElement.style.height = 'auto';
                  tElement.style.height = Math.min(tElement.scrollHeight, 128) + 'px';
                }}
              />
            </div>
            <button
              onClick={() => sendMessage(input)}
              disabled={!input.trim() || isLoading}
              className="btn-primary p-3 rounded-2xl shrink-0 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              {isLoading ? (
                <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}>
                  <RefreshCw size={16} />
                </motion.div>
              ) : <Send size={16} />}
            </button>
          </div>
          <p className="text-text-muted text-xs text-center mt-2">
            {t('ai.poweredBy', 'Powered by OpenRouter · Gemini 2.5 Flash · Supports English, हिन्दी, தமிழ், বাংলা, తెలుగు, मराठी')}
          </p>
        </div>
      </div>
    </div>
  );
}

export default function AssistantPage() {
  const { t } = useTranslation();
  return (
    <Suspense fallback={
      <div className="flex h-[calc(100vh-64px)] items-center justify-center">
        <div className="text-center">
          <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1.5, ease: 'linear' }} className="w-10 h-10 mx-auto mb-3 rounded-full border-2 border-bg-border border-t-brand-primary" />
          <p className="text-text-muted text-sm">{t('ai.loading', 'Loading AI Assistant...')}</p>
        </div>
      </div>
    }>
      <AssistantContent />
    </Suspense>
  );
}
