'use client';
// app/documents/page.tsx – Translated Document Requirements AI Helper
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import { FileText, Bot, CheckSquare, Square, RefreshCw, Download, Sparkles, Loader2 } from 'lucide-react';
import { useTranslation } from '@/lib/hooks/useTranslation';
import { cn } from '@/lib/utils';

const COMMON_SERVICES = [
  { id: 'passport', label: '🛂 Passport (New)' },
  { id: 'passport-renewal', label: '🛂 Passport Renewal' },
  { id: 'driving-license', label: '🚗 Driving License' },
  { id: 'aadhaar-update', label: '🪪 Aadhaar Update' },
  { id: 'pan-card', label: '💳 PAN Card' },
  { id: 'ration-card', label: '🌾 Ration Card' },
  { id: 'income-certificate', label: '📜 Income Certificate' },
  { id: 'caste-certificate', label: '📋 Caste Certificate' },
  { id: 'birth-certificate', label: '👶 Birth Certificate' },
  { id: 'marriage-certificate', label: '💍 Marriage Certificate' },
  { id: 'domicile-certificate', label: '🏠 Domicile Certificate' },
  { id: 'voter-id', label: '🗳️ Voter ID (EPIC)' },
];

const STATIC_CHECKLISTS: Record<string, { title: string; docs: string[]; tips: string[]; fee: string; time: string }> = {
  passport: {
    title: 'New Passport Application',
    docs: [
      'Aadhaar Card (original + 2 photocopies)',
      'PAN Card (original + 1 photocopy)',
      'Voter ID or any other address proof',
      '2 recent passport-size photographs (white background, 2"x2")',
      'Date of birth proof (birth certificate / 10th marksheet)',
      'Proof of present address (utility bill ≤ 3 months)',
      'Online application form (from passportindia.gov.in)',
      'Appointment confirmation slip',
    ],
    tips: [
      'Apply online at passportindia.gov.in and book appointment first',
      'Carry original documents + self-attested photocopies',
      'Minor applicants need parent\'s documents too',
      'Police verification happens post-issuance',
    ],
    fee: '₹1,500 (Normal) · ₹3,500 (Tatkal)',
    time: '30-45 days (Normal) · 3-7 days (Tatkal)',
  },
  'passport-renewal': {
    title: 'Passport Renewal',
    docs: [
      'Old Passport (original + front/back photocopy)',
      'Aadhaar Card (original + photocopy)',
      'Recent passport-size photographs (2, white background)',
      'Self-addressed envelope',
      'Online application via passportindia.gov.in',
      'Appointment confirmation slip',
      'Address proof if address has changed',
    ],
    tips: [
      'Apply 1 year before expiry for seamless renewal',
      'Old passport will be returned with cancellation stamp',
      'If name changed, carry gazette notification / marriage cert',
    ],
    fee: '₹1,500 (Normal) · ₹3,500 (Tatkal)',
    time: '15-30 days (Normal) · 3-7 days (Tatkal)',
  },
  'driving-license': {
    title: 'Driving License (New)',
    docs: [
      'Aadhaar Card (address proof + identity)',
      'Age proof (birth certificate, 10th marksheet, or PAN card)',
      'Passport-size photograph (3)',
      'Medical certificate (Form 1A for commercial vehicles)',
      'Learner\'s License (must be 30 days old)',
      'Application form (Form 4)',
    ],
    tips: [
      'First apply for Learner\'s License and pass the online test',
      'Wait 30 days, then apply for permanent DL',
      'Book RTO slot online via your state\'s Sarathi portal',
      'Car + two-wheeler test available; choose accordingly',
    ],
    fee: '₹200 – ₹600 depending on vehicle category + state',
    time: '7-14 days after test',
  },
  'pan-card': {
    title: 'PAN Card Application',
    docs: [
      'Aadhaar Card (identity + address proof)',
      'Passport-size photograph (2)',
      'Date of birth proof (birth certificate / 10th marksheet)',
      'Address proof (if different from Aadhaar)',
    ],
    tips: [
      'Apply online at incometax.gov.in (Instant e-PAN with Aadhaar in 10 min!)',
      'For physical PAN card, use NSDL or UTIITSL website',
      'Instant e-PAN is free and legally valid',
    ],
    fee: '₹107 (physical) · Free (e-PAN)',
    time: '15-20 days (physical) · Instant (e-PAN)',
  },
  'aadhaar-update': {
    title: 'Aadhaar Information Update',
    docs: [
      'Aadhaar Card (original)',
      'Valid identity proof (PAN, Passport, DL, Voter ID)',
      'Valid address proof (utility bill, bank statement, rent agreement)',
      'Relationship proof (for family head base updates)',
      'Biometric update form (if updating biometrics / photo)',
    ],
    tips: [
      'Minor updates (name, DOB, gender, address) can be done online',
      'Mobile number, email, and biometric update requires visiting Aadhaar Seva Kendra',
      'Ensure your mobile number is linked to Aadhaar to receive OTP for online updates',
    ],
    fee: '₹50 (Demographic) · ₹100 (Biometric)',
    time: '5-10 days',
  },
  'ration-card': {
    title: 'New Ration Card Application',
    docs: [
      'Aadhaar cards of all family members',
      'Income certificate of the head of family',
      'Proof of current address (rent agreement / gas connection bill)',
      'Passport-size photograph of head of family (attested)',
      'Bank passbook details of the family head',
      'Self-declaration form certified by local ward member/sarpanch',
    ],
    tips: [
      'Apply at the state food & civil supplies department online or local ration office',
      'Ration card category (APL, BPL, Antyodaya) is decided based on income proof',
      'Physical inspection of address may occur before card generation',
    ],
    fee: '₹10 – ₹50 depending on state',
    time: '15-30 days',
  },
  'income-certificate': {
    title: 'Income Certificate Application',
    docs: [
      'Aadhaar Card of the applicant',
      'Salary slip or Form 16 (for salaried)',
      'Income certificate affidavit (signed by notary / local authority)',
      'Land records (for farmers showing agricultural income)',
      'Address proof (voter ID, utility bill)',
      'Income certificate application form (Form 16)',
    ],
    tips: [
      'Usually issued by local Tahsildar / Revenue officer',
      'Affidavit is mandatory to certify self-employment income',
      'Apply online via your state\'s e-District portal for faster delivery',
    ],
    fee: '₹20 – ₹50 online fee',
    time: '7-15 days',
  },
  'caste-certificate': {
    title: 'Caste Certificate Application',
    docs: [
      'Aadhaar Card of applicant',
      'Proof of caste of self or relative (father\'s/sibling\'s caste certificate)',
      'Birth certificate or school leaving certificate showing caste details',
      'Affidavit declaring caste category',
      'Address proof (utility bill, voter ID)',
      'Application form signed by applicant',
    ],
    tips: [
      'Father\'s caste certificate is the strongest proof',
      'In case of migration from another state, eligibility rules differ',
      'Apply via state e-District portal; requires SDM or Tahsildar approval',
    ],
    fee: '₹20 – ₹50 online fee',
    time: '15-30 days',
  },
  'birth-certificate': {
    title: 'Birth Certificate Application',
    docs: [
      'Hospital discharge summary / birth record card (original)',
      'Aadhaar cards of both parents',
      'Marriage certificate of parents (optional, depends on local body)',
      'Address proof of parents',
      'Affidavit (if applying after 1 year of birth)',
    ],
    tips: [
      'Must be registered within 21 days at the local municipality / panchayat',
      'Hospital registration is free. Late registration requires magistrate order',
      'Check local municipal body online portals for downloads',
    ],
    fee: 'Free (within 21 days) · ₹50-₹200 late fee',
    time: '7-10 days',
  },
  'marriage-certificate': {
    title: 'Marriage Certificate Registration',
    docs: [
      'Proof of age of both husband and wife (birth cert, passport, or PAN)',
      'Proof of address (Aadhaar, utility bill)',
      'Wedding card (invitation card) in original',
      'Passport-size photographs of bride and groom (3 each)',
      'Joint photograph of wedding ceremony',
      'Aadhaar cards of 3 witnesses who attended the wedding',
      'Divorce decree / death certificate of spouse (if applicable)',
    ],
    tips: [
      'Apply under Hindu Marriage Act or Special Marriage Act',
      'Physical presence of bride, groom, and 3 witnesses at registrar office is mandatory',
      'Apply online on state revenue/registration site to book RTO slot',
    ],
    fee: '₹100 (Hindu Act) · ₹150 (Special Act)',
    time: '15 days (Hindu Act) · 30 days notice (Special Act)',
  },
  'domicile-certificate': {
    title: 'Domicile / Residence Certificate',
    docs: [
      'Aadhaar Card of applicant',
      'Proof of continuous stay (school leaving certificate, voter list entry, or rent records of 10-15 years)',
      'Self-declaration form',
      'Land receipt / property card of residence',
      'Affidavit from local magistrate / Tahsildar office',
    ],
    tips: [
      'Issued to prove residence of 10-15 years in a particular state',
      'Highly required for state government admissions & jobs',
      'Apply online via state e-District portal',
    ],
    fee: '₹20 – ₹60 online fee',
    time: '15-20 days',
  },
  'voter-id': {
    title: 'New Voter ID (Form 6)',
    docs: [
      'Aadhaar Card (identity and age proof)',
      'Address proof (utility bill, water bill, or bank account passbook)',
      'Passport-size photograph (1, recent)',
      'Age declaration form (Form 6 - if applicant is above 21 years old and applying for first time)',
    ],
    tips: [
      'Apply online via NVSP portal (voters.eci.gov.in) or Voter Helpline App',
      'Booth Level Officer (BLO) will visit your house for verification',
      'Epic Card (PVC voter card) will be delivered to your address by Speed Post',
    ],
    fee: 'Free',
    time: '30-60 days',
  },
};

export default function DocumentsPage() {
  const { t } = useTranslation();
  const [selected, setSelected] = useState<string | null>(null);
  const [docs, setDocs] = useState<{ text: string; checked: boolean }[]>([]);
  const [customQuery, setCustomQuery] = useState('');
  const [aiResult, setAiResult] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const checklist = selected ? STATIC_CHECKLISTS[selected] : null;

  const handleSelectService = (id: string) => {
    setSelected(id);
    setAiResult(null);
    if (STATIC_CHECKLISTS[id]) {
      setDocs(STATIC_CHECKLISTS[id].docs.map(d => ({ text: d, checked: false })));
    }
  };

  const toggleDoc = (index: number) => {
    setDocs(prev => prev.map((d, i) => i === index ? { ...d, checked: !d.checked } : d));
  };

  const completedCount = docs.filter(d => d.checked).length;

  const handleAskAI = async (query = customQuery) => {
    if (!query.trim() || isLoading) return;
    setIsLoading(true);
    setAiResult(null);
    try {
      const res = await fetch('/api/ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'document_checklist',
          messages: [{ role: 'user', content: `Provide document checklist for: ${query}` }],
          language: 'en',
        }),
      });
      const data = await res.json();
      setAiResult(data.content);
    } catch {
      toast.error('Failed to generate document checklist. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleAIForSelected = () => {
    if (!checklist) return;
    handleAskAI(`Detailed document guide and step-by-step application instructions for ${checklist.title}`);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8 text-center">
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-brand-primary/10 border border-brand-primary/20 text-brand-light text-xs font-medium mb-3">
          <Sparkles size={12} />
          {t('doc.title', 'Document Requirements Helper')}
        </motion.div>
        <motion.h1 initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="font-display text-3xl font-bold text-text-primary mb-2">
          {t('doc.title', 'Document Requirements Helper')}
        </motion.h1>
        <p className="text-text-muted">
          {t('doc.subtitle', 'Interactive checklists + AI-powered custom queries')}
        </p>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Left Panel */}
        <div className="lg:col-span-1">
          <div className="card p-4 mb-4">
            <h2 className="font-semibold text-text-primary text-sm mb-3">
              {t('doc.selectService', 'Select a Service')}
            </h2>
            <div className="space-y-1 max-h-[400px] overflow-y-auto">
              {COMMON_SERVICES.map(service => (
                <button
                  key={service.id}
                  onClick={() => handleSelectService(service.id)}
                  className={cn(
                    'w-full text-left px-3 py-2.5 rounded-lg text-sm transition-all',
                    selected === service.id
                      ? 'bg-brand-primary/15 text-brand-light border border-brand-primary/25'
                      : 'text-text-secondary hover:bg-bg-hover hover:text-text-primary'
                  )}
                >
                  {service.label}
                </button>
              ))}
            </div>
          </div>

          <div className="card p-4">
            <h2 className="font-semibold text-text-primary text-sm mb-3 flex items-center gap-1.5">
              <Sparkles size={14} className="text-brand-light" />
              {t('doc.aiFinder', 'AI Document Finder')}
            </h2>
            <p className="text-text-muted text-xs mb-3">
              {t('doc.aiFinderDesc', 'Ask about ANY government service — EPFO withdrawal, property registration, GST registration, company incorporation...')}
            </p>
            <input
              value={customQuery}
              onChange={e => setCustomQuery(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleAskAI()}
              placeholder={t('doc.aiPlaceholder', 'e.g., GST registration, property mutation...')}
              className="w-full bg-bg-secondary border border-bg-border rounded-xl px-3 py-2.5 text-sm text-text-primary placeholder-text-muted focus:outline-none focus:border-brand-primary/50 mb-3"
            />
            <button
              onClick={() => handleAskAI()}
              disabled={isLoading}
              className="btn-primary w-full flex items-center justify-center gap-2 text-xs py-2.5 disabled:opacity-60"
            >
              {isLoading ? <Loader2 size={13} className="animate-spin" /> : <Bot size={13} />}
              {isLoading ? t('doc.aiThinking', 'AI is thinking...') : t('doc.getAI', 'Get AI Checklist')}
            </button>
          </div>
        </div>

        {/* Right Panel */}
        <div className="lg:col-span-2">
          <AnimatePresence mode="wait">
            {!selected && !aiResult && !isLoading ? (
              <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="card p-12 flex flex-col items-center justify-center text-center h-80">
                <FileText size={40} className="text-text-muted opacity-20 mb-4" />
                <p className="text-text-secondary mb-2">{t('doc.selectPrompt', 'Select a service from the left')}</p>
                <p className="text-text-muted text-sm">{t('doc.orAsk', 'or ask the AI for any custom service')}</p>
              </motion.div>
            ) : isLoading ? (
              <motion.div key="loading" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="card p-12 flex flex-col items-center justify-center text-center h-80">
                <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1.5, ease: 'linear' }} className="w-12 h-12 mx-auto mb-4 rounded-full border-2 border-bg-border border-t-brand-primary" />
                <p className="text-text-secondary text-sm">{t('doc.aiGenerating', 'AI is generating your checklist...')}</p>
                <p className="text-text-muted text-xs mt-1">{t('doc.poweredBy', 'Powered by Gemini 2.5 Flash')}</p>
              </motion.div>
            ) : aiResult ? (
              <motion.div key="ai-result" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="card p-5 sm:p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-brand-primary/15 flex items-center justify-center">
                      <Sparkles size={14} className="text-brand-light" />
                    </div>
                    <div>
                      <h2 className="font-semibold text-text-primary text-sm">{t('doc.aiGenerated', 'AI-Generated Checklist')}</h2>
                      <p className="text-text-muted text-xs">{t('doc.poweredByGemini', 'Powered by Gemini AI')}</p>
                    </div>
                  </div>
                  <button onClick={() => { setAiResult(null); setCustomQuery(''); }} className="p-1.5 rounded-lg text-text-muted hover:text-text-primary hover:bg-bg-hover transition-colors text-xs">
                    ✕ Close
                  </button>
                </div>
                <div
                  className="prose-ai text-sm leading-relaxed max-h-[60vh] overflow-y-auto"
                  dangerouslySetInnerHTML={{
                    __html: aiResult
                      .replace(/\*\*(.*?)\*\*/g, '<strong class="text-text-accent font-semibold">$1</strong>')
                      .replace(/^(\d+)\. /gm, '<span class="text-brand-light font-semibold">$1.</span> ')
                      .replace(/📋|📝|⏱️|💰|🏢|📞|💡|⚠️/g, m => `<span class="text-base">${m}</span>`)
                      .replace(/\n/g, '<br/>')
                  }}
                />
                <div className="flex gap-2 mt-4 pt-4 border-t border-bg-border">
                  <button onClick={() => { setAiResult(null); setCustomQuery(''); }} className="btn-secondary flex-1 text-sm py-2 flex items-center justify-center gap-1.5">
                    <RefreshCw size={13} /> {t('doc.askAnother', 'Ask Another')}
                  </button>
                  {selected && (
                    <button onClick={() => { setAiResult(null); }} className="btn-primary flex-1 text-sm py-2 flex items-center justify-center gap-1.5">
                      <FileText size={13} /> {t('doc.viewChecklist', 'View Checklist')}
                    </button>
                  )}
                </div>
              </motion.div>
            ) : checklist ? (
              <motion.div key={selected} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }} className="card p-5 sm:p-6">
                <div className="flex items-start justify-between mb-5">
                  <div>
                    <h2 className="font-display text-xl font-bold text-text-primary">{checklist.title}</h2>
                    <div className="flex gap-4 mt-1.5">
                      <span className="text-xs text-text-muted">💰 {checklist.fee}</span>
                      <span className="text-xs text-text-muted">⏱️ {checklist.time}</span>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-2xl font-bold text-brand-light">{completedCount}/{docs.length}</div>
                    <div className="text-xs text-text-muted">{t('doc.ready', 'ready')}</div>
                  </div>
                </div>

                <div className="w-full bg-bg-card2 rounded-full h-2 mb-5">
                  <motion.div className="bg-brand-primary h-2 rounded-full" initial={{ width: 0 }} animate={{ width: docs.length ? `${(completedCount / docs.length) * 100}%` : '0%' }} transition={{ duration: 0.5 }} />
                </div>

                <div className="space-y-2 mb-5">
                  <h3 className="text-xs font-medium text-text-secondary uppercase tracking-wide mb-2">
                    {t('doc.requiredDocs', 'Required Documents')}
                  </h3>
                  {docs.map((doc, i) => (
                    <motion.button
                      key={i}
                      onClick={() => !doc.text.startsWith('  ') && toggleDoc(i)}
                      whileTap={!doc.text.startsWith('  ') ? { scale: 0.98 } : undefined}
                      className={cn(
                        'w-full flex items-start gap-3 px-3 py-2.5 rounded-xl text-left text-sm transition-all',
                        doc.text.startsWith('  ') ? 'cursor-default pl-8' : 'hover:bg-bg-hover cursor-pointer',
                        doc.checked ? 'opacity-60' : ''
                      )}
                    >
                      {!doc.text.startsWith('  ') && (
                        <div className="mt-0.5 shrink-0">
                          {doc.checked ? <CheckSquare size={16} className="text-emerald-400" /> : <Square size={16} className="text-text-muted" />}
                        </div>
                      )}
                      <span className={cn('transition-colors', doc.text.startsWith('  ') ? 'text-text-muted text-xs italic' : 'text-text-secondary', doc.checked ? 'line-through' : '')}>
                        {doc.text}
                      </span>
                    </motion.button>
                  ))}
                </div>

                <div className="bg-saffron/5 border border-saffron/15 rounded-xl p-4 mb-4">
                  <h3 className="text-xs font-medium text-saffron mb-2">
                    {t('doc.proTips', 'Pro Tips')}
                  </h3>
                  <ul className="space-y-1">
                    {checklist.tips.map((tip, i) => (
                      <li key={i} className="text-xs text-text-muted flex items-start gap-1.5">
                        <span className="text-saffron mt-0.5">•</span>{tip}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="flex gap-2">
                  <button onClick={handleAIForSelected} disabled={isLoading} className="flex-1 btn-secondary flex items-center justify-center gap-1.5 text-sm py-2.5">
                    <Sparkles size={13} /> {t('doc.aiDeepDive', 'Get AI Deep-Dive')}
                  </button>
                  <button onClick={() => toast.success('Download feature coming soon!')} className="flex-1 btn-secondary flex items-center justify-center gap-1.5 text-sm py-2.5">
                    <Download size={13} /> {t('doc.downloadPDF', 'Download PDF')}
                  </button>
                </div>
              </motion.div>
            ) : null}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
