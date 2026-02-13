
import { ChatSession, KnowledgeItem, Message, User, UserSettings } from '../types';

const USERS_KEY = 'app_users';
const KB_KEY = 'app_kb';
const SESSIONS_PREFIX = 'sessions_'; // Changed from chat_ to sessions_
const SESSION_KEY = 'app_session';
const SETTINGS_PREFIX = 'settings_';

const ADMIN_EMAIL = 'fassihmaan6767@gmail.com';
const ADMIN_PASS = 'Fasih4';

const DEFAULT_SETTINGS: UserSettings = {
  tone: 'normal',
  language: 'english',
  theme: 'light'
};

export const storageService = {
  // Auth
  login: (email: string, password: string): { success: boolean; user?: User; error?: string } => {
    // Admin Check
    if (email === ADMIN_EMAIL && password === ADMIN_PASS) {
      const admin: User = { email, name: 'Admin', role: 'admin' };
      localStorage.setItem(SESSION_KEY, JSON.stringify(admin));
      return { success: true, user: admin };
    }

    // User Check
    const users = JSON.parse(localStorage.getItem(USERS_KEY) || '{}');
    const userRecord = users[email];
    if (userRecord && userRecord.password === password) {
       const user: User = { email, name: userRecord.name, role: 'user' };
       localStorage.setItem(SESSION_KEY, JSON.stringify(user));
       return { success: true, user };
    }
    return { success: false, error: 'Invalid email or password' };
  },

  signup: (email: string, password: string, name: string): { success: boolean; user?: User; error?: string } => {
    if (email === ADMIN_EMAIL) return { success: false, error: 'Cannot register as admin' };
    
    const users = JSON.parse(localStorage.getItem(USERS_KEY) || '{}');
    if (users[email]) return { success: false, error: 'User already exists' };

    users[email] = { email, password, name };
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
    
    // Auto login
    const newUser: User = { email, name, role: 'user' };
    localStorage.setItem(SESSION_KEY, JSON.stringify(newUser));
    return { success: true, user: newUser };
  },

  // Handle Google Auth Logic (Simulated Backend)
  handleGoogleAuth: (email: string, name: string): { success: boolean; user?: User } => {
    // Check if it's admin trying to login via Google
    if (email === ADMIN_EMAIL) {
        const admin: User = { email, name: 'Admin', role: 'admin' };
        localStorage.setItem(SESSION_KEY, JSON.stringify(admin));
        return { success: true, user: admin };
    }

    const users = JSON.parse(localStorage.getItem(USERS_KEY) || '{}');
    
    // If user exists, just login
    if (users[email]) {
        const user: User = { email, name: users[email].name, role: 'user' };
        localStorage.setItem(SESSION_KEY, JSON.stringify(user));
        return { success: true, user };
    } else {
        // If user does not exist, create and login
        users[email] = { email, password: 'GOOGLE_AUTH_PLACEHOLDER', name };
        localStorage.setItem(USERS_KEY, JSON.stringify(users));
        
        const newUser: User = { email, name, role: 'user' };
        localStorage.setItem(SESSION_KEY, JSON.stringify(newUser));
        return { success: true, user: newUser };
    }
  },

  logout: () => {
    localStorage.removeItem(SESSION_KEY);
  },

  getSession: (): User | null => {
    const session = localStorage.getItem(SESSION_KEY);
    return session ? JSON.parse(session) : null;
  },

  // Knowledge Base
  getKB: (defaultKB: KnowledgeItem[]): KnowledgeItem[] => {
    const stored = localStorage.getItem(KB_KEY);
    return stored ? JSON.parse(stored) : defaultKB;
  },

  saveKB: (kb: KnowledgeItem[]) => {
    localStorage.setItem(KB_KEY, JSON.stringify(kb));
  },

  // Settings (Per User)
  getSettings: (email: string): UserSettings => {
    const stored = localStorage.getItem(SETTINGS_PREFIX + email);
    return stored ? JSON.parse(stored) : DEFAULT_SETTINGS;
  },

  saveSettings: (email: string, settings: UserSettings) => {
    localStorage.setItem(SETTINGS_PREFIX + email, JSON.stringify(settings));
  },

  // --- Multi-Session Chat History Management ---

  getAllSessions: (email: string): ChatSession[] => {
    const stored = localStorage.getItem(SESSIONS_PREFIX + email);
    if (!stored) return [];
    try {
      const parsed = JSON.parse(stored);
      // Rehydrate Dates
      return parsed.map((session: any) => ({
        ...session,
        messages: session.messages.map((m: any) => ({
          ...m,
          timestamp: new Date(m.timestamp)
        }))
      })).sort((a: ChatSession, b: ChatSession) => b.createdAt - a.createdAt); // Newest first
    } catch (e) {
      return [];
    }
  },

  saveSession: (email: string, session: ChatSession) => {
    const sessions = storageService.getAllSessions(email);
    const index = sessions.findIndex(s => s.id === session.id);
    
    if (index >= 0) {
      sessions[index] = session;
    } else {
      sessions.unshift(session); // Add to top
    }
    
    localStorage.setItem(SESSIONS_PREFIX + email, JSON.stringify(sessions));
  },

  deleteSession: (email: string, sessionId: string) => {
    const sessions = storageService.getAllSessions(email);
    const filtered = sessions.filter(s => s.id !== sessionId);
    localStorage.setItem(SESSIONS_PREFIX + email, JSON.stringify(filtered));
  },

  clearAllSessions: (email: string) => {
    localStorage.removeItem(SESSIONS_PREFIX + email);
  }
};
