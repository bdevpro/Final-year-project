/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState, useEffect, useCallback } from 'react';
import {
  Search,
  Filter,
  Download,
  TrendingUp,
  DollarSign,
  CheckCircle,
  XCircle,
  Clock,
  AlertCircle,
  Calendar,
  User,
  CreditCard,
  Building2,
  Smartphone,
  FileText,
  Eye,
  CheckCheck,
  Ban,
  X,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { disbursementService } from '../services/api';
import toast from 'react-hot-toast';


interface DisbursementDisplay {
  id: string;
  disbursementNumber: string;
  loan: {
    loanNumber: string;
    borrowerName: string;
    borrowerPhone: string;
  };
  amount: number;
  disbursementDate: string;
  disbursementMethod: 'cash' | 'bank_transfer' | 'mobile_money' | 'cheque';
  status: 'pending' | 'approved' | 'completed' | 'failed' | 'cancelled';
  referenceNumber?: string;
  approvedBy?: string;
  approvalDate?: string;
  disbursedBy?: string;
  bankName?: string;
  accountNumber?: string;
  mobileMoneyProvider?: string;
  mobileMoneyNumber?: string;
  chequeNumber?: string;
  notes?: string;
  failureReason?: string;
}

const Disbursements = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterMethod, setFilterMethod] = useState('all');
  const [selectedDisbursement, setSelectedDisbursement] = useState<DisbursementDisplay | null>(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [loading, setLoading] = useState(true);
  const [disbursements, setDisbursements] = useState<DisbursementDisplay[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const limit = 10;

  const [stats, setStats] = useState({
    pending: { count: 0, amount: 0 },
    approved: { count: 0, amount: 0 },
    completed: { count: 0, amount: 0 },
    failed: { count: 0, amount: 0 },
    cancelled: { count: 0, amount: 0 },
  });

  const fetchDisbursements = useCallback(async () => {
    try {
      setLoading(true);
      const params: any = {
        page,
        limit,
      };

      if (filterStatus !== 'all') {
        params.status = filterStatus;
      }

      const response = await disbursementService.getAll(params);

      console.log('API Response:', response);
      
      // The response structure is: { status, data: { disbursements, pagination } }
      const disbursementsData = response.data || [];
      const paginationData = response.data?.pagination || { total: 0, page: 1, limit: 10, totalPages: 1 };
      
      // Transform backend response to display format
      const transformedDisbursements: DisbursementDisplay[] = disbursementsData.map((disb: any) => ({
        id: disb.id,
        disbursementNumber: disb.referenceNumber || `DISB-${disb.id}`,
        loan: {
          loanNumber: disb.loan?.id ? `LOAN-${disb.loan.id.substring(0, 8).toUpperCase()}` : 'N/A',
          borrowerName: disb.loan?.borrower ? `${disb.loan.borrower.firstName} ${disb.loan.borrower.lastName}` : 'Unknown',
          borrowerPhone: disb.loan?.borrower?.phone || 'N/A',
        },
        amount: disb.amount,
        disbursementDate: disb.disbursementDate,
        disbursementMethod: disb.disbursementMethod as 'cash' | 'bank_transfer' | 'mobile_money' | 'cheque',
        status: disb.status as 'pending' | 'approved' | 'completed' | 'failed' | 'cancelled',
        referenceNumber: disb.referenceNumber,
        approvedBy: disb.approver 
          ? `${disb.approver.firstName}${disb.approver.middleName ? ' ' + disb.approver.middleName : ''} ${disb.approver.lastName}`.trim()
          : undefined,
        approvalDate: disb.approvalDate,
        disbursedBy: disb.disburser 
          ? `${disb.disburser.firstName}${disb.disburser.middleName ? ' ' + disb.disburser.middleName : ''} ${disb.disburser.lastName}`.trim()
          : undefined,
        bankName: disb.bankName,
        accountNumber: disb.accountNumber,
        mobileMoneyProvider: disb.mobileMoneyProvider,
        mobileMoneyNumber: disb.mobileMoneyNumber,
        chequeNumber: disb.chequeNumber,
        notes: disb.notes,
        failureReason: disb.failureReason,
      }));

      setDisbursements(transformedDisbursements);
      setTotalPages(paginationData.totalPages);
      setTotal(paginationData.total);
    } catch (error: unknown) {
      console.error('Error fetching disbursements:', error);
      const errorMessage = error instanceof Error && 'response' in error 
        ? (error as any).response?.data?.message || 'Failed to fetch disbursements'
        : 'Failed to fetch disbursements';
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  }, [page, filterStatus]);

  const fetchStats = useCallback(async () => {
    try {
      const response = await disbursementService.getStats();
      const statsData = response.data;

      const newStats = {
        pending: { count: 0, amount: 0 },
        approved: { count: 0, amount: 0 },
        completed: { count: 0, amount: 0 },
        failed: { count: 0, amount: 0 },
        cancelled: { count: 0, amount: 0 },
      };

      statsData.forEach((stat: { status: string; count: number; totalAmount: number }) => {
        const status = stat.status.toLowerCase() as keyof typeof newStats;
        if (newStats[status]) {
          newStats[status] = {
            count: stat.count,
            amount: Number(stat.totalAmount) || 0,
          };
        }
      });

      setStats(newStats);
    } catch (error: unknown) {
      console.error('Error fetching stats:', error);
    }
  }, []);

  useEffect(() => {
    fetchDisbursements();
  }, [fetchDisbursements]);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  const handleStatusFilterChange = (status: string) => {
    setFilterStatus(status);
    setPage(1); // Reset to first page when filter changes
  };

  const totalDisbursements = stats.completed.count + stats.pending.count + stats.approved.count + stats.failed.count + stats.cancelled.count;
  const totalDisbursedAmount = stats.completed.amount + stats.pending.amount + stats.approved.amount + stats.failed.amount + stats.cancelled.amount;

  const statsDisplay = [
    {
      title: 'Total Disbursements',
      value: totalDisbursements.toString(),
      change: `$${totalDisbursedAmount.toLocaleString()}`,
      icon: TrendingUp,
      color: 'blue',
      bgColor: 'bg-blue-50 dark:bg-blue-900/10',
      iconColor: 'text-blue-600 dark:text-blue-400',
    },
    {
      title: 'Pending Approval',
      value: stats.pending.count.toString(),
      change: `$${stats.pending.amount.toLocaleString()}`,
      icon: Clock,
      color: 'yellow',
      bgColor: 'bg-yellow-50 dark:bg-yellow-900/10',
      iconColor: 'text-yellow-600 dark:text-yellow-400',
    },
    {
      title: 'Total Disbursed',
      value: `$${stats.completed.amount.toLocaleString()}`,
      change: `${stats.completed.count} loans`,
      icon: DollarSign,
      color: 'green',
      bgColor: 'bg-green-50 dark:bg-green-900/10',
      iconColor: 'text-green-600 dark:text-green-400',
    },
    {
      title: 'Failed/Cancelled',
      value: (stats.failed.count + stats.cancelled.count).toString(),
      change: `$${(stats.failed.amount + stats.cancelled.amount).toLocaleString()}`,
      icon: XCircle,
      color: 'red',
      bgColor: 'bg-red-50 dark:bg-red-900/10',
      iconColor: 'text-red-600 dark:text-red-400',
    },
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending':
        return 'bg-yellow-100 dark:bg-yellow-900/20 text-yellow-800 dark:text-yellow-400';
      case 'approved':
        return 'bg-blue-100 dark:bg-blue-900/20 text-blue-800 dark:text-blue-400';
      case 'completed':
        return 'bg-green-100 dark:bg-green-900/20 text-green-800 dark:text-green-400';
      case 'failed':
        return 'bg-red-100 dark:bg-red-900/20 text-red-800 dark:text-red-400';
      case 'cancelled':
        return 'bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-300';
      default:
        return 'bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-300';
    }
  };

  const getMethodIcon = (method: string) => {
    switch (method) {
      case 'bank_transfer':
        return <Building2 className="w-3.5 h-3.5" />;
      case 'mobile_money':
        return <Smartphone className="w-3.5 h-3.5" />;
      case 'cash':
        return <DollarSign className="w-3.5 h-3.5" />;
      case 'cheque':
        return <FileText className="w-3.5 h-3.5" />;
      default:
        return <CreditCard className="w-3.5 h-3.5" />;
    }
  };

  const getMethodLabel = (method: string) => {
    switch (method) {
      case 'bank_transfer':
        return 'Bank Transfer';
      case 'mobile_money':
        return 'Mobile Money';
      case 'cash':
        return 'Cash';
      case 'cheque':
        return 'Cheque';
      default:
        return method;
    }
  };

  const filteredDisbursements = disbursements.filter((disb) => {
    const matchesSearch =
      disb.disbursementNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      disb.loan.loanNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      disb.loan.borrowerName.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = filterStatus === 'all' || disb.status === filterStatus;
    const matchesMethod = filterMethod === 'all' || disb.disbursementMethod === filterMethod;
    return matchesSearch && matchesStatus && matchesMethod;
  });

  const handleViewDetails = (disb: DisbursementDisplay) => {
    setSelectedDisbursement(disb);
    setShowDetailModal(true);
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

        @keyframes pulse {
          0%, 100% {
            opacity: 1;
          }
          50% {
            opacity: 0.5;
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

        .animate-pulse {
          animation: pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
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

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {statsDisplay.map((stat, index) => {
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
                    <span className="text-xs font-medium text-green-600 dark:text-green-400">
                      {stat.change}
                    </span>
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

      {/* Filters */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6">
        <div className="flex flex-col lg:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search by disbursement #, loan #, or borrower name..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg text-sm text-gray-900 dark:text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="flex items-center gap-3 flex-wrap">
            <div className="relative">
              <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <select
                value={filterStatus}
                onChange={(e) => handleStatusFilterChange(e.target.value)}
                className="pl-10 pr-4 py-2.5 bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer appearance-none"
              >
                <option value="all">All Status</option>
                <option value="pending">Pending</option>
                <option value="approved">Approved</option>
                <option value="completed">Completed</option>
                <option value="failed">Failed</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>

            <div className="relative">
              <CreditCard className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <select
                value={filterMethod}
                onChange={(e) => setFilterMethod(e.target.value)}
                className="pl-10 pr-4 py-2.5 bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer appearance-none"
              >
                <option value="all">All Methods</option>
                <option value="bank_transfer">Bank Transfer</option>
                <option value="mobile_money">Mobile Money</option>
                <option value="cash">Cash</option>
                <option value="cheque">Cheque</option>
              </select>
            </div>

            <button className="button-hover px-4 py-2.5 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg text-sm font-medium text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700 flex items-center gap-2">
              <Download className="w-4 h-4" />
              <span className="hidden sm:inline">Export</span>
            </button>
          </div>
        </div>
      </div>

      {/* Loading State */}
      {loading ? (
        <div className="flex justify-center items-center py-20">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      ) : filteredDisbursements.length === 0 ? (
        <div className="text-center py-20">
          <p className="text-gray-500 dark:text-gray-400">No disbursements found</p>
        </div>
      ) : (
        <>
          {/* Disbursements Grid/Cards - Different Layout */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {filteredDisbursements.map((disb) => (
              <div
                key={disb.id}
                className="card-hover bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden"
              >
                {/* Card Header */}
                <div className="bg-linear-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 px-6 py-4 border-b border-gray-200 dark:border-gray-700">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/30 rounded-lg flex items-center justify-center">
                          <TrendingUp className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                        </div>
                        <div>
                          <h3 className="text-base font-bold text-gray-900 dark:text-white">
                            {disb.disbursementNumber}
                          </h3>
                          <p className="text-sm text-gray-600 dark:text-gray-400 mt-0.5">
                            Loan: {disb.loan.loanNumber}
                          </p>
                        </div>
                      </div>
                    </div>
                    <span
                      className={`inline-flex items-center px-3 py-1.5 rounded-full text-xs font-medium ${getStatusColor(
                        disb.status
                      )}`}
                    >
                      {disb.status === 'completed' && <CheckCircle className="w-3 h-3 mr-1" />}
                      {disb.status === 'pending' && <Clock className="w-3 h-3 mr-1" />}
                      {disb.status === 'approved' && <CheckCheck className="w-3 h-3 mr-1" />}
                      {disb.status === 'failed' && <XCircle className="w-3 h-3 mr-1" />}
                      {disb.status === 'cancelled' && <Ban className="w-3 h-3 mr-1" />}
                      {disb.status.charAt(0).toUpperCase() + disb.status.slice(1)}
                    </span>
                  </div>
                </div>

                {/* Card Body */}
                <div className="p-6">
                  <div className="space-y-4">
                    {/* Amount - Large Display */}
                    <div className="text-center py-4 bg-gray-50 dark:bg-gray-900/50 rounded-lg">
                      <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">
                        Disbursement Amount
                      </p>
                      <p className="text-3xl font-bold text-gray-900 dark:text-white">
                        ${disb.amount.toLocaleString()}
                      </p>
                    </div>

                    {/* Details Grid */}
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">Borrower</p>
                        <div className="flex items-center gap-2">
                          <User className="w-4 h-4 text-gray-400" />
                          <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                            {disb.loan.borrowerName}
                          </p>
                        </div>
                      </div>

                      <div>
                        <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">Method</p>
                        <div className="flex items-center gap-2">
                          {getMethodIcon(disb.disbursementMethod)}
                          <p className="text-sm font-medium text-gray-900 dark:text-white">
                            {getMethodLabel(disb.disbursementMethod)}
                          </p>
                        </div>
                      </div>

                      <div>
                        <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">Date</p>
                        <div className="flex items-center gap-2">
                          <Calendar className="w-4 h-4 text-gray-400" />
                          <p className="text-sm font-medium text-gray-900 dark:text-white">
                            {new Date(disb.disbursementDate).toLocaleDateString()}
                          </p>
                        </div>
                      </div>

                      {disb.referenceNumber && (
                        <div>
                          <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">Reference</p>
                          <p className="text-sm font-medium text-gray-900 dark:text-white font-mono">
                            {disb.referenceNumber}
                          </p>
                        </div>
                      )}
                    </div>

                    {/* Additional Info based on method */}
                    {disb.disbursementMethod === 'bank_transfer' && disb.bankName && (
                      <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-3 border border-blue-200 dark:border-blue-800">
                        <div className="flex items-center gap-2 text-sm">
                          <Building2 className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                          <span className="font-medium text-blue-900 dark:text-blue-100">
                            {disb.bankName}
                          </span>
                          <span className="text-blue-600 dark:text-blue-400">•</span>
                          <span className="text-blue-700 dark:text-blue-300 font-mono">
                            {disb.accountNumber}
                          </span>
                        </div>
                      </div>
                    )}

                    {disb.disbursementMethod === 'mobile_money' && disb.mobileMoneyProvider && (
                      <div className="bg-green-50 dark:bg-green-900/20 rounded-lg p-3 border border-green-200 dark:border-green-800">
                        <div className="flex items-center gap-2 text-sm">
                          <Smartphone className="w-4 h-4 text-green-600 dark:text-green-400" />
                          <span className="font-medium text-green-900 dark:text-green-100">
                            {disb.mobileMoneyProvider}
                          </span>
                          <span className="text-green-600 dark:text-green-400">•</span>
                          <span className="text-green-700 dark:text-green-300">
                            {disb.mobileMoneyNumber}
                          </span>
                        </div>
                      </div>
                    )}

                    {disb.disbursementMethod === 'cheque' && disb.chequeNumber && (
                      <div className="bg-purple-50 dark:bg-purple-900/20 rounded-lg p-3 border border-purple-200 dark:border-purple-800">
                        <div className="flex items-center gap-2 text-sm">
                          <FileText className="w-4 h-4 text-purple-600 dark:text-purple-400" />
                          <span className="font-medium text-purple-900 dark:text-purple-100">
                            Cheque #
                          </span>
                          <span className="text-purple-700 dark:text-purple-300 font-mono">
                            {disb.chequeNumber}
                          </span>
                        </div>
                      </div>
                    )}

                    {/* Failure Reason */}
                    {disb.status === 'failed' && disb.failureReason && (
                      <div className="bg-red-50 dark:bg-red-900/20 rounded-lg p-3 border border-red-200 dark:border-red-800">
                        <div className="flex items-start gap-2">
                          <AlertCircle className="w-4 h-4 text-red-600 dark:text-red-400 mt-0.5 shrink-0" />
                          <p className="text-sm text-red-900 dark:text-red-100">
                            {disb.failureReason}
                          </p>
                        </div>
                      </div>
                    )}

                    {/* Action Button */}
                    <button
                      onClick={() => handleViewDetails(disb)}
                      className="button-hover w-full px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium flex items-center justify-center gap-2"
                    >
                      <Eye className="w-4 h-4" />
                      View Full Details
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Pagination Controls */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between px-6 py-4 bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700">
              <div className="text-sm text-gray-700 dark:text-gray-300">
                Showing {((page - 1) * limit) + 1} to {Math.min(page * limit, total)} of {total} results
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setPage(p => Math.max(1, p - 1))}
                  disabled={page === 1}
                  className="button-hover px-3 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg text-sm font-medium text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1"
                >
                  <ChevronLeft className="w-4 h-4" />
                  Previous
                </button>
                <div className="flex items-center gap-1">
                  {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                    let pageNum;
                    if (totalPages <= 5) {
                      pageNum = i + 1;
                    } else if (page <= 3) {
                      pageNum = i + 1;
                    } else if (page >= totalPages - 2) {
                      pageNum = totalPages - 4 + i;
                    } else {
                      pageNum = page - 2 + i;
                    }
                    return (
                      <button
                        key={pageNum}
                        onClick={() => setPage(pageNum)}
                        className={`button-hover px-3 py-2 rounded-lg text-sm font-medium ${
                          page === pageNum
                            ? 'bg-blue-600 text-white'
                            : 'bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-600'
                        }`}
                      >
                        {pageNum}
                      </button>
                    );
                  })}
                </div>
                <button
                  onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                  disabled={page === totalPages}
                  className="button-hover px-3 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg text-sm font-medium text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1"
                >
                  Next
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </>
      )}

      {/* Detail Modal */}
      {showDetailModal && selectedDisbursement && (
        <div 
          className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fadeIn"
          onClick={() => setShowDetailModal(false)}
        >
          <div 
            className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl max-w-3xl w-full max-h-[90vh] overflow-hidden animate-scaleIn"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-start justify-between p-6 border-b border-gray-200 dark:border-gray-700">
              <div>
                <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
                  Disbursement Details
                </h3>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                  {selectedDisbursement.disbursementNumber}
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
                {/* Status and Amount */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-gray-50 dark:bg-gray-900/50 rounded-xl p-5">
                    <p className="text-xs text-gray-600 dark:text-gray-400 mb-2">Status</p>
                    <span
                      className={`inline-flex items-center px-3 py-1.5 rounded-full text-sm font-medium ${getStatusColor(
                        selectedDisbursement.status
                      )}`}
                    >
                      {selectedDisbursement.status === 'completed' && (
                        <CheckCircle className="w-4 h-4 mr-1.5" />
                      )}
                      {selectedDisbursement.status === 'pending' && (
                        <Clock className="w-4 h-4 mr-1.5" />
                      )}
                      {selectedDisbursement.status === 'approved' && (
                        <CheckCheck className="w-4 h-4 mr-1.5" />
                      )}
                      {selectedDisbursement.status === 'failed' && (
                        <XCircle className="w-4 h-4 mr-1.5" />
                      )}
                      {selectedDisbursement.status.charAt(0).toUpperCase() +
                        selectedDisbursement.status.slice(1)}
                    </span>
                  </div>

                  <div className="bg-linear-to-br from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 rounded-xl p-5 border border-green-200 dark:border-green-800">
                    <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">Amount</p>
                    <p className="text-2xl font-bold text-green-600 dark:text-green-400">
                      ${selectedDisbursement.amount.toLocaleString()}
                    </p>
                  </div>
                </div>

                {/* Loan & Borrower Info */}
                <div className="bg-gray-50 dark:bg-gray-900/50 rounded-xl p-5">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 bg-blue-50 dark:bg-blue-900/20 rounded-lg flex items-center justify-center">
                      <User className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                    </div>
                    <h4 className="text-base font-semibold text-gray-900 dark:text-white">
                      Loan & Borrower Information
                    </h4>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">
                        Loan Number
                      </p>
                      <p className="text-sm font-medium text-gray-900 dark:text-white">
                        {selectedDisbursement.loan.loanNumber}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">
                        Borrower Name
                      </p>
                      <p className="text-sm font-medium text-gray-900 dark:text-white">
                        {selectedDisbursement.loan.borrowerName}
                      </p>
                    </div>
                    <div className="col-span-2">
                      <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">Phone</p>
                      <p className="text-sm font-medium text-gray-900 dark:text-white">
                        {selectedDisbursement.loan.borrowerPhone}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Disbursement Details */}
                <div className="bg-gray-50 dark:bg-gray-900/50 rounded-xl p-5">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 bg-purple-50 dark:bg-purple-900/20 rounded-lg flex items-center justify-center">
                      <CreditCard className="w-5 h-5 text-purple-600 dark:text-purple-400" />
                    </div>
                    <h4 className="text-base font-semibold text-gray-900 dark:text-white">
                      Disbursement Details
                    </h4>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">Method</p>
                      <div className="flex items-center gap-2">
                        {getMethodIcon(selectedDisbursement.disbursementMethod)}
                        <p className="text-sm font-medium text-gray-900 dark:text-white">
                          {getMethodLabel(selectedDisbursement.disbursementMethod)}
                        </p>
                      </div>
                    </div>
                    <div>
                      <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">Date</p>
                      <p className="text-sm font-medium text-gray-900 dark:text-white">
                        {new Date(
                          selectedDisbursement.disbursementDate
                        ).toLocaleDateString()}
                      </p>
                    </div>
                    {selectedDisbursement.referenceNumber && (
                      <div className="col-span-2">
                        <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">
                          Reference Number
                        </p>
                        <p className="text-sm font-medium text-gray-900 dark:text-white font-mono">
                          {selectedDisbursement.referenceNumber}
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Method-specific details */}
                  {selectedDisbursement.disbursementMethod === 'bank_transfer' && (
                    <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
                      <p className="text-xs font-medium text-gray-600 dark:text-gray-400 mb-3">
                        Bank Details
                      </p>
                      <div className="grid grid-cols-2 gap-4">
                        {selectedDisbursement.bankName && (
                          <div>
                            <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">
                              Bank Name
                            </p>
                            <p className="text-sm font-medium text-gray-900 dark:text-white">
                              {selectedDisbursement.bankName}
                            </p>
                          </div>
                        )}
                        {selectedDisbursement.accountNumber && (
                          <div>
                            <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">
                              Account Number
                            </p>
                            <p className="text-sm font-medium text-gray-900 dark:text-white font-mono">
                              {selectedDisbursement.accountNumber}
                            </p>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {selectedDisbursement.disbursementMethod === 'mobile_money' && (
                    <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
                      <p className="text-xs font-medium text-gray-600 dark:text-gray-400 mb-3">
                        Mobile Money Details
                      </p>
                      <div className="grid grid-cols-2 gap-4">
                        {selectedDisbursement.mobileMoneyProvider && (
                          <div>
                            <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">
                              Provider
                            </p>
                            <p className="text-sm font-medium text-gray-900 dark:text-white">
                              {selectedDisbursement.mobileMoneyProvider}
                            </p>
                          </div>
                        )}
                        {selectedDisbursement.mobileMoneyNumber && (
                          <div>
                            <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">
                              Number
                            </p>
                            <p className="text-sm font-medium text-gray-900 dark:text-white">
                              {selectedDisbursement.mobileMoneyNumber}
                            </p>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {selectedDisbursement.disbursementMethod === 'cheque' &&
                    selectedDisbursement.chequeNumber && (
                      <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
                        <p className="text-xs font-medium text-gray-600 dark:text-gray-400 mb-3">
                          Cheque Details
                        </p>
                        <div>
                          <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">
                            Cheque Number
                          </p>
                          <p className="text-sm font-medium text-gray-900 dark:text-white font-mono">
                            {selectedDisbursement.chequeNumber}
                          </p>
                        </div>
                      </div>
                    )}
                </div>

                {/* Approval & Processing Info */}
                {(selectedDisbursement.approvedBy || selectedDisbursement.disbursedBy) && (
                  <div className="bg-gray-50 dark:bg-gray-900/50 rounded-xl p-5">
                    <div className="flex items-center gap-3 mb-4">
                      <div className="w-10 h-10 bg-green-50 dark:bg-green-900/20 rounded-lg flex items-center justify-center">
                        <CheckCircle className="w-5 h-5 text-green-600 dark:text-green-400" />
                      </div>
                      <h4 className="text-base font-semibold text-gray-900 dark:text-white">
                        Processing Information
                      </h4>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      {selectedDisbursement.approvedBy && (
                        <>
                          <div>
                            <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">
                              Approved By
                            </p>
                            <p className="text-sm font-medium text-gray-900 dark:text-white">
                              {selectedDisbursement.approvedBy}
                            </p>
                          </div>
                          {selectedDisbursement.approvalDate && (
                            <div>
                              <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">
                                Approval Date
                              </p>
                              <p className="text-sm font-medium text-gray-900 dark:text-white">
                                {new Date(
                                  selectedDisbursement.approvalDate
                                ).toLocaleDateString()}
                              </p>
                            </div>
                          )}
                        </>
                      )}
                      {selectedDisbursement.disbursedBy && (
                        <div>
                          <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">
                            Disbursed By
                          </p>
                          <p className="text-sm font-medium text-gray-900 dark:text-white">
                            {selectedDisbursement.disbursedBy}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Notes */}
                {selectedDisbursement.notes && (
                  <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-4 border border-blue-200 dark:border-blue-800">
                    <p className="text-xs font-medium text-blue-900 dark:text-blue-100 mb-2">
                      Notes
                    </p>
                    <p className="text-sm text-blue-800 dark:text-blue-200">
                      {selectedDisbursement.notes}
                    </p>
                  </div>
                )}

                {/* Failure Reason */}
                {selectedDisbursement.status === 'failed' &&
                  selectedDisbursement.failureReason && (
                    <div className="bg-red-50 dark:bg-red-900/20 rounded-lg p-4 border border-red-200 dark:border-red-800">
                      <div className="flex items-start gap-3">
                        <AlertCircle className="w-5 h-5 text-red-600 dark:text-red-400 mt-0.5 shrink-0" />
                        <div>
                          <p className="text-xs font-medium text-red-900 dark:text-red-100 mb-2">
                            Failure Reason
                          </p>
                          <p className="text-sm text-red-800 dark:text-red-200">
                            {selectedDisbursement.failureReason}
                          </p>
                        </div>
                      </div>
                    </div>
                  )}
              </div>
            </div>

            {/* Modal Footer */}
            <div className="flex items-center gap-3 px-6 pb-6 border-t border-gray-200 dark:border-gray-700 pt-4">
              <button
                onClick={() => setShowDetailModal(false)}
                className="button-hover flex-1 px-4 py-2.5 bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300 rounded-lg text-sm font-medium"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Disbursements;