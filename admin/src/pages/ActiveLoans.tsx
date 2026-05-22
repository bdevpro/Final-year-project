import { useState, useEffect, useCallback } from 'react';
import {
  Search,
  Filter,
  Download,
  CreditCard,
  DollarSign,
  TrendingUp,
  AlertCircle,
  CheckCircle,
  Clock,
  Calendar,
  User,
  Eye,
  Receipt,
  ArrowRight,
  Percent,
  X,
  ChevronLeft,
  ChevronRight,
  Loader2,
} from 'lucide-react';
import { loanService, repaymentScheduleService } from '../services/api';
import type { Loan, BorrowerStatus, RepaymentFrequency, RepaymentSchedule } from '../types';
import toast from 'react-hot-toast';

interface LoanWithDetails extends Omit<Loan, 'borrowerId' | 'loanProductId'> {
  borrower: {
    id: string;
    firstName: string;
    lastName: string;
    email?: string;
    phone: string;
    riskScore: number;
    nationalId: string;
    status: BorrowerStatus;
    createdAt: string;
    updatedAt: string;
  };
  loanProduct: {
    id: string;
    name: string;
    interestRate: number;
    interestType: 'flat' | 'reducing';
    minAmount: number;
    maxAmount: number;
    minTenure: number;
    maxTenure: number;
    tenureMin: number;
    tenureMax: number;
    tenureType: string;
    processingFee: number;
    repaymentFrequency: RepaymentFrequency;
    penaltyRate: number;
    isActive: boolean;
    createdAt: string;
    updatedAt: string;
  };
}

const ActiveLoans = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [selectedLoan, setSelectedLoan] = useState<LoanWithDetails | null>(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [showScheduleModal, setShowScheduleModal] = useState(false);
  const [schedule, setSchedule] = useState<RepaymentSchedule[]>([]);
  const [isLoadingSchedule, setIsLoadingSchedule] = useState(false);
  const [loans, setLoans] = useState<LoanWithDetails[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [pages, setPages] = useState(0);
  const limit = 10;

  const [stats, setStats] = useState({
    totalLoans: 0,
    activeLoans: 0,
    completedLoans: 0,
    defaultedLoans: 0,
    totalDisbursed: 0,
    totalCollected: 0,
    totalOutstanding: 0,
  });
  const [isLoadingStats, setIsLoadingStats] = useState(true);

  const fetchLoans = useCallback(async () => {
    try {
      setIsLoading(true);
      const response = await loanService.getAll({
        page,
        limit,
        status: filterStatus === 'all' ? undefined : filterStatus,
      });
      
      setLoans(response.data as unknown as LoanWithDetails[]);
      setTotal(response.pagination.total);
      setPages(response.pagination.pages);
    } catch (error) {
      console.error('Error fetching loans:', error);
      toast.error('Failed to load loans');
    } finally {
      setIsLoading(false);
    }
  }, [page, limit, filterStatus]);

  const fetchStats = useCallback(async () => {
    try {
      setIsLoadingStats(true);
      const response = await loanService.getStatistics();
      setStats(response.data);
    } catch (error) {
      console.error('Error fetching stats:', error);
      toast.error('Failed to load statistics');
    } finally {
      setIsLoadingStats(false);
    }
  }, []);

  useEffect(() => {
    fetchLoans();
  }, [fetchLoans]);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  const handlePageChange = (newPage: number) => {
    setPage(newPage);
  };

  const handleFilterChange = (newFilter: string) => {
    setFilterStatus(newFilter);
    setPage(1); // Reset to first page when filter changes
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending_disbursement':
        return 'bg-yellow-100 dark:bg-yellow-900/20 text-yellow-800 dark:text-yellow-400';
      case 'active':
        return 'bg-green-100 dark:bg-green-900/20 text-green-800 dark:text-green-400';
      case 'completed':
        return 'bg-blue-100 dark:bg-blue-900/20 text-blue-800 dark:text-blue-400';
      case 'defaulted':
        return 'bg-red-100 dark:bg-red-900/20 text-red-800 dark:text-red-400';
      case 'written_off':
        return 'bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-300';
      default:
        return 'bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-300';
    }
  };

  const getProgressColor = (progress: number) => {
    if (progress >= 75) return 'bg-green-600';
    if (progress >= 50) return 'bg-blue-600';
    if (progress >= 25) return 'bg-yellow-600';
    return 'bg-orange-600';
  };

  const getCreditScoreColor = (score: number) => {
    if (score >= 750) return 'text-green-600 dark:text-green-400';
    if (score >= 650) return 'text-blue-600 dark:text-blue-400';
    if (score >= 550) return 'text-orange-600 dark:text-orange-400';
    return 'text-red-600 dark:text-red-400';
  };

  const calculateDaysOverdue = (nextPaymentDate?: string) => {
    if (!nextPaymentDate) return 0;
    const today = new Date();
    const paymentDate = new Date(nextPaymentDate);
    const diffTime = today.getTime() - paymentDate.getTime();
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
    return diffDays > 0 ? diffDays : 0;
  };

  const calculateProgress = (totalPaid: number, totalPayable: number) => {
    return totalPayable > 0 ? Math.round((totalPaid / totalPayable) * 100) : 0;
  };

  const filteredLoans = loans.filter((loan) => {
    const borrowerName = `${loan.borrower.firstName} ${loan.borrower.lastName}`.toLowerCase();
    const borrowerEmail = loan.borrower.email?.toLowerCase() || '';
    const matchesSearch =
      searchQuery === '' ||
      borrowerName.includes(searchQuery.toLowerCase()) ||
      borrowerEmail.includes(searchQuery.toLowerCase());
    return matchesSearch;
  });

  const handleViewDetails = (loan: LoanWithDetails) => {
    setSelectedLoan(loan);
    setShowDetailModal(true);
  };

  const handleViewSchedule = async () => {
    if (!selectedLoan) return;
    
    try {
      setIsLoadingSchedule(true);
      const response = await repaymentScheduleService.getByLoanId(selectedLoan.id);
      setSchedule(response.data);
      setShowScheduleModal(true);
    } catch (error) {
      console.error('Error fetching repayment schedule:', error);
      toast.error('Failed to load repayment schedule');
    } finally {
      setIsLoadingSchedule(false);
    }
  };

  const getScheduleStatusColor = (status: string) => {
    switch (status) {
      case 'paid':
        return 'bg-green-100 dark:bg-green-900/20 text-green-800 dark:text-green-400';
      case 'pending':
        return 'bg-yellow-100 dark:bg-yellow-900/20 text-yellow-800 dark:text-yellow-400';
      case 'overdue':
        return 'bg-red-100 dark:bg-red-900/20 text-red-800 dark:text-red-400';
      case 'partially_paid':
        return 'bg-blue-100 dark:bg-blue-900/20 text-blue-800 dark:text-blue-400';
      case 'waived':
        return 'bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-300';
      default:
        return 'bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-300';
    }
  };

  const statsCards = [
    {
      title: 'Active Loans',
      value: isLoadingStats ? '...' : stats.activeLoans.toString(),
      change: '+5',
      icon: CreditCard,
      color: 'blue',
      bgColor: 'bg-blue-50 dark:bg-blue-900/10',
      iconColor: 'text-blue-600 dark:text-blue-400',
    },
    {
      title: 'Total Outstanding',
      value: isLoadingStats ? '...' : `$${stats.totalOutstanding.toLocaleString()}`,
      change: '-8%',
      icon: DollarSign,
      color: 'green',
      bgColor: 'bg-green-50 dark:bg-green-900/10',
      iconColor: 'text-green-600 dark:text-green-400',
    },
    {
      title: 'Total Disbursed',
      value: isLoadingStats ? '...' : `$${stats.totalDisbursed.toLocaleString()}`,
      change: '+12%',
      icon: TrendingUp,
      color: 'purple',
      bgColor: 'bg-purple-50 dark:bg-purple-900/10',
      iconColor: 'text-purple-600 dark:text-purple-400',
    },
    {
      title: 'Defaulted Loans',
      value: isLoadingStats ? '...' : stats.defaultedLoans.toString(),
      change: '+2',
      icon: AlertCircle,
      color: 'red',
      bgColor: 'bg-red-50 dark:bg-red-900/10',
      iconColor: 'text-red-600 dark:text-red-400',
    },
  ];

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

        @keyframes slideDown {
          from {
            opacity: 0;
            transform: translateY(-10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes scaleIn {
          from {
            opacity: 0;
            transform: scale(0.95);
          }
          to {
            opacity: 1;
            transform: scale(1);
          }
        }

        .animate-fadeIn {
          animation: fadeIn 0.5s ease-out;
        }

        .animate-slideDown {
          animation: slideDown 0.3s ease-out;
        }

        .animate-scaleIn {
          animation: scaleIn 0.2s ease-out;
        }

        .button-hover {
          transition: all 0.2s ease;
        }

        .button-hover:hover {
          transform: scale(1.02);
        }

        .button-hover:active {
          transform: scale(0.98);
        }

        .card-hover {
          transition: all 0.3s ease;
        }

        .card-hover:hover {
          transform: translateY(-4px);
          box-shadow: 0 12px 24px -10px rgba(0, 0, 0, 0.1);
        }
      `}</style>
      
      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {statsCards.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <div
              key={index}
              className="card-hover bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6"
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                    {stat.title}
                  </p>
                  <div className="flex items-baseline gap-2 mt-2">
                    <p className="text-2xl font-bold text-gray-900 dark:text-white">
                      {stat.value}
                    </p>
                    {!isLoadingStats && (
                      <span
                        className={`text-xs font-medium ${
                          stat.change.startsWith('+')
                            ? 'text-green-600 dark:text-green-400'
                            : 'text-red-600 dark:text-red-400'
                        }`}
                      >
                        {stat.change}
                      </span>
                    )}
                  </div>
                </div>
                <div className={`${stat.bgColor} p-3 rounded-lg`}>
                  <Icon className={`w-6 h-6 ${stat.iconColor}`} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Search and Filters */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search by borrower name or email..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg text-sm text-gray-900 dark:text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="flex items-center gap-3">
            <div className="relative">
              <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <select
                value={filterStatus}
                onChange={(e) => handleFilterChange(e.target.value)}
                className="pl-10 pr-4 py-2.5 bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer appearance-none"
              >
                <option value="all">All Status</option>
                <option value="pending_disbursement">Pending Disbursement</option>
                <option value="active">Active</option>
                <option value="completed">Completed</option>
                <option value="defaulted">Defaulted</option>
                <option value="written_off">Written Off</option>
              </select>
            </div>

            <button className="button-hover px-4 py-2.5 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg text-sm font-medium text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700 flex items-center gap-2">
              <Download className="w-4 h-4" />
              <span className="hidden sm:inline">Export</span>
            </button>
          </div>
        </div>
      </div>

      {/* Loans Table */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
          </div>
        ) : filteredLoans.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-500 dark:text-gray-400">No loans found</p>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 dark:bg-gray-900/50 border-b border-gray-200 dark:border-gray-700">
                  <tr>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider">
                      Loan Details
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider">
                      Borrower
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider">
                      Amount
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider">
                      Outstanding
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider">
                      Progress
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider">
                      Next Payment
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-4 text-right text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                  {filteredLoans.map((loan) => {
                    const daysOverdue = calculateDaysOverdue(loan.nextPaymentDate);
                    const progress = calculateProgress(loan.totalPaid, loan.totalPayable);
                    return (
                      <tr
                        key={loan.id}
                        className="hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors"
                      >
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-blue-50 dark:bg-blue-900/20 rounded-lg flex items-center justify-center">
                              <CreditCard className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                            </div>
                            <div>
                              <div className="text-sm font-semibold text-gray-900 dark:text-white">
                                {loan.id.substring(0, 8).toUpperCase()}
                              </div>
                              <div className="text-xs text-gray-500 dark:text-gray-400">
                                {loan.loanProduct.name} - {loan.tenure} {loan.tenureType}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div>
                            <div className="text-sm font-medium text-gray-900 dark:text-white">
                              {loan.borrower.firstName} {loan.borrower.lastName}
                            </div>
                            <div className="flex items-center gap-1 mt-1">
                              <span className="text-xs text-gray-500 dark:text-gray-400">
                                Score:
                              </span>
                              <span
                                className={`text-xs font-bold ${getCreditScoreColor(
                                  loan.borrower.riskScore
                                )}`}
                              >
                                {loan.borrower.riskScore}
                              </span>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div>
                            <div className="text-sm font-semibold text-gray-900 dark:text-white">
                              ${loan.principalAmount.toLocaleString()}
                            </div>
                            <div className="text-xs text-gray-500 dark:text-gray-400">
                              +${loan.totalInterest.toLocaleString()} interest
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div>
                            <div className="text-sm font-bold text-orange-600 dark:text-orange-400">
                              ${loan.totalOutstanding.toLocaleString()}
                            </div>
                            <div className="text-xs text-gray-500 dark:text-gray-400">
                              of ${loan.totalPayable.toLocaleString()}
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="space-y-1">
                            <div className="flex items-center justify-between text-xs">
                              <span className="text-gray-600 dark:text-gray-400">
                                {progress.toFixed(1)}%
                              </span>
                            </div>
                            <div className="w-24 h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                              <div
                                className={`h-full ${getProgressColor(progress)} transition-all`}
                                style={{ width: `${progress}%` }}
                              />
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div>
                            <div className="text-sm font-medium text-gray-900 dark:text-white">
                              ${loan.nextPaymentAmount?.toLocaleString() || 'N/A'}
                            </div>
                            <div
                              className={`flex items-center gap-1 text-xs mt-1 ${
                                daysOverdue > 0
                                  ? 'text-red-600 dark:text-red-400'
                                  : 'text-gray-500 dark:text-gray-400'
                              }`}
                            >
                              <Calendar className="w-3 h-3" />
                              {daysOverdue > 0
                                ? `${daysOverdue} days overdue`
                                : loan.nextPaymentDate ? new Date(loan.nextPaymentDate).toLocaleDateString() : 'N/A'}
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex flex-col gap-1">
                            <span
                              className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${getStatusColor(
                                loan.status
                              )}`}
                            >
                              {loan.status === 'active' && (
                                <CheckCircle className="w-3 h-3 mr-1" />
                              )}
                              {loan.status === 'defaulted' && (
                                <AlertCircle className="w-3 h-3 mr-1" />
                              )}
                              {loan.status === 'pending_disbursement' && (
                                <Clock className="w-3 h-3 mr-1" />
                              )}
                              {loan.status.replace('_', ' ')}
                            </span>
                            {daysOverdue > 0 && (
                              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 dark:bg-red-900/20 text-red-800 dark:text-red-400">
                                <AlertCircle className="w-3 h-3 mr-1" />
                                Overdue
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              onClick={() => handleViewDetails(loan)}
                              className="button-hover p-2 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-colors"
                              title="View Details"
                            >
                              <Eye className="w-4 h-4" />
                            </button>
                            <button
                              className="button-hover p-2 text-green-600 hover:bg-green-50 dark:hover:bg-green-900/20 rounded-lg transition-colors"
                              title="Record Payment"
                            >
                              <Receipt className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            {pages > 1 && (
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4 px-6 py-4 border-t border-gray-200 dark:border-gray-700">
                <div className="text-sm text-gray-600 dark:text-gray-400">
                  Showing {(page - 1) * limit + 1} to {Math.min(page * limit, total)} of {total} results
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handlePageChange(page - 1)}
                    disabled={page === 1}
                    className="button-hover p-2 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-transparent"
                  >
                    <ChevronLeft className="w-4 h-4 text-gray-600 dark:text-gray-400" />
                  </button>
                  
                  {Array.from({ length: Math.min(5, pages) }, (_, i) => {
                    let pageNum;
                    if (pages <= 5) {
                      pageNum = i + 1;
                    } else if (page <= 3) {
                      pageNum = i + 1;
                    } else if (page >= pages - 2) {
                      pageNum = pages - 4 + i;
                    } else {
                      pageNum = page - 2 + i;
                    }

                    return (
                      <button
                        key={pageNum}
                        onClick={() => handlePageChange(pageNum)}
                        className={`button-hover px-3 py-1.5 rounded-lg text-sm font-medium ${
                          page === pageNum
                            ? 'bg-blue-600 text-white'
                            : 'border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700'
                        }`}
                      >
                        {pageNum}
                      </button>
                    );
                  })}

                  <button
                    onClick={() => handlePageChange(page + 1)}
                    disabled={page === pages}
                    className="button-hover p-2 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-transparent"
                  >
                    <ChevronRight className="w-4 h-4 text-gray-600 dark:text-gray-400" />
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* Detail Modal */}
      {showDetailModal && selectedLoan && (
        <div 
          className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fadeIn"
          onClick={() => setShowDetailModal(false)}
        >
          <div 
            className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden animate-scaleIn"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-start justify-between p-6 border-b border-gray-200 dark:border-gray-700">
              <div>
                <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
                  Loan Details
                </h3>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                  {selectedLoan.id.substring(0, 8).toUpperCase()}
                </p>
              </div>
              <button
                onClick={() => setShowDetailModal(false)}
                className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
              >
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 overflow-y-auto max-h-[calc(90vh-180px)]">
              <div className="space-y-6">
                {/* Status and Progress Overview */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="bg-gray-50 dark:bg-gray-900/50 rounded-xl p-5">
                    <div className="flex items-center justify-between mb-3">
                      <span
                        className={`inline-flex items-center px-3 py-1.5 rounded-full text-sm font-medium ${getStatusColor(
                          selectedLoan.status
                        )}`}
                      >
                        {selectedLoan.status === 'active' && (
                          <CheckCircle className="w-4 h-4 mr-1.5" />
                        )}
                        {selectedLoan.status === 'defaulted' && (
                          <AlertCircle className="w-4 h-4 mr-1.5" />
                        )}
                        {selectedLoan.status.replace('_', ' ')}
                      </span>
                      {calculateDaysOverdue(selectedLoan.nextPaymentDate) > 0 && (
                        <span className="text-xs font-medium text-red-600 dark:text-red-400">
                          {calculateDaysOverdue(selectedLoan.nextPaymentDate)} days overdue
                        </span>
                      )}
                    </div>
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-600 dark:text-gray-400">
                          Payment Progress
                        </span>
                        <span className="font-bold text-gray-900 dark:text-white">
                          {calculateProgress(selectedLoan.totalPaid, selectedLoan.totalPayable).toFixed(1)}%
                        </span>
                      </div>
                      <div className="w-full h-3 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                        <div
                          className={`h-full ${getProgressColor(
                            calculateProgress(selectedLoan.totalPaid, selectedLoan.totalPayable)
                          )} transition-all`}
                          style={{ width: `${calculateProgress(selectedLoan.totalPaid, selectedLoan.totalPayable)}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="bg-linear-to-br from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 rounded-xl p-5 border border-blue-200 dark:border-blue-800">
                    <div className="flex items-center gap-3 mb-3">
                      <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900/30 rounded-lg flex items-center justify-center">
                        <DollarSign className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                      </div>
                      <h4 className="text-sm font-semibold text-gray-900 dark:text-white">
                        Next Payment
                      </h4>
                    </div>
                    <div className="space-y-2">
                      <div className="flex items-baseline gap-2">
                        <span className="text-2xl font-bold text-blue-600 dark:text-blue-400">
                          ${selectedLoan.nextPaymentAmount?.toLocaleString() || 'N/A'}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 text-xs text-gray-600 dark:text-gray-400">
                        <Calendar className="w-3.5 h-3.5" />
                        Due: {selectedLoan.nextPaymentDate ? new Date(selectedLoan.nextPaymentDate).toLocaleDateString() : 'N/A'}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Borrower Information */}
                <div className="bg-gray-50 dark:bg-gray-900/50 rounded-xl p-5">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 bg-blue-50 dark:bg-blue-900/20 rounded-lg flex items-center justify-center">
                      <User className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                    </div>
                    <h4 className="text-base font-semibold text-gray-900 dark:text-white">
                      Borrower Information
                    </h4>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">Name</p>
                      <p className="text-sm font-medium text-gray-900 dark:text-white">
                        {selectedLoan.borrower.firstName} {selectedLoan.borrower.lastName}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">
                        Credit Score
                      </p>
                      <p
                        className={`text-sm font-bold ${getCreditScoreColor(
                          selectedLoan.borrower.riskScore
                        )}`}
                      >
                        {selectedLoan.borrower.riskScore}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">Email</p>
                      <p className="text-sm font-medium text-gray-900 dark:text-white">
                        {selectedLoan.borrower.email || 'N/A'}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">Phone</p>
                      <p className="text-sm font-medium text-gray-900 dark:text-white">
                        {selectedLoan.borrower.phone}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Loan Details */}
                <div className="bg-gray-50 dark:bg-gray-900/50 rounded-xl p-5">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 bg-green-50 dark:bg-green-900/20 rounded-lg flex items-center justify-center">
                      <CreditCard className="w-5 h-5 text-green-600 dark:text-green-400" />
                    </div>
                    <h4 className="text-base font-semibold text-gray-900 dark:text-white">
                      Loan Details
                    </h4>
                  </div>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                    <div>
                      <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">Product</p>
                      <p className="text-sm font-medium text-gray-900 dark:text-white">
                        {selectedLoan.loanProduct.name}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">
                        Interest Rate
                      </p>
                      <p className="text-sm font-medium text-gray-900 dark:text-white">
                        {selectedLoan.loanProduct.interestRate}% (
                        {selectedLoan.loanProduct.interestType})
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">Tenure</p>
                      <p className="text-sm font-medium text-gray-900 dark:text-white">
                        {selectedLoan.tenure} {selectedLoan.tenureType}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">
                        Start Date
                      </p>
                      <p className="text-sm font-medium text-gray-900 dark:text-white">
                        {new Date(selectedLoan.startDate).toLocaleDateString()}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">
                        Expected End
                      </p>
                      <p className="text-sm font-medium text-gray-900 dark:text-white">
                        {new Date(selectedLoan.expectedEndDate).toLocaleDateString()}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">
                        Disbursement
                      </p>
                      <p className="text-sm font-medium text-gray-900 dark:text-white">
                        {selectedLoan.disbursementMethod?.replace('_', ' ') || 'N/A'}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Financial Summary */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="bg-white dark:bg-gray-900 rounded-xl p-4 border border-gray-200 dark:border-gray-700">
                    <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">
                      Principal Amount
                    </p>
                    <p className="text-lg font-bold text-gray-900 dark:text-white">
                      ${selectedLoan.principalAmount.toLocaleString()}
                    </p>
                  </div>
                  <div className="bg-white dark:bg-gray-900 rounded-xl p-4 border border-gray-200 dark:border-gray-700">
                    <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">
                      Total Interest
                    </p>
                    <p className="text-lg font-bold text-gray-900 dark:text-white">
                      ${selectedLoan.totalInterest.toLocaleString()}
                    </p>
                  </div>
                  <div className="bg-white dark:bg-gray-900 rounded-xl p-4 border border-gray-200 dark:border-gray-700">
                    <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">Total Paid</p>
                    <p className="text-lg font-bold text-green-600 dark:text-green-400">
                      ${selectedLoan.totalPaid.toLocaleString()}
                    </p>
                  </div>
                  <div className="bg-white dark:bg-gray-900 rounded-xl p-4 border border-gray-200 dark:border-gray-700">
                    <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">
                      Outstanding
                    </p>
                    <p className="text-lg font-bold text-orange-600 dark:text-orange-400">
                      ${selectedLoan.totalOutstanding.toLocaleString()}
                    </p>
                  </div>
                </div>

                {/* Repayment Summary */}
                <div className="bg-linear-to-br from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 rounded-xl p-5 border border-purple-200 dark:border-purple-800">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 bg-purple-100 dark:bg-purple-900/30 rounded-lg flex items-center justify-center">
                      <Percent className="w-5 h-5 text-purple-600 dark:text-purple-400" />
                    </div>
                    <h4 className="text-base font-semibold text-gray-900 dark:text-white">
                      Repayment Summary
                    </h4>
                  </div>
                  <div className="grid grid-cols-3 gap-4">
                    <div>
                      <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">
                        Total Payable
                      </p>
                      <p className="text-xl font-bold text-gray-900 dark:text-white">
                        ${selectedLoan.totalPayable.toLocaleString()}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">Paid So Far</p>
                      <p className="text-xl font-bold text-green-600 dark:text-green-400">
                        ${selectedLoan.totalPaid.toLocaleString()}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">Remaining</p>
                      <p className="text-xl font-bold text-orange-600 dark:text-orange-400">
                        ${selectedLoan.totalOutstanding.toLocaleString()}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="flex items-center gap-3 px-6 pb-6 border-t border-gray-200 dark:border-gray-700 pt-4">
              <button
                onClick={() => setShowDetailModal(false)}
                className="button-hover flex-1 px-4 py-2.5 border border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg text-sm font-medium"
              >
                Close
              </button>
              <button className="button-hover flex-1 px-4 py-2.5 bg-green-600 hover:bg-green-700 text-white rounded-lg text-sm font-medium flex items-center justify-center gap-2">
                <Receipt className="w-4 h-4" />
                Record Payment
              </button>
              <button 
                onClick={handleViewSchedule}
                disabled={isLoadingSchedule}
                className="button-hover px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isLoadingSchedule ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Loading...
                  </>
                ) : (
                  <>
                    View Schedule
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Repayment Schedule Modal */}
      {showScheduleModal && selectedLoan && (
        <div 
          className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fadeIn"
          onClick={() => setShowScheduleModal(false)}
        >
          <div 
            className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl max-w-6xl w-full max-h-[90vh] overflow-hidden animate-scaleIn"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-start justify-between p-6 border-b border-gray-200 dark:border-gray-700">
              <div>
                <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
                  Repayment Schedule
                </h3>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                  {selectedLoan.borrower.firstName} {selectedLoan.borrower.lastName} - {selectedLoan.id.substring(0, 8).toUpperCase()}
                </p>
              </div>
              <button
                onClick={() => setShowScheduleModal(false)}
                className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
              >
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 overflow-y-auto max-h-[calc(90vh-180px)]">
              {schedule.length === 0 ? (
                <div className="text-center py-12">
                  <Calendar className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                    No Schedule Found
                  </h3>
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    No repayment schedule has been generated for this loan yet.
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-50 dark:bg-gray-500/50 border-b border-gray-200 dark:border-gray-700">
                      <tr>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider">
                          #
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider">
                          Due Date
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider">
                          Principal
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider">
                          Interest
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider">
                          Total Amount
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider">
                          Paid
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider">
                          Outstanding
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider">
                          Status
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                      {schedule.map((installment) => (
                        <tr
                          key={installment.id}
                          className="hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors"
                        >
                          <td className="px-4 py-4 whitespace-nowrap">
                            <span className="text-sm font-medium text-gray-900 dark:text-white">
                              {installment.installmentNumber}
                            </span>
                          </td>
                          <td className="px-4 py-4 whitespace-nowrap">
                            <div>
                              <div className="text-sm font-medium text-gray-900 dark:text-white">
                                {new Date(installment.dueDate).toLocaleDateString()}
                              </div>
                              {installment.paidDate && (
                                <div className="text-xs text-gray-500 dark:text-gray-400">
                                  Paid: {new Date(installment.paidDate).toLocaleDateString()}
                                </div>
                              )}
                            </div>
                          </td>
                          <td className="px-4 py-4 whitespace-nowrap">
                            <span className="text-sm text-gray-900 dark:text-white">
                              ${installment.principalAmount.toLocaleString()}
                            </span>
                          </td>
                          <td className="px-4 py-4 whitespace-nowrap">
                            <span className="text-sm text-gray-900 dark:text-white">
                              ${installment.interestAmount.toLocaleString()}
                            </span>
                          </td>
                          <td className="px-4 py-4 whitespace-nowrap">
                            <span className="text-sm font-semibold text-gray-900 dark:text-white">
                              ${installment.totalAmount.toLocaleString()}
                            </span>
                          </td>
                          <td className="px-4 py-4 whitespace-nowrap">
                            <span className="text-sm text-green-600 dark:text-green-400">
                              ${installment.paidAmount.toLocaleString()}
                            </span>
                          </td>
                          <td className="px-4 py-4 whitespace-nowrap">
                            <span className="text-sm text-orange-600 dark:text-orange-400">
                              ${installment.outstandingAmount.toLocaleString()}
                            </span>
                          </td>
                          <td className="px-4 py-4 whitespace-nowrap">
                            <span
                              className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${getScheduleStatusColor(
                                installment.status
                              )}`}
                            >
                              {installment.status === 'paid' && (
                                <CheckCircle className="w-3 h-3 mr-1" />
                              )}
                              {installment.status === 'overdue' && (
                                <AlertCircle className="w-3 h-3 mr-1" />
                              )}
                              {installment.status === 'pending' && (
                                <Clock className="w-3 h-3 mr-1" />
                              )}
                              {installment.status.replace('_', ' ')}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                    <tfoot className="bg-gray-50 dark:bg-gray-900/50 border-t-2 border-gray-300 dark:border-gray-600">
                      <tr>
                        <td colSpan={2} className="px-4 py-4 text-sm font-bold text-gray-900 dark:text-white">
                          Total
                        </td>
                        <td className="px-4 py-4 text-sm font-bold text-gray-900 dark:text-white">
                          ${schedule.reduce((sum, s) => sum + Number(s.principalAmount), 0).toLocaleString()}
                        </td>
                        <td className="px-4 py-4 text-sm font-bold text-gray-900 dark:text-white">
                          ${schedule.reduce((sum, s) => sum + Number(s.interestAmount), 0).toLocaleString()}
                        </td>
                        <td className="px-4 py-4 text-sm font-bold text-gray-900 dark:text-white">
                          ${schedule.reduce((sum, s) => sum + Number(s.totalAmount), 0).toLocaleString()}
                        </td>
                        <td className="px-4 py-4 text-sm font-bold text-green-600 dark:text-green-400">
                          ${schedule.reduce((sum, s) => sum + Number(s.paidAmount), 0).toLocaleString()}
                        </td>
                        <td className="px-4 py-4 text-sm font-bold text-orange-600 dark:text-orange-400">
                          ${schedule.reduce((sum, s) => sum + Number(s.outstandingAmount), 0).toLocaleString()}
                        </td>
                        <td></td>
                      </tr>
                    </tfoot>
                  </table>
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="flex items-center justify-between px-6 pb-6 border-t border-gray-200 dark:border-gray-700 pt-4">
              <div className="text-sm text-gray-600 dark:text-gray-400">
                {schedule.length} installments
              </div>
              <div className="flex gap-3">
                <button
                  onClick={() => setShowScheduleModal(false)}
                  className="button-hover px-4 py-2.5 border border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg text-sm font-medium"
                >
                  Close
                </button>
                <button className="button-hover px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium flex items-center gap-2">
                  <Download className="w-4 h-4" />
                  Export PDF
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ActiveLoans;