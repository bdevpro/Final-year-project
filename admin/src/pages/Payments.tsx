/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState, useEffect, useCallback } from 'react';
import {
  Search,
  Filter,
  Download,
  Plus,
  DollarSign,
  CheckCircle,
  XCircle,
  Clock,
  TrendingUp,
  Calendar,
  User,
  CreditCard,
  Building2,
  Smartphone,
  FileText,
  Banknote,
  Eye,
  Receipt,
  AlertCircle,
  ArrowUpDown,
  X,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { paymentService } from '../services/api';
import toast from 'react-hot-toast';

interface PaymentDisplay {
  id: string;
  paymentNumber: string;
  loan: {
    loanNumber: string;
    borrowerName: string;
    borrowerPhone: string;
  };
  amount: number;
  paymentMethod: 'cash' | 'bank_transfer' | 'mobile_money' | 'cheque' | 'card';
  paymentDate: string;
  transactionReference?: string;
  status: 'pending' | 'completed' | 'failed' | 'reversed';
  principalPaid: number;
  interestPaid: number;
  penaltyPaid: number;
  receivedBy?: string;
  verifiedBy?: string;
  verificationDate?: string;
  notes?: string;
}

const Payments = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterMethod, setFilterMethod] = useState('all');
  const [selectedPayment, setSelectedPayment] = useState<PaymentDisplay | null>(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [showRecordModal, setShowRecordModal] = useState(false);
  const [loading, setLoading] = useState(true);
  const [payments, setPayments] = useState<PaymentDisplay[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const limit = 10;
  const [stats, setStats] = useState({
    totalPayments: 0,
    totalAmount: 0,
    totalPrincipal: 0,
    totalInterest: 0,
  });
  const [paymentForm, setPaymentForm] = useState({
    loanId: '',
    amount: '',
    paymentMethod: 'cash' as 'cash' | 'bank_transfer' | 'mobile_money' | 'cheque' | 'card',
    paymentDate: new Date().toISOString().split('T')[0],
    transactionReference: '',
    principalPaid: '',
    interestPaid: '',
    penaltyPaid: '',
    receivedBy: '',
    notes: '',
  });

  const fetchPayments = useCallback(async () => {
    try {
      setLoading(true);
      const params: any = {
        page,
        limit,
      };

      if (filterStatus !== 'all') {
        params.status = filterStatus;
      }

      const response = await paymentService.getAll(params);

      const paymentsData = response.data || [];
      const paginationData = response.data || { total: 0, pages: 1 };

      const transformedPayments: PaymentDisplay[] = paymentsData.map((payment: any) => ({
        id: payment.id,
        paymentNumber: payment.transactionReference || `PAY-${payment.id.substring(0, 8).toUpperCase()}`,
        loan: {
          loanNumber: payment.loan?.id ? `LOAN-${payment.loan.id.substring(0, 8).toUpperCase()}` : 'N/A',
          borrowerName: payment.loan?.borrower ? `${payment.loan.borrower.firstName} ${payment.loan.borrower.lastName}` : 'Unknown',
          borrowerPhone: payment.loan?.borrower?.phone || 'N/A',
        },
        amount: payment.amount,
        paymentMethod: payment.paymentMethod as 'cash' | 'bank_transfer' | 'mobile_money' | 'cheque' | 'card',
        paymentDate: payment.paymentDate,
        transactionReference: payment.transactionReference,
        status: payment.status as 'pending' | 'completed' | 'failed' | 'reversed',
        principalPaid: payment.principalPaid,
        interestPaid: payment.interestPaid,
        penaltyPaid: payment.penaltyPaid,
        receivedBy: payment.receiver ? `${payment.receiver.firstName}${payment.receiver.middleName ? ' ' + payment.receiver.middleName : ''} ${payment.receiver.lastName}`.trim() : undefined,
        verifiedBy: payment.verifier ? `${payment.verifier.firstName}${payment.verifier.middleName ? ' ' + payment.verifier.middleName : ''} ${payment.verifier.lastName}`.trim() : undefined,
        verificationDate: payment.verificationDate,
        notes: payment.notes,
      }));

      setPayments(transformedPayments);
      setTotalPages(paginationData.pages);
      setTotal(paginationData.total);
    } catch (error: unknown) {
      console.error('Error fetching payments:', error);
      const errorMessage = error instanceof Error && 'response' in error 
        ? (error as any).response?.data?.message || 'Failed to fetch payments'
        : 'Failed to fetch payments';
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  }, [page, filterStatus]);

  const fetchStats = useCallback(async () => {
    try {
      const response = await paymentService.getStatistics();
      setStats(response.data);
    } catch (error: unknown) {
      console.error('Error fetching stats:', error);
    }
  }, []);

  useEffect(() => {
    fetchPayments();
  }, [fetchPayments]);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  const handleStatusFilterChange = (status: string) => {
    setFilterStatus(status);
    setPage(1);
  };

  const filteredPayments = payments.filter((payment) => {
    const matchesSearch =
      payment.paymentNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      payment.loan.borrowerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      payment.loan.loanNumber.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesStatus = filterStatus === 'all' || payment.status === filterStatus;
    const matchesMethod = filterMethod === 'all' || payment.paymentMethod === filterMethod;

    return matchesSearch && matchesStatus && matchesMethod;
  });

  const statsDisplay = [
    {
      title: 'Total Collected',
      value: `$${stats.totalAmount.toLocaleString()}`,
      change: `${stats.totalPayments} payments`,
      icon: DollarSign,
      color: 'green',
      bgColor: 'bg-green-50 dark:bg-green-900/10',
      iconColor: 'text-green-600 dark:text-green-400',
    },
    {
      title: 'Principal Collected',
      value: `$${stats.totalPrincipal.toLocaleString()}`,
      change: `${((stats.totalPrincipal / stats.totalAmount) * 100 || 0).toFixed(1)}%`,
      icon: TrendingUp,
      color: 'blue',
      bgColor: 'bg-blue-50 dark:bg-blue-900/10',
      iconColor: 'text-blue-600 dark:text-blue-400',
    },
    {
      title: 'Interest Collected',
      value: `$${stats.totalInterest.toLocaleString()}`,
      change: `${((stats.totalInterest / stats.totalAmount) * 100 || 0).toFixed(1)}%`,
      icon: Clock,
      color: 'yellow',
      bgColor: 'bg-yellow-50 dark:bg-yellow-900/10',
      iconColor: 'text-yellow-600 dark:text-yellow-400',
    },
    {
      title: 'Total Payments',
      value: stats.totalPayments.toString(),
      change: `${total || 0} records`,
      icon: Receipt,
      color: 'purple',
      bgColor: 'bg-purple-50 dark:bg-purple-900/10',
      iconColor: 'text-purple-600 dark:text-purple-400',
    },
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending':
        return 'bg-yellow-100 dark:bg-yellow-900/20 text-yellow-800 dark:text-yellow-400';
      case 'completed':
        return 'bg-green-100 dark:bg-green-900/20 text-green-800 dark:text-green-400';
      case 'failed':
        return 'bg-red-100 dark:bg-red-900/20 text-red-800 dark:text-red-400';
      case 'reversed':
        return 'bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-300';
      default:
        return 'bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-300';
    }
  };

  const getMethodIcon = (method: string) => {
    switch (method) {
      case 'bank_transfer':
        return <Building2 className="w-4 h-4" />;
      case 'mobile_money':
        return <Smartphone className="w-4 h-4" />;
      case 'cash':
        return <Banknote className="w-4 h-4" />;
      case 'cheque':
        return <FileText className="w-4 h-4" />;
      case 'card':
        return <CreditCard className="w-4 h-4" />;
      default:
        return <DollarSign className="w-4 h-4" />;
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
      case 'card':
        return 'Card';
      default:
        return method;
    }
  };

  const getMethodColor = (method: string) => {
    switch (method) {
      case 'bank_transfer':
        return 'bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300';
      case 'mobile_money':
        return 'bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-300';
      case 'cash':
        return 'bg-yellow-50 dark:bg-yellow-900/20 text-yellow-700 dark:text-yellow-300';
      case 'cheque':
        return 'bg-purple-50 dark:bg-purple-900/20 text-purple-700 dark:text-purple-300';
      case 'card':
        return 'bg-indigo-50 dark:bg-indigo-900/20 text-indigo-700 dark:text-indigo-300';
      default:
        return 'bg-gray-50 dark:bg-gray-700 text-gray-700 dark:text-gray-300';
    }
  };

  const handleViewDetails = (payment: PaymentDisplay) => {
    setSelectedPayment(payment);
    setShowDetailModal(true);
  };

  const handleRecordPayment = () => {
    setShowRecordModal(true);
  };

  const handleFormChange = (field: string, value: string) => {
    setPaymentForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmitPayment = () => {
    // TODO: Implement API call to record payment
    console.log('Recording payment:', paymentForm);
    // Reset form and close modal
    setPaymentForm({
      loanId: '',
      amount: '',
      paymentMethod: 'cash',
      paymentDate: new Date().toISOString().split('T')[0],
      transactionReference: '',
      principalPaid: '',
      interestPaid: '',
      penaltyPaid: '',
      receivedBy: '',
      notes: '',
    });
    setShowRecordModal(false);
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
              placeholder="Search by payment #, loan #, or borrower name..."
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
                <option value="completed">Completed</option>
                <option value="failed">Failed</option>
                <option value="reversed">Reversed</option>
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
                <option value="card">Card</option>
              </select>
            </div>

            <button className="button-hover px-4 py-2.5 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg text-sm font-medium text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700 flex items-center gap-2">
              <Download className="w-4 h-4" />
              <span className="hidden sm:inline">Export</span>
            </button>

            <button 
              onClick={handleRecordPayment}
              className="button-hover px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium flex items-center gap-2"
            >
              <Plus className="w-4 h-4" />
              <span className="hidden sm:inline">Record Payment</span>
            </button>
          </div>
        </div>
      </div>

      {/* Payments Table */}
      {loading ? (
        <div className="flex justify-center items-center py-20">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      ) : filteredPayments.length === 0 ? (
        <div className="text-center py-20">
          <p className="text-gray-500 dark:text-gray-400">No payments found</p>
        </div>
      ) : (
        <>
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 dark:bg-gray-900/50 border-b border-gray-200 dark:border-gray-700">
                  <tr>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider">
                      Payment Details
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider">
                      Borrower
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider">
                      Amount
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider">
                      Allocation
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider">
                      Method
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider">
                      Date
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
                  {filteredPayments.map((payment) => (
                    <tr
                      key={payment.id}
                      className="hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors"
                    >
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-green-50 dark:bg-green-900/20 rounded-lg flex items-center justify-center">
                            <Receipt className="w-5 h-5 text-green-600 dark:text-green-400" />
                          </div>
                          <div>
                            <div className="text-sm font-semibold text-gray-900 dark:text-white">
                              {payment.paymentNumber}
                            </div>
                            <div className="text-xs text-gray-500 dark:text-gray-400">
                              {payment.loan.loanNumber}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div>
                          <div className="text-sm font-medium text-gray-900 dark:text-white">
                            {payment.loan.borrowerName}
                          </div>
                          <div className="text-xs text-gray-500 dark:text-gray-400">
                            {payment.loan.borrowerPhone}
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-base font-bold text-green-600 dark:text-green-400">
                          ${payment.amount.toLocaleString()}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2 text-xs">
                            <span className="text-gray-500 dark:text-gray-400">Principal:</span>
                            <span className="font-medium text-gray-900 dark:text-white">
                              ${payment.principalPaid.toLocaleString()}
                            </span>
                          </div>
                          <div className="flex items-center gap-2 text-xs">
                            <span className="text-gray-500 dark:text-gray-400">Interest:</span>
                            <span className="font-medium text-gray-900 dark:text-white">
                              ${payment.interestPaid.toLocaleString()}
                            </span>
                          </div>
                          {payment.penaltyPaid > 0 && (
                            <div className="flex items-center gap-2 text-xs">
                              <span className="text-gray-500 dark:text-gray-400">Penalty:</span>
                              <span className="font-medium text-red-600 dark:text-red-400">
                                ${payment.penaltyPaid.toLocaleString()}
                              </span>
                            </div>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${getMethodColor(
                            payment.paymentMethod
                          )}`}
                        >
                          {getMethodIcon(payment.paymentMethod)}
                          <span className="ml-1.5">{getMethodLabel(payment.paymentMethod)}</span>
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center gap-1 text-xs text-gray-600 dark:text-gray-400">
                          <Calendar className="w-3.5 h-3.5" />
                          {new Date(payment.paymentDate).toLocaleDateString()}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${getStatusColor(
                            payment.status
                          )}`}
                        >
                          {payment.status === 'completed' && (
                            <CheckCircle className="w-3 h-3 mr-1" />
                          )}
                          {payment.status === 'pending' && <Clock className="w-3 h-3 mr-1" />}
                          {payment.status === 'failed' && <XCircle className="w-3 h-3 mr-1" />}
                          {payment.status === 'reversed' && <ArrowUpDown className="w-3 h-3 mr-1" />}
                          {payment.status.charAt(0).toUpperCase() + payment.status.slice(1)}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => handleViewDetails(payment)}
                            className="button-hover p-2 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-colors"
                            title="View Details"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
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
      {showDetailModal && selectedPayment && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fadeIn">
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl max-w-3xl w-full max-h-[90vh] overflow-hidden animate-scaleIn">
            {/* Modal Header */}
            <div className="flex items-start justify-between p-6 border-b border-gray-200 dark:border-gray-700">
              <div>
                <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
                  Payment Details
                </h3>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                  {selectedPayment.paymentNumber}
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
                        selectedPayment.status
                      )}`}
                    >
                      {selectedPayment.status === 'completed' && (
                        <CheckCircle className="w-4 h-4 mr-1.5" />
                      )}
                      {selectedPayment.status === 'pending' && (
                        <Clock className="w-4 h-4 mr-1.5" />
                      )}
                      {selectedPayment.status === 'failed' && (
                        <XCircle className="w-4 h-4 mr-1.5" />
                      )}
                      {selectedPayment.status.charAt(0).toUpperCase() +
                        selectedPayment.status.slice(1)}
                    </span>
                  </div>

                  <div className="bg-linear-to-br from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 rounded-xl p-5 border border-green-200 dark:border-green-800">
                    <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">Total Amount</p>
                    <p className="text-2xl font-bold text-green-600 dark:text-green-400">
                      ${selectedPayment.amount.toLocaleString()}
                    </p>
                  </div>
                </div>

                {/* Payment Allocation */}
                <div className="bg-gray-50 dark:bg-gray-900/50 rounded-xl p-5">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 bg-blue-50 dark:bg-blue-900/20 rounded-lg flex items-center justify-center">
                      <ArrowUpDown className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                    </div>
                    <h4 className="text-base font-semibold text-gray-900 dark:text-white">
                      Payment Allocation
                    </h4>
                  </div>
                  <div className="grid grid-cols-3 gap-4">
                    <div className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700">
                      <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">Principal</p>
                      <p className="text-lg font-bold text-gray-900 dark:text-white">
                        ${selectedPayment.principalPaid.toLocaleString()}
                      </p>
                    </div>
                    <div className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700">
                      <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">Interest</p>
                      <p className="text-lg font-bold text-gray-900 dark:text-white">
                        ${selectedPayment.interestPaid.toLocaleString()}
                      </p>
                    </div>
                    <div className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700">
                      <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">Penalty</p>
                      <p
                        className={`text-lg font-bold ${
                          selectedPayment.penaltyPaid > 0
                            ? 'text-red-600 dark:text-red-400'
                            : 'text-gray-900 dark:text-white'
                        }`}
                      >
                        ${selectedPayment.penaltyPaid.toLocaleString()}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Loan & Borrower Info */}
                <div className="bg-gray-50 dark:bg-gray-900/50 rounded-xl p-5">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 bg-purple-50 dark:bg-purple-900/20 rounded-lg flex items-center justify-center">
                      <User className="w-5 h-5 text-purple-600 dark:text-purple-400" />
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
                        {selectedPayment.loan.loanNumber}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">
                        Borrower Name
                      </p>
                      <p className="text-sm font-medium text-gray-900 dark:text-white">
                        {selectedPayment.loan.borrowerName}
                      </p>
                    </div>
                    <div className="col-span-2">
                      <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">Phone</p>
                      <p className="text-sm font-medium text-gray-900 dark:text-white">
                        {selectedPayment.loan.borrowerPhone}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Payment Details */}
                <div className="bg-gray-50 dark:bg-gray-900/50 rounded-xl p-5">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 bg-green-50 dark:bg-green-900/20 rounded-lg flex items-center justify-center">
                      <Receipt className="w-5 h-5 text-green-600 dark:text-green-400" />
                    </div>
                    <h4 className="text-base font-semibold text-gray-900 dark:text-white">
                      Payment Details
                    </h4>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">Method</p>
                      <div className="flex items-center gap-2">
                        {getMethodIcon(selectedPayment.paymentMethod)}
                        <p className="text-sm font-medium text-gray-900 dark:text-white">
                          {getMethodLabel(selectedPayment.paymentMethod)}
                        </p>
                      </div>
                    </div>
                    <div>
                      <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">
                        Payment Date
                      </p>
                      <p className="text-sm font-medium text-gray-900 dark:text-white">
                        {new Date(selectedPayment.paymentDate).toLocaleDateString()}
                      </p>
                    </div>
                    {selectedPayment.transactionReference && (
                      <div className="col-span-2">
                        <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">
                          Transaction Reference
                        </p>
                        <p className="text-sm font-medium text-gray-900 dark:text-white font-mono">
                          {selectedPayment.transactionReference}
                        </p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Processing Info */}
                {(selectedPayment.receivedBy || selectedPayment.verifiedBy) && (
                  <div className="bg-gray-50 dark:bg-gray-900/50 rounded-xl p-5">
                    <div className="flex items-center gap-3 mb-4">
                      <div className="w-10 h-10 bg-indigo-50 dark:bg-indigo-900/20 rounded-lg flex items-center justify-center">
                        <CheckCircle className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                      </div>
                      <h4 className="text-base font-semibold text-gray-900 dark:text-white">
                        Processing Information
                      </h4>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      {selectedPayment.receivedBy && (
                        <div>
                          <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">
                            Received By
                          </p>
                          <p className="text-sm font-medium text-gray-900 dark:text-white">
                            {selectedPayment.receivedBy}
                          </p>
                        </div>
                      )}
                      {selectedPayment.verifiedBy && (
                        <>
                          <div>
                            <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">
                              Verified By
                            </p>
                            <p className="text-sm font-medium text-gray-900 dark:text-white">
                              {selectedPayment.verifiedBy}
                            </p>
                          </div>
                          {selectedPayment.verificationDate && (
                            <div>
                              <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">
                                Verification Date
                              </p>
                              <p className="text-sm font-medium text-gray-900 dark:text-white">
                                {new Date(
                                  selectedPayment.verificationDate
                                ).toLocaleDateString()}
                              </p>
                            </div>
                          )}
                        </>
                      )}
                    </div>
                  </div>
                )}

                {/* Notes */}
                {selectedPayment.notes && (
                  <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-4 border border-blue-200 dark:border-blue-800">
                    <div className="flex items-start gap-3">
                      <AlertCircle className="w-5 h-5 text-blue-600 dark:text-blue-400 mt-0.5 shrink-0" />
                      <div>
                        <p className="text-xs font-medium text-blue-900 dark:text-blue-100 mb-1">
                          Notes
                        </p>
                        <p className="text-sm text-blue-800 dark:text-blue-200">
                          {selectedPayment.notes}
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
              <button className="button-hover flex-1 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium flex items-center justify-center gap-2">
                <Receipt className="w-4 h-4" />
                Generate Receipt
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Record Payment Modal */}
      {showRecordModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fadeIn">
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl max-w-3xl w-full max-h-[90vh] overflow-hidden animate-scaleIn">
            {/* Modal Header */}
            <div className="flex items-start justify-between p-6 border-b border-gray-200 dark:border-gray-700">
              <div>
                <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
                  Record Payment
                </h3>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                  Record a new loan repayment from borrower
                </p>
              </div>
              <button
                onClick={() => setShowRecordModal(false)}
                className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
              >
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 overflow-y-auto max-h-[calc(90vh-180px)]">
              <div className="space-y-6">
                {/* Loan Selection */}
                <div className="bg-gray-50 dark:bg-gray-900/50 rounded-xl p-5">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 bg-blue-50 dark:bg-blue-900/20 rounded-lg flex items-center justify-center">
                      <FileText className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                    </div>
                    <h4 className="text-base font-semibold text-gray-900 dark:text-white">
                      Loan Information
                    </h4>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Select Loan <span className="text-red-500">*</span>
                    </label>
                    <select
                      value={paymentForm.loanId}
                      onChange={(e) => handleFormChange('loanId', e.target.value)}
                      className="w-full px-4 py-2.5 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="">Select a loan...</option>
                      <option value="1">LN-2025-0001 - John Doe</option>
                      <option value="2">LN-2025-0002 - Jane Smith</option>
                      <option value="3">LN-2024-0089 - Michael Johnson</option>
                      <option value="4">LN-2024-0095 - Sarah Williams</option>
                      <option value="5">LN-2024-0078 - Robert Brown</option>
                    </select>
                  </div>
                </div>

                {/* Payment Details */}
                <div className="bg-gray-50 dark:bg-gray-900/50 rounded-xl p-5">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 bg-green-50 dark:bg-green-900/20 rounded-lg flex items-center justify-center">
                      <DollarSign className="w-5 h-5 text-green-600 dark:text-green-400" />
                    </div>
                    <h4 className="text-base font-semibold text-gray-900 dark:text-white">
                      Payment Details
                    </h4>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Payment Amount <span className="text-red-500">*</span>
                      </label>
                      <div className="relative">
                        <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <input
                          type="number"
                          value={paymentForm.amount}
                          onChange={(e) => handleFormChange('amount', e.target.value)}
                          placeholder="0.00"
                          className="w-full pl-10 pr-4 py-2.5 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Payment Method <span className="text-red-500">*</span>
                      </label>
                      <select
                        value={paymentForm.paymentMethod}
                        onChange={(e) => handleFormChange('paymentMethod', e.target.value)}
                        className="w-full px-4 py-2.5 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                      >
                        <option value="cash">Cash</option>
                        <option value="bank_transfer">Bank Transfer</option>
                        <option value="mobile_money">Mobile Money</option>
                        <option value="cheque">Cheque</option>
                        <option value="card">Card</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Payment Date <span className="text-red-500">*</span>
                      </label>
                      <div className="relative">
                        <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <input
                          type="date"
                          value={paymentForm.paymentDate}
                          onChange={(e) => handleFormChange('paymentDate', e.target.value)}
                          className="w-full pl-10 pr-4 py-2.5 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Transaction Reference
                      </label>
                      <input
                        type="text"
                        value={paymentForm.transactionReference}
                        onChange={(e) => handleFormChange('transactionReference', e.target.value)}
                        placeholder="BT20250110001"
                        className="w-full px-4 py-2.5 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                  </div>
                </div>

                {/* Payment Allocation */}
                <div className="bg-gray-50 dark:bg-gray-900/50 rounded-xl p-5">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 bg-purple-50 dark:bg-purple-900/20 rounded-lg flex items-center justify-center">
                      <ArrowUpDown className="w-5 h-5 text-purple-600 dark:text-purple-400" />
                    </div>
                    <h4 className="text-base font-semibold text-gray-900 dark:text-white">
                      Payment Allocation
                    </h4>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Principal Amount
                      </label>
                      <div className="relative">
                        <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <input
                          type="number"
                          value={paymentForm.principalPaid}
                          onChange={(e) => handleFormChange('principalPaid', e.target.value)}
                          placeholder="0.00"
                          className="w-full pl-10 pr-4 py-2.5 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Interest Amount
                      </label>
                      <div className="relative">
                        <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <input
                          type="number"
                          value={paymentForm.interestPaid}
                          onChange={(e) => handleFormChange('interestPaid', e.target.value)}
                          placeholder="0.00"
                          className="w-full pl-10 pr-4 py-2.5 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Penalty Amount
                      </label>
                      <div className="relative">
                        <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <input
                          type="number"
                          value={paymentForm.penaltyPaid}
                          onChange={(e) => handleFormChange('penaltyPaid', e.target.value)}
                          placeholder="0.00"
                          className="w-full pl-10 pr-4 py-2.5 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="mt-3 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
                    <div className="flex items-start gap-2">
                      <AlertCircle className="w-4 h-4 text-blue-600 dark:text-blue-400 mt-0.5 shrink-0" />
                      <p className="text-xs text-blue-800 dark:text-blue-200">
                        The sum of principal, interest, and penalty should equal the total payment amount. Leave blank for automatic allocation.
                      </p>
                    </div>
                  </div>
                </div>

                {/* Additional Information */}
                <div className="bg-gray-50 dark:bg-gray-900/50 rounded-xl p-5">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 bg-indigo-50 dark:bg-indigo-900/20 rounded-lg flex items-center justify-center">
                      <User className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                    </div>
                    <h4 className="text-base font-semibold text-gray-900 dark:text-white">
                      Additional Information
                    </h4>
                  </div>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Received By
                      </label>
                      <input
                        type="text"
                        value={paymentForm.receivedBy}
                        onChange={(e) => handleFormChange('receivedBy', e.target.value)}
                        placeholder="Staff name"
                        className="w-full px-4 py-2.5 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Notes
                      </label>
                      <textarea
                        value={paymentForm.notes}
                        onChange={(e) => handleFormChange('notes', e.target.value)}
                        placeholder="Add any additional notes about this payment..."
                        rows={3}
                        className="w-full px-4 py-2.5 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="flex items-center gap-3 px-6 pb-6 border-t border-gray-200 dark:border-gray-700 pt-4">
              <button
                onClick={() => setShowRecordModal(false)}
                className="button-hover flex-1 px-4 py-2.5 bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300 rounded-lg text-sm font-medium"
              >
                Cancel
              </button>
              <button 
                onClick={handleSubmitPayment}
                className="button-hover flex-1 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium flex items-center justify-center gap-2"
              >
                <CheckCircle className="w-4 h-4" />
                Record Payment
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Payments;