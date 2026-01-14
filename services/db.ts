import { supabase } from './supabase';
import { Notice, Result, GalleryItem, Admission, DashboardStats, User } from '../types';

// TOGGLE THIS TO FALSE TO USE REAL SUPABASE
const USE_MOCK_DATA = true;

const MOCK_DELAY = 600;

// Helper to simulate network delay
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

// --- Mock Data Store (LocalStorage Wrapper) ---
const getStore = <T>(key: string, defaultData: T[] = []): T[] => {
  const stored = localStorage.getItem(`eduprime_${key}`);
  if (!stored) {
    localStorage.setItem(`eduprime_${key}`, JSON.stringify(defaultData));
    return defaultData;
  }
  return JSON.parse(stored);
};

const setStore = <T>(key: string, data: T[]) => {
  localStorage.setItem(`eduprime_${key}`, JSON.stringify(data));
};

// Initial Mock Data Seeding
const seedMockData = () => {
  if (!localStorage.getItem('eduprime_notices')) {
    setStore<Notice>('notices', [
      { id: '1', title: 'Annual Sports Day 2024', content: 'The annual sports day will be held on Oct 25th. All students must assemble by 8 AM.', is_published: true, created_at: new Date().toISOString() },
      { id: '2', title: 'Mid-Term Exam Schedule', content: 'Exams start from Nov 1st. Check the syllabus page.', is_published: true, created_at: new Date(Date.now() - 86400000).toISOString() },
    ]);
  }
  if (!localStorage.getItem('eduprime_results')) {
    setStore<Result>('results', [
      { id: '1', title: 'Class 10 Final', student_class: '10', year: '2023', file_url: '#', created_at: new Date().toISOString() },
    ]);
  }
  if (!localStorage.getItem('eduprime_admissions')) {
    setStore<Admission>('admissions', [
      { id: '1', student_name: 'John Doe', parent_name: 'Jane Doe', student_class: '5', dob: '2013-05-15', phone: '1234567890', email: 'jane@example.com', address: '123 Main St', status: 'pending', created_at: new Date().toISOString() },
    ]);
  }
};

if (USE_MOCK_DATA) seedMockData();

// --- API Service ---

export const api = {
  auth: {
    login: async (email: string, pass: string): Promise<{ user: User | null; error: string | null }> => {
      if (USE_MOCK_DATA) {
        await delay(500);
        if (email === 'admin@school.com' && pass === 'admin') {
          const user: User = { id: 'admin1', email, role: 'admin' };
          localStorage.setItem('eduprime_session', JSON.stringify(user));
          return { user, error: null };
        }
        return { user: null, error: 'Invalid credentials (Try admin@school.com / admin)' };
      }
      const { data, error } = await supabase.auth.signInWithPassword({ email, password: pass });
      if (error) return { user: null, error: error.message };
      return { user: { id: data.user.id, email: data.user.email!, role: 'admin' }, error: null };
    },
    getSession: async (): Promise<User | null> => {
      if (USE_MOCK_DATA) {
        const stored = localStorage.getItem('eduprime_session');
        return stored ? JSON.parse(stored) : null;
      }
      const { data } = await supabase.auth.getSession();
      if (data.session) return { id: data.session.user.id, email: data.session.user.email!, role: 'admin' };
      return null;
    },
    logout: async () => {
      if (USE_MOCK_DATA) {
        localStorage.removeItem('eduprime_session');
        return;
      }
      await supabase.auth.signOut();
    }
  },

  notices: {
    list: async (): Promise<Notice[]> => {
      if (USE_MOCK_DATA) {
        await delay(300);
        return getStore<Notice>('notices').sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
      }
      const { data, error } = await supabase.from('notices').select('*').order('created_at', { ascending: false });
      if (error) throw error;
      return data as Notice[];
    },
    create: async (notice: Omit<Notice, 'id' | 'created_at'>) => {
      if (USE_MOCK_DATA) {
        const current = getStore<Notice>('notices');
        const newNotice = { ...notice, id: Math.random().toString(36).substr(2, 9), created_at: new Date().toISOString() };
        setStore('notices', [newNotice, ...current]);
        return newNotice;
      }
      const { data, error } = await supabase.from('notices').insert(notice).select().single();
      if (error) throw error;
      return data;
    },
    delete: async (id: string) => {
      if (USE_MOCK_DATA) {
        const current = getStore<Notice>('notices');
        setStore('notices', current.filter(n => n.id !== id));
        return;
      }
      const { error } = await supabase.from('notices').delete().eq('id', id);
      if (error) throw error;
    }
  },

  results: {
    list: async (): Promise<Result[]> => {
      if (USE_MOCK_DATA) {
        await delay(300);
        return getStore<Result>('results');
      }
      const { data } = await supabase.from('results').select('*').order('created_at', { ascending: false });
      return data as Result[];
    },
    create: async (result: Omit<Result, 'id' | 'created_at'>) => {
      if (USE_MOCK_DATA) {
        const current = getStore<Result>('results');
        const newRes = { ...result, id: Math.random().toString(36).substr(2, 9), created_at: new Date().toISOString() };
        setStore('results', [newRes, ...current]);
        return newRes;
      }
      // Note: Real implementation would handle file upload to Storage bucket here
      const { data, error } = await supabase.from('results').insert(result).select().single();
      if (error) throw error;
      return data;
    },
    delete: async (id: string) => {
       if (USE_MOCK_DATA) {
        const current = getStore<Result>('results');
        setStore('results', current.filter(r => r.id !== id));
        return;
      }
      await supabase.from('results').delete().eq('id', id);
    }
  },

  admissions: {
    create: async (form: Omit<Admission, 'id' | 'created_at' | 'status'>) => {
      if (USE_MOCK_DATA) {
        const current = getStore<Admission>('admissions');
        const newAdm = { ...form, id: Math.random().toString(36).substr(2, 9), created_at: new Date().toISOString(), status: 'pending' as const };
        setStore('admissions', [newAdm, ...current]);
        return newAdm;
      }
      const { data, error } = await supabase.from('admissions').insert(form).select().single();
      if (error) throw error;
      return data;
    },
    list: async (): Promise<Admission[]> => {
      if (USE_MOCK_DATA) return getStore<Admission>('admissions');
      const { data } = await supabase.from('admissions').select('*').order('created_at', { ascending: false });
      return data as Admission[];
    },
    delete: async (id: string) => {
      if (USE_MOCK_DATA) {
        const current = getStore<Admission>('admissions');
        setStore('admissions', current.filter(a => a.id !== id));
        return;
      }
      await supabase.from('admissions').delete().eq('id', id);
    }
  },

  gallery: {
    list: async (): Promise<GalleryItem[]> => {
      if (USE_MOCK_DATA) {
         return getStore<GalleryItem>('gallery', [
             {id: '1', title: 'Science Fair', category: 'Events', image_url: 'https://picsum.photos/400/300?random=1', created_at: new Date().toISOString()},
             {id: '2', title: 'Football Match', category: 'Sports', image_url: 'https://picsum.photos/400/300?random=2', created_at: new Date().toISOString()},
             {id: '3', title: 'Annual Day', category: 'Events', image_url: 'https://picsum.photos/400/300?random=3', created_at: new Date().toISOString()},
         ]);
      }
      const { data } = await supabase.from('gallery').select('*');
      return data as GalleryItem[];
    },
    create: async (item: Omit<GalleryItem, 'id' | 'created_at'>) => {
       if (USE_MOCK_DATA) {
        const current = getStore<GalleryItem>('gallery');
        const newItem = { ...item, id: Math.random().toString(36).substr(2, 9), created_at: new Date().toISOString() };
        setStore('gallery', [newItem, ...current]);
        return newItem;
      }
      const { data, error } = await supabase.from('gallery').insert(item).select().single();
      if (error) throw error;
      return data;
    },
    delete: async (id: string) => {
      if (USE_MOCK_DATA) {
        const current = getStore<GalleryItem>('gallery');
        setStore('gallery', current.filter(g => g.id !== id));
        return;
      }
      await supabase.from('gallery').delete().eq('id', id);
    }
  },

  stats: async (): Promise<DashboardStats> => {
    if (USE_MOCK_DATA) {
      return {
        totalAdmissions: getStore('admissions').length,
        totalNotices: getStore('notices').length,
        totalResults: getStore('results').length,
        storageUsed: '1.2 GB'
      };
    }
    // In real app, we'd count distinct rows
    const { count: admCount } = await supabase.from('admissions').select('*', { count: 'exact' });
    const { count: notCount } = await supabase.from('notices').select('*', { count: 'exact' });
    return {
      totalAdmissions: admCount || 0,
      totalNotices: notCount || 0,
      totalResults: 15, // Example
      storageUsed: '450 MB'
    };
  }
};