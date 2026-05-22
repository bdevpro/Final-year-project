/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState, useEffect, useCallback } from 'react';
import {
  Download,
  Calendar,
  TrendingUp,
  DollarSign,
  Users,
  FileText,
  PieChart,
  BarChart3,
  Activity,
  AlertTriangle,
  CheckCircle,
  ArrowUpRight,
  ArrowDownRight,
  CreditCard,
  Wallet,
  Target,
  Award,
  RefreshCw,
  Loader2,
} from 'lucide-react';
import { reportService } from '../services/api';
import toast from 'react-hot-toast';

interface ReportCard {
  id: string;
  title: string;
  icon: React.ComponentType<{ className?: string }>;
  color: string;
  gradient: string;
}

interface MonthlyTrend {
  month: string;
  disbursed: number;
  collected: number;
  revenue: number;
}

const Reports = () => {
  const [dateRange, setDateRange] = useState('this_month');
  const [selectedReport, setSelectedReport] = useState('overview');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [loading, setLoading] = useState(false);
  const [portfolioData, setPortfolioData] = useState<any>(null);
  const [performanceData, setPerformanceData] = useState<any>(null);
  const [revenueData, setRevenueData] = useState<any>(null);
  const [dashboardData, setDashboardData] = useState<any>(null);

  // Calculate date range params
  const getDateRangeParams = useCallback(() => {
    const now = new Date();
    let start, end;

    switch (dateRange) {
      case 'today':
        start = end = now.toISOString().split('T')[0];
        break;
      case 'this_week':
        start = new Date(now.setDate(now.getDate() - now.getDay())).toISOString().split('T')[0];
        end = new Date().toISOString().split('T')[0];
        break;
      case 'this_month':
        start = new Date(now.getFullYear(), now.getMonth(), 1).toISOString().split('T')[0];
        end = new Date().toISOString().split('T')[0];
        break;
      case 'last_month':
        start = new Date(now.getFullYear(), now.getMonth() - 1, 1).toISOString().split('T')[0];
        end = new Date(now.getFullYear(), now.getMonth(), 0).toISOString().split('T')[0];
        break;
      case 'this_quarter': {
        const quarter = Math.floor(now.getMonth() / 3);
        start = new Date(now.getFullYear(), quarter * 3, 1).toISOString().split('T')[0];
        end = new Date().toISOString().split('T')[0];
        break;
      }
      case 'this_year':
        start = new Date(now.getFullYear(), 0, 1).toISOString().split('T')[0];
        end = new Date().toISOString().split('T')[0];
        break;
      case 'custom':
        start = startDate;
        end = endDate;
        break;
      default:
        return {};
    }

    return start && end ? { startDate: start, endDate: end } : {};
  }, [dateRange, startDate, endDate]);

  // Fetch reports data
  const fetchReports = useCallback(async () => {
    setLoading(true);
    try {
      const params = getDateRangeParams();
      
      const [portfolio, performance, revenue, dashboard] = await Promise.all([
        reportService.getPortfolio(params),
        reportService.getRepaymentPerformance(params),
        reportService.getRevenue(params),
        reportService.getDashboard(params),
      ]);

      setPortfolioData(portfolio.data);
      setPerformanceData(performance.data);
      setRevenueData(revenue.data);
      setDashboardData(dashboard.data);
    } catch (error: any) {
      console.error('Error fetching reports:', error);
      toast.error(error.response?.data?.message || 'Failed to fetch reports');
    } finally {
      setLoading(false);
    }
  }, [getDateRangeParams]);

  useEffect(() => {
    fetchReports();
  }, [fetchReports]);

  console.log(performanceData);
  

  const reportCategories: ReportCard[] = [
    {
      id: 'overview',
      title: 'Portfolio Overview',
      icon: PieChart,
      color: 'blue',
      gradient: 'from-blue-500 to-blue-600',
    },
    {
      id: 'performance',
      title: 'Repayment Performance',
      icon: Activity,
      color: 'green',
      gradient: 'from-green-500 to-green-600',
    },
    {
      id: 'revenue',
      title: 'Revenue Analysis',
      icon: DollarSign,
      color: 'purple',
      gradient: 'from-purple-500 to-purple-600',
    },
    {
      id: 'cashflow',
      title: 'Cash Flow',
      icon: TrendingUp,
      color: 'orange',
      gradient: 'from-orange-500 to-orange-600',
    },
    {
      id: 'default',
      title: 'Default Analysis',
      icon: AlertTriangle,
      color: 'red',
      gradient: 'from-red-500 to-red-600',
    },
    {
      id: 'borrower',
      title: 'Borrower Analytics',
      icon: Users,
      color: 'indigo',
      gradient: 'from-indigo-500 to-indigo-600',
    },
  ];

  const portfolioStats = portfolioData ? [
    {
      label: 'Total Loans',
      value: portfolioData.totalLoans?.toString() || '0',
      change: '+12%',
      trend: 'up',
      icon: FileText,
      color: 'blue',
    },
    {
      label: 'Active Loans',
      value: portfolioData.activeLoans?.toString() || '0',
      change: '+8%',
      trend: 'up',
      icon: CheckCircle,
      color: 'green',
    },
    {
      label: 'Total Disbursed',
      value: `$${((parseFloat(portfolioData.totalDisbursed) || 0)).toLocaleString()}`,
      change: '+15%',
      trend: 'up',
      icon: Wallet,
      color: 'purple',
    },
    {
      label: 'Outstanding',
      value: `$${((parseFloat(portfolioData.totalOutstanding) || 0)).toLocaleString()}`,
      change: '-5%',
      trend: 'down',
      icon: CreditCard,
      color: 'orange',
    },
    {
      label: 'Collection Rate',
      value: performanceData ? `${(performanceData.collectionRate || 0).toFixed(1)}%` : '0%',
      change: '+2.3%',
      trend: 'up',
      icon: Target,
      color: 'green',
    },
    {
      label: 'PAR 30',
      value: performanceData ? `${(parseFloat(performanceData.portfolioAtRisk30) || 0).toFixed(1)}%` : '0%',
      change: '-0.5%',
      trend: 'down',
      icon: AlertTriangle,
      color: 'red',
    },
    {
      label: 'Default Rate',
      value: dashboardData ? `${(dashboardData.defaultRate || 0).toFixed(1)}%` : '0%',
      change: '-0.3%',
      trend: 'down',
      icon: Activity,
      color: 'yellow',
    },
    {
      label: 'Avg. Loan Size',
      value: `$${(portfolioData.averageLoanAmount || 0).toLocaleString()}`,
      change: '+3%',
      trend: 'up',
      icon: Award,
      color: 'indigo',
    },
  ] : [];

  const performanceMetrics = performanceData ? [
    { label: 'On-Time Payments', value: performanceData.paidPayments?.toString() || '0', percentage: performanceData.onTimePaymentRate || 0, color: 'green' },
    { label: 'Late Payments', value: performanceData.partialPayments?.toString() || '0', percentage: performanceData.latePaymentRate || 0, color: 'yellow' },
    { label: 'Missed Payments', value: performanceData.missedPayments?.toString() || '0', percentage: ((performanceData.missedPayments / (performanceData.totalScheduledPayments || 1)) * 100) || 0, color: 'red' },
  ] : [];

  const revenueBreakdown = revenueData ? [
    { label: 'Interest Income', value: `$${(revenueData.interestIncome || 0).toLocaleString()}`, percentage: ((revenueData.interestIncome / (revenueData.totalRevenue || 1)) * 100) || 0, color: 'blue' },
    { label: 'Penalty Income', value: `$${(revenueData.penaltyIncome || 0).toLocaleString()}`, percentage: ((revenueData.penaltyIncome / (revenueData.totalRevenue || 1)) * 100) || 0, color: 'purple' },
    { label: 'Processing Fees', value: `$${(revenueData.processingFees || 0).toLocaleString()}`, percentage: ((revenueData.processingFees / (revenueData.totalRevenue || 1)) * 100) || 0, color: 'orange' },
  ] : [];

  const loansByProduct = portfolioData?.loansByProduct?.map((product: any, index: number) => {
    const colors = ['blue', 'green', 'orange', 'purple', 'indigo'];
    return {
      name: product.productName,
      count: product.count,
      amount: `$${(product.totalAmount || 0).toLocaleString()}`,
      color: colors[index % colors.length],
    };
  }) || [];

  const monthlyTrends = revenueData?.revenueByMonth?.map((month: any) => ({
    month: new Date(month.month).toLocaleString('default', { month: 'short' }),
    disbursed: parseFloat((month.interestIncome || 0).toFixed(0)),
    collected: parseFloat((month.total || 0).toFixed(0)),
    revenue: parseFloat((month.total || 0).toFixed(0)),
  })) || [];

  const getColorClasses = (color: string) => {
    const colors: Record<string, { bg: string; text: string; border: string }> = {
      blue: {
        bg: 'bg-blue-50 dark:bg-blue-900/20',
        text: 'text-blue-600 dark:text-blue-400',
        border: 'border-blue-200 dark:border-blue-800',
      },
      green: {
        bg: 'bg-green-50 dark:bg-green-900/20',
        text: 'text-green-600 dark:text-green-400',
        border: 'border-green-200 dark:border-green-800',
      },
      purple: {
        bg: 'bg-purple-50 dark:bg-purple-900/20',
        text: 'text-purple-600 dark:text-purple-400',
        border: 'border-purple-200 dark:border-purple-800',
      },
      orange: {
        bg: 'bg-orange-50 dark:bg-orange-900/20',
        text: 'text-orange-600 dark:text-orange-400',
        border: 'border-orange-200 dark:border-orange-800',
      },
      red: {
        bg: 'bg-red-50 dark:bg-red-900/20',
        text: 'text-red-600 dark:text-red-400',
        border: 'border-red-200 dark:border-red-800',
      },
      yellow: {
        bg: 'bg-yellow-50 dark:bg-yellow-900/20',
        text: 'text-yellow-600 dark:text-yellow-400',
        border: 'border-yellow-200 dark:border-yellow-800',
      },
      indigo: {
        bg: 'bg-indigo-50 dark:bg-indigo-900/20',
        text: 'text-indigo-600 dark:text-indigo-400',
        border: 'border-indigo-200 dark:border-indigo-800',
      },
    };
    return colors[color] || colors.blue;
  };

  return (
    <div className="space-y-6 animate-fadeIn">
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
            transform: translateX(-20px);
          }
          to {
            opacity: 1;
            transform: translateX(0);
          }
        }

        @keyframes pulse {
          0%, 100% {
            opacity: 1;
          }
          50% {
            opacity: 0.8;
          }
        }

        .animate-fadeIn {
          animation: fadeIn 0.5s ease-out;
        }

        .animate-slideIn {
          animation: slideIn 0.4s ease-out;
        }

        .animate-pulse-slow {
          animation: pulse 3s ease-in-out infinite;
        }

        .button-hover {
          transition: all 0.2s ease;
        }

        .button-hover:hover {
          transform: scale(1.02);
        }

        .report-card {
          transition: all 0.3s ease;
        }

        .report-card:hover {
          transform: translateY(-4px);
          box-shadow: 0 12px 24px -10px rgba(0, 0, 0, 0.15);
        }

        .stat-card {
          transition: all 0.3s ease;
        }

        .stat-card:hover {
          transform: scale(1.02);
        }
      `}</style>

      {/* Header & Filters */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700 p-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-3">
              <BarChart3 className="w-7 h-7 text-blue-600" />
              Reports & Analytics
            </h1>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
              Comprehensive insights and performance metrics
            </p>
          </div>

          <div className="flex items-center gap-3 flex-wrap">
            <div className="relative">
              <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <select
                value={dateRange}
                onChange={(e) => setDateRange(e.target.value)}
                className="pl-10 pr-4 py-2.5 bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-xl text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="today">Today</option>
                <option value="this_week">This Week</option>
                <option value="this_month">This Month</option>
                <option value="last_month">Last Month</option>
                <option value="this_quarter">This Quarter</option>
                <option value="this_year">This Year</option>
                <option value="custom">Custom Range</option>
              </select>
            </div>

            {dateRange === 'custom' && (
              <>
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="px-4 py-2.5 bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-xl text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="px-4 py-2.5 bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-xl text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </>
            )}

            <button 
              onClick={fetchReports}
              disabled={loading}
              className="button-hover px-4 py-2.5 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300 rounded-xl text-sm font-medium flex items-center gap-2 border border-gray-300 dark:border-gray-600 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
              Refresh
            </button>

            <button className="button-hover px-4 py-2.5 bg-linear-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white rounded-xl text-sm font-medium flex items-center gap-2 shadow-lg">
              <Download className="w-4 h-4" />
              Export Report
            </button>
          </div>
        </div>
      </div>

      {/* Report Category Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {reportCategories.map((category) => {
          const Icon = category.icon;
          const isSelected = selectedReport === category.id;
          return (
            <button
              key={category.id}
              onClick={() => setSelectedReport(category.id)}
              className={`report-card text-left p-4 rounded-xl border-2 transition-all ${
                isSelected
                  ? `bg-linear-to-br ${category.gradient} text-white border-transparent shadow-lg`
                  : 'bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
              }`}
            >
              <Icon className={`w-6 h-6 mb-2 ${isSelected ? 'opacity-90' : 'text-gray-600 dark:text-gray-400'}`} />
              <p className={`text-sm font-medium ${isSelected ? '' : 'text-gray-900 dark:text-white'}`}>
                {category.title}
              </p>
            </button>
          );
        })}
      </div>

      {/* Loading State */}
      {loading && (
        <div className="flex justify-center items-center py-20">
          <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
        </div>
      )}

      {/* Key Metrics Grid */}
      {!loading && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {portfolioStats.map((stat, index) => {
            const Icon = stat.icon;
            const colorClasses = getColorClasses(stat.color);
            return (
              <div
                key={index}
                className={`stat-card ${colorClasses.bg} rounded-xl p-4 border ${colorClasses.border}`}
              >
                <div className="flex items-start justify-between mb-3">
                  <div className={`p-2 rounded-lg ${colorClasses.bg} ${colorClasses.text}`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className={`flex items-center gap-1 text-xs font-semibold ${
                    stat.trend === 'up' ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'
                  }`}>
                    {stat.trend === 'up' ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
                    {stat.change}
                  </div>
                </div>
                <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">{stat.label}</p>
                <p className={`text-xl font-bold ${colorClasses.text}`}>{stat.value}</p>
              </div>
            );
          })}
        </div>
      )}

      {/* Main Content Grid */}
      {!loading && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Performance Metrics */}
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700 p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                <Activity className="w-5 h-5 text-blue-600" />
                Payment Performance
              </h3>
            </div>
            <div className="space-y-4">
              {performanceMetrics.map((metric, index) => {
                // const colorClasses = getColorClasses(metric.color);
                return (
                  <div key={index} className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-600 dark:text-gray-400">{metric.label}</span>
                      <span className="font-semibold text-gray-900 dark:text-white">{metric.value}</span>
                    </div>
                    <div className="relative h-3 bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden">
                      <div
                        className={`absolute inset-y-0 left-0 bg-linear-to-r ${
                          metric.color === 'green'
                            ? 'from-green-500 to-green-600'
                            : metric.color === 'yellow'
                            ? 'from-yellow-500 to-yellow-600'
                            : 'from-red-500 to-red-600'
                        } rounded-full`}
                        style={{ width: `${metric.percentage}%` }}
                      />
                    </div>
                    <p className="text-xs text-gray-500 dark:text-gray-400 text-right">{metric.percentage}%</p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Revenue Breakdown */}
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700 p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                <DollarSign className="w-5 h-5 text-green-600" />
                Revenue Sources
              </h3>
            </div>
            <div className="space-y-4">
              {revenueBreakdown.map((item, index) => {
                const colorClasses = getColorClasses(item.color);
                return (
                  <div key={index} className={`${colorClasses.bg} rounded-xl p-4 border ${colorClasses.border}`}>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium text-gray-700 dark:text-gray-300">{item.label}</span>
                      <span className="text-xs font-semibold text-gray-500 dark:text-gray-400">{item.percentage}%</span>
                    </div>
                    <p className={`text-xl font-bold ${colorClasses.text}`}>{item.value}</p>
                  </div>
                );
              })}
              <div className="pt-4 border-t border-gray-200 dark:border-gray-700">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-gray-900 dark:text-white">Total Revenue</span>
                  <span className="text-xl font-bold text-green-600 dark:text-green-400">$185,070</span>
                </div>
              </div>
            </div>
          </div>

          {/* Quick Stats */}
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700 p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                <Target className="w-5 h-5 text-purple-600" />
                Key Ratios
              </h3>
            </div>
            <div className="space-y-4">
              <div className="bg-linear-to-br from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-900/30 rounded-xl p-4 border border-blue-200 dark:border-blue-800">
                <p className="text-xs text-blue-900 dark:text-blue-200 mb-1">Loan-to-Deposit</p>
                <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">75.3%</p>
                <p className="text-xs text-blue-700 dark:text-blue-300 mt-1">Within target range</p>
              </div>
              <div className="bg-linear-to-br from-green-50 to-green-100 dark:from-green-900/20 dark:to-green-900/30 rounded-xl p-4 border border-green-200 dark:border-green-800">
                <p className="text-xs text-green-900 dark:text-green-200 mb-1">Return on Assets</p>
                <p className="text-2xl font-bold text-green-600 dark:text-green-400">12.8%</p>
                <p className="text-xs text-green-700 dark:text-green-300 mt-1">Above industry avg</p>
              </div>
              <div className="bg-linear-to-br from-purple-50 to-purple-100 dark:from-purple-900/20 dark:to-purple-900/30 rounded-xl p-4 border border-purple-200 dark:border-purple-800">
                <p className="text-xs text-purple-900 dark:text-purple-200 mb-1">Capital Adequacy</p>
                <p className="text-2xl font-bold text-purple-600 dark:text-purple-400">18.5%</p>
                <p className="text-xs text-purple-700 dark:text-purple-300 mt-1">Excellent position</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Loans by Product */}
      {!loading && (
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700 p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2">
              <PieChart className="w-5 h-5 text-blue-600" />
              Loan Portfolio by Product
            </h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 dark:bg-gray-900/50 border-b border-gray-200 dark:border-gray-700">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase">
                    Product Name
                  </th>
                  <th className="px-4 py-3 text-right text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase">
                    Count
                  </th>
                  <th className="px-4 py-3 text-right text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase">
                    Total Amount
                  </th>
                  <th className="px-4 py-3 text-right text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase">
                    Distribution
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                {loansByProduct.map((product: { name: string; count: number; amount: string; color: string }, index: number) => {
                  const total = loansByProduct.reduce((sum: number, p: { count: number }) => sum + p.count, 0);
                  const percentage = ((product.count / total) * 100).toFixed(1);
                  return (
                    <tr key={index} className="hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
                      <td className="px-4 py-4">
                        <div className="flex items-center gap-3">
                          <div className={`w-3 h-3 rounded-full bg-linear-to-br ${
                            product.color === 'blue' ? 'from-blue-500 to-blue-600' :
                            product.color === 'green' ? 'from-green-500 to-green-600' :
                            product.color === 'orange' ? 'from-orange-500 to-orange-600' :
                            product.color === 'purple' ? 'from-purple-500 to-purple-600' :
                            'from-indigo-500 to-indigo-600'
                          }`} />
                          <span className="text-sm font-medium text-gray-900 dark:text-white">{product.name}</span>
                        </div>
                      </td>
                      <td className="px-4 py-4 text-right">
                        <span className="text-sm font-semibold text-gray-900 dark:text-white">{product.count}</span>
                      </td>
                      <td className="px-4 py-4 text-right">
                        <span className="text-sm font-semibold text-gray-900 dark:text-white">{product.amount}</span>
                      </td>
                      <td className="px-4 py-4">
                        <div className="flex items-center justify-end gap-3">
                          <div className="flex-1 max-w-25 h-2 bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden">
                            <div
                              className={`h-full bg-linear-to-r ${
                                product.color === 'blue' ? 'from-blue-500 to-blue-600' :
                                product.color === 'green' ? 'from-green-500 to-green-600' :
                                product.color === 'orange' ? 'from-orange-500 to-orange-600' :
                                product.color === 'purple' ? 'from-purple-500 to-purple-600' :
                                'from-indigo-500 to-indigo-600'
                              }`}
                              style={{ width: `${percentage}%` }}
                            />
                          </div>
                          <span className="text-xs font-medium text-gray-600 dark:text-gray-400 w-12 text-right">
                            {percentage}%
                          </span>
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

      {/* Monthly Trends */}
      {!loading && monthlyTrends.length > 0 && (
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700 p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-green-600" />
              Monthly Performance Trends
            </h3>
          </div>
          <div className="overflow-x-auto">
            <div className="flex items-end justify-between gap-4 min-w-150 h-64 pb-8">
              {monthlyTrends.map((trend: MonthlyTrend, index: number) => {
                const maxValue = Math.max(...monthlyTrends.map((t: MonthlyTrend) => Math.max(t.disbursed, t.collected)), 1);
                const disbursedHeight = maxValue > 0 ? (trend.disbursed / maxValue) * 100 : 0;
                const collectedHeight = maxValue > 0 ? (trend.collected / maxValue) * 100 : 0;
                return (
                  <div key={index} className="flex-1 flex flex-col items-center gap-2">
                    <div className="w-full flex items-end justify-center gap-1 h-48">
                      <div
                        className="w-full bg-linear-to-t from-blue-500 to-blue-400 rounded-t-lg hover:from-blue-600 hover:to-blue-500 transition-all cursor-pointer group relative"
                        style={{ height: `${disbursedHeight}%` }}
                      >
                        <div className="absolute -top-6 left-1/2 transform -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity bg-gray-900 dark:bg-gray-700 text-white text-xs py-1 px-2 rounded whitespace-nowrap">
                          ${trend.disbursed}K
                        </div>
                      </div>
                      <div
                        className="w-full bg-linear-to-t from-green-500 to-green-400 rounded-t-lg hover:from-green-600 hover:to-green-500 transition-all cursor-pointer group relative"
                        style={{ height: `${collectedHeight}%` }}
                      >
                        <div className="absolute -top-6 left-1/2 transform -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity bg-gray-900 dark:bg-gray-700 text-white text-xs py-1 px-2 rounded whitespace-nowrap">
                          ${trend.collected}K
                        </div>
                      </div>
                    </div>
                    <span className="text-xs font-medium text-gray-600 dark:text-gray-400">{trend.month}</span>
                  </div>
                );
              })}
            </div>
            <div className="flex items-center justify-center gap-6 mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-linear-to-br from-blue-500 to-blue-600 rounded" />
                <span className="text-sm text-gray-600 dark:text-gray-400">Disbursed</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-linear-to-br from-green-500 to-green-600 rounded" />
                <span className="text-sm text-gray-600 dark:text-gray-400">Collected</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Reports;