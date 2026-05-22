/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  TrendingUp,
  TrendingDown,
  Users,
  DollarSign,
  FileText,
  CheckCircle,
  Clock,
  AlertCircle,
  Activity,
  CreditCard,
  Percent,
} from 'lucide-react';
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';

const Dashboard = () => {
  const [timeRange] = useState('month');
  const [loading, setLoading] = useState(true);
  const [summary, setSummary] = useState<any>(null);
  const [recentApplications, setRecentApplications] = useState<any[]>([]);
  const [recentPayments, setRecentPayments] = useState<any[]>([]);
  const [upcomingPayments, setUpcomingPayments] = useState<any[]>([]);

  useEffect(() => {
    const load = async () => {
      try {
        const [dashboardRes, applicationsRes, paymentsRes, upcomingRes, overdueRes] = await Promise.all([
          (await import('../services/api')).reportService.getDashboard(),
          (await import('../services/api')).loanApplicationService.getRecent(5),
          (await import('../services/api')).paymentService.getRecent(5),
          (await import('../services/api')).repaymentScheduleService.getUpcoming(3),
          (await import('../services/api')).repaymentScheduleService.getOverdue(),
        ]);
        
        setSummary(dashboardRes?.data ?? null);
        
        // Map applications to display format
        const applicationsData = Array.isArray((applicationsRes as any)?.data)
          ? (applicationsRes as any).data
          : Array.isArray((applicationsRes as any)?.data?.applications)
          ? (applicationsRes as any).data.applications
          : [];
        const applications = applicationsData.map((app: any) => ({
          id: app.id,
          name: `${app.borrower?.firstName || ''} ${app.borrower?.lastName || ''}`.trim(),
          amount: `$${app.requestedAmount?.toLocaleString() || '0'}`,
          status: app.status?.toLowerCase() || 'pending',
          time: formatTimeAgo(app.createdAt),
          avatar: getInitials(`${app.borrower?.firstName || ''} ${app.borrower?.lastName || ''}`),
        }));
        setRecentApplications(applications);

        // Map payments to display format
        const paymentsData = Array.isArray(paymentsRes?.data) ? paymentsRes.data : [];
        const payments = paymentsData.map((payment: any) => ({
          id: payment.id,
          name: `${payment.loan?.borrower?.firstName || ''} ${payment.loan?.borrower?.lastName || ''}`.trim(),
          loanId: `#${payment.loanId?.slice(-6) || ''}`,
          amount: `+$${payment.amount?.toLocaleString() || '0'}`,
          time: formatTimeAgo(payment.paymentDate),
          avatar: getInitials(`${payment.loan?.borrower?.firstName || ''} ${payment.loan?.borrower?.lastName || ''}`),
        }));
        setRecentPayments(payments);

        // Combine overdue and upcoming payments, prioritizing overdue
        const overdueSchedules = (overdueRes?.data || []).slice(0, 3);
        const upcomingSchedules = upcomingRes?.data || [];
        const combinedSchedules = [...overdueSchedules, ...upcomingSchedules].slice(0, 5);

        // Map upcoming/overdue payments to display format
        const upcoming = combinedSchedules.map((schedule: any) => ({
          id: schedule.id,
          borrower: schedule.loan?.borrower ? 
            `${schedule.loan.borrower.firstName || ''} ${schedule.loan.borrower.lastName || ''}`.trim() : 
            'Unknown',
          amount: `$${schedule.outstandingAmount?.toLocaleString() || '0'}`,
          dueDate: formatDate(schedule.dueDate),
          status: schedule.status === 'overdue' ? 'overdue' : 'due',
        }));
        setUpcomingPayments(upcoming);
      } catch (err) {
        console.error('Failed to load dashboard data', err);
      } finally {
        setLoading(false);
      }
    };

    load();
  }, []);
  
  const navigate = useNavigate();

  // Helper functions
  const formatTimeAgo = (dateString: string): string => {
    if (!dateString) return '';
    const date = new Date(dateString);
    const now = new Date();
    const diffInMs = now.getTime() - date.getTime();
    const diffInMinutes = Math.floor(diffInMs / 60000);
    const diffInHours = Math.floor(diffInMinutes / 60);
    const diffInDays = Math.floor(diffInHours / 24);

    if (diffInMinutes < 60) {
      return `${diffInMinutes} minute${diffInMinutes !== 1 ? 's' : ''} ago`;
    } else if (diffInHours < 24) {
      return `${diffInHours} hour${diffInHours !== 1 ? 's' : ''} ago`;
    } else if (diffInDays === 1) {
      return '1 day ago';
    } else {
      return `${diffInDays} days ago`;
    }
  };

  const formatDate = (dateString: string): string => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  const getInitials = (name: string): string => {
    if (!name) return '?';
    const parts = name.trim().split(' ');
    if (parts.length >= 2) {
      return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
    }
    return parts[0]?.slice(0, 2).toUpperCase() || '?';
  };

  const handleQuickAction = (action: string) => {
    switch (action) {
      case 'New Application':
        navigate('/loan-applications');
        break;
      case 'Add Borrower':
        navigate('/borrowers/add');
        break;
      case 'Process Payment':
        navigate('/payments');
        break;
      case 'Approve Loans':
        navigate('/loan-applications');
        break;
      default:
        break;
    }
  };

  // KPI Data (derived from backend summary when available)
  const portfolio = summary?.portfolio;
  const repayment = summary?.repayment;

  const kpiData = [
    {
      title: 'Total Loans',
      value: portfolio ? String(portfolio.totalLoans ?? 0) : '—',
      change: '',
      isPositive: true,
      icon: FileText,
      lightBg: 'bg-blue-50 dark:bg-blue-900/10',
      iconColor: 'text-blue-600 dark:text-blue-400',
      amount: portfolio ? `$${(portfolio.totalDisbursed ?? 0).toLocaleString()}` : '—',
    },
    {
      title: 'Active Loans',
      value: portfolio ? String(portfolio.activeLoans ?? 0) : '—',
      change: '',
      isPositive: true,
      icon: Users,
      lightBg: 'bg-green-50 dark:bg-green-900/10',
      iconColor: 'text-green-600 dark:text-green-400',
      amount: 'Active',
    },
    {
      title: 'Total Disbursed',
      value: portfolio ? `$${(portfolio.totalDisbursed ?? 0).toLocaleString()}` : '—',
      change: '',
      isPositive: true,
      icon: DollarSign,
      lightBg: 'bg-purple-50 dark:bg-purple-900/10',
      iconColor: 'text-purple-600 dark:text-purple-400',
      amount: 'All time',
    },
    {
      title: 'Collection Rate',
      value: repayment ? `${Math.round(repayment.collectionRate ?? 0)}%` : '—',
      change: '',
      isPositive: (repayment?.collectionRate ?? 0) >= 0,
      icon: Percent,
      lightBg: 'bg-orange-50 dark:bg-orange-900/10',
      iconColor: 'text-orange-600 dark:text-orange-400',
      amount: 'Avg rate',
    },
  ];

  // Chart Data (map from backend, fall back to example data)
  const loanTrendsData = summary?.revenue?.revenueByMonth?.map((m: any) => ({
    month: m.month,
    disbursed: m.total ?? 0,
    collected: m.interestIncome ?? 0,
    applications: 0,
  })) || [
    { month: 'Jan', disbursed: 180000, collected: 165000, applications: 45 },
    { month: 'Feb', disbursed: 220000, collected: 195000, applications: 52 },
    { month: 'Mar', disbursed: 250000, collected: 235000, applications: 58 },
    { month: 'Apr', disbursed: 280000, collected: 260000, applications: 65 },
    { month: 'May', disbursed: 320000, collected: 295000, applications: 71 },
    { month: 'Jun', disbursed: 350000, collected: 330000, applications: 78 },
  ];

  const loanStatusData =
    summary?.portfolio?.loansByStatus?.map((s: any) => ({
      name: s.status,
      value: s.count,
      color: s.status === 'Overdue' ? '#ef4444' : '#3b82f6',
    })) || [
      { name: 'Active', value: 145, color: '#10b981' },
      { name: 'Pending', value: 42, color: '#f59e0b' },
      { name: 'Completed', value: 38, color: '#3b82f6' },
      { name: 'Overdue', value: 20, color: '#ef4444' },
    ];

  const performanceData =
    summary?.portfolio?.loansByProduct?.map((p: any) => ({
      category: p.productName || p.productName || 'Unknown',
      amount: p.totalAmount ?? 0,
      count: p.count ?? 0,
    })) || [
      { category: 'Personal', amount: 850000, count: 98 },
      { category: 'Business', amount: 1200000, count: 87 },
      { category: 'Emergency', amount: 350000, count: 60 },
    ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'approved':
        return 'bg-green-100 dark:bg-green-900/20 text-green-800 dark:text-green-400';
      case 'pending':
        return 'bg-yellow-100 dark:bg-yellow-900/20 text-yellow-800 dark:text-yellow-400';
      case 'review':
        return 'bg-blue-100 dark:bg-blue-900/20 text-blue-800 dark:text-blue-400';
      case 'rejected':
        return 'bg-red-100 dark:bg-red-900/20 text-red-800 dark:text-red-400';
      default:
        return 'bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-300';
    }
  };

  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {kpiData.map((kpi, index) => {
          const Icon = kpi.icon;
          return (
            <div
              key={index}
              className="relative overflow-hidden bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6 hover:shadow-lg hover:scale-105 hover:border-gray-300 dark:hover:border-gray-600 transition-all duration-300 cursor-pointer group"
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                    {kpi.title}
                  </p>
                  <p className="mt-2 text-3xl font-bold text-gray-900 dark:text-white">
                    {kpi.value}
                  </p>
                  <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                    {kpi.amount}
                  </p>
                </div>
                <div
                  className={`w-12 h-12 ${kpi.lightBg} rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform duration-300`}
                >
                  <Icon className={`w-6 h-6 ${kpi.iconColor}`} />
                </div>
              </div>

              <div className="mt-4 flex items-center gap-2">
                {kpi.isPositive ? (
                  <span className="inline-flex items-center text-sm font-medium text-green-600 dark:text-green-400">
                    <TrendingUp className="w-4 h-4 mr-1" />
                    {kpi.change}
                  </span>
                ) : (
                  <span className="inline-flex items-center text-sm font-medium text-red-600 dark:text-red-400">
                    <TrendingDown className="w-4 h-4 mr-1" />
                    {kpi.change}
                  </span>
                )}
                <span className="text-xs text-gray-500 dark:text-gray-400">
                  from last {timeRange}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Loan Trends Chart */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6 hover:shadow-lg hover:border-gray-300 dark:hover:border-gray-600 transition-all duration-300">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                Loan Trends
              </h2>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                Disbursement vs Collection over time
              </p>
            </div>
            <Activity className="w-5 h-5 text-gray-400" />
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={loanTrendsData}>
              <defs>
                <linearGradient id="colorDisbursed" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="colorCollected" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.1} />
              <XAxis dataKey="month" stroke="#6b7280" />
              <YAxis stroke="#6b7280" />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#1f2937',
                  border: 'none',
                  borderRadius: '8px',
                  color: '#fff',
                }}
              />
              <Legend />
              <Area
                type="monotone"
                dataKey="disbursed"
                stroke="#3b82f6"
                fillOpacity={1}
                fill="url(#colorDisbursed)"
                name="Disbursed"
              />
              <Area
                type="monotone"
                dataKey="collected"
                stroke="#10b981"
                fillOpacity={1}
                fill="url(#colorCollected)"
                name="Collected"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Loan Status Distribution */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6 hover:shadow-lg hover:border-gray-300 dark:hover:border-gray-600 transition-all duration-300">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-6">
            Loan Status
          </h2>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={loanStatusData}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={90}
                paddingAngle={5}
                dataKey="value"
              >
                {loanStatusData.map((entry: { name: string; value: number; color: string }, index: number) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
          <div className="mt-4 space-y-2">
            {loanStatusData.map((item: { name: string; value: number; color: string }, index: number) => (
              <div key={index} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: item.color }}
                  />
                  <span className="text-sm text-gray-600 dark:text-gray-400">
                    {item.name}
                  </span>
                </div>
                <span className="text-sm font-semibold text-gray-900 dark:text-white">
                  {item.value}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Performance by Category */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6 hover:shadow-lg hover:border-gray-300 dark:hover:border-gray-600 transition-all duration-300">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-6">
          Performance by Loan Category
        </h2>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={performanceData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.1} />
            <XAxis dataKey="category" stroke="#6b7280" />
            <YAxis stroke="#6b7280" />
            <Tooltip
              contentStyle={{
                backgroundColor: '#1f2937',
                border: 'none',
                borderRadius: '8px',
                color: '#fff',
              }}
            />
            <Bar dataKey="amount" fill="#3b82f6" radius={[8, 8, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Recent Activity Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Applications */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6 flex flex-col hover:shadow-lg hover:border-gray-300 dark:hover:border-gray-600 transition-all duration-300">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
              Recent Applications
            </h2>
            <button 
              onClick={() => navigate('/loan-applications')}
              className="text-sm text-blue-600 dark:text-blue-400 hover:underline"
            >
              View All
            </button>
          </div>
          <div className="space-y-4 flex-1">
            {loading ? (
              <div className="flex items-center justify-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
              </div>
            ) : recentApplications.length === 0 ? (
              <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                <FileText className="w-12 h-12 mx-auto mb-2 opacity-50" />
                <p className="text-sm">No recent applications</p>
              </div>
            ) : (
              recentApplications.map((application) => (
              <div
                key={application.id}
                className="flex items-center justify-between p-3 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-linear-to-br from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white text-sm font-semibold">
                    {application.avatar}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-900 dark:text-white">
                      {application.name}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      {application.amount} • {application.time}
                    </p>
                  </div>
                </div>
                <span
                  className={`px-2.5 py-1 text-xs font-medium rounded-full ${getStatusColor(
                    application.status
                  )}`}
                >
                  {application.status}
                </span>
              </div>
            ))
            )}
          </div>
        </div>

        {/* Recent Payments */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6 flex flex-col hover:shadow-lg hover:border-gray-300 dark:hover:border-gray-600 transition-all duration-300">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
              Recent Payments
            </h2>
            <button 
              onClick={() => navigate('/payments')}
              className="text-sm text-blue-600 dark:text-blue-400 hover:underline"
            >
              View All
            </button>
          </div>
          <div className="space-y-4 flex-1">
            {loading ? (
              <div className="flex items-center justify-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600"></div>
              </div>
            ) : recentPayments.length === 0 ? (
              <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                <CreditCard className="w-12 h-12 mx-auto mb-2 opacity-50" />
                <p className="text-sm">No recent payments</p>
              </div>
            ) : (
              recentPayments.map((payment) => (
              <div
                key={payment.id}
                className="flex items-center justify-between p-3 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-linear-to-br from-green-500 to-emerald-500 rounded-full flex items-center justify-center text-white text-sm font-semibold">
                    {payment.avatar}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-900 dark:text-white">
                      {payment.name}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      {payment.loanId} • {payment.time}
                    </p>
                  </div>
                </div>
                <span className="text-sm font-semibold text-green-600 dark:text-green-400">
                  {payment.amount}
                </span>
              </div>
            ))
            )}
          </div>
        </div>

        {/* Upcoming Payments */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6 flex flex-col hover:shadow-lg hover:border-gray-300 dark:hover:border-gray-600 transition-all duration-300">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
              Upcoming Payments
            </h2>
            <Clock className="w-5 h-5 text-gray-400" />
          </div>
          <div className="space-y-4 flex-1">
            {loading ? (
              <div className="flex items-center justify-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-600"></div>
              </div>
            ) : upcomingPayments.length === 0 ? (
              <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                <Clock className="w-12 h-12 mx-auto mb-2 opacity-50" />
                <p className="text-sm">No upcoming payments</p>
              </div>
            ) : (
              upcomingPayments.map((payment, index) => (
              <div
                key={index}
                className="flex items-center justify-between p-3 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 ${payment.status === 'overdue' ? 'bg-linear-to-br from-red-500 to-orange-500' : 'bg-linear-to-br from-orange-500 to-yellow-500'} rounded-full flex items-center justify-center text-white text-sm font-semibold`}>
                    {getInitials(payment.borrower)}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-900 dark:text-white">
                      {payment.borrower}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                      Due: {payment.dueDate}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm font-semibold text-gray-900 dark:text-white">
                    {payment.amount}
                  </p>
                  {payment.status === 'overdue' && (
                    <span className="text-xs text-red-600 dark:text-red-400 flex items-center gap-1 justify-end mt-1">
                      <AlertCircle className="w-3 h-3" />
                      Overdue
                    </span>
                  )}
                </div>
              </div>
            ))
            )}
          </div>
          <button 
            onClick={() => navigate('/payments')}
            className="mt-4 w-full py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium transition-colors"
          >
            Manage Payment Schedule
          </button>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { icon: FileText, label: 'New Application', color: 'blue' },
          { icon: Users, label: 'Add Borrower', color: 'green' },
          { icon: CreditCard, label: 'Process Payment', color: 'purple' },
          { icon: CheckCircle, label: 'Approve Loans', color: 'orange' },
        ].map((action, index) => {
          const Icon = action.icon;
          return (
            <button
              key={index}
              onClick={() => handleQuickAction(action.label)}
              className="p-4 bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 hover:shadow-lg hover:scale-105 hover:border-gray-300 dark:hover:border-gray-600 transition-all duration-300"
            >
              <Icon className={`w-6 h-6 text-${action.color}-600 dark:text-${action.color}-400 mx-auto mb-2`} />
              <p className="text-sm font-medium text-gray-900 dark:text-white">
                {action.label}
              </p>
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default Dashboard;
