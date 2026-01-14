export interface Notice {
  id: string;
  title: string;
  content: string;
  link?: string;
  is_published: boolean;
  created_at: string;
}

export interface Result {
  id: string;
  title: string;
  student_class: string;
  year: string;
  subject?: string;
  file_url: string; // In real app, Supabase Storage URL
  created_at: string;
}

export interface GalleryItem {
  id: string;
  title: string;
  category: string;
  image_url: string;
  created_at: string;
}

export interface Admission {
  id: string;
  student_name: string;
  parent_name: string;
  student_class: string;
  dob: string;
  phone: string;
  email: string;
  address: string;
  status: 'pending' | 'approved' | 'rejected';
  photo_url?: string;
  created_at: string;
}

export interface PageContent {
  id: string;
  page_slug: string; // e.g., 'about', 'contact'
  section_key: string; // e.g., 'principal_message', 'footer_text'
  content: string;
}

export interface User {
  id: string;
  email: string;
  role: 'admin' | 'user';
}

export interface DashboardStats {
  totalAdmissions: number;
  totalNotices: number;
  totalResults: number;
  storageUsed: string;
}