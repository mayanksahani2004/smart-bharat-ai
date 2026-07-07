// lib/storage.ts
// localStorage wrapper with type safety and SSR guard

import type { Complaint, ChatSession, UserProfile, Language } from '@/lib/types';

const isBrowser = typeof window !== 'undefined';

function getItem<T>(key: string, fallback: T): T {
  if (!isBrowser) return fallback;
  try {
    const item = localStorage.getItem(key);
    return item ? (JSON.parse(item) as T) : fallback;
  } catch {
    return fallback;
  }
}

function setItem<T>(key: string, value: T): void {
  if (!isBrowser) return;
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // storage full or unavailable
  }
}

// ─── Complaints ───────────────────────────────────────────────────────────────

const COMPLAINTS_KEY = 'sb_complaints';

const SEED_COMPLAINTS: Complaint[] = [
  {
    id: 'SB-2024-00001', title: 'Pothole on MG Road causing accidents', description: 'Large pothole near bus stop, 3 accidents in last week.',
    category: 'roads', status: 'resolved', location: 'MG Road, near Bus Stop 12', district: 'Bengaluru Urban', state: 'Karnataka',
    createdAt: '2024-11-01T09:00:00Z', updatedAt: '2024-11-15T14:00:00Z', upvotes: 47, userId: 'demo',
    timeline: [
      { status: 'submitted', timestamp: '2024-11-01T09:00:00Z', note: 'Complaint received' },
      { status: 'under_review', timestamp: '2024-11-03T11:00:00Z', note: 'Assigned to BBMP ward office' },
      { status: 'in_progress', timestamp: '2024-11-10T08:00:00Z', note: 'Road repair team dispatched' },
      { status: 'resolved', timestamp: '2024-11-15T14:00:00Z', note: 'Pothole filled and road repaired' },
    ],
  },
  {
    id: 'SB-2024-00023', title: 'No water supply for 5 days in Sector 14', description: 'Water supply completely cut off. Residents suffering.',
    category: 'water', status: 'in_progress', location: 'Sector 14, Rohini', district: 'North West Delhi', state: 'Delhi',
    createdAt: '2024-11-20T10:30:00Z', updatedAt: '2024-11-22T09:00:00Z', upvotes: 89, userId: 'demo',
    timeline: [
      { status: 'submitted', timestamp: '2024-11-20T10:30:00Z', note: 'Complaint filed' },
      { status: 'under_review', timestamp: '2024-11-21T09:00:00Z', note: 'Escalated to DJB' },
      { status: 'in_progress', timestamp: '2024-11-22T09:00:00Z', note: 'Pipeline repair underway' },
    ],
  },
  {
    id: 'SB-2024-00045', title: 'Street lights not working for 2 months', description: 'Entire street dark at night. Safety concern for women.',
    category: 'electricity', status: 'under_review', location: 'Gandhi Nagar, Block C', district: 'Ahmedabad', state: 'Gujarat',
    createdAt: '2024-11-25T16:00:00Z', updatedAt: '2024-11-26T10:00:00Z', upvotes: 34, userId: 'demo',
    timeline: [
      { status: 'submitted', timestamp: '2024-11-25T16:00:00Z' },
      { status: 'under_review', timestamp: '2024-11-26T10:00:00Z', note: 'Assigned to AMC electrical dept' },
    ],
  },
  {
    id: 'SB-2024-00067', title: 'Open drain causing health hazard', description: 'Sewage overflow on main street for 3 weeks. Malaria risk.',
    category: 'sanitation', status: 'submitted', location: 'Dharavi, Lane 5', district: 'Mumbai', state: 'Maharashtra',
    createdAt: '2024-11-28T08:00:00Z', updatedAt: '2024-11-28T08:00:00Z', upvotes: 112, userId: 'demo',
    timeline: [{ status: 'submitted', timestamp: '2024-11-28T08:00:00Z', note: 'Complaint received' }],
  },
  {
    id: 'SB-2024-00089', title: 'Government school has no toilets for girls', description: 'Girls forced to use open fields. Attendance dropping.',
    category: 'education', status: 'resolved', location: 'Govt Primary School, Village Rampur', district: 'Lucknow', state: 'Uttar Pradesh',
    createdAt: '2024-10-15T11:00:00Z', updatedAt: '2024-11-10T16:00:00Z', upvotes: 156, userId: 'demo',
    timeline: [
      { status: 'submitted', timestamp: '2024-10-15T11:00:00Z' },
      { status: 'under_review', timestamp: '2024-10-17T09:00:00Z' },
      { status: 'in_progress', timestamp: '2024-10-25T08:00:00Z', note: 'Construction started under Swachh Bharat Mission' },
      { status: 'resolved', timestamp: '2024-11-10T16:00:00Z', note: '2 toilets constructed and functional' },
    ],
  },
  {
    id: 'SB-2024-00112', title: 'PHC doctor absent for entire month', description: 'Primary Health Centre has no doctor. Patients turned away daily.',
    category: 'healthcare', status: 'in_progress', location: 'PHC Kotagiri', district: 'The Nilgiris', state: 'Tamil Nadu',
    createdAt: '2024-11-18T13:00:00Z', updatedAt: '2024-11-23T11:00:00Z', upvotes: 78, userId: 'demo',
    timeline: [
      { status: 'submitted', timestamp: '2024-11-18T13:00:00Z' },
      { status: 'under_review', timestamp: '2024-11-19T10:00:00Z' },
      { status: 'in_progress', timestamp: '2024-11-23T11:00:00Z', note: 'Temporary doctor arranged, permanent posting under process' },
    ],
  },
  {
    id: 'SB-2024-00134', title: 'Ration shop distributing less than entitled quantity', description: 'Shop owner giving 3kg instead of 5kg per card.',
    category: 'corruption', status: 'resolved', location: 'Fair Price Shop #47, Narayanguda', district: 'Hyderabad', state: 'Telangana',
    createdAt: '2024-11-05T14:30:00Z', updatedAt: '2024-11-20T16:00:00Z', upvotes: 203, userId: 'demo',
    timeline: [
      { status: 'submitted', timestamp: '2024-11-05T14:30:00Z' },
      { status: 'under_review', timestamp: '2024-11-06T09:00:00Z', note: 'Vigilance team alerted' },
      { status: 'in_progress', timestamp: '2024-11-10T10:00:00Z', note: 'Raid conducted, discrepancy found' },
      { status: 'resolved', timestamp: '2024-11-20T16:00:00Z', note: 'Shop licence suspended, proper distribution restored' },
    ],
  },
  {
    id: 'SB-2024-00156', title: 'Broken footpath causing injury to elderly', description: 'Uneven tiles and potholes on footpath. Multiple people have fallen.',
    category: 'roads', status: 'under_review', location: 'Anna Salai, Teynampet', district: 'Chennai', state: 'Tamil Nadu',
    createdAt: '2024-11-26T09:00:00Z', updatedAt: '2024-11-27T11:00:00Z', upvotes: 29, userId: 'demo',
    timeline: [
      { status: 'submitted', timestamp: '2024-11-26T09:00:00Z' },
      { status: 'under_review', timestamp: '2024-11-27T11:00:00Z' },
    ],
  },
];

export const complaintsStorage = {
  getAll(): Complaint[] {
    const stored = getItem<Complaint[]>(COMPLAINTS_KEY, []);
    if (stored.length === 0) {
      setItem(COMPLAINTS_KEY, SEED_COMPLAINTS);
      return SEED_COMPLAINTS;
    }
    return stored;
  },
  add(complaint: Complaint): void {
    const all = complaintsStorage.getAll();
    setItem(COMPLAINTS_KEY, [complaint, ...all]);
  },
  update(id: string, updates: Partial<Complaint>): void {
    const all = complaintsStorage.getAll();
    const updated = all.map(c => c.id === id ? { ...c, ...updates } : c);
    setItem(COMPLAINTS_KEY, updated);
  },
  generateId(): string {
    const all = complaintsStorage.getAll();
    const num = String(all.length + 1).padStart(5, '0');
    return `SB-2024-${num}`;
  },
};

// ─── Chat Sessions ────────────────────────────────────────────────────────────

const CHATS_KEY = 'sb_chats';

export const chatStorage = {
  getAll(): ChatSession[] {
    return getItem<ChatSession[]>(CHATS_KEY, []);
  },
  save(session: ChatSession): void {
    const all = chatStorage.getAll().filter(s => s.id !== session.id);
    setItem(CHATS_KEY, [session, ...all].slice(0, 20));
  },
  delete(id: string): void {
    const all = chatStorage.getAll().filter(s => s.id !== id);
    setItem(CHATS_KEY, all);
  },
};

// ─── User Profile ─────────────────────────────────────────────────────────────

const PROFILE_KEY = 'sb_profile';

const DEFAULT_PROFILE: UserProfile = {
  id: 'demo-user',
  name: 'Demo Citizen',
  state: 'Maharashtra',
  district: 'Pune',
  preferredLanguage: 'en',
};

export const profileStorage = {
  get(): UserProfile {
    return getItem<UserProfile>(PROFILE_KEY, DEFAULT_PROFILE);
  },
  set(profile: UserProfile): void {
    setItem(PROFILE_KEY, profile);
  },
  setLanguage(lang: Language): void {
    const profile = profileStorage.get();
    setItem(PROFILE_KEY, { ...profile, preferredLanguage: lang });
  },
};

// ─── Dashboard Data ───────────────────────────────────────────────────────────

export function generateChartData() {
  const months = ['Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov'];
  return months.map((date, i) => ({
    date,
    complaints: 180 + i * 45 + Math.floor(Math.random() * 30),
    resolved: 120 + i * 38 + Math.floor(Math.random() * 25),
  }));
}

export const DASHBOARD_STATS = {
  totalComplaints: 3847,
  resolvedComplaints: 2931,
  activeComplaints: 916,
  citizensHelped: 18420,
  servicesAccessed: 42780,
  resolutionRate: 76.2,
};

export const CATEGORY_STATS = [
  { name: 'Roads', value: 892, color: '#6366f1' },
  { name: 'Water', value: 654, color: '#06b6d4' },
  { name: 'Electricity', value: 531, color: '#f59e0b' },
  { name: 'Sanitation', value: 478, color: '#10b981' },
  { name: 'Healthcare', value: 389, color: '#ec4899' },
  { name: 'Education', value: 312, color: '#8b5cf6' },
  { name: 'Corruption', value: 287, color: '#ef4444' },
  { name: 'Other', value: 304, color: '#64748b' },
];

export const TOP_SERVICES = [
  { name: 'PM-KISAN', accesses: 4821 },
  { name: 'Ayushman Bharat', accesses: 3945 },
  { name: 'National Scholarships', accesses: 3102 },
  { name: 'Jan Dhan Yojana', accesses: 2847 },
  { name: 'MUDRA Loan', accesses: 2341 },
  { name: 'PM Awas Yojana', accesses: 1987 },
];
