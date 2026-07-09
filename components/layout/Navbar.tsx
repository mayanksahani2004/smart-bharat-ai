'use client';
/* eslint-disable react-hooks/set-state-in-effect */
// components/layout/Navbar.tsx
import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { useEffect } from 'react';
import {
  Bot, LayoutDashboard, FileText, Search,
  Menu, X, Globe, ChevronDown, Bell, Eye, Type,
} from 'lucide-react';
import { useApp } from '@/lib/context/AppContext';
import { useTranslation } from '@/lib/hooks/useTranslation';
import type { Language } from '@/lib/types';
import { cn } from '@/lib/utils';

const LANGUAGES: { code: Language; label: string; native: string }[] = [
  { code: 'en', label: 'English', native: 'EN' },
  { code: 'hi', label: 'Hindi', native: 'हिं' },
  { code: 'ta', label: 'Tamil', native: 'தமி' },
  { code: 'bn', label: 'Bengali', native: 'বাং' },
  { code: 'te', label: 'Telugu', native: 'తెలు' },
  { code: 'mr', label: 'Marathi', native: 'मरा' },
];

export default function Navbar() {
  const pathname = usePathname();
  const { state, setLanguage } = useApp();
  const { t } = useTranslation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [langOpen, setLangOpen] = useState(false);
  const [contrast, setContrast] = useState(false);
  const [textSize, setTextSize] = useState<'normal' | 'medium' | 'large'>('normal');

  useEffect(() => {
    // Sync settings on mount
    const savedContrast = localStorage.getItem('a11y-contrast') === 'true';
    const savedTextSize = (localStorage.getItem('a11y-text-size') || 'normal') as 'normal' | 'medium' | 'large';

    setContrast(savedContrast);
    setTextSize(savedTextSize);

    if (savedContrast) {
      document.documentElement.classList.add('a11y-contrast');
    }
    if (savedTextSize === 'medium') {
      document.documentElement.classList.add('a11y-text-md');
    } else if (savedTextSize === 'large') {
      document.documentElement.classList.add('a11y-text-lg');
    }
  }, []);

  const toggleContrast = () => {
    const newVal = !contrast;
    setContrast(newVal);
    localStorage.setItem('a11y-contrast', String(newVal));
    if (newVal) {
      document.documentElement.classList.add('a11y-contrast');
    } else {
      document.documentElement.classList.remove('a11y-contrast');
    }
  };

  const cycleTextSize = () => {
    let next: 'normal' | 'medium' | 'large' = 'normal';
    if (textSize === 'normal') next = 'medium';
    else if (textSize === 'medium') next = 'large';

    setTextSize(next);
    localStorage.setItem('a11y-text-size', next);

    document.documentElement.classList.remove('a11y-text-md', 'a11y-text-lg');
    if (next === 'medium') {
      document.documentElement.classList.add('a11y-text-md');
    } else if (next === 'large') {
      document.documentElement.classList.add('a11y-text-lg');
    }
  };

  const currentLang = LANGUAGES.find(l => l.code === state.language) || LANGUAGES[0];

  const navLinks = [
    { href: '/dashboard', label: t('nav.dashboard', 'Dashboard'), icon: LayoutDashboard },
    { href: '/assistant', label: t('nav.assistant', 'AI Assistant'), icon: Bot },
    { href: '/complaints', label: t('nav.complaints', 'Complaints'), icon: FileText },
    { href: '/services', label: t('nav.services', 'Services'), icon: Search },
    { href: '/documents', label: t('nav.documents', 'Documents'), icon: FileText },
  ];

  return (
    <header className="sticky top-0 z-50 glass-strong border-b border-bg-border">
      <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between gap-4">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2.5 shrink-0">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-brand-primary to-saffron flex items-center justify-center text-white font-bold text-sm shadow-glow-sm">
            SB
          </div>
          <div className="hidden sm:block">
            <span className="font-display font-bold text-text-primary text-base leading-none">Smart Bharat</span>
            <div className="tricolor-bar w-full mt-0.5" />
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-1">
          {navLinks.map(({ href, label, icon: Icon }) => {
            const active = pathname === href || pathname.startsWith(href + '/');
            return (
              <Link
                key={href}
                href={href}
                className={cn(
                  'flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-all duration-200',
                  active
                    ? 'bg-brand-primary/15 text-brand-light border border-brand-primary/25'
                    : 'text-text-secondary hover:text-text-primary hover:bg-bg-hover'
                )}
              >
                <Icon size={14} />
                {label}
              </Link>
            );
          })}
        </nav>

        {/* Right section */}
        <div className="flex items-center gap-2">
          {/* Language selector */}
          <div className="relative">
            <button
              onClick={() => setLangOpen(!langOpen)}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-bg-card border border-bg-border text-text-secondary hover:text-text-primary hover:border-brand-primary/30 transition-all text-sm"
            >
              <Globe size={13} />
              <span className="font-medium">{currentLang.native}</span>
              <ChevronDown size={11} className={cn('transition-transform', langOpen && 'rotate-180')} />
            </button>
            <AnimatePresence>
              {langOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 6, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 6, scale: 0.95 }}
                  transition={{ duration: 0.15 }}
                  className="absolute right-0 top-full mt-2 w-40 glass rounded-xl overflow-hidden shadow-card border border-bg-border z-50"
                >
                  {LANGUAGES.map(lang => (
                    <button
                      key={lang.code}
                      onClick={() => { setLanguage(lang.code); setLangOpen(false); }}
                      className={cn(
                        'w-full flex items-center gap-2 px-3 py-2 text-sm transition-colors',
                        lang.code === state.language
                          ? 'text-brand-light bg-brand-primary/10'
                          : 'text-text-secondary hover:text-text-primary hover:bg-bg-hover'
                      )}
                    >
                      <span className="font-medium w-8 text-center">{lang.native}</span>
                      <span>{lang.label}</span>
                    </button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Accessibility: Contrast Toggle */}
          <button
            onClick={toggleContrast}
            aria-label="Toggle High Contrast"
            title="Toggle High Contrast Mode"
            className={cn(
              'p-2 rounded-lg border transition-all text-text-secondary hover:text-text-primary cursor-pointer',
              contrast ? 'bg-brand-primary/20 border-brand-primary text-brand-light' : 'bg-bg-card border-bg-border hover:border-brand-primary/30'
            )}
          >
            <Eye size={14} />
          </button>

          {/* Accessibility: Text Size Toggle */}
          <button
            onClick={cycleTextSize}
            aria-label="Cycle Text Size"
            title="Cycle Text Size (Normal / Medium / Large)"
            className="flex items-center gap-1 p-2 rounded-lg bg-bg-card border border-bg-border text-text-secondary hover:text-text-primary hover:border-brand-primary/30 transition-all cursor-pointer"
          >
            <Type size={14} />
            <span className="text-[9px] font-black leading-none">
              {textSize === 'normal' ? 'A' : textSize === 'medium' ? 'A+' : 'A++'}
            </span>
          </button>

          {/* Notification bell */}
          <button className="relative p-2 rounded-lg text-text-secondary hover:text-text-primary hover:bg-bg-hover transition-colors">
            <Bell size={16} />
            <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 bg-saffron rounded-full" />
          </button>

          {/* CTA */}
          <Link
            href="/assistant"
            className="hidden sm:flex items-center gap-1.5 btn-primary text-xs px-3 py-2"
          >
            <Bot size={13} />
            {t('nav.askAI', 'Ask AI')}
          </Link>

          {/* Mobile hamburger */}
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="md:hidden p-2 rounded-lg text-text-secondary hover:text-text-primary hover:bg-bg-hover transition-colors"
          >
            {mobileOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>

      {/* Mobile Nav */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden border-t border-bg-border bg-bg-secondary"
          >
            <nav className="p-3 flex flex-col gap-1">
              {navLinks.map(({ href, label, icon: Icon }) => {
                const active = pathname === href;
                return (
                  <Link
                    key={href}
                    href={href}
                    onClick={() => setMobileOpen(false)}
                    className={cn(
                      'flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm font-medium transition-all',
                      active
                        ? 'bg-brand-primary/15 text-brand-light'
                        : 'text-text-secondary hover:text-text-primary hover:bg-bg-hover'
                    )}
                  >
                    <Icon size={16} />
                    {label}
                  </Link>
                );
              })}
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
