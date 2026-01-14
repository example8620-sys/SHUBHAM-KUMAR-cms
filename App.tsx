import React, { useEffect, useState } from 'react';
import { PublicLayout, AdminLayout } from './components/Layout';
import { Home, Notices, Results, Gallery, Admissions } from './pages/PublicPages';
import { Dashboard, ManageNotices, ManageResults, ManageGallery, ManageAdmissions } from './pages/AdminPages';
import Login from './pages/Login';
import { api } from './services/db';

const useRoute = () => {
  const [route, setRoute] = useState(window.location.hash.slice(1) || '/');
  useEffect(() => {
    const handler = () => {
      setRoute(window.location.hash.slice(1) || '/');
      window.scrollTo(0, 0);
    };
    window.addEventListener('hashchange', handler);
    return () => window.removeEventListener('hashchange', handler);
  }, []);
  return route;
};

// Protected Route Wrapper
const ProtectedRoute = ({ children, isAuthenticated }: { children: React.ReactNode, isAuthenticated: boolean | null }) => {
  if (isAuthenticated === null) return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  if (!isAuthenticated) {
    // Redirect if not authenticated
    window.location.hash = '/login';
    return null;
  }
  return <>{children}</>;
};

function App() {
  const route = useRoute();
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);

  useEffect(() => {
    const checkAuth = async () => {
      const user = await api.auth.getSession();
      setIsAuthenticated(!!user);
    };
    checkAuth();
  }, [route]); // Re-check on route change if needed, or just on mount

  // Routing Logic
  
  if (route === '/login') {
    return <Login />;
  }

  if (route.startsWith('/admin')) {
    // Handle redirect for /admin root
    if (route === '/admin') {
      window.location.hash = '/admin/dashboard';
      return null;
    }

    return (
      <ProtectedRoute isAuthenticated={isAuthenticated}>
        <AdminLayout>
           {route === '/admin/dashboard' && <Dashboard />}
           {route === '/admin/notices' && <ManageNotices />}
           {route === '/admin/results' && <ManageResults />}
           {route === '/admin/gallery' && <ManageGallery />}
           {route === '/admin/admissions' && <ManageAdmissions />}
        </AdminLayout>
      </ProtectedRoute>
    );
  }

  // Public Routes
  return (
    <PublicLayout>
      {route === '/' && <Home />}
      {route === '/notices' && <Notices />}
      {route === '/results' && <Results />}
      {route === '/gallery' && <Gallery />}
      {route === '/admissions' && <Admissions />}
    </PublicLayout>
  );
}

export default App;