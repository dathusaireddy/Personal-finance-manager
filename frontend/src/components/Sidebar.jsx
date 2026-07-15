import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { 
  LayoutDashboard, 
  ArrowLeftRight, 
  User, 
  LogOut, 
  Sun, 
  Moon, 
  Menu, 
  X,
  TrendingUp
} from 'lucide-react';

export default function Sidebar({ activeView, setActiveView, isDarkMode, toggleTheme }) {
  const { user, logout } = useAuth();
  const [isOpen, setIsOpen] = useState(false);

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'transactions', label: 'Transactions', icon: ArrowLeftRight },
    { id: 'profile', label: 'Profile', icon: User },
  ];

  const handleNavClick = (viewId) => {
    setActiveView(viewId);
    setIsOpen(false);
  };

  return (
    <>
      {/* Mobile Top Header */}
      <header className="flex items-center justify-between border-b border-gray-200 bg-white px-4 py-3 dark:border-darkbg-700 dark:bg-darkbg-800 md:hidden w-full fixed top-0 left-0 z-40">
        <div className="flex items-center gap-2 text-brand-600 font-bold text-lg dark:text-brand-500">
          <TrendingUp className="h-6 w-6" />
          <span>FinanceFlow</span>
        </div>
        <div className="flex items-center gap-3">
          <button 
            onClick={toggleTheme} 
            className="p-2 rounded-xl text-gray-500 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-darkbg-700"
            aria-label="Toggle Theme"
          >
            {isDarkMode ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
          </button>
          <button 
            onClick={() => setIsOpen(!isOpen)} 
            className="p-2 rounded-xl text-gray-700 hover:bg-gray-100 dark:text-gray-200 dark:hover:bg-darkbg-700"
          >
            {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </header>

      {/* Spacer for fixed top header on mobile */}
      <div className="h-[53px] md:hidden block"></div>

      {/* Sidebar Drawer */}
      <aside className={`
        fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-gray-200 bg-white p-5 transition-transform duration-300 dark:border-darkbg-700 dark:bg-darkbg-800
        md:static md:translate-x-0
        ${isOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        {/* Sidebar Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-2 text-brand-600 font-bold text-xl dark:text-brand-500">
            <TrendingUp className="h-6 w-6" />
            <span>FinanceFlow</span>
          </div>
          <button 
            onClick={() => setIsOpen(false)} 
            className="p-1 rounded-lg hover:bg-gray-100 dark:hover:bg-darkbg-700 md:hidden text-gray-500"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Menu Navigation Links */}
        <nav className="flex-1 space-y-1.5">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleNavClick(item.id)}
                className={`
                  flex w-full items-center gap-3.5 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200
                  ${isActive 
                    ? 'bg-brand-50 text-brand-700 dark:bg-brand-900/25 dark:text-brand-500' 
                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900 dark:text-gray-400 dark:hover:bg-darkbg-700 dark:hover:text-gray-100'}
                `}
              >
                <Icon className={`h-5 w-5 ${isActive ? 'text-brand-600 dark:text-brand-500' : 'text-gray-400 dark:text-gray-500'}`} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Sidebar Footer Details & Theme Toggle */}
        <div className="mt-auto border-t border-gray-100 pt-5 dark:border-darkbg-700 space-y-4">
          {/* Desktop Theme Toggle */}
          <button
            onClick={toggleTheme}
            className="hidden md:flex w-full items-center justify-between px-4 py-2.5 rounded-xl border border-gray-200 hover:bg-gray-50 dark:border-darkbg-700 dark:hover:bg-darkbg-700/50 text-sm font-medium"
          >
            <span className="text-gray-600 dark:text-gray-400">Theme</span>
            {isDarkMode ? (
              <span className="flex items-center gap-1.5 text-yellow-500"><Sun className="h-4.5 w-4.5" /> Light</span>
            ) : (
              <span className="flex items-center gap-1.5 text-slate-700"><Moon className="h-4.5 w-4.5" /> Dark</span>
            )}
          </button>

          {/* User Profile Block */}
          <div className="flex items-center gap-3 px-1">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-100 text-brand-700 font-bold dark:bg-brand-900/35 dark:text-brand-500">
              {user?.username?.charAt(0).toUpperCase() || 'U'}
            </div>
            <div className="flex-1 min-w-0">
              <p className="truncate text-sm font-semibold text-gray-900 dark:text-gray-100">{user?.username}</p>
              <p className="truncate text-xs text-gray-500 dark:text-gray-400">{user?.email}</p>
            </div>
          </div>

          {/* Log Out Button */}
          <button
            onClick={logout}
            className="flex w-full items-center gap-3.5 px-4 py-3 rounded-xl text-sm font-medium text-red-600 hover:bg-red-50 dark:hover:bg-red-950/20 transition-all duration-200"
          >
            <LogOut className="h-5 w-5 text-red-500" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Backdrop for mobile drawer */}
      {isOpen && (
        <div 
          onClick={() => setIsOpen(false)} 
          className="fixed inset-0 z-40 bg-black/40 backdrop-blur-xs md:hidden"
        ></div>
      )}
    </>
  );
}
