import React, { useState, useEffect } from 'react';
import api from '../utils/api';
import { 
  Plus, 
  Search, 
  Filter, 
  Trash2, 
  Edit3, 
  X, 
  ArrowUpRight, 
  ArrowDownLeft,
  Calendar,
  Layers,
  Tag
} from 'lucide-react';

export default function Transactions() {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Search and Filter States
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  // Modal States
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState('add'); // 'add' or 'edit'
  const [selectedId, setSelectedId] = useState(null);

  // Form Fields
  const [type, setType] = useState('expense');
  const [category, setCategory] = useState('Food');
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [formError, setFormError] = useState('');

  // Categories list
  const expenseCategories = ['Food', 'Travel', 'Bills', 'Shopping', 'Health', 'Others'];
  const incomeCategories = ['Salary', 'Investment', 'Freelance', 'Business', 'Others'];
  const allCategories = [...new Set([...expenseCategories, ...incomeCategories])];

  useEffect(() => {
    fetchTransactions();
  }, [typeFilter, categoryFilter, startDate, endDate]); // Trigger fetch on query filter changes

  // Fetch transactions with query filters
  const fetchTransactions = async () => {
    try {
      setLoading(true);
      let query = `?search=${search}`;
      if (typeFilter !== 'all') query += `&type=${typeFilter}`;
      if (categoryFilter !== 'all') query += `&category=${categoryFilter}`;
      if (startDate) query += `&startDate=${startDate}`;
      if (endDate) query += `&endDate=${endDate}`;

      const response = await api.get(`/api/transactions${query}`);
      if (response.data.success) {
        setTransactions(response.data.data);
      }
    } catch (error) {
      console.error('Error fetching transactions:', error);
    } finally {
      setLoading(false);
    }
  };

  // Run local search search delay
  useEffect(() => {
    const delayDebounce = setTimeout(() => {
      fetchTransactions();
    }, 300);

    return () => clearTimeout(delayDebounce);
  }, [search]);

  // Open modal for adding
  const handleOpenAdd = () => {
    setModalMode('add');
    setSelectedId(null);
    setType('expense');
    setCategory('Food');
    setAmount('');
    setDescription('');
    setDate(new Date().toISOString().split('T')[0]);
    setFormError('');
    setIsModalOpen(true);
  };

  // Open modal for editing
  const handleOpenEdit = (t) => {
    setModalMode('edit');
    setSelectedId(t._id);
    setType(t.type);
    setCategory(t.category);
    setAmount(t.amount.toString());
    setDescription(t.description || '');
    setDate(new Date(t.date).toISOString().split('T')[0]);
    setFormError('');
    setIsModalOpen(true);
  };

  // Handle Type Change inside Form (Sync default category)
  const handleTypeChangeInForm = (newType) => {
    setType(newType);
    setCategory(newType === 'income' ? 'Salary' : 'Food');
  };

  // Submit form (Create / Update)
  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');

    if (!amount || Number(amount) <= 0) {
      setFormError('Please enter a valid positive amount.');
      return;
    }

    if (!category) {
      setFormError('Please select a category.');
      return;
    }

    const payload = {
      type,
      category,
      amount: Number(amount),
      description,
      date,
    };

    try {
      if (modalMode === 'add') {
        const res = await api.post('/api/transactions', payload);
        if (res.data.success) {
          setIsModalOpen(false);
          fetchTransactions();
        }
      } else {
        const res = await api.put(`/api/transactions/${selectedId}`, payload);
        if (res.data.success) {
          setIsModalOpen(false);
          fetchTransactions();
        }
      }
    } catch (error) {
      setFormError(error.response?.data?.message || 'Failed to save transaction.');
    }
  };

  // Delete transaction
  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this transaction?')) {
      try {
        const res = await api.delete(`/api/transactions/${id}`);
        if (res.data.success) {
          fetchTransactions();
        }
      } catch (error) {
        console.error('Failed to delete transaction:', error);
      }
    }
  };

  // Reset all filters
  const handleResetFilters = () => {
    setSearch('');
    setTypeFilter('all');
    setCategoryFilter('all');
    setStartDate('');
    setEndDate('');
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header section */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight md:text-3xl text-gray-900 dark:text-white">
            Transactions
          </h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">
            Add new transactions, filter records, or edit past logs.
          </p>
        </div>
        <button onClick={handleOpenAdd} className="btn-primary self-start">
          <Plus className="h-5 w-5" />
          <span>Add Transaction</span>
        </button>
      </div>

      {/* Filter Options Panel */}
      <div className="finance-card space-y-4">
        <div className="flex flex-col lg:flex-row gap-4">
          {/* Live Search */}
          <div className="flex-1 relative">
            <div className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-gray-400">
              <Search className="h-4.5 w-4.5" />
            </div>
            <input
              type="text"
              placeholder="Search description..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="input-field pl-10"
            />
          </div>

          {/* Type Filter */}
          <div className="w-full lg:w-48">
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="input-field"
            >
              <option value="all">All Types</option>
              <option value="income">Income</option>
              <option value="expense">Expense</option>
            </select>
          </div>

          {/* Category Filter */}
          <div className="w-full lg:w-48">
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="input-field"
            >
              <option value="all">All Categories</option>
              {allCategories.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Date Filters & Clear Button */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2 border-t border-gray-50 dark:border-darkbg-700/60">
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2">
              <span className="text-xs font-medium text-gray-500">From</span>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="px-3 py-1.5 text-sm rounded-lg border border-gray-200 bg-white dark:bg-darkbg-900 dark:border-darkbg-700 text-gray-800 dark:text-gray-200 focus:outline-none"
              />
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-medium text-gray-500">To</span>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="px-3 py-1.5 text-sm rounded-lg border border-gray-200 bg-white dark:bg-darkbg-900 dark:border-darkbg-700 text-gray-800 dark:text-gray-200 focus:outline-none"
              />
            </div>
          </div>
          
          {(search || typeFilter !== 'all' || categoryFilter !== 'all' || startDate || endDate) && (
            <button
              onClick={handleResetFilters}
              className="text-xs font-semibold text-brand-600 hover:text-brand-700 dark:text-brand-400 dark:hover:text-brand-300"
            >
              Reset Filters
            </button>
          )}
        </div>
      </div>

      {/* Transaction Records List */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden dark:bg-darkbg-800 dark:border-darkbg-700">
        {loading ? (
          <div className="flex justify-center py-12">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-brand-500 border-t-transparent"></div>
          </div>
        ) : transactions.length > 0 ? (
          <>
            {/* Desktop Table View */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-gray-100 bg-gray-50/70 text-xs font-semibold uppercase tracking-wider text-gray-500 dark:border-darkbg-700 dark:bg-darkbg-900/30 dark:text-gray-400">
                    <th className="px-6 py-4">Date</th>
                    <th className="px-6 py-4">Description</th>
                    <th className="px-6 py-4">Category</th>
                    <th className="px-6 py-4">Type</th>
                    <th className="px-6 py-4 text-right">Amount</th>
                    <th className="px-6 py-4 text-center">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-darkbg-700">
                  {transactions.map((t) => (
                    <tr key={t._id} className="hover:bg-gray-50/50 dark:hover:bg-darkbg-700/20 transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                        {new Date(t.date).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })}
                      </td>
                      <td className="px-6 py-4 text-sm font-medium text-gray-900 dark:text-white">
                        {t.description || '-'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600 dark:text-gray-300">
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-700 dark:bg-darkbg-700 dark:text-gray-200">
                          <Tag className="h-3 w-3" />
                          {t.category}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm">
                        <span className={`
                          inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium
                          ${t.type === 'income' 
                            ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/20 dark:text-emerald-400' 
                            : 'bg-rose-50 text-rose-700 dark:bg-rose-950/20 dark:text-rose-400'}
                        `}>
                          {t.type === 'income' ? <ArrowUpRight className="h-3 w-3" /> : <ArrowDownLeft className="h-3 w-3" />}
                          {t.type.charAt(0).toUpperCase() + t.type.slice(1)}
                        </span>
                      </td>
                      <td className={`px-6 py-4 whitespace-nowrap text-sm font-bold text-right ${t.type === 'income' ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
                        {t.type === 'income' ? '+' : '-'}₹{t.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-center text-sm font-medium">
                        <div className="flex items-center justify-center gap-3">
                          <button
                            onClick={() => handleOpenEdit(t)}
                            className="p-1 text-gray-400 hover:text-brand-600 dark:hover:text-brand-400 transition-colors"
                            title="Edit"
                          >
                            <Edit3 className="h-4.5 w-4.5" />
                          </button>
                          <button
                            onClick={() => handleDelete(t._id)}
                            className="p-1 text-gray-400 hover:text-red-600 dark:hover:text-red-400 transition-colors"
                            title="Delete"
                          >
                            <Trash2 className="h-4.5 w-4.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile Stack Cards List */}
            <div className="block md:hidden divide-y divide-gray-100 dark:divide-darkbg-700">
              {transactions.map((t) => (
                <div key={t._id} className="p-4 flex flex-col gap-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-gray-400">
                      {new Date(t.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                    </span>
                    <span className={`text-sm font-bold ${t.type === 'income' ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
                      {t.type === 'income' ? '+' : '-'}₹{t.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                    </span>
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-semibold text-gray-900 dark:text-white">
                        {t.description || t.category}
                      </p>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-gray-100 text-gray-700 dark:bg-darkbg-700 dark:text-gray-300">
                          {t.category}
                        </span>
                        <span className={`
                          inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full text-[10px] font-semibold
                          ${t.type === 'income' ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/20' : 'bg-rose-50 text-rose-700 dark:bg-rose-950/20'}
                        `}>
                          {t.type}
                        </span>
                      </div>
                    </div>

                    <div className="flex gap-2">
                      <button
                        onClick={() => handleOpenEdit(t)}
                        className="p-2 rounded-lg bg-gray-50 text-gray-400 hover:bg-gray-100 hover:text-brand-600 dark:bg-darkbg-900 dark:hover:bg-darkbg-700/60"
                      >
                        <Edit3 className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(t._id)}
                        className="p-2 rounded-lg bg-red-50/50 text-gray-400 hover:bg-red-50 hover:text-red-600 dark:bg-darkbg-900 dark:hover:bg-red-950/20"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </>
        ) : (
          <div className="py-12 text-center text-gray-500 dark:text-gray-400">
            No matching transactions found.
          </div>
        )}
      </div>

      {/* Modal - Add / Edit Transaction */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 backdrop-blur-xs p-4">
          <div className="w-full max-w-lg bg-white rounded-2xl border border-gray-100 shadow-2xl overflow-hidden dark:bg-darkbg-800 dark:border-darkbg-700 animate-fade-in">
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-gray-100 px-6 py-4.5 dark:border-darkbg-700">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                {modalMode === 'add' ? 'Add Transaction' : 'Edit Transaction'}
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1 rounded-lg text-gray-400 hover:bg-gray-100 dark:hover:bg-darkbg-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Modal Body */}
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              {formError && (
                <div className="text-xs text-red-600 bg-red-50 p-3 rounded-lg dark:bg-red-950/25 dark:text-red-400">
                  {formError}
                </div>
              )}

              {/* Type Switch Selector */}
              <div className="grid grid-cols-2 gap-2 p-1 bg-gray-100 rounded-xl dark:bg-darkbg-900">
                <button
                  type="button"
                  onClick={() => handleTypeChangeInForm('expense')}
                  className={`
                    py-2 rounded-lg text-xs font-semibold transition-all duration-200
                    ${type === 'expense' 
                      ? 'bg-white text-rose-600 shadow-xs dark:bg-darkbg-800 dark:text-rose-400' 
                      : 'text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200'}
                  `}
                >
                  Expense
                </button>
                <button
                  type="button"
                  onClick={() => handleTypeChangeInForm('income')}
                  className={`
                    py-2 rounded-lg text-xs font-semibold transition-all duration-200
                    ${type === 'income' 
                      ? 'bg-white text-emerald-600 shadow-xs dark:bg-darkbg-800 dark:text-emerald-400' 
                      : 'text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200'}
                  `}
                >
                  Income
                </button>
              </div>

              {/* Amount Field */}
              <div className="space-y-1">
                <label className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Amount (₹)
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
                    <span className="text-sm font-medium">₹</span>
                  </div>
                  <input
                    type="number"
                    step="0.01"
                    required
                    placeholder="0.00"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    className="input-field pl-8"
                  />
                </div>
              </div>

              {/* Category Field */}
              <div className="space-y-1">
                <label className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Category
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="input-field"
                >
                  {type === 'expense'
                    ? expenseCategories.map((c) => <option key={c} value={c}>{c}</option>)
                    : incomeCategories.map((c) => <option key={c} value={c}>{c}</option>)
                  }
                </select>
              </div>

              {/* Date Field */}
              <div className="space-y-1">
                <label className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Date
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
                    <Calendar className="h-4.5 w-4.5" />
                  </div>
                  <input
                    type="date"
                    required
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="input-field pl-10"
                  />
                </div>
              </div>

              {/* Description Field */}
              <div className="space-y-1">
                <label className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Description
                </label>
                <input
                  type="text"
                  placeholder="Grocery shopping, salary credit, etc."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="input-field"
                />
              </div>

              {/* Action Buttons */}
              <div className="flex justify-end gap-3 pt-4 border-t border-gray-100 dark:border-darkbg-700">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="btn-secondary"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn-primary"
                >
                  Save
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
