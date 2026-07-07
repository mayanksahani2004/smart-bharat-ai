'use client';
// app/services/page.tsx – Translated Government Services Finder
import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import {
  Search, ExternalLink, ChevronDown, ChevronUp,
  Star, BookOpen, X, RefreshCw, Sparkles,
  User, MapPin, Briefcase, BadgeIndianRupee
} from 'lucide-react';
import { GOVERNMENT_SERVICES, SERVICE_CATEGORIES } from '@/lib/constants/services';
import type { GovernmentService, ServiceCategory } from '@/lib/types';
import { useTranslation } from '@/lib/hooks/useTranslation';
import { cn } from '@/lib/utils';

// ─── AI Eligibility Modal ────────────────────────────────────────────────────
function EligibilityModal({
  service,
  onClose,
}: {
  service: GovernmentService;
  onClose: () => void;
}) {
  const { t } = useTranslation();
  const [step, setStep] = useState<'form' | 'loading' | 'result'>('form');
  const [result, setResult] = useState('');
  const [profile, setProfile] = useState({
    age: '',
    occupation: '',
    income: '',
    state: '',
  });

  const checkEligibility = async () => {
    setStep('loading');
    try {
      const res = await fetch('/api/ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'eligibility',
          serviceData: {
            name: service.name,
            ministry: service.ministry,
            description: service.description,
            eligibility: service.eligibility,
            benefits: service.benefits,
            documents: service.documents,
          },
          userProfile: profile,
          messages: [
            {
              role: 'user',
              content: `Check my eligibility for ${service.name}. I am ${profile.age ? profile.age + ' years old' : 'age not specified'}, occupation: ${profile.occupation || 'not specified'}, annual income: ${profile.income || 'not specified'}, state: ${profile.state || 'not specified'}.`,
            },
          ],
          language: 'en',
        }),
      });
      const data = await res.json();
      setResult(data.content);
      setStep('result');
    } catch {
      toast.error('Failed to check eligibility. Please try again.');
      setStep('form');
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
      <motion.div
        initial={{ scale: 0.92, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.92, y: 20 }}
        onClick={e => e.stopPropagation()}
        className="relative w-full max-w-lg max-h-[85vh] overflow-y-auto card p-6 z-10"
      >
        {/* Header */}
        <div className="flex items-start justify-between mb-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Sparkles size={16} className="text-brand-light" />
              <h2 className="font-display text-lg font-bold text-text-primary">
                {t('elig.title', 'AI Eligibility Check')}
              </h2>
            </div>
            <p className="text-text-muted text-xs">{service.name}</p>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg text-text-muted hover:text-text-primary hover:bg-bg-hover transition-colors">
            <X size={16} />
          </button>
        </div>

        <AnimatePresence mode="wait">
          {step === 'form' && (
            <motion.div key="form" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <p className="text-text-secondary text-sm mb-4">
                {t('elig.subtitle', 'Tell us about yourself and our AI will assess your eligibility')}
              </p>
              <div className="space-y-3">
                <div>
                  <label className="flex items-center gap-1.5 text-text-secondary text-xs font-medium mb-1">
                    <User size={11} /> {t('elig.age', 'Age')}
                  </label>
                  <input
                    value={profile.age}
                    onChange={e => setProfile(p => ({ ...p, age: e.target.value }))}
                    placeholder="e.g., 28"
                    className="w-full bg-bg-secondary border border-bg-border rounded-xl px-3 py-2.5 text-sm text-text-primary placeholder-text-muted focus:outline-none focus:border-brand-primary/50"
                  />
                </div>
                <div>
                  <label className="flex items-center gap-1.5 text-text-secondary text-xs font-medium mb-1">
                    <Briefcase size={11} /> {t('elig.occupation', 'Occupation')}
                  </label>
                  <select
                    value={profile.occupation}
                    onChange={e => setProfile(p => ({ ...p, occupation: e.target.value }))}
                    className="w-full bg-bg-secondary border border-bg-border rounded-xl px-3 py-2.5 text-sm text-text-secondary focus:outline-none focus:border-brand-primary/50"
                  >
                    <option value="">{t('elig.selectOcc', 'Select occupation')}</option>
                    <option value="Farmer">Farmer</option>
                    <option value="Salaried Employee">Salaried Employee</option>
                    <option value="Self-employed / Business">Self-employed / Business</option>
                    <option value="Student">Student</option>
                    <option value="Homemaker">Homemaker</option>
                    <option value="Daily Wage Worker">Daily Wage Worker</option>
                    <option value="Artisan / Craftsperson">Artisan / Craftsperson</option>
                    <option value="Unemployed">Unemployed</option>
                    <option value="Retired / Senior Citizen">Retired / Senior Citizen</option>
                  </select>
                </div>
                <div>
                  <label className="flex items-center gap-1.5 text-text-secondary text-xs font-medium mb-1">
                    <BadgeIndianRupee size={11} /> {t('elig.income', 'Annual Family Income')}
                  </label>
                  <select
                    value={profile.income}
                    onChange={e => setProfile(p => ({ ...p, income: e.target.value }))}
                    className="w-full bg-bg-secondary border border-bg-border rounded-xl px-3 py-2.5 text-sm text-text-secondary focus:outline-none focus:border-brand-primary/50"
                  >
                    <option value="">{t('elig.selectIncome', 'Select income range')}</option>
                    <option value="Below ₹1 lakh">Below ₹1 lakh</option>
                    <option value="₹1 - 2.5 lakh">₹1 - 2.5 lakh</option>
                    <option value="₹2.5 - 5 lakh">₹2.5 - 5 lakh</option>
                    <option value="₹5 - 8 lakh">₹5 - 8 lakh</option>
                    <option value="₹8 - 12 lakh">₹8 - 12 lakh</option>
                    <option value="Above ₹12 lakh">Above ₹12 lakh</option>
                  </select>
                </div>
                <div>
                  <label className="flex items-center gap-1.5 text-text-secondary text-xs font-medium mb-1">
                    <MapPin size={11} /> {t('elig.stateLbl', 'State')}
                  </label>
                  <input
                    value={profile.state}
                    onChange={e => setProfile(p => ({ ...p, state: e.target.value }))}
                    placeholder="e.g., Maharashtra"
                    className="w-full bg-bg-secondary border border-bg-border rounded-xl px-3 py-2.5 text-sm text-text-primary placeholder-text-muted focus:outline-none focus:border-brand-primary/50"
                  />
                </div>
              </div>
              <button
                onClick={checkEligibility}
                className="btn-primary w-full mt-5 flex items-center justify-center gap-2 py-3"
              >
                <Sparkles size={14} />
                {t('elig.check', 'Check Eligibility with AI')}
              </button>
            </motion.div>
          )}

          {step === 'loading' && (
            <motion.div key="loading" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="py-12 text-center">
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ repeat: Infinity, duration: 1.5, ease: 'linear' }}
                className="w-10 h-10 mx-auto mb-4 rounded-full border-2 border-bg-border border-t-brand-primary"
              />
              <p className="text-text-secondary text-sm">{t('elig.analyzing', 'AI is analysing your eligibility...')}</p>
              <p className="text-text-muted text-xs mt-1">{t('elig.wait', 'This may take a few seconds')}</p>
            </motion.div>
          )}

          {step === 'result' && (
            <motion.div key="result" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
              <div
                className="prose-ai text-sm leading-relaxed max-h-[50vh] overflow-y-auto mb-4 whitespace-pre-wrap"
                dangerouslySetInnerHTML={{
                  __html: result
                    .replace(/\*\*(.*?)\*\*/g, '<strong class="text-text-accent font-semibold">$1</strong>')
                    .replace(/^(\d+)\. /gm, '<span class="text-brand-light font-semibold">$1.</span> ')
                    .replace(/✅/g, '<span class="text-emerald-400">✅</span>')
                    .replace(/❌/g, '<span class="text-red-400">❌</span>')
                    .replace(/\n/g, '<br/>')
                }}
              />
              <div className="flex gap-2">
                <button onClick={() => { setStep('form'); setResult(''); }} className="btn-secondary flex-1 py-2 text-sm flex items-center justify-center gap-1.5">
                  <RefreshCw size={13} /> {t('elig.checkAgain', 'Check Again')}
                </button>
                <a href={service.applyUrl} target="_blank" rel="noopener noreferrer" className="btn-primary flex-1 py-2 text-sm flex items-center justify-center gap-1.5">
                  <ExternalLink size={13} /> {t('svc.applyNow', 'Apply Now')}
                </a>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </motion.div>
  );
}

// ─── Service Card ────────────────────────────────────────────────────────────
function ServiceCard({ service, index }: { service: GovernmentService; index: number }) {
  const { t } = useTranslation();
  const [expanded, setExpanded] = useState(false);
  const [showEligibility, setShowEligibility] = useState(false);

  const categoryColors: Record<ServiceCategory, string> = {
    health: 'bg-rose-500/15 text-rose-400 border-rose-500/20',
    education: 'bg-blue-500/15 text-blue-400 border-blue-500/20',
    agriculture: 'bg-green-500/15 text-green-400 border-green-500/20',
    housing: 'bg-orange-500/15 text-orange-400 border-orange-500/20',
    finance: 'bg-purple-500/15 text-purple-400 border-purple-500/20',
    social_welfare: 'bg-cyan-500/15 text-cyan-400 border-cyan-500/20',
    employment: 'bg-yellow-500/15 text-yellow-400 border-yellow-500/20',
    women_child: 'bg-pink-500/15 text-pink-400 border-pink-500/20',
  };

  return (
    <>
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: Math.min(index * 0.05, 0.4) }}
        className="card p-5 group"
      >
        <div className="flex items-start justify-between gap-3 mb-3">
          <div className="flex-1">
            <div className="flex items-center gap-2 flex-wrap mb-1">
              <span className={`text-xs px-2 py-0.5 rounded-full border font-medium ${categoryColors[service.category]}`}>
                {service.category.replace('_', ' ')}
              </span>
              {service.isPopular && (
                <span className="flex items-center gap-0.5 text-xs text-saffron">
                  <Star size={10} className="fill-saffron" /> Popular
                </span>
              )}
            </div>
            <h3 className="font-semibold text-text-primary group-hover:text-brand-light transition-colors text-sm">
              {service.name}
            </h3>
            <p className="text-text-muted text-xs mt-0.5">{service.ministry}</p>
          </div>
        </div>

        <p className="text-text-secondary text-xs leading-relaxed mb-3">{service.description}</p>

        <div className="bg-brand-primary/5 border border-brand-primary/10 rounded-xl p-3 mb-3">
          <p className="text-xs font-medium text-brand-light mb-1">💰 {t('svc.benefit', 'Benefit')}</p>
          <p className="text-text-secondary text-xs">{service.benefits}</p>
        </div>

        <div className="flex flex-wrap gap-1.5 mb-3">
          {service.tags.slice(0, 4).map(tag => (
            <span key={tag} className="text-xs px-2 py-0.5 rounded-full bg-bg-card2 text-text-muted">{tag}</span>
          ))}
        </div>

        <button
          onClick={() => setExpanded(!expanded)}
          className="flex items-center gap-1 text-xs text-text-muted hover:text-brand-light transition-colors"
        >
          {expanded ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
          {expanded ? t('svc.lessDetails', 'Less details') : t('svc.eligDocs', 'Eligibility & Documents')}
        </button>

        {expanded && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="mt-3 pt-3 border-t border-bg-border space-y-3">
            <div>
              <p className="text-xs font-medium text-text-secondary mb-1.5">✅ {t('svc.eligibility', 'Eligibility')}</p>
              <ul className="space-y-1">
                {service.eligibility.map((e, i) => (
                  <li key={i} className="text-xs text-text-muted flex items-start gap-1.5">
                    <span className="text-emerald-400 mt-0.5">•</span>{e}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <p className="text-xs font-medium text-text-secondary mb-1.5">📄 {t('svc.docsNeeded', 'Documents Needed')}</p>
              <ul className="space-y-1">
                {service.documents.map((d, i) => (
                  <li key={i} className="text-xs text-text-muted flex items-start gap-1.5">
                    <span className="text-brand-light mt-0.5">•</span>{d}
                  </li>
                ))}
              </ul>
            </div>
          </motion.div>
        )}

        <div className="flex gap-2 mt-3 pt-3 border-t border-bg-border">
          <a href={service.applyUrl} target="_blank" rel="noopener noreferrer" className="flex-1 btn-primary flex items-center justify-center gap-1.5 text-xs py-2">
            <ExternalLink size={11} /> {t('svc.applyNow', 'Apply Now')}
          </a>
          <button
            onClick={() => setShowEligibility(true)}
            className="flex-1 btn-secondary flex items-center justify-center gap-1.5 text-xs py-2"
          >
            <Sparkles size={11} /> {t('svc.aiEligibility', 'AI Eligibility')}
          </button>
        </div>
      </motion.div>

      <AnimatePresence>
        {showEligibility && (
          <EligibilityModal service={service} onClose={() => setShowEligibility(false)} />
        )}
      </AnimatePresence>
    </>
  );
}

// ─── Page ────────────────────────────────────────────────────────────────────
export default function ServicesPage() {
  const { t } = useTranslation();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<ServiceCategory | 'all'>('all');

  const filtered = useMemo(() => {
    return GOVERNMENT_SERVICES.filter(s => {
      const matchSearch = !search ||
        s.name.toLowerCase().includes(search.toLowerCase()) ||
        s.description.toLowerCase().includes(search.toLowerCase()) ||
        s.tags.some(t => t.toLowerCase().includes(search.toLowerCase()));
      const matchCat = category === 'all' || s.category === category;
      return matchSearch && matchCat;
    });
  }, [search, category]);

  const popular = GOVERNMENT_SERVICES.filter(s => s.isPopular);

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="mb-8 text-center">
        <motion.h1 initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }} className="font-display text-3xl font-bold text-text-primary flex items-center justify-center gap-2 mb-2">
          <BookOpen size={26} className="text-purple-400" />
          {t('svc.title', 'Government Services & Schemes')}
        </motion.h1>
        <p className="text-text-muted">
          {t('svc.subtitle', 'Browse central & state government schemes')} · <span className="text-brand-light">{t('svc.aiPowered', 'AI-powered eligibility check')}</span>
        </p>
      </div>

      <div className="max-w-xl mx-auto mb-6">
        <div className="relative">
          <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-text-muted" />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder={t('svc.search', 'Search schemes by name, category, or keyword...')}
            className="w-full bg-bg-card border border-bg-border rounded-2xl pl-11 pr-4 py-3.5 text-sm text-text-primary placeholder-text-muted focus:outline-none focus:border-brand-primary/50 focus:ring-1 focus:ring-brand-primary/20 transition-all"
          />
        </div>
      </div>

      <div className="flex flex-wrap gap-2 justify-center mb-8">
        {SERVICE_CATEGORIES.map(cat => (
          <button key={cat.id} onClick={() => setCategory(cat.id as ServiceCategory | 'all')} className={cn(
            'flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium border transition-all',
            category === cat.id ? 'bg-brand-primary text-white border-brand-primary shadow-glow-sm' : 'bg-bg-card text-text-muted border-bg-border hover:text-text-primary hover:border-brand-primary/30'
          )}>
            <span>{cat.icon}</span> {cat.label}
          </button>
        ))}
      </div>

      {!search && category === 'all' && (
        <div className="mb-8">
          <div className="flex items-center gap-2 mb-4">
            <Star size={16} className="text-saffron fill-saffron" />
            <h2 className="font-semibold text-text-primary">{t('svc.popular', 'Most Popular Schemes')}</h2>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {popular.map(s => (
              <div key={s.id} className="card p-4 border-saffron/15 hover:border-saffron/30">
                <div className="flex items-start justify-between mb-2">
                  <h3 className="font-semibold text-text-primary text-sm">{s.name}</h3>
                  <Star size={12} className="text-saffron fill-saffron shrink-0 mt-0.5" />
                </div>
                <p className="text-text-muted text-xs mb-2 line-clamp-2">{s.description}</p>
                <p className="text-emerald-400 text-xs font-medium">{s.benefits.substring(0, 60)}...</p>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="mb-4 flex items-center gap-2">
        <h2 className="font-semibold text-text-primary">
          {search || category !== 'all' ? `${filtered.length} ${t('svc.results', 'results')}` : t('svc.allSchemes', 'All Schemes')}
        </h2>
        {search && <span className="text-text-muted text-sm">{t('svc.for', 'for')} &quot;{search}&quot;</span>}
      </div>

      {filtered.length === 0 ? (
        <div className="text-center py-16 card">
          <Search size={32} className="mx-auto mb-3 text-text-muted opacity-40" />
          <p className="text-text-secondary">{t('svc.noResults', 'No schemes found. Try a different search term.')}</p>
          <button onClick={() => { setSearch(''); setCategory('all'); }} className="mt-3 btn-secondary text-sm px-4 py-2">
            {t('svc.clearFilters', 'Clear Filters')}
          </button>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((s, i) => <ServiceCard key={s.id} service={s} index={i} />)}
        </div>
      )}
    </div>
  );
}
