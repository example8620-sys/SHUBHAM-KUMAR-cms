import React, { useState, useEffect } from 'react';
import { Menu, X, Sun, Moon, LogOut, LayoutDashboard, FileText, Upload, Image, Users, Lock, GraduationCap } from 'lucide-react';
import { api } from '../services/db';

// --- Custom Router Helpers (Replacements for react-router-dom) ---
const useLocation = () => {
  const [path, setPath] = useState(window.location.hash.slice(1) || '/');
  useEffect(() => {
    const onHashChange = () => setPath(window.location.hash.slice(1) || '/');
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);
  return { pathname: path };
};

const useNavigate = () => {
  return (path: string) => {
    window.location.hash = path;
  };
};

const Link = ({ to, children, className }: { to: string; children: React.ReactNode; className?: string }) => (
  <a href={`#${to}`} className={className}>{children}</a>
);

const NavLink = ({ to, children, className }: { to: string; children: React.ReactNode; className?: string | ((props: { isActive: boolean }) => string) }) => {
  const { pathname } = useLocation();
  const isActive = pathname === to || (to !== '/' && pathname.startsWith(to));
  const computedClass = typeof className === 'function' ? className({ isActive }) : className;
  return (
    <a href={`#${to}`} className={computedClass}>{children}</a>
  );
};

export const ThemeToggle = () => {
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    if (localStorage.theme === 'dark' || (!('theme' in localStorage) && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
      document.documentElement.classList.add('dark');
      setIsDark(true);
    } else {
      document.documentElement.classList.remove('dark');
      setIsDark(false);
    }
  }, []);

  const toggle = () => {
    if (isDark) {
      document.documentElement.classList.remove('dark');
      localStorage.theme = 'light';
      setIsDark(false);
    } else {
      document.documentElement.classList.add('dark');
      localStorage.theme = 'dark';
      setIsDark(true);
    }
  };

  return (
    <button onClick={toggle} className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-600 dark:text-gray-400 transition-colors">
      {isDark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
    </button>
  );
};

export const PublicLayout = ({ children }: { children: React.ReactNode }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();

  const navItems = [
    { name: 'Home', path: '/' },
    { name: 'Notices', path: '/notices' },
    { name: 'Results', path: '/results' },
    { name: 'Gallery', path: '/gallery' },
    { name: 'Admissions', path: '/admissions' },
    { name: 'Login', path: '/login' },
  ];

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100 font-sans">
      <header className="sticky top-0 z-40 w-full backdrop-blur-md bg-white/80 dark:bg-gray-900/80 border-b border-gray-200 dark:border-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <Link to="/" className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white font-bold">E</div>
              <span className="text-xl font-bold tracking-tight text-gray-900 dark:text-white">EduPrime</span>
            </Link>

            <div className="hidden md:flex items-center space-x-8">
              <nav className="flex space-x-6">
                {navItems.map((item) => (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    className={({ isActive }) =>
                      `text-sm font-medium transition-colors hover:text-blue-600 dark:hover:text-blue-400 ${isActive ? 'text-blue-600 dark:text-blue-400' : 'text-gray-600 dark:text-gray-400'}`
                    }
                  >
                    {item.name}
                  </NavLink>
                ))}
              </nav>
              <div className="pl-6 border-l border-gray-200 dark:border-gray-700">
                <ThemeToggle />
              </div>
            </div>

            <div className="md:hidden flex items-center">
               <ThemeToggle />
              <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="ml-4 p-2 rounded-md hover:bg-gray-100 dark:hover:bg-gray-800">
                {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>
          </div>
        </div>
      </header>

      {mobileMenuOpen && (
        <div className="md:hidden fixed inset-0 top-16 z-30 bg-white dark:bg-gray-900 p-4">
          <nav className="flex flex-col space-y-4">
            {navItems.map((item) => (
              <Link key={item.path} to={item.path} className="text-lg font-medium px-4 py-2 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800">
                {item.name}
              </Link>
            ))}
          </nav>
        </div>
      )}

      <main className="flex-grow">
        {children}
      </main>

      <footer className="bg-gray-50 dark:bg-gray-950 border-t border-gray-200 dark:border-gray-800 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div>
              <h3 className="text-lg font-bold mb-4">EduPrime School</h3>
              <p className="text-gray-500 dark:text-gray-400 text-sm leading-relaxed">
                Empowering the next generation with knowledge, character, and integrity. Excellence in education since 1995.
              </p>
            </div>
            <div>
              <h3 className="text-lg font-bold mb-4">Quick Links</h3>
              <ul className="space-y-2 text-sm text-gray-500 dark:text-gray-400">
                <li><Link to="/admissions" className="hover:text-blue-600">Admissions</Link></li>
                <li><Link to="/notices" className="hover:text-blue-600">Latest Notices</Link></li>
                <li><Link to="/results" className="hover:text-blue-600">Exam Results</Link></li>
              </ul>
            </div>
            <div>
              <h3 className="text-lg font-bold mb-4">Contact</h3>
              <p className="text-gray-500 dark:text-gray-400 text-sm">
                123 Education Lane, Knowledge City<br />
                Phone: (555) 123-4567<br />
                Email: info@eduprime.com
              </p>
            </div>
          </div>
          <div className="mt-8 pt-8 border-t border-gray-200 dark:border-gray-800 text-center text-sm text-gray-500">
            &copy; {new Date().getFullYear()} EduPrime School. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
};

export const AdminLayout = ({ children }: { children: React.ReactNode }) => {
  const navigate = useNavigate();

  const handleLogout = async () => {
    await api.auth.logout();
    navigate('/login');
  };

  const menuItems = [
    { name: 'Dashboard', path: '/admin/dashboard', icon: LayoutDashboard },
    { name: 'Admissions', path: '/admin/admissions', icon: Users },
    { name: 'Notices', path: '/admin/notices', icon: FileText },
    { name: 'Results', path: '/admin/results', icon: GraduationCap },
    { name: 'Gallery', path: '/admin/gallery', icon: Image },
  ];

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex font-sans text-gray-900 dark:text-gray-100">
      {/* Sidebar */}
      <aside className="w-64 bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 fixed inset-y-0 left-0 z-20 hidden md:flex flex-col">
        <div className="h-16 flex items-center px-6 border-b border-gray-200 dark:border-gray-700">
          <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white font-bold mr-3">A</div>
          <span className="text-lg font-bold">Admin Panel</span>
        </div>
        <div className="flex-1 overflow-y-auto py-4 px-3 space-y-1">
          {menuItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `flex items-center px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${isActive ? 'bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400' : 'text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700/50'}`
              }
            >
              <item.icon className="w-5 h-5 mr-3" />
              {item.name}
            </NavLink>
          ))}
        </div>
        <div className="p-4 border-t border-gray-200 dark:border-gray-700">
          <button onClick={handleLogout} className="flex items-center w-full px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50 dark:hover:bg-red-900/10 rounded-lg transition-colors">
            <LogOut className="w-5 h-5 mr-3" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 md:ml-64 flex flex-col">
        <header className="h-16 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between px-4 sm:px-6 lg:px-8 sticky top-0 z-10">
          <div className="flex items-center md:hidden">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white font-bold mr-3">A</div>
            <span className="font-bold">Admin</span>
          </div>
          <div className="flex items-center space-x-4 ml-auto">
            <ThemeToggle />
            <div className="hidden sm:block text-sm text-gray-500">
              admin@school.com
            </div>
          </div>
        </header>
        <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  );
};