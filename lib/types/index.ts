// lib/types/index.ts

export type ComplaintStatus = 'submitted' | 'under_review' | 'in_progress' | 'resolved' | 'closed';

export type ComplaintCategory =
  | 'roads'
  | 'water'
  | 'electricity'
  | 'sanitation'
  | 'healthcare'
  | 'education'
  | 'corruption'
  | 'other';

export interface ComplaintTimeline {
  status: ComplaintStatus;
  timestamp: string;
  note?: string;
}

export interface Complaint {
  id: string;
  title: string;
  description: string;
  category: ComplaintCategory;
  status: ComplaintStatus;
  location: string;
  district: string;
  state: string;
  createdAt: string;
  updatedAt: string;
  timeline: ComplaintTimeline[];
  upvotes: number;
  userId: string;
}

export type ServiceCategory =
  | 'health'
  | 'education'
  | 'agriculture'
  | 'housing'
  | 'finance'
  | 'social_welfare'
  | 'employment'
  | 'women_child';

export interface GovernmentService {
  id: string;
  name: string;
  description: string;
  category: ServiceCategory;
  ministry: string;
  eligibility: string[];
  documents: string[];
  benefits: string;
  applyUrl: string;
  tags: string[];
  isPopular?: boolean;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  language?: string;
}

export interface ChatSession {
  id: string;
  title: string;
  messages: ChatMessage[];
  createdAt: string;
  updatedAt: string;
}

export type Language = 'en' | 'hi' | 'ta' | 'bn' | 'te' | 'mr' | 'kn';

export interface LanguageOption {
  code: Language;
  name: string;
  nativeName: string;
}

export interface UserProfile {
  id: string;
  name: string;
  state: string;
  district: string;
  preferredLanguage: Language;
}

export interface DashboardStats {
  totalComplaints: number;
  resolvedComplaints: number;
  activeComplaints: number;
  citizensHelped: number;
  servicesAccessed: number;
  resolutionRate: number;
}

export interface ChartDataPoint {
  date: string;
  complaints: number;
  resolved: number;
}

export interface CategoryStat {
  name: string;
  value: number;
  color: string;
}
