import React, { useState, useEffect } from 'react';
import { api } from '../services/db';
import { Notice, Result, GalleryItem } from '../types';
import { Card, Button, Input, Select, Badge } from '../components/Common';
import { AlertCircle, Download, Calendar, Search, FileText } from 'lucide-react';

// --- Home Page ---
export const Home = () => {
  const [notices, setNotices] = useState<Notice[]>([]);

  useEffect(() => {
    api.notices.list().then(data => setNotices(data.slice(0, 5)));
  }, []);

  return (
    <div className="space-y-12">
      {/* Hero Section */}
      <section className="relative bg-blue-900 text-white py-24 px-4 sm:px-6 lg:px-8 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-blue-900 to-indigo-900 z-0" />
        <div className="absolute inset-0 opacity-10 bg-[url('https://www.transparenttextures.com/patterns/school.png')] z-0" />
        <div className="relative z-10 max-w-7xl mx-auto text-center">
          <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight mb-6">Welcome to EduPrime</h1>
          <p className="text-xl md:text-2xl text-blue-100 max-w-3xl mx-auto mb-10">
            Fostering excellence, creativity, and character in every student. Join us in shaping the future.
          </p>
          <div className="flex justify-center gap-4">
            <Button className="!px-8 !py-3 !text-lg bg-white text-blue-900 hover:bg-gray-100" onClick={() => window.location.hash = '/admissions'}>Apply Now</Button>
            <Button variant="outline" className="!px-8 !py-3 !text-lg !border-white !text-white hover:bg-white/10" onClick={() => window.location.hash = '/gallery'}>View Gallery</Button>
          </div>
        </div>
      </section>

      {/* Marquee Notices */}
      <div className="bg-blue-600 text-white py-3 overflow-hidden whitespace-nowrap relative">
        <div className="inline-block animate-[marquee_20s_linear_infinite] px-4">
           {notices.map(n => (
             <span key={n.id} className="mx-8 font-medium inline-flex items-center">
               <span className="w-2 h-2 bg-yellow-400 rounded-full mr-2"></span>
               {n.title}
             </span>
           ))}
           {notices.length === 0 && <span>Welcome to EduPrime School Website</span>}
        </div>
      </div>

      {/* Features Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-3 gap-8">
        {[
          { title: "Academic Excellence", desc: "Top-tier curriculum designed to challenge and inspire.", icon: "📚" },
          { title: "Holistic Development", desc: "Sports, Arts, and Leadership programs for all-round growth.", icon: "🎨" },
          { title: "Modern Facilities", desc: "State-of-the-art labs, library, and sports complex.", icon: "🏫" }
        ].map((f, i) => (
          <Card key={i} className="text-center p-8 hover:shadow-lg transition-shadow">
            <div className="text-5xl mb-4">{f.icon}</div>
            <h3 className="text-xl font-bold mb-2">{f.title}</h3>
            <p className="text-gray-500 dark:text-gray-400">{f.desc}</p>
          </Card>
        ))}
      </div>
    </div>
  );
};

// --- Notices Page ---
export const Notices = () => {
  const [notices, setNotices] = useState<Notice[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.notices.list().then(setNotices).finally(() => setLoading(false));
  }, []);

  return (
    <div className="max-w-5xl mx-auto px-4 py-12">
      <h1 className="text-3xl font-bold mb-8">Notice Board</h1>
      {loading ? (
        <p className="text-center text-gray-500">Loading notices...</p>
      ) : (
        <div className="space-y-6">
          {notices.map(notice => (
            <Card key={notice.id} className="hover:border-blue-200 transition-colors">
              <div className="flex justify-between items-start mb-2">
                <h3 className="text-xl font-semibold text-blue-700 dark:text-blue-400">{notice.title}</h3>
                <span className="text-sm text-gray-500 flex items-center">
                  <Calendar className="w-4 h-4 mr-1" />
                  {new Date(notice.created_at).toLocaleDateString()}
                </span>
              </div>
              <p className="text-gray-600 dark:text-gray-300 whitespace-pre-line">{notice.content}</p>
              {notice.link && (
                <a href={notice.link} className="inline-block mt-4 text-blue-600 hover:underline text-sm font-medium">Read More &rarr;</a>
              )}
            </Card>
          ))}
          {notices.length === 0 && <p className="text-gray-500">No notices found.</p>}
        </div>
      )}
    </div>
  );
};

// --- Results Page ---
export const Results = () => {
  const [results, setResults] = useState<Result[]>([]);
  const [filterClass, setFilterClass] = useState('');
  const [filterYear, setFilterYear] = useState('');

  useEffect(() => {
    api.results.list().then(setResults);
  }, []);

  const filtered = results.filter(r =>
    (filterClass ? r.student_class === filterClass : true) &&
    (filterYear ? r.year === filterYear : true)
  );

  return (
    <div className="max-w-6xl mx-auto px-4 py-12">
      <h1 className="text-3xl font-bold mb-8">Examination Results</h1>
      
      <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 mb-8 flex flex-col md:flex-row gap-4 items-end">
        <div className="flex-1 w-full">
          <label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1 block">Filter by Class</label>
          <select className="w-full border rounded-lg px-3 py-2 dark:bg-gray-700 dark:border-gray-600" value={filterClass} onChange={e => setFilterClass(e.target.value)}>
            <option value="">All Classes</option>
            {['1','2','3','4','5','6','7','8','9','10','11','12'].map(c => <option key={c} value={c}>Class {c}</option>)}
          </select>
        </div>
        <div className="flex-1 w-full">
          <label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1 block">Filter by Year</label>
          <select className="w-full border rounded-lg px-3 py-2 dark:bg-gray-700 dark:border-gray-600" value={filterYear} onChange={e => setFilterYear(e.target.value)}>
             <option value="">All Years</option>
             <option value="2024">2024</option>
             <option value="2023">2023</option>
             <option value="2022">2022</option>
          </select>
        </div>
        <div className="pb-2 text-sm text-gray-500">
          Showing {filtered.length} results
        </div>
      </div>

      <div className="grid gap-4">
        {filtered.map(res => (
          <div key={res.id} className="bg-white dark:bg-gray-800 p-4 rounded-lg border border-gray-200 dark:border-gray-700 flex justify-between items-center group hover:shadow-md transition-all">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400 rounded-lg flex items-center justify-center">
                <FileText className="w-5 h-5" />
              </div>
              <div>
                <h4 className="font-semibold text-gray-900 dark:text-white">{res.title}</h4>
                <p className="text-sm text-gray-500">Class {res.student_class} • {res.year} {res.subject ? `• ${res.subject}` : ''}</p>
              </div>
            </div>
            <Button variant="outline" className="text-sm" onClick={() => window.open(res.file_url, '_blank')}>
              <Download className="w-4 h-4 mr-2" /> Download
            </Button>
          </div>
        ))}
        {filtered.length === 0 && (
          <div className="text-center py-12 text-gray-500">
            No results found matching your criteria.
          </div>
        )}
      </div>
    </div>
  );
};

// --- Gallery Page ---
export const Gallery = () => {
  const [items, setItems] = useState<GalleryItem[]>([]);

  useEffect(() => {
    api.gallery.list().then(setItems);
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      <h1 className="text-3xl font-bold mb-8">Photo Gallery</h1>
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {items.map(item => (
          <div key={item.id} className="group relative aspect-square overflow-hidden rounded-xl bg-gray-100 dark:bg-gray-800">
            <img 
              src={item.image_url} 
              alt={item.title} 
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" 
              loading="lazy"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-4">
              <p className="text-white font-semibold">{item.title}</p>
              <p className="text-white/80 text-sm">{item.category}</p>
            </div>
          </div>
        ))}
        {items.length === 0 && <p className="col-span-full text-center text-gray-500">Gallery is empty.</p>}
      </div>
    </div>
  );
};

// --- Admissions Page ---
export const Admissions = () => {
  const [formData, setFormData] = useState({
    student_name: '', parent_name: '', student_class: '', dob: '', phone: '', email: '', address: ''
  });
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus('submitting');
    try {
      await api.admissions.create(formData);
      setStatus('success');
      setFormData({ student_name: '', parent_name: '', student_class: '', dob: '', phone: '', email: '', address: '' });
    } catch (err) {
      console.error(err);
      setStatus('error');
    }
  };

  if (status === 'success') {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center">
        <div className="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-6">
          <span className="text-2xl">✓</span>
        </div>
        <h2 className="text-2xl font-bold mb-2">Application Submitted!</h2>
        <p className="text-gray-600 mb-8">Thank you for applying. Our administration team will review your application and contact you shortly.</p>
        <Button onClick={() => setStatus('idle')}>Submit Another</Button>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-12">
      <div className="text-center mb-10">
        <h1 className="text-3xl font-bold mb-4">Admission Form</h1>
        <p className="text-gray-500">Please fill out the details accurately. All fields are mandatory.</p>
      </div>

      <Card>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Input 
              label="Student Name" 
              required 
              value={formData.student_name}
              onChange={e => setFormData({...formData, student_name: e.target.value})}
            />
            <Input 
              label="Date of Birth" 
              type="date" 
              required 
              value={formData.dob}
              onChange={e => setFormData({...formData, dob: e.target.value})}
            />
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
             <Input 
              label="Parent/Guardian Name" 
              required 
              value={formData.parent_name}
              onChange={e => setFormData({...formData, parent_name: e.target.value})}
            />
            <Select 
              label="Applying For Class" 
              required
              value={formData.student_class}
              onChange={e => setFormData({...formData, student_class: e.target.value})}
            >
              <option value="">Select Class</option>
              {[...Array(12)].map((_, i) => <option key={i} value={i+1}>Class {i+1}</option>)}
            </Select>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Input 
              label="Phone Number" 
              type="tel" 
              required 
              value={formData.phone}
              onChange={e => setFormData({...formData, phone: e.target.value})}
            />
            <Input 
              label="Email Address" 
              type="email" 
              required 
              value={formData.email}
              onChange={e => setFormData({...formData, email: e.target.value})}
            />
          </div>

          <div className="mb-4">
             <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Residential Address</label>
             <textarea 
                className="w-full px-4 py-2 rounded-lg border bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 border-gray-300 dark:border-gray-600 focus:ring-2 focus:ring-blue-500 outline-none"
                rows={3}
                required
                value={formData.address}
                onChange={e => setFormData({...formData, address: e.target.value})}
             />
          </div>

          <div className="pt-4 border-t border-gray-100 dark:border-gray-700">
             <Button type="submit" className="w-full" isLoading={status === 'submitting'}>Submit Application</Button>
          </div>
          {status === 'error' && <p className="text-center text-red-500 mt-4">Something went wrong. Please try again.</p>}
        </form>
      </Card>
    </div>
  );
};