'use client';
// app/dashboard/page.tsx – Translated
import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  RadialBarChart, RadialBar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer
} from 'recharts';
import CountUp from 'react-countup';
import {
  TrendingUp, TrendingDown, AlertTriangle, CheckCircle2,
  Users, Activity, Search, BarChart2, Filter
} from 'lucide-react';
import { useApp } from '@/lib/context/AppContext';
import { useTranslation } from '@/lib/hooks/useTranslation';
import { DASHBOARD_STATS, CATEGORY_STATS, TOP_SERVICES, generateChartData } from '@/lib/storage';
import { cn } from '@/lib/utils';

const TIME_FILTERS = ['Today', '7 Days', '30 Days', '6 Months'];

function StatCard({
  icon: Icon, label, value, suffix = '', trend, trendValue, color, delay
}: {
  icon: React.ElementType; label: string; value: number; suffix?: string;
  trend: 'up' | 'down'; trendValue: string; color: string; delay: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay }}
      className="card p-5"
    >
      <div className="flex items-start justify-between mb-3">
        <div className={`w-9 h-9 rounded-xl ${color} flex items-center justify-center`}>
          <Icon size={17} className="text-white" />
        </div>
        <div className={cn('flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full',
          trend === 'up' ? 'text-emerald-400 bg-emerald-400/10' : 'text-red-400 bg-red-400/10'
        )}>
          {trend === 'up' ? <TrendingUp size={10} /> : <TrendingDown size={10} />}
          {trendValue}
        </div>
      </div>
      <div className="text-2xl font-display font-bold text-text-primary mb-1">
        <CountUp end={value} duration={2} separator="," suffix={suffix} />
      </div>
      <div className="text-text-muted text-xs">{label}</div>
    </motion.div>
  );
}

const CustomTooltip = ({ active, payload, label }: { active?: boolean; payload?: Array<{value: number; name: string; color: string}>; label?: string }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="glass rounded-xl p-3 border border-bg-border text-xs">
      <p className="text-text-muted mb-1.5 font-medium">{label}</p>
      {payload.map((p, i) => (
        <div key={i} className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full" style={{ background: p.color }} />
          <span className="text-text-secondary">{p.name}:</span>
          <span className="text-text-primary font-semibold">{p.value}</span>
        </div>
      ))}
    </div>
  );
};

export default function DashboardPage() {
  const { state } = useApp();
  const { t } = useTranslation();
  const [timeFilter, setTimeFilter] = useState('6 Months');
  const chartData = useMemo(() => generateChartData(), []);

  const resolvedCount = state.complaints.filter(c => c.status === 'resolved').length;

  const radialData = [{ name: 'Resolution Rate', value: DASHBOARD_STATS.resolutionRate, fill: '#6366f1' }];

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <motion.h1
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="font-display text-2xl font-bold text-text-primary flex items-center gap-2"
          >
            <BarChart2 size={22} className="text-brand-light" />
            {t('dash.title', 'Impact Dashboard')}
          </motion.h1>
          <p className="text-text-muted text-sm mt-1">Real-time civic data across India</p>
        </div>

        <div className="flex items-center gap-2">
          <Filter size={14} className="text-text-muted" />
          <div className="flex rounded-xl overflow-hidden border border-bg-border">
            {TIME_FILTERS.map(f => (
              <button
                key={f}
                onClick={() => setTimeFilter(f)}
                className={cn(
                  'px-3 py-1.5 text-xs font-medium transition-colors',
                  timeFilter === f ? 'bg-brand-primary text-white' : 'text-text-muted hover:text-text-primary hover:bg-bg-hover'
                )}
              >
                {f}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard icon={Users} label={t('dash.citizens', 'Citizens Helped')} value={DASHBOARD_STATS.citizensHelped}
          trend="up" trendValue="+12%" color="bg-brand-primary" delay={0} />
        <StatCard icon={CheckCircle2} label={t('dash.resolved', 'Complaints Resolved')} value={DASHBOARD_STATS.resolvedComplaints}
          trend="up" trendValue="+8.3%" color="bg-emerald-600" delay={0.08} />
        <StatCard icon={AlertTriangle} label={t('dash.active', 'Active Complaints')} value={DASHBOARD_STATS.activeComplaints}
          trend="down" trendValue="-5.1%" color="bg-amber-600" delay={0.16} />
        <StatCard icon={Search} label={t('dash.totalComplaints', 'Total Complaints')} value={DASHBOARD_STATS.totalComplaints}
          trend="up" trendValue="+24%" color="bg-purple-600" delay={0.24} suffix="+" />
      </div>

      {/* Main Charts Row */}
      <div className="grid lg:grid-cols-3 gap-6 mb-6">
        {/* Area Chart */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="lg:col-span-2 card p-5"
        >
          <h2 className="font-semibold text-text-primary mb-4 flex items-center gap-2">
            <Activity size={16} className="text-brand-light" />
            {t('dash.trends', 'Complaint Trends')}
          </h2>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={chartData} margin={{ top: 5, right: 5, bottom: 5, left: -20 }}>
              <defs>
                <linearGradient id="colorComplaints" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="colorResolved" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(99,102,241,0.08)" />
              <XAxis dataKey="date" tick={{ fill: '#475569', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#475569', fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Area type="monotone" dataKey="complaints" name="Filed" stroke="#6366f1" fill="url(#colorComplaints)" strokeWidth={2} />
              <Area type="monotone" dataKey="resolved" name="Resolved" stroke="#10b981" fill="url(#colorResolved)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
          <div className="flex gap-4 mt-3 justify-center">
            <div className="flex items-center gap-1.5 text-xs text-text-muted">
              <span className="w-3 h-0.5 bg-brand-primary rounded" /> Filed
            </div>
            <div className="flex items-center gap-1.5 text-xs text-text-muted">
              <span className="w-3 h-0.5 bg-emerald-500 rounded" /> Resolved
            </div>
          </div>
        </motion.div>

        {/* Resolution Gauge */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35 }}
          className="card p-5 flex flex-col items-center justify-center"
        >
          <h2 className="font-semibold text-text-primary mb-4 self-start flex items-center gap-2">
            <TrendingUp size={16} className="text-emerald-400" />
            {t('dash.resolution', 'Resolution Rate')}
          </h2>
          <div className="relative">
            <ResponsiveContainer width={180} height={180}>
              <RadialBarChart cx="50%" cy="50%" innerRadius="60%" outerRadius="90%" data={radialData} startAngle={90} endAngle={-270}>
                <RadialBar dataKey="value" cornerRadius={8} background={{ fill: 'rgba(99,102,241,0.08)' }} />
              </RadialBarChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="font-display text-3xl font-bold text-text-primary">{DASHBOARD_STATS.resolutionRate}%</span>
              <span className="text-xs text-text-muted">National Average</span>
            </div>
          </div>
          <div className="mt-4 w-full space-y-2">
            <div className="flex justify-between text-xs">
              <span className="text-text-muted">Resolved</span>
              <span className="text-emerald-400 font-medium">{resolvedCount + DASHBOARD_STATS.resolvedComplaints - 5}</span>
            </div>
            <div className="w-full bg-bg-card2 rounded-full h-1.5">
              <div className="bg-emerald-500 h-1.5 rounded-full" style={{ width: '76.2%' }} />
            </div>
          </div>
        </motion.div>
      </div>

      {/* Bottom Charts Row */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Category Pie */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="card p-5"
        >
          <h2 className="font-semibold text-text-primary mb-4">{t('dash.byCategory', 'Complaints by Category')}</h2>
          <div className="flex gap-4 items-center">
            <ResponsiveContainer width={160} height={160}>
              <PieChart>
                <Pie data={CATEGORY_STATS} cx="50%" cy="50%" innerRadius={45} outerRadius={70} dataKey="value" paddingAngle={2}>
                  {CATEGORY_STATS.map((entry, index) => (
                    <Cell key={index} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
              </PieChart>
            </ResponsiveContainer>
            <div className="flex-1 space-y-1.5">
              {CATEGORY_STATS.map(cat => (
                <div key={cat.name} className="flex items-center gap-2 text-xs">
                  <span className="w-2 h-2 rounded-full shrink-0" style={{ background: cat.color }} />
                  <span className="text-text-secondary flex-1">{cat.name}</span>
                  <span className="text-text-primary font-medium">{cat.value}</span>
                </div>
              ))}
            </div>
          </div>
        </motion.div>

        {/* Top Services Bar */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.45 }}
          className="card p-5"
        >
          <h2 className="font-semibold text-text-primary mb-4">{t('dash.topServices', 'Most Accessed Services')}</h2>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={TOP_SERVICES} layout="vertical" margin={{ left: -10, right: 10 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(99,102,241,0.08)" horizontal={false} />
              <XAxis type="number" tick={{ fill: '#475569', fontSize: 10 }} axisLine={false} tickLine={false} />
              <YAxis type="category" dataKey="name" tick={{ fill: '#94a3b8', fontSize: 11 }} axisLine={false} tickLine={false} width={100} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="accesses" name="Accesses" fill="#6366f1" radius={[0, 6, 6, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </motion.div>
      </div>
    </div>
  );
}
