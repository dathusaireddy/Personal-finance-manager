import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import { 
  User, 
  Mail, 
  IndianRupee, 
  CheckCircle, 
  TrendingUp, 
  HelpCircle,
  Hash,
  ArrowUpRight,
  ArrowDownLeft
} from 'lucide-react';

export default function Profile() {
  const { user, updateBudget } = useAuth();
  const [budgetVal, setBudgetVal] = useState(user?.monthlyBudget || 1000);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [profileStats, setProfileStats] = useState({
    totalCount: 0,
    incomeCount: 0,
    expenseCount: 0,
  });

  useEffect(() => {
    fetchProfileStats();
  }, []);

  const fetchProfileStats = async () => {
    try {
      const response = await api.get('/api/transactions');
      if (response.data.success) {
        const list = response.data.data;
        const incomes = list.filter((t) => t.type === 'income').length;
        const expenses = list.filter((t) => t.type === 'expense').length;
        setProfileStats({
          totalCount: list.length,
          incomeCount: incomes,
          expenseCount: expenses,
        });
      }
    } catch (error) {
      console.error('Error fetching statistics:', error);
    }
  };

  const handleSaveBudget = async (e) => {
    e.preventDefault();
    if (Number(budgetVal) <= 0) return;

    setIsSaving(true);
    const success = await updateBudget(budgetVal);
    setIsSaving(false);
    
    if (success) {
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000); // Clear alert after 3s
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Title */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight md:text-3xl text-gray-900 dark:text-white">
          User Profile
        </h1>
        <p className="text-gray-500 dark:text-gray-400 mt-1">
          Manage your account settings, monthly budgets, and track activity stats.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* User Card Details */}
        <div className="finance-card flex flex-col items-center text-center justify-center p-8 lg:col-span-1">
          <div className="flex h-20 w-20 items-center justify-center rounded-full bg-brand-100 text-brand-700 font-bold text-3xl dark:bg-brand-900/35 dark:text-brand-500 mb-4">
            {user?.username?.charAt(0).toUpperCase()}
          </div>
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">{user?.username}</h2>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{user?.email}</p>

          <div className="mt-6 w-full space-y-3 pt-6 border-t border-gray-100 dark:border-darkbg-700 text-left">
            <div className="flex items-center gap-2.5 text-sm text-gray-600 dark:text-gray-300">
              <User className="h-4.5 w-4.5 text-gray-400" />
              <span>Username: <strong className="text-gray-800 dark:text-gray-100">{user?.username}</strong></span>
            </div>
            <div className="flex items-center gap-2.5 text-sm text-gray-600 dark:text-gray-300">
              <Mail className="h-4.5 w-4.5 text-gray-400" />
              <span>Email: <strong className="text-gray-800 dark:text-gray-100">{user?.email}</strong></span>
            </div>
          </div>
        </div>

        {/* Budget Setting Form */}
        <div className="finance-card lg:col-span-2 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="border-b border-gray-100 pb-3 dark:border-darkbg-700">
              <h3 className="text-lg font-bold text-gray-900 dark:text-white">Budget Settings</h3>
              <p className="text-xs text-gray-500">Adjust the target budget used on the dashboard tracking gauge.</p>
            </div>

            <form onSubmit={handleSaveBudget} className="space-y-4">
              {saveSuccess && (
                <div className="flex items-center gap-2 text-xs text-emerald-700 bg-emerald-50 dark:bg-emerald-950/20 dark:text-emerald-400 p-3 rounded-lg border border-emerald-100 dark:border-emerald-900/30">
                  <CheckCircle className="h-4 w-4" />
                  <span>Monthly budget limits saved successfully!</span>
                </div>
              )}

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Monthly Budget (₹)
                </label>
                <div className="relative max-w-sm">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
                    <IndianRupee className="h-4.5 w-4.5" />
                  </div>
                  <input
                    type="number"
                    min="1"
                    required
                    value={budgetVal}
                    onChange={(e) => setBudgetVal(e.target.value)}
                    className="input-field pl-8"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isSaving}
                className="btn-primary"
              >
                {isSaving ? (
                  <div className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent"></div>
                ) : (
                  'Save Settings'
                )}
              </button>
            </form>
          </div>

          {/* Account Usage Metrics Section */}
          <div className="mt-8 pt-6 border-t border-gray-100 dark:border-darkbg-700 space-y-4">
            <h4 className="text-sm font-semibold text-gray-800 dark:text-gray-200">Account Statistics</h4>
            <div className="grid grid-cols-3 gap-3">
              <div className="p-4 bg-gray-50 rounded-xl text-center dark:bg-darkbg-900">
                <span className="flex items-center justify-center text-gray-400 mb-1">
                  <Hash className="h-4 w-4" />
                </span>
                <p className="text-xl font-bold text-gray-900 dark:text-white">{profileStats.totalCount}</p>
                <p className="text-[10px] uppercase font-semibold tracking-wider text-gray-400 mt-0.5">Logs</p>
              </div>

              <div className="p-4 bg-emerald-50/40 rounded-xl text-center dark:bg-emerald-950/5">
                <span className="flex items-center justify-center text-emerald-500 mb-1">
                  <ArrowUpRight className="h-4 w-4" />
                </span>
                <p className="text-xl font-bold text-emerald-600 dark:text-emerald-400">{profileStats.incomeCount}</p>
                <p className="text-[10px] uppercase font-semibold tracking-wider text-gray-400 mt-0.5">Incomes</p>
              </div>

              <div className="p-4 bg-rose-50/40 rounded-xl text-center dark:bg-rose-950/5">
                <span className="flex items-center justify-center text-rose-500 mb-1">
                  <ArrowDownLeft className="h-4 w-4" />
                </span>
                <p className="text-xl font-bold text-rose-600 dark:text-rose-400">{profileStats.expenseCount}</p>
                <p className="text-[10px] uppercase font-semibold tracking-wider text-gray-400 mt-0.5">Expenses</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
