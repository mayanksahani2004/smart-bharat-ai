'use client';
// app/complaints/page.tsx – Translated
import { useState } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Plus, Search, ChevronDown, ChevronUp,
  MapPin, Clock, ThumbsUp, FileText, CheckCircle2,
  Circle, AlertCircle, Loader
} from 'lucide-react';
import { useApp } from '@/lib/context/AppContext';
import { useTranslation } from '@/lib/hooks/useTranslation';
import type { Complaint, ComplaintStatus, ComplaintCategory } from '@/lib/types';
import { timeAgo, formatDate, cn } from '@/lib/utils';

function StatusBadge({ status }: { status: ComplaintStatus }) {
  const { t } = useTranslation();

  const STATUS_CONFIG: Record<ComplaintStatus, { label: string; color: string; icon: React.ElementType }> = {
    submitted: { label: t('comp.submitted', 'Submitted'), color: 'status-submitted', icon: Circle },
    under_review: { label: t('comp.underReview', 'Under Review'), color: 'status-under_review', icon: AlertCircle },
    in_progress: { label: t('comp.inProgress', 'In Progress'), color: 'status-in_progress', icon: Loader },
    resolved: { label: t('comp.resolved', 'Resolved'), color: 'status-resolved', icon: CheckCircle2 },
    closed: { label: t('comp.resolved', 'Resolved'), color: 'status-closed', icon: CheckCircle2 }, // Map closed to Resolved translation
  };

  const config = STATUS_CONFIG[status];
  return (
    <span className={`flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium ${config.color}`}>
      <config.icon size={10} />
      {config.label}
    </span>
  );
}

function ComplaintCard({ complaint }: { complaint: Complaint }) {
  const { t } = useTranslation();
  const [expanded, setExpanded] = useState(false);

  const CATEGORY_LABELS: Record<ComplaintCategory, string> = {
    roads: `🛣️ ${t('newComp.category.roads', 'Roads')}`,
    water: `💧 ${t('newComp.category.water', 'Water')}`,
    electricity: `⚡ ${t('newComp.category.electricity', 'Electricity')}`,
    sanitation: `🗑️ ${t('newComp.category.sanitation', 'Sanitation')}`,
    healthcare: `🏥 ${t('newComp.category.healthcare', 'Healthcare')}`,
    education: `📚 ${t('newComp.category.education', 'Education')}`,
    corruption: `⚖️ ${t('newComp.category.corruption', 'Corruption')}`,
    other: `📋 ${t('newComp.category.other', 'Other')}`,
  };

  const STATUS_CONFIG: Record<ComplaintStatus, { label: string; color: string; icon: React.ElementType }> = {
    submitted: { label: t('comp.submitted', 'Submitted'), color: 'status-submitted', icon: Circle },
    under_review: { label: t('comp.underReview', 'Under Review'), color: 'status-under_review', icon: AlertCircle },
    in_progress: { label: t('comp.inProgress', 'In Progress'), color: 'status-in_progress', icon: Loader },
    resolved: { label: t('comp.resolved', 'Resolved'), color: 'status-resolved', icon: CheckCircle2 },
    closed: { label: t('comp.resolved', 'Resolved'), color: 'status-closed', icon: CheckCircle2 },
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      className="card p-5 hover:border-brand-primary/20"
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1 flex-wrap">
            <span className="text-xs font-mono text-brand-light">{complaint.id}</span>
            <span className="text-xs text-text-muted">{CATEGORY_LABELS[complaint.category]}</span>
          </div>
          <h3 className="font-semibold text-text-primary text-sm leading-snug">{complaint.title}</h3>
        </div>
        <StatusBadge status={complaint.status} />
      </div>

      {/* Description */}
      <p className="text-text-secondary text-xs leading-relaxed mb-3 line-clamp-2">
        {complaint.description}
      </p>

      {/* Meta */}
      <div className="flex items-center gap-4 text-xs text-text-muted flex-wrap">
        <span className="flex items-center gap-1"><MapPin size={10} />{complaint.district}, {complaint.state}</span>
        <span className="flex items-center gap-1"><Clock size={10} />{timeAgo(complaint.createdAt)}</span>
        <span className="flex items-center gap-1"><ThumbsUp size={10} />{complaint.upvotes} {t('comp.upvotes', 'upvotes')}</span>
      </div>

      {/* Timeline toggle */}
      <button
        onClick={() => setExpanded(!expanded)}
        className="mt-3 flex items-center gap-1.5 text-xs text-text-muted hover:text-brand-light transition-colors"
      >
        {expanded ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
        {expanded ? t('comp.hideTimeline', 'Hide') : t('comp.viewTimeline', 'View')} Timeline ({complaint.timeline.length} {t('comp.updates', 'updates')})
      </button>

      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <div className="mt-3 pt-3 border-t border-bg-border space-y-3">
              {complaint.timeline.map((tItem, i) => {
                const config = STATUS_CONFIG[tItem.status];
                return (
                  <div key={i} className="flex gap-3">
                    <div className="flex flex-col items-center">
                      <config.icon size={14} className={`${config.color} shrink-0`} />
                      {i < complaint.timeline.length - 1 && (
                        <div className="w-px h-full min-h-[16px] bg-bg-border mt-1" />
                      )}
                    </div>
                    <div className="pb-2 flex-1">
                      <div className="flex items-center gap-2">
                        <span className={`text-xs font-medium ${config.color}`}>{config.label}</span>
                        <span className="text-text-muted text-xs">{formatDate(tItem.timestamp)}</span>
                      </div>
                      {tItem.note && <p className="text-text-secondary text-xs mt-0.5">{tItem.note}</p>}
                    </div>
                  </div>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

export default function ComplaintsPage() {
  const { state } = useApp();
  const { t } = useTranslation();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<ComplaintStatus | 'all'>('all');
  const [categoryFilter, setCategoryFilter] = useState<ComplaintCategory | 'all'>('all');

  const CATEGORY_LABELS: Record<ComplaintCategory, string> = {
    roads: `🛣️ ${t('newComp.category.roads', 'Roads')}`,
    water: `💧 ${t('newComp.category.water', 'Water')}`,
    electricity: `⚡ ${t('newComp.category.electricity', 'Electricity')}`,
    sanitation: `🗑️ ${t('newComp.category.sanitation', 'Sanitation')}`,
    healthcare: `🏥 ${t('newComp.category.healthcare', 'Healthcare')}`,
    education: `📚 ${t('newComp.category.education', 'Education')}`,
    corruption: `⚖️ ${t('newComp.category.corruption', 'Corruption')}`,
    other: `📋 ${t('newComp.category.other', 'Other')}`,
  };

  const STATUS_FILTERS: { value: ComplaintStatus | 'all'; label: string }[] = [
    { value: 'all', label: t('comp.all', 'All') },
    { value: 'submitted', label: t('comp.submitted', 'Submitted') },
    { value: 'under_review', label: t('comp.underReview', 'Under Review') },
    { value: 'in_progress', label: t('comp.inProgress', 'In Progress') },
    { value: 'resolved', label: t('comp.resolved', 'Resolved') },
  ];

  const filtered = state.complaints.filter(c => {
    const matchSearch = !search ||
      c.title.toLowerCase().includes(search.toLowerCase()) ||
      c.id.toLowerCase().includes(search.toLowerCase()) ||
      c.district.toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === 'all' || c.status === statusFilter;
    const matchCat = categoryFilter === 'all' || c.category === categoryFilter;
    return matchSearch && matchStatus && matchCat;
  });

  const counts = {
    all: state.complaints.length,
    resolved: state.complaints.filter(c => c.status === 'resolved').length,
    active: state.complaints.filter(c => c.status !== 'resolved' && c.status !== 'closed').length,
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="font-display text-2xl font-bold text-text-primary flex items-center gap-2">
            <FileText size={22} className="text-saffron" />
            {t('comp.title', 'Complaint Tracker')}
          </h1>
          <p className="text-text-muted text-sm mt-1">
            {counts.all} {t('comp.total', 'total')} · {counts.active} {t('comp.active', 'active')} · {counts.resolved} {t('comp.resolved', 'resolved')}
          </p>
        </div>
        <Link href="/complaints/new" className="btn-primary flex items-center gap-2 text-sm px-4 py-2">
          <Plus size={15} />
          {t('comp.fileNew', 'File New Complaint')}
        </Link>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-3 gap-3 mb-6">
        {[
          { label: t('comp.totalFiled', 'Total Filed'), value: counts.all, color: 'text-text-primary' },
          { label: t('comp.active', 'Active'), value: counts.active, color: 'text-amber-400' },
          { label: t('comp.resolved', 'Resolved'), value: counts.resolved, color: 'text-emerald-400' },
        ].map(item => (
          <div key={item.label} className="card p-4 text-center">
            <div className={`text-2xl font-display font-bold ${item.color}`}>{item.value}</div>
            <div className="text-text-muted text-xs mt-0.5">{item.label}</div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder={t('comp.search', 'Search complaints, ID, or location...')}
            className="w-full bg-bg-card border border-bg-border rounded-xl pl-9 pr-4 py-2.5 text-sm text-text-primary placeholder-text-muted focus:outline-none focus:border-brand-primary/50 transition-colors"
          />
        </div>
        <select
          value={statusFilter}
          onChange={e => setStatusFilter(e.target.value as ComplaintStatus | 'all')}
          className="bg-bg-card border border-bg-border rounded-xl px-3 py-2.5 text-sm text-text-secondary focus:outline-none focus:border-brand-primary/50 min-w-[140px]"
        >
          {STATUS_FILTERS.map(f => <option key={f.value} value={f.value}>{f.label}</option>)}
        </select>
        <select
          value={categoryFilter}
          onChange={e => setCategoryFilter(e.target.value as ComplaintCategory | 'all')}
          className="bg-bg-card border border-bg-border rounded-xl px-3 py-2.5 text-sm text-text-secondary focus:outline-none focus:border-brand-primary/50 min-w-[140px]"
        >
          <option value="all">{t('comp.allCategories', 'All Categories')}</option>
          {Object.entries(CATEGORY_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
      </div>

      {/* Complaint List */}
      <div className="space-y-3">
        {filtered.length === 0 ? (
          <div className="text-center py-16 card">
            <FileText size={32} className="mx-auto mb-3 text-text-muted opacity-40" />
            <p className="text-text-secondary">{t('comp.noResults', 'No complaints found matching your filters.')}</p>
            <Link href="/complaints/new" className="mt-4 btn-primary inline-flex items-center gap-2 text-sm px-4 py-2">
              <Plus size={14} /> {t('comp.fileFirst', 'File First Complaint')}
            </Link>
          </div>
        ) : (
          filtered.map(c => <ComplaintCard key={c.id} complaint={c} />)
        )}
      </div>
    </div>
  );
}
