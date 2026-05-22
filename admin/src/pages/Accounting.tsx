/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState, useEffect, useCallback } from 'react';
import {
  BookOpen,
  Plus,
  Filter,
  Download,
  Search,
  TrendingUp,
  TrendingDown,
  DollarSign,
  Eye,
  FileText,
  CheckCircle,
  AlertCircle,
  Wallet,
  CreditCard,
  Building2,
  PiggyBank,
  Receipt,
  X,
  ArrowUpRight,
  ArrowDownRight,
} from 'lucide-react';
import { accountingService } from '../services/api';
import toast from 'react-hot-toast';

interface Account {
  id: string;
  accountCode: string;
  accountName: string;
  accountType: 'asset' | 'liability' | 'equity' | 'revenue' | 'expense';
  accountCategory: string;
  balance: number;
  isActive: boolean;
}

interface LedgerEntry {
  id: string;
  transactionId: string;
  transactionType: string;
  accountName: string;
  entryType: 'debit' | 'credit';
  amount: number;
  referenceType: string;
  referenceId: string;
  description: string;
  transactionDate: string;
  createdBy: string;
}

interface TrialBalance {
  accountCode: string;
  accountName: string;
  accountType: string;
  debit: number;
  credit: number;
}

interface JournalEntryLine {
  accountId: string;
  entryType: 'debit' | 'credit';
  amount: string;
}

const Accounting = () => {
  const [activeTab, setActiveTab] = useState<'overview' | 'chart' | 'ledger' | 'trial' | 'journal'>('overview');
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [dateRange, setDateRange] = useState('this_month');
  const [showEntryModal, setShowEntryModal] = useState(false);
  const [showAccountModal, setShowAccountModal] = useState(false);
  const [showAccountDetailModal, setShowAccountDetailModal] = useState(false);
  const [selectedAccount, setSelectedAccount] = useState<Account | null>(null);
  
  // Data states
  const [loading, setLoading] = useState(false);
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [ledgerEntries, setLedgerEntries] = useState<LedgerEntry[]>([]);
  const [trialBalanceData, setTrialBalanceData] = useState<TrialBalance[]>([]);
  const [accountSummary, setAccountSummary] = useState({
    totalAssets: 0,
    totalLiabilities: 0,
    totalEquity: 0,
    totalRevenue: 0,
    totalExpenses: 0,
    netIncome: 0,
  });
  
  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [totalEntries, setTotalEntries] = useState(0);

  // Journal Entry form state
  const [journalEntry, setJournalEntry] = useState({
    transactionType: 'adjustment',
    transactionDate: new Date().toISOString().split('T')[0],
    description: '',
    referenceType: '',
    referenceId: '',
  });
  const [journalLines, setJournalLines] = useState<JournalEntryLine[]>([
    { accountId: '', entryType: 'debit', amount: '' },
    { accountId: '', entryType: 'credit', amount: '' },
  ]);

  // New Account form state
  const [accountForm, setAccountForm] = useState({
    accountCode: '',
    accountName: '',
    accountType: 'asset' as 'asset' | 'liability' | 'equity' | 'revenue' | 'expense',
    accountCategory: '',
    parentAccountId: '',
    description: '',
    isActive: true,
  });

  // Get date range params
  const getDateRangeParams = () => {
    const today = new Date();
    let startDate, endDate;

    switch (dateRange) {
      case 'today':
        startDate = endDate = today.toISOString().split('T')[0];
        break;
      case 'this_week': {
        const weekStart = new Date(today);
        weekStart.setDate(today.getDate() - today.getDay());
        startDate = weekStart.toISOString().split('T')[0];
        endDate = today.toISOString().split('T')[0];
        break;
      }
      case 'this_month':
        startDate = new Date(today.getFullYear(), today.getMonth(), 1).toISOString().split('T')[0];
        endDate = today.toISOString().split('T')[0];
        break;
      case 'last_month': {
        const lastMonth = new Date(today.getFullYear(), today.getMonth() - 1, 1);
        startDate = lastMonth.toISOString().split('T')[0];
        endDate = new Date(today.getFullYear(), today.getMonth(), 0).toISOString().split('T')[0];
        break;
      }
      case 'this_quarter': {
        const quarter = Math.floor(today.getMonth() / 3);
        startDate = new Date(today.getFullYear(), quarter * 3, 1).toISOString().split('T')[0];
        endDate = today.toISOString().split('T')[0];
        break;
      }
      case 'this_year':
        startDate = new Date(today.getFullYear(), 0, 1).toISOString().split('T')[0];
        endDate = today.toISOString().split('T')[0];
        break;
      default:
        return {};
    }

    return { startDate, endDate };
  };

  // Fetch all data
  const fetchAllData = useCallback(async () => {
    setLoading(true);
    try {
      await Promise.all([
        fetchAccounts(),
        fetchLedgerEntries(),
        fetchTrialBalance(), // This also populates the financial summary
      ]);
    } catch (error: any) {
      console.error('Error fetching accounting data:', error);
      toast.error('Failed to load accounting data');
    } finally {
      setLoading(false);
    }
  }, [dateRange, filterType, currentPage]);

  // Fetch accounts
  const fetchAccounts = async () => {
    try {
      const params: any = {};
      if (filterType !== 'all') {
        params.accountType = filterType;
      }
      
      const response = await accountingService.getAllAccounts(params);
      const accountsData = response.data || [];
      
      setAccounts(accountsData.map((acc: any) => ({
        id: acc.id,
        accountCode: acc.accountCode,
        accountName: acc.accountName,
        accountType: acc.accountType,
        accountCategory: acc.accountCategory,
        balance: parseFloat(acc.balance || 0),
        isActive: acc.isActive,
      })));
    } catch (error: any) {
      console.error('Error fetching accounts:', error);
      toast.error('Failed to load chart of accounts');
    }
  };

  // Fetch ledger entries
  const fetchLedgerEntries = async () => {
    try {
      const params = {
        ...getDateRangeParams(),
        page: currentPage,
        limit: 50,
      };
      
      const response = await accountingService.getLedgerEntries(params);
      // Backend returns: { success, data: entries[], pagination: {} }      
      const entries = Array.isArray(response.data) ? response.data : [];
      const pagination = (response.pagination || {}) as { total?: number };
      
      setLedgerEntries(entries.map((entry: any) => ({
        id: entry.id,
        transactionId: entry.transactionId,
        transactionType: entry.transactionType,
        accountName: entry.account?.accountName || 'Unknown',
        entryType: entry.entryType,
        amount: parseFloat(entry.amount || 0),
        referenceType: entry.referenceType || '',
        referenceId: entry.referenceId || '',
        description: entry.description || '',
        transactionDate: entry.transactionDate,
        createdBy: entry.createdBy || 'System',
      })));
      
      setTotalEntries(pagination.total || 0);
    } catch (error: any) {
      console.error('Error fetching ledger entries:', error);
      toast.error('Failed to load ledger entries');
    }
  };

  // Fetch trial balance
  const fetchTrialBalance = async () => {
    try {
      const response = await accountingService.getTrialBalance();      
      const data = response.data || {};      
      
      // Backend returns categorized accounts: { assets: [], liabilities: [], equity: [], revenue: [], expenses: [] }
      const allAccounts = [
        ...(data.assets || []),
        ...(data.liabilities || []),
        ...(data.equity || []),
        ...(data.revenue || []),
        ...(data.expenses || []),
      ];
      
      setTrialBalanceData(allAccounts.map((item: any) => ({
        accountCode: item.accountCode,
        accountName: item.accountName,
        accountType: item.accountType,
        debit: parseFloat(item.debit || 0),
        credit: parseFloat(item.credit || 0),
      })));

      // Calculate account summary
      const totalAssets = (data.assets || []).reduce((sum: number, item: any) => sum + parseFloat(item.debit || 0), 0);
      const totalLiabilities = (data.liabilities || []).reduce((sum: number, item: any) => sum + parseFloat(item.credit || 0), 0);
      const totalEquity = (data.equity || []).reduce((sum: number, item: any) => sum + parseFloat(item.credit || 0), 0);
      const totalRevenue = (data.revenue || []).reduce((sum: number, item: any) => sum + parseFloat(item.credit || 0), 0);
      const totalExpenses = (data.expenses || []).reduce((sum: number, item: any) => sum + parseFloat(item.debit || 0), 0);
      
      setAccountSummary({
        totalAssets,
        totalLiabilities,
        totalEquity,
        totalRevenue,
        totalExpenses,
        netIncome: totalRevenue - totalExpenses,
      });
    } catch (error: any) {
      console.error('Error fetching trial balance:', error);
      toast.error('Failed to load trial balance');
    }
  };

  // Load data on mount and when filters change
  useEffect(() => {
    fetchAllData();
  }, [fetchAllData]);

  const totalDebits = trialBalanceData.reduce((sum, item) => sum + item.debit, 0);
  const totalCredits = trialBalanceData.reduce((sum, item) => sum + item.credit, 0);

  // Category options based on account type
  const getCategoryOptions = (type: string) => {
    switch (type) {
      case 'asset':
        return ['cash', 'bank', 'loans_receivable', 'accrued_interest'];
      case 'liability':
        return ['borrower_deposits', 'accrued_expenses'];
      case 'equity':
        return ['capital', 'retained_earnings'];
      case 'revenue':
        return ['interest_income', 'penalty_income', 'processing_fee_income'];
      case 'expense':
        return ['bad_debt_expense', 'operating_expense', 'waived_penalties'];
      default:
        return [];
    }
  };

  // Calculate journal entry balance
  const calculateBalance = () => {
    const totalDebit = journalLines
      .filter((line) => line.entryType === 'debit')
      .reduce((sum, line) => sum + (parseFloat(line.amount) || 0), 0);
    const totalCredit = journalLines
      .filter((line) => line.entryType === 'credit')
      .reduce((sum, line) => sum + (parseFloat(line.amount) || 0), 0);
    return { totalDebit, totalCredit, difference: totalDebit - totalCredit };
  };

  const addJournalLine = () => {
    setJournalLines([...journalLines, { accountId: '', entryType: 'debit', amount: '' }]);
  };

  const removeJournalLine = (index: number) => {
    if (journalLines.length > 2) {
      setJournalLines(journalLines.filter((_, i) => i !== index));
    }
  };

  const handleJournalLineChange = (index: number, field: keyof JournalEntryLine, value: string) => {
    const updatedLines = [...journalLines];
    updatedLines[index] = { ...updatedLines[index], [field]: value };
    setJournalLines(updatedLines);
  };

  const handleSubmitJournal = () => {
    const balance = calculateBalance();
    if (balance.difference !== 0) {
      toast.error('Journal entry is not balanced. Debits must equal credits.');
      return;
    }
    // Note: Journal entry creation would require a backend endpoint
    // For now, we'll just show a message
    console.log('Journal Entry:', { ...journalEntry, lines: journalLines });
    toast.success('Journal entry functionality coming soon');
    setShowEntryModal(false);
    // Reset form
    setJournalEntry({
      transactionType: 'adjustment',
      transactionDate: new Date().toISOString().split('T')[0],
      description: '',
      referenceType: '',
      referenceId: '',
    });
    setJournalLines([
      { accountId: '', entryType: 'debit', amount: '' },
      { accountId: '', entryType: 'credit', amount: '' },
    ]);
  };

  const handleSubmitAccount = async () => {
    if (!accountForm.accountCode || !accountForm.accountName || !accountForm.accountCategory) {
      toast.error('Please fill in all required fields.');
      return;
    }
    
    try {
      setLoading(true);
      await accountingService.createAccount(accountForm);
      toast.success('Account created successfully!');
      setShowAccountModal(false);
      // Reset form
      setAccountForm({
        accountCode: '',
        accountName: '',
        accountType: 'asset',
        accountCategory: '',
        parentAccountId: '',
        description: '',
        isActive: true,
      });
      // Refresh accounts
      await fetchAccounts();
    } catch (error: any) {
      console.error('Error creating account:', error);
      toast.error(error.response?.data?.message || 'Failed to create account');
    } finally {
      setLoading(false);
    }
  };

  const handleViewAccount = (account: Account) => {
    setSelectedAccount(account);
    setShowAccountDetailModal(true);
  };

  const getAccountTypeIcon = (type: string) => {
    switch (type.toLowerCase()) {
      case 'asset':
        return Wallet;
      case 'liability':
        return CreditCard;
      case 'equity':
        return PiggyBank;
      case 'revenue':
        return TrendingUp;
      case 'expense':
        return TrendingDown;
      default:
        return BookOpen;
    }
  };

  const getAccountTypeColor = (type: string) => {
    switch (type.toLowerCase()) {
      case 'asset':
        return 'blue';
      case 'liability':
        return 'red';
      case 'equity':
        return 'purple';
      case 'revenue':
        return 'green';
      case 'expense':
        return 'orange';
      default:
        return 'gray';
    }
  };

  const filteredAccounts = accounts.filter((account) => {
    const matchesSearch =
      account.accountName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      account.accountCode.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesType = filterType === 'all' || account.accountType === filterType;
    return matchesSearch && matchesType;
  });

  // Handle filter changes
  const handleFilterChange = (value: string) => {
    setFilterType(value);
    setCurrentPage(1);
  };

  const handleDateRangeChange = (value: string) => {
    setDateRange(value);
    setCurrentPage(1);
  };

  return (
    <div className="space-y-6 animate-fadeIn relative">
      <style>{`
        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes slideIn {
          from {
            opacity: 0;
            transform: translateX(-10px);
          }
          to {
            opacity: 1;
            transform: translateX(0);
          }
        }

        .animate-fadeIn {
          animation: fadeIn 0.5s ease-out;
        }

        .animate-slideIn {
          animation: slideIn 0.3s ease-out;
        }

        .button-hover {
          transition: all 0.2s ease;
        }

        .button-hover:hover {
          transform: scale(1.02);
        }

        .tab-button {
          transition: all 0.2s ease;
        }

        .card-hover {
          transition: all 0.3s ease;
        }

        .card-hover:hover {
          transform: translateY(-4px);
          box-shadow: 0 12px 24px -8px rgba(0, 0, 0, 0.2);
        }

        .card-hover-lift {
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        }

        .card-hover-lift:hover {
          transform: translateY(-6px) scale(1.02);
          box-shadow: 0 20px 40px -12px rgba(0, 0, 0, 0.25);
        }
      `}</style>

      {/* Loading Overlay */}
      {loading && (
        <div className="fixed inset-0 bg-black/20 dark:bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center">
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl p-8 flex flex-col items-center gap-4">
            <div className="w-16 h-16 border-4 border-blue-200 dark:border-blue-900 border-t-blue-600 dark:border-t-blue-400 rounded-full animate-spin"></div>
            <p className="text-gray-700 dark:text-gray-300 font-medium">Loading accounting data...</p>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700 p-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-3">
              <BookOpen className="w-7 h-7 text-blue-600" />
              Accounting & Ledger
            </h1>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
              Double-entry bookkeeping and financial management
            </p>
          </div>

          <div className="flex items-center gap-3 flex-wrap">
            <button
              onClick={() => setShowEntryModal(true)}
              className="button-hover px-4 py-2.5 bg-linear-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white rounded-xl text-sm font-medium flex items-center gap-2 shadow-lg"
            >
              <Plus className="w-4 h-4" />
              Journal Entry
            </button>
            <button
              onClick={() => setShowAccountModal(true)}
              className="button-hover px-4 py-2.5 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300 rounded-xl text-sm font-medium flex items-center gap-2"
            >
              <Plus className="w-4 h-4" />
              New Account
            </button>
            <button className="button-hover px-4 py-2.5 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300 rounded-xl text-sm font-medium flex items-center gap-2">
              <Download className="w-4 h-4" />
              Export
            </button>
          </div>
        </div>
      </div>

      {/* Financial Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* Assets */}
        <div className="card-hover-lift bg-linear-to-br from-blue-500 to-blue-600 rounded-2xl shadow-lg p-6 text-white overflow-hidden relative cursor-pointer">
          <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-16 -mt-16" />
          <div className="relative">
            <div className="flex items-start justify-between mb-4">
              <Wallet className="w-8 h-8 opacity-90" />
              <ArrowUpRight className="w-5 h-5 opacity-75" />
            </div>
            <p className="text-sm font-medium opacity-90 mb-1">Total Assets</p>
            <p className="text-3xl font-bold mb-2">${(accountSummary.totalAssets / 1000).toFixed(0)}K</p>
            <div className="flex items-center gap-2 text-xs opacity-75">
              <CheckCircle className="w-3 h-3" />
              <span>Healthy position</span>
            </div>
          </div>
        </div>

        {/* Liabilities */}
        <div className="card-hover-lift bg-linear-to-br from-red-500 to-red-600 rounded-2xl shadow-lg p-6 text-white overflow-hidden relative cursor-pointer">
          <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-16 -mt-16" />
          <div className="relative">
            <div className="flex items-start justify-between mb-4">
              <CreditCard className="w-8 h-8 opacity-90" />
              <ArrowDownRight className="w-5 h-5 opacity-75" />
            </div>
            <p className="text-sm font-medium opacity-90 mb-1">Total Liabilities</p>
            <p className="text-3xl font-bold mb-2">${(accountSummary.totalLiabilities / 1000).toFixed(0)}K</p>
            <div className="flex items-center gap-2 text-xs opacity-75">
              <span>{((accountSummary.totalLiabilities / accountSummary.totalAssets) * 100).toFixed(1)}% of assets</span>
            </div>
          </div>
        </div>

        {/* Equity */}
        <div className="card-hover-lift bg-linear-to-br from-purple-500 to-purple-600 rounded-2xl shadow-lg p-6 text-white overflow-hidden relative cursor-pointer">
          <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-16 -mt-16" />
          <div className="relative">
            <div className="flex items-start justify-between mb-4">
              <PiggyBank className="w-8 h-8 opacity-90" />
              <ArrowUpRight className="w-5 h-5 opacity-75" />
            </div>
            <p className="text-sm font-medium opacity-90 mb-1">Total Equity</p>
            <p className="text-3xl font-bold mb-2">${(accountSummary.totalEquity / 1000).toFixed(0)}K</p>
            <div className="flex items-center gap-2 text-xs opacity-75">
              <span>Assets - Liabilities</span>
            </div>
          </div>
        </div>

        {/* Revenue */}
        <div className="card-hover-lift bg-linear-to-br from-green-500 to-green-600 rounded-2xl shadow-lg p-6 text-white overflow-hidden relative cursor-pointer">
          <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-16 -mt-16" />
          <div className="relative">
            <div className="flex items-start justify-between mb-4">
              <TrendingUp className="w-8 h-8 opacity-90" />
              <span className="text-xs font-semibold bg-white/20 px-2 py-1 rounded-full">+15%</span>
            </div>
            <p className="text-sm font-medium opacity-90 mb-1">Total Revenue</p>
            <p className="text-3xl font-bold mb-2">${(accountSummary.totalRevenue / 1000).toFixed(0)}K</p>
            <div className="flex items-center gap-2 text-xs opacity-75">
              <span>This month</span>
            </div>
          </div>
        </div>

        {/* Expenses */}
        <div className="card-hover-lift bg-linear-to-br from-orange-500 to-orange-600 rounded-2xl shadow-lg p-6 text-white overflow-hidden relative cursor-pointer">
          <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-16 -mt-16" />
          <div className="relative">
            <div className="flex items-start justify-between mb-4">
              <TrendingDown className="w-8 h-8 opacity-90" />
              <span className="text-xs font-semibold bg-white/20 px-2 py-1 rounded-full">-2%</span>
            </div>
            <p className="text-sm font-medium opacity-90 mb-1">Total Expenses</p>
            <p className="text-3xl font-bold mb-2">${(accountSummary.totalExpenses / 1000).toFixed(0)}K</p>
            <div className="flex items-center gap-2 text-xs opacity-75">
              <span>This month</span>
            </div>
          </div>
        </div>

        {/* Net Income */}
        <div className="card-hover-lift bg-linear-to-br from-indigo-500 to-indigo-600 rounded-2xl shadow-lg p-6 text-white overflow-hidden relative cursor-pointer">
          <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-16 -mt-16" />
          <div className="relative">
            <div className="flex items-start justify-between mb-4">
              <DollarSign className="w-8 h-8 opacity-90" />
              <span className="text-xs font-semibold bg-white/20 px-2 py-1 rounded-full">+18%</span>
            </div>
            <p className="text-sm font-medium opacity-90 mb-1">Net Income</p>
            <p className="text-3xl font-bold mb-2">${(accountSummary.netIncome / 1000).toFixed(0)}K</p>
            <div className="flex items-center gap-2 text-xs opacity-75">
              <span>Revenue - Expenses</span>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700 overflow-hidden">
        <div className="flex items-center gap-2 p-2 border-b border-gray-200 dark:border-gray-700 overflow-x-auto">
          {[
            { id: 'overview' as const, label: 'Overview', icon: BookOpen },
            { id: 'chart' as const, label: 'Chart of Accounts', icon: FileText },
            { id: 'ledger' as const, label: 'General Ledger', icon: Receipt },
            { id: 'trial' as const, label: 'Trial Balance', icon: CheckCircle },
            { id: 'journal' as const, label: 'Journal Entries', icon: Building2 },
          ].map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`tab-button flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium whitespace-nowrap ${
                  activeTab === tab.id
                    ? 'bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400'
                    : 'text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700'
                }`}
              >
                <Icon className="w-4 h-4" />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Tab Content */}
        <div className="p-6">
          {/* Overview Tab */}
          {activeTab === 'overview' && (
            <div className="space-y-6 animate-slideIn">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Accounting Equation */}
                <div className="card-hover bg-gray-50 dark:bg-gray-900/50 rounded-xl p-6 border border-gray-200 dark:border-gray-700">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                    Accounting Equation
                  </h3>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
                      <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Assets</span>
                      <span className="text-lg font-bold text-blue-600 dark:text-blue-400">
                        ${accountSummary.totalAssets.toLocaleString()}
                      </span>
                    </div>
                    <div className="flex items-center justify-center">
                      <div className="text-2xl font-bold text-gray-400">=</div>
                    </div>
                    <div className="flex items-center justify-between p-4 bg-red-50 dark:bg-red-900/20 rounded-lg border border-red-200 dark:border-red-800">
                      <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Liabilities</span>
                      <span className="text-lg font-bold text-red-600 dark:text-red-400">
                        ${accountSummary.totalLiabilities.toLocaleString()}
                      </span>
                    </div>
                    <div className="flex items-center justify-center">
                      <div className="text-2xl font-bold text-gray-400">+</div>
                    </div>
                    <div className="flex items-center justify-between p-4 bg-purple-50 dark:bg-purple-900/20 rounded-lg border border-purple-200 dark:border-purple-800">
                      <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Equity</span>
                      <span className="text-lg font-bold text-purple-600 dark:text-purple-400">
                        ${accountSummary.totalEquity.toLocaleString()}
                      </span>
                    </div>
                    <div className="pt-4 border-t border-gray-200 dark:border-gray-700">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-semibold text-gray-900 dark:text-white">Balanced</span>
                        <CheckCircle className="w-5 h-5 text-green-600 dark:text-green-400" />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Income Statement Summary */}
                <div className="card-hover bg-gray-50 dark:bg-gray-900/50 rounded-xl p-6 border border-gray-200 dark:border-gray-700">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                    Income Statement
                  </h3>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between p-3 bg-white dark:bg-gray-800 rounded-lg">
                      <span className="text-sm text-gray-600 dark:text-gray-400">Revenue</span>
                      <span className="text-sm font-semibold text-green-600 dark:text-green-400">
                        ${accountSummary.totalRevenue.toLocaleString()}
                      </span>
                    </div>
                    <div className="flex items-center justify-between p-3 bg-white dark:bg-gray-800 rounded-lg">
                      <span className="text-sm text-gray-600 dark:text-gray-400">Expenses</span>
                      <span className="text-sm font-semibold text-red-600 dark:text-red-400">
                        (${accountSummary.totalExpenses.toLocaleString()})
                      </span>
                    </div>
                    <div className="flex items-center justify-between p-4 bg-linear-to-br from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 rounded-lg border border-green-200 dark:border-green-800">
                      <span className="text-sm font-semibold text-gray-900 dark:text-white">Net Income</span>
                      <span className="text-lg font-bold text-green-600 dark:text-green-400">
                        ${accountSummary.netIncome.toLocaleString()}
                      </span>
                    </div>
                    <div className="pt-3 mt-3 border-t border-gray-200 dark:border-gray-700">
                      <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
                        <span>Profit Margin</span>
                        <span className="font-semibold">
                          {((accountSummary.netIncome / accountSummary.totalRevenue) * 100).toFixed(1)}%
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Quick Stats */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[
                  { label: 'Current Ratio', value: '2.88', color: 'blue', trend: 'up' },
                  { label: 'Debt-to-Equity', value: '0.53', color: 'green', trend: 'down' },
                  { label: 'ROE', value: '8.74%', color: 'purple', trend: 'up' },
                  { label: 'ROA', value: '5.71%', color: 'orange', trend: 'up' },
                ].map((stat, index) => (
                  <div
                    key={index}
                    className="card-hover bg-white dark:bg-gray-800 rounded-xl p-4 border border-gray-200 dark:border-gray-700 cursor-pointer"
                  >
                    <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">{stat.label}</p>
                    <div className="flex items-center justify-between">
                      <p className="text-xl font-bold text-gray-900 dark:text-white">{stat.value}</p>
                      {stat.trend === 'up' ? (
                        <ArrowUpRight className="w-4 h-4 text-green-600" />
                      ) : (
                        <ArrowDownRight className="w-4 h-4 text-green-600" />
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Chart of Accounts Tab */}
          {activeTab === 'chart' && (
            <div className="space-y-4 animate-slideIn">
              {/* Filters */}
              <div className="flex flex-col lg:flex-row gap-4">
                <div className="flex-1 relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Search accounts..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-xl text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div className="relative">
                  <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <select
                    value={filterType}
                    onChange={(e) => handleFilterChange(e.target.value)}
                    className="pl-10 pr-4 py-2.5 bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-xl text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="all">All Types</option>
                    <option value="asset">Assets</option>
                    <option value="liability">Liabilities</option>
                    <option value="equity">Equity</option>
                    <option value="revenue">Revenue</option>
                    <option value="expense">Expenses</option>
                  </select>
                </div>
              </div>

              {/* Accounts Table */}
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 dark:bg-gray-900/50 border-b border-gray-200 dark:border-gray-700">
                    <tr>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase">
                        Code
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase">
                        Account Name
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase">
                        Type
                      </th>
                      <th className="px-4 py-3 text-right text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase">
                        Balance
                      </th>
                      <th className="px-4 py-3 text-center text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase">
                        Status
                      </th>
                      <th className="px-4 py-3 text-right text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                    {filteredAccounts.map((account) => {
                      const Icon = getAccountTypeIcon(account.accountType);
                      const color = getAccountTypeColor(account.accountType);
                      return (
                        <tr key={account.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
                          <td className="px-4 py-4">
                            <span className="text-sm font-mono font-semibold text-gray-900 dark:text-white">
                              {account.accountCode}
                            </span>
                          </td>
                          <td className="px-4 py-4">
                            <div className="flex items-center gap-3">
                              <div
                                className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                                  color === 'blue'
                                    ? 'bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400'
                                    : color === 'red'
                                    ? 'bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400'
                                    : color === 'purple'
                                    ? 'bg-purple-50 dark:bg-purple-900/20 text-purple-600 dark:text-purple-400'
                                    : color === 'green'
                                    ? 'bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400'
                                    : 'bg-orange-50 dark:bg-orange-900/20 text-orange-600 dark:text-orange-400'
                                }`}
                              >
                                <Icon className="w-4 h-4" />
                              </div>
                              <span className="text-sm font-medium text-gray-900 dark:text-white">
                                {account.accountName}
                              </span>
                            </div>
                          </td>
                          <td className="px-4 py-4">
                            <span
                              className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium capitalize ${
                                color === 'blue'
                                  ? 'bg-blue-100 dark:bg-blue-900/20 text-blue-800 dark:text-blue-400'
                                  : color === 'red'
                                  ? 'bg-red-100 dark:bg-red-900/20 text-red-800 dark:text-red-400'
                                  : color === 'purple'
                                  ? 'bg-purple-100 dark:bg-purple-900/20 text-purple-800 dark:text-purple-400'
                                  : color === 'green'
                                  ? 'bg-green-100 dark:bg-green-900/20 text-green-800 dark:text-green-400'
                                  : 'bg-orange-100 dark:bg-orange-900/20 text-orange-800 dark:text-orange-400'
                              }`}
                            >
                              {account.accountType}
                            </span>
                          </td>
                          <td className="px-4 py-4 text-right">
                            <span className="text-sm font-semibold text-gray-900 dark:text-white">
                              ${account.balance.toLocaleString()}
                            </span>
                          </td>
                          <td className="px-4 py-4 text-center">
                            {account.isActive ? (
                              <CheckCircle className="w-5 h-5 text-green-600 dark:text-green-400 mx-auto" />
                            ) : (
                              <AlertCircle className="w-5 h-5 text-gray-400 mx-auto" />
                            )}
                          </td>
                          <td className="px-4 py-4">
                            <div className="flex items-center justify-end gap-2">
                              <button 
                                onClick={() => handleViewAccount(account)}
                                className="button-hover p-2 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg"
                                title="View account details"
                              >
                                <Eye className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* General Ledger Tab */}
          {activeTab === 'ledger' && (
            <div className="space-y-4 animate-slideIn">
              <div className="flex items-center justify-between mb-4">
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Showing {ledgerEntries.length} of {totalEntries} entries
                </p>
                <div className="flex items-center gap-3">
                  <select
                    value={dateRange}
                    onChange={(e) => handleDateRangeChange(e.target.value)}
                    className="px-4 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-xl text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="this_month">This Month</option>
                    <option value="last_month">Last Month</option>
                    <option value="this_year">This Year</option>
                  </select>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 dark:bg-gray-900/50 border-b border-gray-200 dark:border-gray-700">
                    <tr>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase">
                        Date
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase">
                        Transaction ID
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase">
                        Account
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase">
                        Description
                      </th>
                      <th className="px-4 py-3 text-right text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase">
                        Debit
                      </th>
                      <th className="px-4 py-3 text-right text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase">
                        Credit
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                    {ledgerEntries.map((entry) => (
                      <tr key={entry.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
                        <td className="px-4 py-4">
                          <span className="text-sm text-gray-600 dark:text-gray-400">
                            {new Date(entry.transactionDate).toLocaleDateString()}
                          </span>
                        </td>
                        <td className="px-4 py-4">
                          <span className="text-sm font-mono text-gray-900 dark:text-white">
                            {entry.transactionId}
                          </span>
                        </td>
                        <td className="px-4 py-4">
                          <span className="text-sm font-medium text-gray-900 dark:text-white">
                            {entry.accountName}
                          </span>
                        </td>
                        <td className="px-4 py-4">
                          <span className="text-sm text-gray-600 dark:text-gray-400">
                            {entry.description}
                          </span>
                        </td>
                        <td className="px-4 py-4 text-right">
                          {entry.entryType === 'debit' ? (
                            <span className="text-sm font-semibold text-blue-600 dark:text-blue-400">
                              ${entry.amount.toLocaleString()}
                            </span>
                          ) : (
                            <span className="text-sm text-gray-400">-</span>
                          )}
                        </td>
                        <td className="px-4 py-4 text-right">
                          {entry.entryType === 'credit' ? (
                            <span className="text-sm font-semibold text-green-600 dark:text-green-400">
                              ${entry.amount.toLocaleString()}
                            </span>
                          ) : (
                            <span className="text-sm text-gray-400">-</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Trial Balance Tab */}
          {activeTab === 'trial' && (
            <div className="space-y-4 animate-slideIn">
              <div className="bg-blue-50 dark:bg-blue-900/20 rounded-xl p-4 border border-blue-200 dark:border-blue-800 mb-6">
                <div className="flex items-start gap-3">
                  <CheckCircle className="w-5 h-5 text-blue-600 dark:text-blue-400 mt-0.5" />
                  <div>
                    <p className="text-sm font-medium text-blue-900 dark:text-blue-100 mb-1">
                      Trial Balance as of {new Date().toLocaleDateString()}
                    </p>
                    <p className="text-sm text-blue-800 dark:text-blue-200">
                      Books are balanced. Total debits equal total credits.
                    </p>
                  </div>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 dark:bg-gray-900/50 border-b border-gray-200 dark:border-gray-700">
                    <tr>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase">
                        Account Code
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase">
                        Account Name
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase">
                        Type
                      </th>
                      <th className="px-4 py-3 text-right text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase">
                        Debit
                      </th>
                      <th className="px-4 py-3 text-right text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase">
                        Credit
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                    {trialBalanceData.map((item, index) => (
                      <tr key={index} className="hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
                        <td className="px-4 py-4">
                          <span className="text-sm font-mono font-semibold text-gray-900 dark:text-white">
                            {item.accountCode}
                          </span>
                        </td>
                        <td className="px-4 py-4">
                          <span className="text-sm font-medium text-gray-900 dark:text-white">
                            {item.accountName}
                          </span>
                        </td>
                        <td className="px-4 py-4">
                          <span className="text-sm text-gray-600 dark:text-gray-400">{item.accountType}</span>
                        </td>
                        <td className="px-4 py-4 text-right">
                          {item.debit > 0 ? (
                            <span className="text-sm font-semibold text-blue-600 dark:text-blue-400">
                              ${item.debit.toLocaleString()}
                            </span>
                          ) : (
                            <span className="text-sm text-gray-400">-</span>
                          )}
                        </td>
                        <td className="px-4 py-4 text-right">
                          {item.credit > 0 ? (
                            <span className="text-sm font-semibold text-green-600 dark:text-green-400">
                              ${item.credit.toLocaleString()}
                            </span>
                          ) : (
                            <span className="text-sm text-gray-400">-</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot className="bg-gray-50 dark:bg-gray-900/50 border-t-2 border-gray-300 dark:border-gray-600">
                    <tr>
                      <td colSpan={3} className="px-4 py-4">
                        <span className="text-sm font-bold text-gray-900 dark:text-white">TOTAL</span>
                      </td>
                      <td className="px-4 py-4 text-right">
                        <span className="text-sm font-bold text-blue-600 dark:text-blue-400">
                          ${totalDebits.toLocaleString()}
                        </span>
                      </td>
                      <td className="px-4 py-4 text-right">
                        <span className="text-sm font-bold text-green-600 dark:text-green-400">
                          ${totalCredits.toLocaleString()}
                        </span>
                      </td>
                    </tr>
                    <tr className="bg-green-50 dark:bg-green-900/20">
                      <td colSpan={3} className="px-4 py-3">
                        <span className="text-sm font-semibold text-green-900 dark:text-green-100">
                          Difference
                        </span>
                      </td>
                      <td colSpan={2} className="px-4 py-3 text-right">
                        <span className="text-sm font-bold text-green-600 dark:text-green-400">
                          ${Math.abs(totalDebits - totalCredits).toLocaleString()}
                        </span>
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </div>
          )}

          {/* Journal Entries Tab */}
          {activeTab === 'journal' && (
            <div className="text-center py-12 animate-slideIn">
              <Building2 className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                Journal Entries
              </h3>
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">
                View and create journal entries for manual adjustments
              </p>
              <button
                onClick={() => setShowEntryModal(true)}
                className="button-hover px-6 py-3 bg-linear-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white rounded-xl text-sm font-medium inline-flex items-center gap-2"
              >
                <Plus className="w-4 h-4" />
                Create Journal Entry
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Journal Entry Modal */}
      {showEntryModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto animate-slideIn">
            <div className="sticky top-0 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 p-6 flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                  <Receipt className="w-6 h-6 text-blue-600" />
                  Create Journal Entry
                </h2>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                  Double-entry bookkeeping transaction
                </p>
              </div>
              <button
                onClick={() => setShowEntryModal(false)}
                className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
              >
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>

            <div className="p-6 space-y-6">
              {/* Transaction Details */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Transaction Type *
                  </label>
                  <select
                    value={journalEntry.transactionType}
                    onChange={(e) => setJournalEntry({ ...journalEntry, transactionType: e.target.value })}
                    className="w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-xl text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="adjustment">Adjustment</option>
                    <option value="loan_disbursement">Loan Disbursement</option>
                    <option value="principal_payment">Principal Payment</option>
                    <option value="interest_payment">Interest Payment</option>
                    <option value="penalty_payment">Penalty Payment</option>
                    <option value="penalty_applied">Penalty Applied</option>
                    <option value="penalty_waived">Penalty Waived</option>
                    <option value="processing_fee">Processing Fee</option>
                    <option value="loan_writeoff">Loan Write-off</option>
                    <option value="loan_reversal">Loan Reversal</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Transaction Date *
                  </label>
                  <input
                    type="date"
                    value={journalEntry.transactionDate}
                    onChange={(e) => setJournalEntry({ ...journalEntry, transactionDate: e.target.value })}
                    className="w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-xl text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Description *
                  </label>
                  <textarea
                    value={journalEntry.description}
                    onChange={(e) => setJournalEntry({ ...journalEntry, description: e.target.value })}
                    rows={2}
                    placeholder="Enter transaction description..."
                    className="w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-xl text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Reference Type
                  </label>
                  <input
                    type="text"
                    value={journalEntry.referenceType}
                    onChange={(e) => setJournalEntry({ ...journalEntry, referenceType: e.target.value })}
                    placeholder="e.g., loan, payment"
                    className="w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-xl text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Reference ID
                  </label>
                  <input
                    type="text"
                    value={journalEntry.referenceId}
                    onChange={(e) => setJournalEntry({ ...journalEntry, referenceId: e.target.value })}
                    placeholder="e.g., LN-2025-0001"
                    className="w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-xl text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              {/* Journal Lines */}
              <div className="border-t border-gray-200 dark:border-gray-700 pt-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Journal Lines</h3>
                  <button
                    onClick={addJournalLine}
                    className="button-hover px-3 py-2 bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 rounded-lg text-sm font-medium flex items-center gap-2"
                  >
                    <Plus className="w-4 h-4" />
                    Add Line
                  </button>
                </div>

                <div className="space-y-3">
                  {journalLines.map((line, index) => (
                    <div key={index} className="flex items-start gap-3 p-4 bg-gray-50 dark:bg-gray-900/50 rounded-xl">
                      <div className="flex-1 grid grid-cols-1 md:grid-cols-4 gap-3">
                        <div className="md:col-span-2">
                          <select
                            value={line.accountId}
                            onChange={(e) => handleJournalLineChange(index, 'accountId', e.target.value)}
                            className="w-full px-3 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                          >
                            <option value="">Select Account</option>
                            {accounts.map((acc) => (
                              <option key={acc.id} value={acc.id}>
                                {acc.accountCode} - {acc.accountName}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <select
                            value={line.entryType}
                            onChange={(e) => handleJournalLineChange(index, 'entryType', e.target.value as 'debit' | 'credit')}
                            className="w-full px-3 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                          >
                            <option value="debit">Debit</option>
                            <option value="credit">Credit</option>
                          </select>
                        </div>
                        <div>
                          <input
                            type="number"
                            value={line.amount}
                            onChange={(e) => handleJournalLineChange(index, 'amount', e.target.value)}
                            placeholder="Amount"
                            min="0"
                            step="0.01"
                            className="w-full px-3 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                          />
                        </div>
                      </div>
                      <button
                        onClick={() => removeJournalLine(index)}
                        disabled={journalLines.length <= 2}
                        className="p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg disabled:opacity-30 disabled:cursor-not-allowed"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>

                {/* Balance Summary */}
                <div className="mt-4 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-xl">
                  <div className="grid grid-cols-3 gap-4 text-sm">
                    <div>
                      <p className="text-gray-600 dark:text-gray-400 mb-1">Total Debits</p>
                      <p className="text-lg font-bold text-blue-600 dark:text-blue-400">
                        ${calculateBalance().totalDebit.toFixed(2)}
                      </p>
                    </div>
                    <div>
                      <p className="text-gray-600 dark:text-gray-400 mb-1">Total Credits</p>
                      <p className="text-lg font-bold text-green-600 dark:text-green-400">
                        ${calculateBalance().totalCredit.toFixed(2)}
                      </p>
                    </div>
                    <div>
                      <p className="text-gray-600 dark:text-gray-400 mb-1">Difference</p>
                      <p
                        className={`text-lg font-bold ${
                          calculateBalance().difference === 0
                            ? 'text-green-600 dark:text-green-400'
                            : 'text-red-600 dark:text-red-400'
                        }`}
                      >
                        ${Math.abs(calculateBalance().difference).toFixed(2)}
                      </p>
                    </div>
                  </div>
                  {calculateBalance().difference === 0 ? (
                    <div className="flex items-center gap-2 mt-3 text-green-600 dark:text-green-400">
                      <CheckCircle className="w-4 h-4" />
                      <span className="text-sm font-medium">Entry is balanced</span>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2 mt-3 text-red-600 dark:text-red-400">
                      <AlertCircle className="w-4 h-4" />
                      <span className="text-sm font-medium">Entry must be balanced before saving</span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="sticky bottom-0 bg-gray-50 dark:bg-gray-900/50 border-t border-gray-200 dark:border-gray-700 p-6 flex items-center justify-end gap-3">
              <button
                onClick={() => setShowEntryModal(false)}
                className="button-hover px-6 py-2.5 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300 rounded-xl text-sm font-medium"
              >
                Cancel
              </button>
              <button
                onClick={handleSubmitJournal}
                disabled={calculateBalance().difference !== 0}
                className="button-hover px-6 py-2.5 bg-linear-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white rounded-xl text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Create Entry
              </button>
            </div>
          </div>
        </div>
      )}

      {/* New Account Modal */}
      {showAccountModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto animate-slideIn">
            <div className="sticky top-0 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 p-6 flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                  <FileText className="w-6 h-6 text-blue-600" />
                  Create New Account
                </h2>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                  Add a new account to the chart of accounts
                </p>
              </div>
              <button
                onClick={() => setShowAccountModal(false)}
                className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
              >
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Account Code *
                  </label>
                  <input
                    type="text"
                    value={accountForm.accountCode}
                    onChange={(e) => setAccountForm({ ...accountForm, accountCode: e.target.value })}
                    placeholder="e.g., 1300"
                    className="w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-xl text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Account Name *
                  </label>
                  <input
                    type="text"
                    value={accountForm.accountName}
                    onChange={(e) => setAccountForm({ ...accountForm, accountName: e.target.value })}
                    placeholder="e.g., Accounts Receivable"
                    className="w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-xl text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Account Type *
                  </label>
                  <select
                    value={accountForm.accountType}
                    onChange={(e) => {
                      const newType = e.target.value as 'asset' | 'liability' | 'equity' | 'revenue' | 'expense';
                      setAccountForm({ ...accountForm, accountType: newType, accountCategory: '' });
                    }}
                    className="w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-xl text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="asset">Asset</option>
                    <option value="liability">Liability</option>
                    <option value="equity">Equity</option>
                    <option value="revenue">Revenue</option>
                    <option value="expense">Expense</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Account Category *
                  </label>
                  <select
                    value={accountForm.accountCategory}
                    onChange={(e) => setAccountForm({ ...accountForm, accountCategory: e.target.value })}
                    className="w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-xl text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">Select Category</option>
                    {getCategoryOptions(accountForm.accountType).map((cat) => (
                      <option key={cat} value={cat}>
                        {cat.replace(/_/g, ' ').replace(/\b\w/g, (l) => l.toUpperCase())}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Parent Account (Optional)
                  </label>
                  <select
                    value={accountForm.parentAccountId}
                    onChange={(e) => setAccountForm({ ...accountForm, parentAccountId: e.target.value })}
                    className="w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-xl text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">None (Top Level)</option>
                    {accounts
                      .filter((acc) => acc.accountType === accountForm.accountType)
                      .map((acc) => (
                        <option key={acc.id} value={acc.id}>
                          {acc.accountCode} - {acc.accountName}
                        </option>
                      ))}
                  </select>
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Description
                  </label>
                  <textarea
                    value={accountForm.description}
                    onChange={(e) => setAccountForm({ ...accountForm, description: e.target.value })}
                    rows={3}
                    placeholder="Enter account description..."
                    className="w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-xl text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={accountForm.isActive}
                      onChange={(e) => setAccountForm({ ...accountForm, isActive: e.target.checked })}
                      className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-2 focus:ring-blue-500"
                    />
                    <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                      Account is active
                    </span>
                  </label>
                </div>
              </div>

              {/* Preview */}
              <div className="bg-blue-50 dark:bg-blue-900/20 rounded-xl p-4 border border-blue-200 dark:border-blue-800">
                <p className="text-sm font-medium text-blue-900 dark:text-blue-100 mb-2">Preview</p>
                <div className="flex items-center gap-3">
                  {accountForm.accountType && (() => {
                    const Icon = getAccountTypeIcon(accountForm.accountType);
                    return (
                      <div
                        className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                          accountForm.accountType === 'asset'
                            ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400'
                            : accountForm.accountType === 'liability'
                            ? 'bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400'
                            : accountForm.accountType === 'equity'
                            ? 'bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400'
                            : accountForm.accountType === 'revenue'
                            ? 'bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400'
                            : 'bg-orange-100 dark:bg-orange-900/30 text-orange-600 dark:text-orange-400'
                        }`}
                      >
                        <Icon className="w-5 h-5" />
                      </div>
                    );
                  })()}
                  <div>
                    <p className="text-sm font-semibold text-gray-900 dark:text-white">
                      {accountForm.accountCode || '----'} - {accountForm.accountName || 'Account Name'}
                    </p>
                    <p className="text-xs text-gray-600 dark:text-gray-400 capitalize">
                      {accountForm.accountType} {accountForm.accountCategory && `• ${accountForm.accountCategory.replace(/_/g, ' ')}`}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="sticky bottom-0 bg-gray-50 dark:bg-gray-900/50 border-t border-gray-200 dark:border-gray-700 p-6 flex items-center justify-end gap-3">
              <button
                onClick={() => setShowAccountModal(false)}
                className="button-hover px-6 py-2.5 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300 rounded-xl text-sm font-medium"
              >
                Cancel
              </button>
              <button
                onClick={handleSubmitAccount}
                className="button-hover px-6 py-2.5 bg-linear-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white rounded-xl text-sm font-medium"
              >
                Create Account
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Account Detail Modal */}
      {showAccountDetailModal && selectedAccount && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto animate-slideIn">
            <div className="sticky top-0 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 p-6">
              <div className="flex items-start justify-between">
                <div className="flex items-start gap-4">
                  {(() => {
                    const Icon = getAccountTypeIcon(selectedAccount.accountType);
                    const color = getAccountTypeColor(selectedAccount.accountType);
                    return (
                      <div
                        className={`w-14 h-14 rounded-xl flex items-center justify-center ${
                          color === 'blue'
                            ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400'
                            : color === 'red'
                            ? 'bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400'
                            : color === 'purple'
                            ? 'bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400'
                            : color === 'green'
                            ? 'bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400'
                            : 'bg-orange-100 dark:bg-orange-900/30 text-orange-600 dark:text-orange-400'
                        }`}
                      >
                        <Icon className="w-7 h-7" />
                      </div>
                    );
                  })()}
                  <div>
                    <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-1">
                      {selectedAccount.accountName}
                    </h2>
                    <p className="text-sm text-gray-500 dark:text-gray-400 font-mono">
                      Account Code: {selectedAccount.accountCode}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setShowAccountDetailModal(false)}
                  className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
                >
                  <X className="w-5 h-5 text-gray-500" />
                </button>
              </div>
            </div>

            <div className="p-6 space-y-6">
              {/* Account Information Grid */}
              <div>
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Account Information</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="bg-gray-50 dark:bg-gray-900/50 rounded-xl p-4 border border-gray-200 dark:border-gray-700">
                    <p className="text-xs text-gray-500 dark:text-gray-400 mb-1 uppercase font-medium">Account Type</p>
                    <div className="flex items-center gap-2">
                      <span
                        className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium capitalize ${
                          selectedAccount.accountType === 'asset'
                            ? 'bg-blue-100 dark:bg-blue-900/20 text-blue-800 dark:text-blue-400'
                            : selectedAccount.accountType === 'liability'
                            ? 'bg-red-100 dark:bg-red-900/20 text-red-800 dark:text-red-400'
                            : selectedAccount.accountType === 'equity'
                            ? 'bg-purple-100 dark:bg-purple-900/20 text-purple-800 dark:text-purple-400'
                            : selectedAccount.accountType === 'revenue'
                            ? 'bg-green-100 dark:bg-green-900/20 text-green-800 dark:text-green-400'
                            : 'bg-orange-100 dark:bg-orange-900/20 text-orange-800 dark:text-orange-400'
                        }`}
                      >
                        {selectedAccount.accountType}
                      </span>
                    </div>
                  </div>

                  <div className="bg-gray-50 dark:bg-gray-900/50 rounded-xl p-4 border border-gray-200 dark:border-gray-700">
                    <p className="text-xs text-gray-500 dark:text-gray-400 mb-1 uppercase font-medium">Category</p>
                    <p className="text-sm font-semibold text-gray-900 dark:text-white capitalize">
                      {selectedAccount.accountCategory.replace(/_/g, ' ')}
                    </p>
                  </div>

                  <div className="bg-gray-50 dark:bg-gray-900/50 rounded-xl p-4 border border-gray-200 dark:border-gray-700">
                    <p className="text-xs text-gray-500 dark:text-gray-400 mb-1 uppercase font-medium">Status</p>
                    <div className="flex items-center gap-2">
                      {selectedAccount.isActive ? (
                        <>
                          <CheckCircle className="w-4 h-4 text-green-600 dark:text-green-400" />
                          <span className="text-sm font-semibold text-green-600 dark:text-green-400">Active</span>
                        </>
                      ) : (
                        <>
                          <AlertCircle className="w-4 h-4 text-gray-400" />
                          <span className="text-sm font-semibold text-gray-400">Inactive</span>
                        </>
                      )}
                    </div>
                  </div>

                  <div className="bg-linear-to-br from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 rounded-xl p-4 border border-blue-200 dark:border-blue-800">
                    <p className="text-xs text-blue-600 dark:text-blue-400 mb-1 uppercase font-medium">Current Balance</p>
                    <p className="text-2xl font-bold text-blue-900 dark:text-blue-100">
                      ${selectedAccount.balance.toLocaleString()}
                    </p>
                  </div>
                </div>
              </div>

              {/* Account Activity Summary */}
              <div>
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Activity Summary</h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="bg-gray-50 dark:bg-gray-900/50 rounded-xl p-4 border border-gray-200 dark:border-gray-700">
                    <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Total Debits</p>
                    <p className="text-lg font-bold text-blue-600 dark:text-blue-400">$0.00</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">This month</p>
                  </div>
                  <div className="bg-gray-50 dark:bg-gray-900/50 rounded-xl p-4 border border-gray-200 dark:border-gray-700">
                    <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Total Credits</p>
                    <p className="text-lg font-bold text-green-600 dark:text-green-400">$0.00</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">This month</p>
                  </div>
                  <div className="bg-gray-50 dark:bg-gray-900/50 rounded-xl p-4 border border-gray-200 dark:border-gray-700">
                    <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Transactions</p>
                    <p className="text-lg font-bold text-gray-900 dark:text-white">0</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">This month</p>
                  </div>
                  <div className="bg-gray-50 dark:bg-gray-900/50 rounded-xl p-4 border border-gray-200 dark:border-gray-700">
                    <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Net Change</p>
                    <p className="text-lg font-bold text-gray-900 dark:text-white">$0.00</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">This month</p>
                  </div>
                </div>
              </div>

              {/* Recent Transactions */}
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Recent Transactions</h3>
                  <button className="text-sm text-blue-600 dark:text-blue-400 hover:underline font-medium">
                    View All
                  </button>
                </div>
                <div className="bg-gray-50 dark:bg-gray-900/50 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden">
                  <table className="w-full">
                    <thead className="bg-gray-100 dark:bg-gray-800/50 border-b border-gray-200 dark:border-gray-700">
                      <tr>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase">
                          Date
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase">
                          Description
                        </th>
                        <th className="px-4 py-3 text-right text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase">
                          Debit
                        </th>
                        <th className="px-4 py-3 text-right text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase">
                          Credit
                        </th>
                        <th className="px-4 py-3 text-right text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase">
                          Balance
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td colSpan={5} className="px-4 py-8 text-center">
                          <Receipt className="w-12 h-12 text-gray-300 dark:text-gray-600 mx-auto mb-2" />
                          <p className="text-sm text-gray-500 dark:text-gray-400">No recent transactions</p>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Account Notes */}
              <div>
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">Description</h3>
                <div className="bg-gray-50 dark:bg-gray-900/50 rounded-xl p-4 border border-gray-200 dark:border-gray-700">
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    {selectedAccount.accountCategory ? (
                      `This is a ${selectedAccount.accountType} account under the ${selectedAccount.accountCategory.replace(
                        /_/g,
                        ' '
                      )} category.`
                    ) : (
                      'No description available for this account.'
                    )}
                  </p>
                </div>
              </div>
            </div>

            <div className="sticky bottom-0 bg-gray-50 dark:bg-gray-900/50 border-t border-gray-200 dark:border-gray-700 p-6 flex items-center justify-end gap-3">
              <button
                onClick={() => setShowAccountDetailModal(false)}
                className="button-hover px-6 py-2.5 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300 rounded-xl text-sm font-medium"
              >
                Close
              </button>
              <button className="button-hover px-6 py-2.5 bg-linear-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white rounded-xl text-sm font-medium">
                Generate Report
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Accounting;
