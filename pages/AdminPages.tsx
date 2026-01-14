import React, { useState, useEffect } from 'react';
import { api } from '../services/db';
import { Notice, Result, GalleryItem, Admission, DashboardStats } from '../types';
import { Card, Button, Input, Select, Table, Badge, Modal, Textarea } from '../components/Common';
import { Trash2, Edit, Plus, Eye, BarChart, FileText, CheckCircle, XCircle } from 'lucide-react';
import { BarChart as ReChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';

// --- Dashboard Home ---
export const Dashboard = () => {
  const [stats, setStats] = useState<DashboardStats | null>(null);

  useEffect(() => {
    api.stats().then(setStats);
  }, []);

  if (!stats) return <div className="p-8 text-center text-gray-500">Loading dashboard...</div>;

  const data = [
    { name: 'Admissions', count: stats.totalAdmissions },
    { name: 'Notices', count: stats.totalNotices },
    { name: 'Results', count: stats.totalResults },
  ];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Dashboard Overview</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="border-l-4 border-l-blue-500">
          <div className="text-gray-500 text-sm mb-1">Total Admissions</div>
          <div className="text-3xl font-bold">{stats.totalAdmissions}</div>
        </Card>
        <Card className="border-l-4 border-l-green-500">
          <div className="text-gray-500 text-sm mb-1">Active Notices</div>
          <div className="text-3xl font-bold">{stats.totalNotices}</div>
        </Card>
        <Card className="border-l-4 border-l-purple-500">
          <div className="text-gray-500 text-sm mb-1">Results Uploaded</div>
          <div className="text-3xl font-bold">{stats.totalResults}</div>
        </Card>
         <Card className="border-l-4 border-l-orange-500">
          <div className="text-gray-500 text-sm mb-1">Storage Usage</div>
          <div className="text-3xl font-bold">{stats.storageUsed}</div>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card title="Activity Overview">
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <ReChart data={data}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="count" fill="#3b82f6" radius={[4, 4, 0, 0]} />
              </ReChart>
            </ResponsiveContainer>
          </div>
        </Card>
        <Card title="Quick Actions">
          <div className="grid grid-cols-2 gap-4">
            <Button variant="outline" className="h-24 flex flex-col gap-2" onClick={() => window.location.hash = '/admin/notices'}>
              <FileText className="w-6 h-6" />
              <span>Post Notice</span>
            </Button>
            <Button variant="outline" className="h-24 flex flex-col gap-2" onClick={() => window.location.hash = '/admin/admissions'}>
               <Eye className="w-6 h-6" />
               <span>View Applicants</span>
            </Button>
          </div>
        </Card>
      </div>
    </div>
  );
};

// --- Notices Management ---
export const ManageNotices = () => {
  const [notices, setNotices] = useState<Notice[]>([]);
  const [isModalOpen, setModalOpen] = useState(false);
  const [formData, setFormData] = useState({ title: '', content: '' });

  const load = () => api.notices.list().then(setNotices);
  useEffect(() => { load(); }, []);

  const handleDelete = async (id: string) => {
    if (window.confirm("Delete this notice?")) {
      await api.notices.delete(id);
      load();
    }
  };

  const handleCreate = async () => {
    await api.notices.create({ ...formData, is_published: true });
    setModalOpen(false);
    setFormData({ title: '', content: '' });
    load();
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">Manage Notices</h1>
        <Button onClick={() => setModalOpen(true)}><Plus className="w-4 h-4 mr-2" /> New Notice</Button>
      </div>

      <Card>
        <Table headers={['Title', 'Date', 'Status', 'Actions']}>
          {notices.map(n => (
            <tr key={n.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
              <td className="px-6 py-4 font-medium">{n.title}</td>
              <td className="px-6 py-4 text-gray-500">{new Date(n.created_at).toLocaleDateString()}</td>
              <td className="px-6 py-4"><Badge type="success">Published</Badge></td>
              <td className="px-6 py-4">
                <button onClick={() => handleDelete(n.id)} className="text-red-500 hover:text-red-700 p-2"><Trash2 className="w-4 h-4" /></button>
              </td>
            </tr>
          ))}
          {notices.length === 0 && <tr><td colSpan={4} className="px-6 py-8 text-center text-gray-500">No notices found.</td></tr>}
        </Table>
      </Card>

      <Modal isOpen={isModalOpen} onClose={() => setModalOpen(false)} title="Create New Notice">
        <div className="space-y-4">
          <Input label="Title" value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} />
          <Textarea label="Content" rows={5} value={formData.content} onChange={e => setFormData({...formData, content: e.target.value})} />
          <Button onClick={handleCreate} disabled={!formData.title} className="w-full">Publish Notice</Button>
        </div>
      </Modal>
    </div>
  );
};

// --- Results Management ---
export const ManageResults = () => {
  const [results, setResults] = useState<Result[]>([]);
  const [isModalOpen, setModalOpen] = useState(false);
  const [formData, setFormData] = useState({ title: '', student_class: '10', year: '2024' });

  const load = () => api.results.list().then(setResults);
  useEffect(() => { load(); }, []);

  const handleDelete = async (id: string) => {
    if (window.confirm("Delete this result?")) {
      await api.results.delete(id);
      load();
    }
  };

  const handleCreate = async () => {
    // In real app, we handle file upload here
    await api.results.create({ ...formData, file_url: '#' }); 
    setModalOpen(false);
    load();
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">Manage Results</h1>
        <Button onClick={() => setModalOpen(true)}><Plus className="w-4 h-4 mr-2" /> Upload Result</Button>
      </div>

      <Card>
        <Table headers={['Title', 'Class', 'Year', 'Actions']}>
          {results.map(r => (
            <tr key={r.id}>
              <td className="px-6 py-4 font-medium">{r.title}</td>
              <td className="px-6 py-4">{r.student_class}</td>
              <td className="px-6 py-4">{r.year}</td>
              <td className="px-6 py-4">
                <button onClick={() => handleDelete(r.id)} className="text-red-500 hover:text-red-700 p-2"><Trash2 className="w-4 h-4" /></button>
              </td>
            </tr>
          ))}
        </Table>
      </Card>

      <Modal isOpen={isModalOpen} onClose={() => setModalOpen(false)} title="Upload Result">
        <div className="space-y-4">
          <Input label="Exam Title" value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} />
          <div className="grid grid-cols-2 gap-4">
            <Select label="Class" value={formData.student_class} onChange={e => setFormData({...formData, student_class: e.target.value})}>
              {[...Array(12)].map((_, i) => <option key={i} value={i+1}>Class {i+1}</option>)}
            </Select>
            <Input label="Year" value={formData.year} onChange={e => setFormData({...formData, year: e.target.value})} />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Result File (PDF/Image)</label>
            <input type="file" className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 dark:file:bg-gray-700 dark:file:text-blue-400"/>
          </div>
          <Button onClick={handleCreate} className="w-full">Upload & Save</Button>
        </div>
      </Modal>
    </div>
  );
};

// --- Gallery Management ---
export const ManageGallery = () => {
  const [items, setItems] = useState<GalleryItem[]>([]);
  const [isModalOpen, setModalOpen] = useState(false);
  const [newItem, setNewItem] = useState({ title: '', category: 'General' });

  const load = () => api.gallery.list().then(setItems);
  useEffect(() => { load(); }, []);

  const handleCreate = async () => {
    // Simulating an image upload by using a random picsum image
    await api.gallery.create({ ...newItem, image_url: `https://picsum.photos/400/300?random=${Date.now()}` });
    setModalOpen(false);
    load();
  };

  const handleDelete = async (id: string) => {
    if(window.confirm("Delete image?")) {
      await api.gallery.delete(id);
      load();
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">Gallery Manager</h1>
        <Button onClick={() => setModalOpen(true)}><Plus className="w-4 h-4 mr-2" /> Add Image</Button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {items.map(item => (
          <div key={item.id} className="relative group rounded-lg overflow-hidden shadow-sm">
            <img src={item.image_url} alt={item.title} className="w-full h-32 object-cover" />
            <button 
              onClick={() => handleDelete(item.id)}
              className="absolute top-2 right-2 bg-red-500 text-white p-1 rounded opacity-0 group-hover:opacity-100 transition-opacity"
            >
              <Trash2 className="w-4 h-4" />
            </button>
            <div className="p-2 bg-white dark:bg-gray-800 text-sm font-medium truncate">{item.title}</div>
          </div>
        ))}
      </div>

      <Modal isOpen={isModalOpen} onClose={() => setModalOpen(false)} title="Add to Gallery">
        <div className="space-y-4">
          <Input label="Title" value={newItem.title} onChange={e => setNewItem({...newItem, title: e.target.value})} />
          <Select label="Category" value={newItem.category} onChange={e => setNewItem({...newItem, category: e.target.value})}>
            <option>General</option>
            <option>Sports</option>
            <option>Events</option>
            <option>Campus</option>
          </Select>
          <div>
            <label className="block text-sm font-medium mb-1">Image File</label>
            <input type="file" className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"/>
          </div>
          <Button onClick={handleCreate} className="w-full">Upload</Button>
        </div>
      </Modal>
    </div>
  );
};

// --- Admissions Management ---
export const ManageAdmissions = () => {
  const [admissions, setAdmissions] = useState<Admission[]>([]);

  const load = () => api.admissions.list().then(setAdmissions);
  useEffect(() => { load(); }, []);

  const handleDelete = async (id: string) => {
    if (window.confirm("Remove this application record?")) {
      await api.admissions.delete(id);
      load();
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Admission Applications</h1>
      <Card>
        <Table headers={['ID', 'Student Name', 'Class', 'Parent', 'Status', 'Action']}>
          {admissions.map(a => (
            <tr key={a.id}>
              <td className="px-6 py-4 text-xs font-mono text-gray-500">#{a.id.substring(0,6)}</td>
              <td className="px-6 py-4 font-medium">{a.student_name}</td>
              <td className="px-6 py-4">Class {a.student_class}</td>
              <td className="px-6 py-4">{a.parent_name}</td>
              <td className="px-6 py-4"><Badge type="warning">{a.status}</Badge></td>
              <td className="px-6 py-4 flex gap-2">
                 <button className="text-blue-500 hover:text-blue-700 p-1"><Eye className="w-4 h-4" /></button>
                 <button onClick={() => handleDelete(a.id)} className="text-red-500 hover:text-red-700 p-1"><Trash2 className="w-4 h-4" /></button>
              </td>
            </tr>
          ))}
          {admissions.length === 0 && <tr><td colSpan={6} className="px-6 py-8 text-center text-gray-500">No applications received yet.</td></tr>}
        </Table>
      </Card>
    </div>
  );
};