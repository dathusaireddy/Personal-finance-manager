import React, { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import Transactions from './components/Transactions';
import Profile from './components/Profile';
import Login from './components/Login';
import Signup from './components/Signup';

function AppContent() {
  const { user, loading } = useAuth();
  const [activeView, setActiveView] = useState('dashboard');
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [authView, setAuthView] = useState('login'); // 'login' or 'signup'

  // Load and apply theme
  useEffect(() => {
    const savedTheme = localStorage.getItem('theme');
    if (
      savedTheme === 'dark' || 
      (!savedTheme && window.matchMedia('(prefers-color-scheme: dark)').matches)
    ) {
      setIsDarkMode(true);
      document.documentElement.classList.add('dark');
    } else {
      setIsDarkMode(false);
      document.documentElement.classList.remove('dark');
    }
  }, []);

  const toggleTheme = () => {
    if (isDarkMode) {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
      setIsDarkMode(false);
    } else {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
      setIsDarkMode(true);
    }
  };

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-gray-50 dark:bg-darkbg-900">
        <div className="flex flex-col items-center gap-3">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-brand-500 border-t-transparent"></div>
          <span className="text-sm font-medium text-gray-500 dark:text-gray-400">Loading FinanceFlow...</span>
        </div>
      </div>
    );
  }

  // Authenticated State check
  if (!user) {
    return authView === 'login' ? (
      <Login setAuthView={setAuthView} />
    ) : (
      <Signup setAuthView={setAuthView} />
    );
  }

  // Dashboard / Transactions / Profile Layout
  return (
    <div className="flex h-screen overflow-hidden bg-gray-50 text-gray-900 transition-colors duration-200 dark:bg-darkbg-900 dark:text-gray-100">
      {/* Sidebar Navigation */}
      <Sidebar 
        activeView={activeView} 
        setActiveView={setActiveView} 
        isDarkMode={isDarkMode} 
        toggleTheme={toggleTheme} 
      />
      
      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto p-4 md:p-8">
        <div className="mx-auto max-w-7xl">
          {activeView === 'dashboard' && <Dashboard setActiveView={setActiveView} />}
          {activeView === 'transactions' && <Transactions />}
          {activeView === 'profile' && <Profile />}
        </div>
      </main>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}
