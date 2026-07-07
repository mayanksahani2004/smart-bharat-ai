'use client';
// app/complaints/new/page.tsx – Translated
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import toast from 'react-hot-toast';
import { ArrowLeft, Send, MapPin, FileText, CheckCircle2 } from 'lucide-react';
import { useApp } from '@/lib/context/AppContext';
import { useTranslation } from '@/lib/hooks/useTranslation';
import type { Complaint, ComplaintCategory } from '@/lib/types';
import { complaintsStorage } from '@/lib/storage';
import { cn } from '@/lib/utils';

const schema = z.object({
  title: z.string().min(10, 'Title must be at least 10 characters').max(100),
  description: z.string().min(30, 'Please describe the issue in at least 30 characters').max(1000),
  category: z.enum(['roads', 'water', 'electricity', 'sanitation', 'healthcare', 'education', 'corruption', 'other']),
  location: z.string().min(5, 'Please enter a specific location'),
  district: z.string().min(2, 'District is required'),
  state: z.string().min(2, 'State is required'),
});

type FormData = z.infer<typeof schema>;

const INDIAN_STATES = [
  'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh',
  'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jharkhand', 'Karnataka',
  'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram',
  'Nagaland', 'Odisha', 'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu',
  'Telangana', 'Tripura', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal',
  'Delhi', 'Jammu & Kashmir', 'Ladakh',
];

export default function NewComplaintPage() {
  const router = useRouter();
  const { addComplaint } = useApp();
  const { t } = useTranslation();
  const [submitted, setSubmitted] = useState(false);
  const [complaintId, setComplaintId] = useState('');

  const CATEGORIES: { value: ComplaintCategory; label: string; icon: string }[] = [
    { value: 'roads', label: t('newComp.category.roads', 'Roads & Infrastructure'), icon: '🛣️' },
    { value: 'water', label: t('newComp.category.water', 'Water Supply'), icon: '💧' },
    { value: 'electricity', label: t('newComp.category.electricity', 'Electricity'), icon: '⚡' },
    { value: 'sanitation', label: t('newComp.category.sanitation', 'Sanitation'), icon: '🗑️' },
    { value: 'healthcare', label: t('newComp.category.healthcare', 'Healthcare'), icon: '🏥' },
    { value: 'education', label: t('newComp.category.education', 'Education'), icon: '📚' },
    { value: 'corruption', label: t('newComp.category.corruption', 'Corruption'), icon: '⚖️' },
    { value: 'other', label: t('newComp.category.other', 'Other'), icon: '📋' },
  ];

  const { register, handleSubmit, watch, setValue, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { category: 'roads' },
  });

  const selectedCategory = watch('category');

  const onSubmit = async (data: FormData) => {
    await new Promise(r => setTimeout(r, 800)); // simulate network

    const id = complaintsStorage.generateId();
    const now = new Date().toISOString();

    const complaint: Complaint = {
      id,
      ...data,
      status: 'submitted',
      upvotes: 0,
      userId: 'demo-user',
      createdAt: now,
      updatedAt: now,
      timeline: [{ status: 'submitted', timestamp: now, note: 'Complaint received and registered' }],
    };

    addComplaint(complaint);
    setComplaintId(id);
    setSubmitted(true);
    toast.success(`Complaint ${id} filed successfully!`);
  };

  if (submitted) {
    return (
      <div className="max-w-lg mx-auto px-4 py-16 text-center">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 300 }}
          className="card p-10"
        >
          <div className="w-16 h-16 rounded-full bg-emerald-500/15 flex items-center justify-center mx-auto mb-4">
            <CheckCircle2 size={32} className="text-emerald-400" />
          </div>
          <h2 className="font-display text-2xl font-bold text-text-primary mb-2">
            {t('newComp.successTitle', 'Complaint Filed!')}
          </h2>
          <div className="font-mono text-brand-light text-lg font-bold mb-3">{complaintId}</div>
          <p className="text-text-secondary text-sm mb-6">
            {t('newComp.successMsg', 'Your complaint has been registered and assigned a unique ID. You can track its status on the complaints page.')}
          </p>
          <div className="space-y-2">
            <Link href="/complaints" className="btn-primary w-full flex items-center justify-center gap-2 py-2.5">
              <FileText size={15} />
              {t('newComp.track', 'Track My Complaint')}
            </Link>
            <button
              onClick={() => setSubmitted(false)}
              className="btn-secondary w-full py-2.5 text-sm"
            >
              {t('newComp.another', 'File Another Complaint')}
            </button>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <Link href="/complaints" className="flex items-center gap-1.5 text-text-muted hover:text-text-primary text-sm mb-6 transition-colors">
        <ArrowLeft size={14} /> {t('newComp.back', 'Back to Complaints')}
      </Link>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="card p-6 sm:p-8"
      >
        <div className="mb-6">
          <h1 className="font-display text-2xl font-bold text-text-primary flex items-center gap-2">
            <FileText size={22} className="text-saffron" />
            {t('newComp.title', 'File a Complaint')}
          </h1>
          <p className="text-text-muted text-sm mt-1">
            {t('newComp.subtitle', 'Report a public issue and track its resolution')}
          </p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          {/* Category */}
          <div>
            <label className="block text-text-secondary text-xs font-medium mb-2 uppercase tracking-wide">
              {t('newComp.category', 'Category')} *
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {CATEGORIES.map(cat => (
                <button
                  key={cat.value}
                  type="button"
                  onClick={() => setValue('category', cat.value)}
                  className={cn(
                    'flex flex-col items-center gap-1.5 p-3 rounded-xl border text-xs font-medium transition-all',
                    selectedCategory === cat.value
                      ? 'border-brand-primary/50 bg-brand-primary/10 text-brand-light'
                      : 'border-bg-border text-text-muted hover:border-bg-hover hover:text-text-secondary'
                  )}
                >
                  <span className="text-lg">{cat.icon}</span>
                  <span className="text-center leading-tight">{cat.label}</span>
                </button>
              ))}
            </div>
            {errors.category && <p className="text-red-400 text-xs mt-1">{errors.category.message}</p>}
          </div>

          {/* Title */}
          <div>
            <label className="block text-text-secondary text-xs font-medium mb-1.5 uppercase tracking-wide">
              {t('newComp.complaintTitle', 'Complaint Title')} *
            </label>
            <input
              {...register('title')}
              placeholder={t('newComp.titlePlaceholder', 'Brief description of the issue')}
              className={cn(
                'w-full bg-bg-secondary border rounded-xl px-4 py-3 text-sm text-text-primary placeholder-text-muted focus:outline-none transition-colors',
                errors.title ? 'border-red-500/50' : 'border-bg-border focus:border-brand-primary/50'
              )}
            />
            {errors.title && <p className="text-red-400 text-xs mt-1">{errors.title.message}</p>}
          </div>

          {/* Description */}
          <div>
            <label className="block text-text-secondary text-xs font-medium mb-1.5 uppercase tracking-wide">
              {t('newComp.description', 'Detailed Description')} *
            </label>
            <textarea
              {...register('description')}
              rows={4}
              placeholder={t('newComp.descPlaceholder', "Describe the problem in detail — how long it's been happening, impact on citizens...")}
              className={cn(
                'w-full bg-bg-secondary border rounded-xl px-4 py-3 text-sm text-text-primary placeholder-text-muted resize-none focus:outline-none transition-colors',
                errors.description ? 'border-red-500/50' : 'border-bg-border focus:border-brand-primary/50'
              )}
            />
            {errors.description && <p className="text-red-400 text-xs mt-1">{errors.description.message}</p>}
          </div>

          {/* Location */}
          <div>
            <label className="block text-text-secondary text-xs font-medium mb-1.5 uppercase tracking-wide flex items-center gap-1">
              <MapPin size={11} /> {t('newComp.location', 'Exact Location')} *
            </label>
            <input
              {...register('location')}
              placeholder={t('newComp.locationPlaceholder', 'Street address, landmark, or GPS coordinates')}
              className={cn(
                'w-full bg-bg-secondary border rounded-xl px-4 py-3 text-sm text-text-primary placeholder-text-muted focus:outline-none transition-colors',
                errors.location ? 'border-red-500/50' : 'border-bg-border focus:border-brand-primary/50'
              )}
            />
            {errors.location && <p className="text-red-400 text-xs mt-1">{errors.location.message}</p>}
          </div>

          {/* District + State */}
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-text-secondary text-xs font-medium mb-1.5 uppercase tracking-wide">{t('newComp.district', 'District')} *</label>
              <input
                {...register('district')}
                placeholder="e.g., Pune, Bengaluru Urban"
                className={cn(
                  'w-full bg-bg-secondary border rounded-xl px-4 py-3 text-sm text-text-primary placeholder-text-muted focus:outline-none transition-colors',
                  errors.district ? 'border-red-500/50' : 'border-bg-border focus:border-brand-primary/50'
                )}
              />
              {errors.district && <p className="text-red-400 text-xs mt-1">{errors.district.message}</p>}
            </div>
            <div>
              <label className="block text-text-secondary text-xs font-medium mb-1.5 uppercase tracking-wide">{t('newComp.state', 'State')} *</label>
              <select
                {...register('state')}
                className={cn(
                  'w-full bg-bg-secondary border rounded-xl px-4 py-3 text-sm text-text-secondary focus:outline-none transition-colors',
                  errors.state ? 'border-red-500/50' : 'border-bg-border focus:border-brand-primary/50'
                )}
              >
                <option value="">{t('newComp.selectState', 'Select State')}</option>
                {INDIAN_STATES.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
              {errors.state && <p className="text-red-400 text-xs mt-1">{errors.state.message}</p>}
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="btn-primary w-full flex items-center justify-center gap-2 py-3 disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {isSubmitting ? (
              <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}>
                <Send size={16} />
              </motion.div>
            ) : <Send size={16} />}
            {isSubmitting ? t('newComp.submitting', 'Filing Complaint...') : t('newComp.submit', 'Submit Complaint')}
          </button>
        </form>
      </motion.div>
    </div>
  );
}
