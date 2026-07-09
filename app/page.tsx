'use client';
// app/page.tsx – Translated Landing Page
import { useRef } from 'react';
import Link from 'next/link';
import { motion, useInView } from 'framer-motion';
import CountUp from 'react-countup';
import {
  Bot, FileText, LayoutDashboard, Search,
  Shield, Zap, Globe, ArrowRight, ChevronRight,
  CheckCircle, Users, TrendingUp, Award, Star
} from 'lucide-react';
import { useTranslation } from '@/lib/hooks/useTranslation';
import { useApp } from '@/lib/context/AppContext';
import { cn } from '@/lib/utils';
import type { Language } from '@/lib/types';

function StatCard({ stat, index }: { stat: { label: string; value: number; suffix: string; icon: React.ComponentType<{ size: number; className?: string }>; color: string }; index: number }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true });
  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 24 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ delay: index * 0.1, duration: 0.5 }}
      className="card p-5 text-center"
    >
      <stat.icon size={22} className={`mx-auto mb-2 ${stat.color}`} />
      <div className="text-3xl font-display font-bold text-text-primary">
        {inView ? (
          <CountUp end={stat.value} duration={2.5} separator="," suffix={stat.suffix} />
        ) : '0'}
      </div>
      <div className="text-text-muted text-sm mt-1">{stat.label}</div>
    </motion.div>
  );
}

export default function LandingPage() {
  const { t, currentLanguage } = useTranslation();
  const { setLanguage } = useApp();
  const featuresRef = useRef(null);
  const inView = useInView(featuresRef, { once: true, margin: '-100px' });

  const STATS = [
    { label: t('landing.stat1', 'Citizens Helped'), value: 18420, suffix: '+', icon: Users, color: 'text-brand-light' },
    { label: t('landing.stat2', 'Complaints Resolved'), value: 2931, suffix: '+', icon: CheckCircle, color: 'text-green-400' },
    { label: t('landing.stat3', 'Schemes Available'), value: 1500, suffix: '+', icon: Search, color: 'text-saffron' },
    { label: t('landing.stat4', 'Avg. Resolution Time'), value: 12, suffix: ` ${t('landing.days', 'days')}`, icon: TrendingUp, color: 'text-pink-400' },
  ];

  const FEATURES = [
    {
      icon: Bot,
      title: t('landing.feat1Title', 'AI Civic Companion'),
      description: t('landing.feat1Desc', 'Get instant answers about government schemes, document requirements, and your civic rights — powered by advanced AI.'),
      href: '/assistant',
      color: 'from-brand-primary/20 to-brand-dark/10',
      iconColor: 'text-brand-light',
      badge: 'Multilingual',
    },
    {
      icon: FileText,
      title: t('landing.feat3Title', 'Complaint Tracker'),
      description: t('landing.feat3Desc', 'File, track, and resolve public issues. From potholes to power cuts — every complaint gets a unique ID and real-time updates.'),
      href: '/complaints',
      color: 'from-saffron/20 to-orange-600/10',
      iconColor: 'text-saffron',
      badge: 'Real-time',
    },
    {
      icon: LayoutDashboard,
      title: t('landing.feat6Title', 'Analytics Dashboard'),
      description: t('landing.feat6Desc', 'Live analytics showing complaint trends, resolution rates, and most accessed services — total transparency.'),
      href: '/dashboard',
      color: 'from-emerald-500/20 to-green-600/10',
      iconColor: 'text-emerald-400',
      badge: 'Live Data',
    },
    {
      icon: Search,
      title: t('landing.feat2Title', 'Scheme Finder'),
      description: t('landing.feat2Desc', 'Discover 1500+ government schemes you\'re eligible for — filtered by state, income, occupation, and more.'),
      href: '/services',
      color: 'from-purple-500/20 to-violet-600/10',
      iconColor: 'text-purple-400',
      badge: '30+ Schemes',
    },
    {
      icon: Globe,
      title: t('landing.feat5Title', 'Multilingual Support'),
      description: t('landing.feat5Desc', 'Communicate in English, Hindi, Tamil, Bengali, Telugu, or Marathi. AI responds in your preferred language.'),
      href: '/assistant',
      color: 'from-cyan-500/20 to-blue-600/10',
      iconColor: 'text-cyan-400',
      badge: '6 Languages',
    },
    {
      icon: Shield,
      title: t('landing.feat4Title', 'Document Helper'),
      description: t('landing.feat4Desc', 'Instant checklists for any government service. Know exactly what you need before you visit the office.'),
      href: '/documents',
      color: 'from-rose-500/20 to-red-600/10',
      iconColor: 'text-rose-400',
      badge: 'AI-Powered',
    },
  ];

  const HOW_IT_WORKS = [
    { step: '01', title: t('landing.step1Title', 'Ask Your Query'), desc: t('landing.step1Desc', 'Type your question in any language — about schemes, documents, complaints, or rights.') },
    { step: '02', title: t('landing.step2Title', 'AI Analyzes & Responds'), desc: t('landing.step2Desc', 'Our Gemini-powered AI understands your needs and provides accurate, personalized guidance.') },
    { step: '03', title: t('landing.step3Title', 'Take Action'), desc: t('landing.step3Desc', 'Apply for schemes, file complaints, or download checklists — all from one platform.') },
  ];

  return (
    <div className="relative">
      {/* Background orbs */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[600px] bg-brand-primary/8 rounded-full blur-3xl" />
        <div className="absolute top-1/3 -right-40 w-[500px] h-[500px] bg-saffron/6 rounded-full blur-3xl" />
        <div className="absolute bottom-1/3 -left-40 w-[400px] h-[400px] bg-green-india/5 rounded-full blur-3xl" />
      </div>

      {/* ─── Hero ─────────────────────────────────────────────── */}
      <section className="relative min-h-[88vh] flex flex-col items-center justify-center px-4 pt-8 pb-16 text-center">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-brand-primary/10 border border-brand-primary/25 text-brand-light text-xs font-medium mb-6"
        >
          <Zap size={11} className="fill-brand-light" />
          {t('landing.badge', 'Powered by Generative AI · For Every Indian Citizen')}
          <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.1 }}
          className="font-display text-5xl sm:text-6xl md:text-7xl font-extrabold text-text-primary max-w-4xl leading-tight mb-4"
        >
          {t('landing.hero1', 'Your Smart')}{' '}
          <span className="gradient-text">{t('landing.hero2', 'Civic Companion')}</span>
          {t('landing.hero3', '') && <br />}
          {t('landing.hero3', '') && <span className="text-text-secondary text-4xl sm:text-5xl md:text-6xl">{t('landing.hero3', 'for')}</span>}
          {' '}
          <span className="gradient-text-saffron">{t('landing.hero4', 'Bharat')}</span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.2 }}
          className="text-text-secondary text-lg sm:text-xl max-w-2xl leading-relaxed mb-8"
        >
          {t('landing.subtitle', 'Access 1500+ government schemes, file civic complaints, get AI-powered document guidance, and receive personalized assistance in your language — all in one place.')}
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.3 }}
          className="flex flex-col sm:flex-row gap-3 mb-12"
        >
          <Link href="/assistant" className="btn-primary flex items-center justify-center gap-2 text-sm px-6 py-3">
            <Bot size={16} />
            {t('landing.cta1', 'Start AI Conversation')}
            <ChevronRight size={14} />
          </Link>
          <Link href="/dashboard" className="btn-secondary flex items-center justify-center gap-2 text-sm px-6 py-3">
            <LayoutDashboard size={16} />
            {t('landing.cta2', 'View Live Dashboard')}
          </Link>
        </motion.div>

        {/* Language pills */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="flex flex-wrap justify-center gap-2 mb-12"
        >
          {[
            { code: 'hi', label: 'हिन्दी' },
            { code: 'en', label: 'English' },
            { code: 'ta', label: 'தமிழ்' },
            { code: 'bn', label: 'বাংলা' },
            { code: 'te', label: 'తెలుగు' },
            { code: 'mr', label: 'मराठी' }
          ].map(lang => (
            <button
              key={lang.code}
              onClick={() => setLanguage(lang.code as Language)}
              className={cn(
                'px-3 py-1 rounded-full border text-xs transition-all cursor-pointer',
                currentLanguage === lang.code
                  ? 'bg-brand-primary/10 border-brand-primary/50 text-brand-light font-medium'
                  : 'bg-bg-card border-bg-border text-text-muted hover:border-brand-primary/30 hover:text-text-primary'
              )}
            >
              {lang.label}
            </button>
          ))}
        </motion.div>

        {/* Stats row */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 w-full max-w-3xl">
          {STATS.map((stat, i) => <StatCard key={stat.label} stat={stat} index={i} />)}
        </div>
      </section>

      {/* ─── How it Works ─────────────────────────────────────── */}
      <section className="px-4 py-20 max-w-5xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-text-primary mb-3">
            {t('landing.howTitle', 'How It Works')}
          </h2>
          <p className="text-text-secondary">{t('landing.howSubtitle', 'Three simple steps to access any government service')}</p>
        </motion.div>
        <div className="grid md:grid-cols-3 gap-6">
          {HOW_IT_WORKS.map((step, i) => (
            <motion.div
              key={step.step}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.15 }}
              className="card p-6 relative"
            >
              <div className="text-5xl font-display font-black text-brand-primary/20 mb-4">{step.step}</div>
              <h3 className="font-semibold text-text-primary mb-2">{step.title}</h3>
              <p className="text-text-secondary text-sm leading-relaxed">{step.desc}</p>
              {i < 2 && (
                <ArrowRight size={20} className="absolute -right-4 top-1/2 -translate-y-1/2 text-brand-primary/30 hidden md:block" />
              )}
            </motion.div>
          ))}
        </div>
      </section>

      {/* ─── Features Grid ────────────────────────────────────── */}
      <section ref={featuresRef} className="px-4 py-20 max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          className="text-center mb-12"
        >
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-text-primary mb-3">
            {t('landing.featuresTitle', 'Everything You Need')}
          </h2>
          <p className="text-text-secondary max-w-xl mx-auto">
            {t('landing.featuresSubtitle', 'A complete civic companion powered by AI')}
          </p>
        </motion.div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {FEATURES.map((feature, i) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 24 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ delay: i * 0.08 }}
              whileHover={{ scale: 1.02 }}
            >
              <Link href={feature.href} className="block h-full card p-5 group">
                <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${feature.color} flex items-center justify-center mb-4`}>
                  <feature.icon size={18} className={feature.iconColor} />
                </div>
                <div className="flex items-start justify-between mb-2">
                  <h3 className="font-semibold text-text-primary group-hover:text-brand-light transition-colors">
                    {feature.title}
                  </h3>
                  <span className="text-xs px-2 py-0.5 rounded-full bg-brand-primary/10 text-brand-light border border-brand-primary/20 shrink-0 ml-2">
                    {feature.badge}
                  </span>
                </div>
                <p className="text-text-secondary text-sm leading-relaxed">{feature.description}</p>
                <div className="mt-4 flex items-center gap-1 text-brand-light text-sm font-medium opacity-0 group-hover:opacity-100 transition-opacity">
                  Explore <ArrowRight size={13} />
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ─── CTA Banner ────────────────────────────────────────── */}
      <section className="px-4 py-20">
        <motion.div
          initial={{ opacity: 0, scale: 0.97 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          className="max-w-3xl mx-auto card p-10 text-center relative overflow-hidden"
        >
          <div className="absolute inset-0 bg-gradient-to-br from-brand-primary/10 via-transparent to-saffron/5" />
          <div className="relative z-10">
            <Award size={32} className="mx-auto mb-4 text-brand-light" />
            <h2 className="font-display text-3xl font-bold text-text-primary mb-3">
              {t('landing.ctaTitle', 'Ready to simplify your civic journey?')}
            </h2>
            <p className="text-text-secondary mb-6">
              {t('landing.ctaSubtitle', 'Join thousands of citizens using Smart Bharat AI')}
            </p>
            <Link href="/assistant" className="btn-primary inline-flex items-center gap-2 px-8 py-3">
              <Bot size={16} />
              {t('landing.ctaButton', "Get Started — It's Free")}
            </Link>
          </div>
        </motion.div>
      </section>

      {/* Footer */}
      <footer className="border-t border-bg-border px-4 py-8">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-text-muted text-sm">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-md bg-gradient-to-br from-brand-primary to-saffron flex items-center justify-center text-white text-xs font-bold">SB</div>
            <span>Smart Bharat · AI-Powered Civic Companion</span>
          </div>
          <div className="flex items-center gap-1">
            <span className="flex items-center gap-1">
              <Star size={12} className="fill-saffron text-saffron" />
              Built for India · Made with pride
            </span>
          </div>
          <div>© 2024 Smart Bharat. All rights reserved.</div>
        </div>
      </footer>
    </div>
  );
}
