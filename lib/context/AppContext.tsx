'use client';
// lib/context/AppContext.tsx

import React, { createContext, useContext, useReducer, useEffect, useCallback } from 'react';
import type { Complaint, UserProfile, Language, ChatSession } from '@/lib/types';
import { complaintsStorage, profileStorage, chatStorage } from '@/lib/storage';

interface AppState {
  complaints: Complaint[];
  profile: UserProfile;
  chatSessions: ChatSession[];
  language: Language;
  sidebarOpen: boolean;
}

type AppAction =
  | { type: 'SET_COMPLAINTS'; payload: Complaint[] }
  | { type: 'ADD_COMPLAINT'; payload: Complaint }
  | { type: 'UPDATE_COMPLAINT'; payload: { id: string; updates: Partial<Complaint> } }
  | { type: 'SET_PROFILE'; payload: UserProfile }
  | { type: 'SET_LANGUAGE'; payload: Language }
  | { type: 'SET_CHAT_SESSIONS'; payload: ChatSession[] }
  | { type: 'SAVE_CHAT_SESSION'; payload: ChatSession }
  | { type: 'TOGGLE_SIDEBAR' }
  | { type: 'SET_SIDEBAR'; payload: boolean };

function appReducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case 'SET_COMPLAINTS':
      return { ...state, complaints: action.payload };
    case 'ADD_COMPLAINT': {
      const updated = [action.payload, ...state.complaints];
      complaintsStorage.add(action.payload);
      return { ...state, complaints: updated };
    }
    case 'UPDATE_COMPLAINT': {
      const updated = state.complaints.map(c =>
        c.id === action.payload.id ? { ...c, ...action.payload.updates } : c
      );
      complaintsStorage.update(action.payload.id, action.payload.updates);
      return { ...state, complaints: updated };
    }
    case 'SET_PROFILE':
      profileStorage.set(action.payload);
      return { ...state, profile: action.payload };
    case 'SET_LANGUAGE':
      profileStorage.setLanguage(action.payload);
      return { ...state, language: action.payload };
    case 'SET_CHAT_SESSIONS':
      return { ...state, chatSessions: action.payload };
    case 'SAVE_CHAT_SESSION': {
      chatStorage.save(action.payload);
      const sessions = state.chatSessions.filter(s => s.id !== action.payload.id);
      return { ...state, chatSessions: [action.payload, ...sessions] };
    }
    case 'TOGGLE_SIDEBAR':
      return { ...state, sidebarOpen: !state.sidebarOpen };
    case 'SET_SIDEBAR':
      return { ...state, sidebarOpen: action.payload };
    default:
      return state;
  }
}

interface AppContextValue {
  state: AppState;
  dispatch: React.Dispatch<AppAction>;
  addComplaint: (complaint: Complaint) => void;
  updateComplaint: (id: string, updates: Partial<Complaint>) => void;
  setLanguage: (lang: Language) => void;
  saveChatSession: (session: ChatSession) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

const initialState: AppState = {
  complaints: [],
  profile: {
    id: 'demo-user',
    name: 'Demo Citizen',
    state: 'Maharashtra',
    district: 'Pune',
    preferredLanguage: 'en',
  },
  chatSessions: [],
  language: 'en',
  sidebarOpen: false,
};

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(appReducer, initialState);

  useEffect(() => {
    dispatch({ type: 'SET_COMPLAINTS', payload: complaintsStorage.getAll() });
    const profile = profileStorage.get();
    dispatch({ type: 'SET_PROFILE', payload: profile });
    dispatch({ type: 'SET_LANGUAGE', payload: profile.preferredLanguage });
    dispatch({ type: 'SET_CHAT_SESSIONS', payload: chatStorage.getAll() });
  }, []);

  const addComplaint = useCallback((complaint: Complaint) => {
    dispatch({ type: 'ADD_COMPLAINT', payload: complaint });
  }, []);

  const updateComplaint = useCallback((id: string, updates: Partial<Complaint>) => {
    dispatch({ type: 'UPDATE_COMPLAINT', payload: { id, updates } });
  }, []);

  const setLanguage = useCallback((lang: Language) => {
    dispatch({ type: 'SET_LANGUAGE', payload: lang });
  }, []);

  const saveChatSession = useCallback((session: ChatSession) => {
    dispatch({ type: 'SAVE_CHAT_SESSION', payload: session });
  }, []);

  return (
    <AppContext.Provider value={{ state, dispatch, addComplaint, updateComplaint, setLanguage, saveChatSession }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
