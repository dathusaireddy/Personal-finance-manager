import React, { useState, useEffect } from 'react';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';
import {
  TrendingUp,
  TrendingDown,
  DollarSign,
  PiggyBank,
  Wallet,
  AlertTriangle,
  ArrowRight,
  PlusCircle
} from 'lucide-react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
} from 'chart.js';
import { Line, Pie } from 'react-chartjs-2';

// Register ChartJS elements
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
);

export default function Dashboard({ setActiveView }) {
  const { user } = useAuth();
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    balance: 0,
    income: 0,
    expenses: 0,
    savings: 0,
  });

  useEffect(() => {
    fetchTransactions();
  }, []);

  const fetchTransactions = async () => {
    try {
      setLoading(true);
      const response = await api.get('/api/transactions');
      if (response.data.success) {
        const data = response.data.data;
        setTransactions(data);
        calculateStats(data);
      }
    } catch (error) {
      console.error('Error fetching transactions:', error);
    } finally {
      setLoading(false);
    }
  };

  const calculateStats = (transList) => {
    let incomeSum = 0;
    let expenseSum = 0;

    transList.forEach((t) => {
      if (t.type === 'income') {
        incomeSum += t.amount;
      } else {
        expenseSum += t.amount;
      }
    });

    setStats({
      income: incomeSum,
      expenses: expenseSum,
      balance: incomeSum - expenseSum,
      savings: Math.max(0, incomeSum - expenseSum),
    });
  };

  // Calculate current month's expenses for the budget tracker
  const getCurrentMonthExpenses = () => {
    const currentMonth = new Date().getMonth();
    const currentYear = new Date().getFullYear();

    return transactions
      .filter((t) => {
        const transDate = new Date(t.date);
        return (
          t.type === 'expense' &&
          transDate.getMonth() === currentMonth &&
          transDate.getFullYear() === currentYear
        );
      })
      .reduce((sum, t) => sum + t.amount, 0);
  };

  const currentMonthExpenses = getCurrentMonthExpenses();
  const budget = user?.monthlyBudget || 1000;
  const budgetPercentage = Math.min(100, Math.round((currentMonthExpenses / budget) * 100));

  // Determine budget status bar color
  const getProgressBarColor = (pct) => {
    if (pct < 70) return 'bg-brand-500';
    if (pct < 90) return 'bg-amber-500';
    return 'bg-red-500';
  };

  // Prepare data for Pie Chart: Expenses by Category
  const getPieChartData = () => {
    const categories = ['Food', 'Travel', 'Bills', 'Shopping', 'Health', 'Others'];
    const categoryTotals = categories.reduce((acc, cat) => {
      acc[cat] = 0;
      return acc;
    }, {});

    transactions
      .filter((t) => t.type === 'expense')
      .forEach((t) => {
        const cat = categories.includes(t.category) ? t.category : 'Others';
        categoryTotals[cat] += t.amount;
      });

    const isDark = document.documentElement.classList.contains('dark');

    return {
      labels: categories,
      datasets: [
        {
          data: categories.map((cat) => categoryTotals[cat]),
          backgroundColor: [
            '#10b981', // emerald-500 (Food)
            '#3b82f6', // blue-500 (Travel)
            '#f59e0b', // amber-500 (Bills)
            '#ec4899', // pink-500 (Shopping)
            '#8b5cf6', // violet-500 (Health)
            '#64748b', // slate-500 (Others)
          ],
          borderWidth: isDark ? 2 : 1,
          borderColor: isDark ? '#1e1e1e' : '#ffffff',
        },
      ],
    };
  };

  // Prepare data for Line Chart: Monthly Spending (last 6 calendar months)
  const getLineChartData = () => {
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const last6Months = [];
    const monthlySpending = {};

    // Generate last 6 months labels
    for (let i = 5; i >= 0; i--) {
      const d = new Date();
      d.setMonth(d.getMonth() - i);
      const monthKey = `${d.getFullYear()}-${d.getMonth()}`;
      const label = `${monthNames[d.getMonth()]} ${d.getFullYear().toString().slice(-2)}`;
      
      last6Months.push({ key: monthKey, label });
      monthlySpending[monthKey] = 0;
    }

    // Populate spending data
    transactions
      .filter((t) => t.type === 'expense')
      .forEach((t) => {
        const transDate = new Date(t.date);
        const key = `${transDate.getFullYear()}-${transDate.getMonth()}`;
        if (monthlySpending[key] !== undefined) {
          monthlySpending[key] += t.amount;
        }
      });

    const isDark = document.documentElement.classList.contains('dark');

    return {
      labels: last6Months.map((m) => m.label),
      datasets: [
        {
          label: 'Spending',
          data: last6Months.map((m) => monthlySpending[m.key]),
          borderColor: '#059669', // brand-600
          backgroundColor: 'rgba(5, 150, 105, 0.1)',
          tension: 0.35,
          fill: true,
          pointBackgroundColor: '#059669',
          pointHoverRadius: 6,
        },
      ],
    };
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom',
        labels: {
          color: document.documentElement.classList.contains('dark') ? '#9ca3af' : '#4b5563',
          font: {
            family: 'Inter',
            size: 11,
          },
        },
      },
    },
    scales: {
      x: {
        grid: {
          color: document.documentElement.classList.contains('dark') ? '#2d2d2d' : '#f3f4f6',
        },
        ticks: {
          color: document.documentElement.classList.contains('dark') ? '#9ca3af' : '#4b5563',
          font: { family: 'Inter', size: 10 },
        },
      },
      y: {
        grid: {
          color: document.documentElement.classList.contains('dark') ? '#2d2d2d' : '#f3f4f6',
        },
        ticks: {
          color: document.documentElement.classList.contains('dark') ? '#9ca3af' : '#4b5563',
          font: { family: 'Inter', size: 10 },
        },
      },
    },
  };

  const pieChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom',
        labels: {
          color: document.documentElement.classList.contains('dark') ? '#9ca3af' : '#4b5563',
          font: {
            family: 'Inter',
            size: 11,
          },
          boxWidth: 12,
        },
      },
    },
  };

  const recentTransactions = transactions.slice(0, 5);

  if (loading) {
    return (
      <div className="flex h-[80vh] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-brand-500 border-t-transparent"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Title Header Section */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight md:text-3xl text-gray-900 dark:text-white">
            Dashboard
          </h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">
            Welcome back, <span className="font-semibold text-gray-800 dark:text-gray-200">{user?.username}</span>! Here is your financial overview.
          </p>
        </div>
        <button
          onClick={() => setActiveView('transactions')}
          className="btn-primary self-start"
        >
          <PlusCircle className="h-5 w-5" />
          <span>New Transaction</span>
        </button>
      </div>

      {/* KPI Stats Grid */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {/* Total Balance Card */}
        <div className="finance-card flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
              Total Balance
            </span>
            <h3 className="text-2xl font-bold tracking-tight text-gray-900 dark:text-white">
              ₹{stats.balance.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </h3>
          </div>
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-50 text-brand-700 dark:bg-brand-900/20 dark:text-brand-500">
            <Wallet className="h-6 w-6" />
          </div>
        </div>

        {/* Total Income Card */}
        <div className="finance-card flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
              Total Income
            </span>
            <h3 className="text-2xl font-bold tracking-tight text-emerald-600 dark:text-emerald-500">
              +₹{stats.income.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </h3>
          </div>
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700 dark:bg-emerald-950/20 dark:text-emerald-500">
            <TrendingUp className="h-6 w-6" />
          </div>
        </div>

        {/* Total Expenses Card */}
        <div className="finance-card flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
              Total Expenses
            </span>
            <h3 className="text-2xl font-bold tracking-tight text-rose-600 dark:text-rose-500">
              -₹{stats.expenses.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </h3>
          </div>
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-50 text-rose-700 dark:bg-rose-950/20 dark:text-rose-500">
            <TrendingDown className="h-6 w-6" />
          </div>
        </div>

        {/* Total Savings Card */}
        <div className="finance-card flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
              Net Savings
            </span>
            <h3 className="text-2xl font-bold tracking-tight text-indigo-600 dark:text-indigo-500">
              ₹{stats.savings.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </h3>
          </div>
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-700 dark:bg-indigo-950/20 dark:text-indigo-500">
            <PiggyBank className="h-6 w-6" />
          </div>
        </div>
      </div>

      {/* Monthly Budget tracker & Alerts */}
      <div className="finance-card space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div>
            <h4 className="font-semibold text-gray-900 dark:text-white flex items-center gap-2">
              Monthly Budget Tracker
            </h4>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
              Current Month: {new Date().toLocaleString('default', { month: 'long', year: 'numeric' })}
            </p>
          </div>
          <div className="text-right">
            <span className="text-sm font-semibold text-gray-900 dark:text-white">
              ₹{currentMonthExpenses.toLocaleString()} / ₹{budget.toLocaleString()}
            </span>
            <span className="ml-2 text-xs font-bold text-gray-500 dark:text-gray-400">
              ({budgetPercentage}%)
            </span>
          </div>
        </div>

        {/* Budget Progress Bar */}
        <div className="h-3 w-full bg-gray-100 rounded-full overflow-hidden dark:bg-darkbg-700">
          <div
            className={`h-full rounded-full transition-all duration-500 ${getProgressBarColor(budgetPercentage)}`}
            style={{ width: `${budgetPercentage}%` }}
          ></div>
        </div>

        {/* Overbudget Warning Panel */}
        {currentMonthExpenses > budget && (
          <div className="flex items-start gap-3 rounded-xl bg-red-50 p-4 text-sm text-red-800 dark:bg-red-950/25 dark:text-red-300 border border-red-100 dark:border-red-900/30">
            <AlertTriangle className="h-5 w-5 text-red-600 dark:text-red-500 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold">Budget Limit Exceeded!</p>
              <p className="mt-0.5 text-xs opacity-90">
                You've spent ₹{ (currentMonthExpenses - budget).toLocaleString() } over your set limit of ₹{budget.toLocaleString()} this month. Consider cutting down on non-essential expenditures.
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Charting Section */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
        {/* Line Chart: Monthly Spending Trend */}
        <div className="finance-card lg:col-span-3 flex flex-col justify-between min-h-[340px]">
          <div className="mb-3">
            <h4 className="font-semibold text-gray-900 dark:text-white">Spending Trend</h4>
            <p className="text-xs text-gray-500 dark:text-gray-400">Monthly expense totals over the last 6 months</p>
          </div>
          <div className="flex-1 min-h-[240px] relative">
            {transactions.some((t) => t.type === 'expense') ? (
              <Line data={getLineChartData()} options={chartOptions} />
            ) : (
              <div className="flex h-full items-center justify-center text-xs text-gray-400">
                No expense data available to plot trends.
              </div>
            )}
          </div>
        </div>

        {/* Pie Chart: Expenses by Category */}
        <div className="finance-card lg:col-span-2 flex flex-col justify-between min-h-[340px]">
          <div className="mb-3">
            <h4 className="font-semibold text-gray-900 dark:text-white">Category Breakdown</h4>
            <p className="text-xs text-gray-500 dark:text-gray-400">All-time expenses segmented by category</p>
          </div>
          <div className="flex-1 min-h-[240px] relative flex items-center justify-center">
            {transactions.some((t) => t.type === 'expense') ? (
              <Pie data={getPieChartData()} options={pieChartOptions} />
            ) : (
              <div className="flex h-full items-center justify-center text-xs text-gray-400">
                No expense data recorded yet.
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Recent Transactions List */}
      <div className="finance-card space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h4 className="font-semibold text-gray-900 dark:text-white">Recent Transactions</h4>
            <p className="text-xs text-gray-500 dark:text-gray-400">A quick lookup of your last 5 transactions</p>
          </div>
          <button
            onClick={() => setActiveView('transactions')}
            className="flex items-center gap-1 text-sm font-medium text-brand-600 hover:text-brand-700 dark:text-brand-400 dark:hover:text-brand-300"
          >
            <span>View All</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        <div className="divide-y divide-gray-100 dark:divide-darkbg-700">
          {recentTransactions.length > 0 ? (
            recentTransactions.map((t) => (
              <div key={t._id} className="flex items-center justify-between py-3.5 first:pt-0 last:pb-0">
                <div className="flex items-center gap-3">
                  <div className={`
                    flex h-10 w-10 items-center justify-center rounded-xl font-bold text-xs
                    ${t.type === 'income' 
                      ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/20 dark:text-emerald-400' 
                      : 'bg-rose-50 text-rose-700 dark:bg-rose-950/20 dark:text-rose-400'}
                  `}>
                    {t.category.slice(0, 2).toUpperCase()}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-gray-900 dark:text-white">
                      {t.description || t.category}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                      {t.category} • {new Date(t.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                    </p>
                  </div>
                </div>
                <span className={`text-sm font-bold ${t.type === 'income' ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
                  {t.type === 'income' ? '+' : '-'}₹{t.amount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </span>
              </div>
            ))
          ) : (
            <div className="py-6 text-center text-sm text-gray-500 dark:text-gray-400">
              No transactions recorded yet. Click 'New Transaction' to begin!
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
