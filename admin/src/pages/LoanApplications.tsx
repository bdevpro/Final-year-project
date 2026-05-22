/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState, useEffect, useCallback } from 'react';
import {
  Search,
  Filter,
  Download,
  FileText,
  CheckCircle,
  XCircle,
  Clock,
  DollarSign,
  Calendar,
  User,
  CreditCard,
  AlertCircle,
  Eye,
  Check,
  X,
  MessageSquare,
  Loader,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { loanApplicationService } from '../services/api';
import toast from 'react-hot-toast';

interface LoanApplication {
  id: string;
  applicationNumber?: string;
  borrower: {
    id: string;
    name?: string;
    firstName?: string;
    lastName?: string;
    email?: string;
    phone: string;
    creditScore?: number;
    nationalId?: string;
    riskScore?: number;
  };
  loanProduct: {
    id: string;
    name: string;
    interestRate: number;
    interestType: 'flat' | 'reducing';
    minAmount?: number;
    maxAmount?: number;
  };
  requestedAmount: number;
  tenure: number; // months
  purpose: string;
  status: 'draft' | 'submitted' | 'approved' | 'rejected';
  appliedDate?: string;
  createdAt?: string;
  reviewedBy?: string;
  reviewer?: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
  };
  reviewedAt?: string;
  reviewNotes?: string;
  monthlyPayment?: number;
  totalInterest?: number;
  totalRepayment?: number;
}

// Helper functions to calculate loan amounts (outside component to avoid re-renders)
const calculateMonthlyPayment = (
  principal: number,
  annualRate: number,
  tenure: number,
  interestType: string
): number => {
  if (interestType === 'flat') {
    const totalInterest = (principal * annualRate * tenure) / (12 * 100);
    return (principal + totalInterest) / tenure;
  } else {
    // Reducing balance
    const monthlyRate = annualRate / (12 * 100);
    if (monthlyRate === 0) return principal / tenure;
    return (
      (principal * monthlyRate * Math.pow(1 + monthlyRate, tenure)) /
      (Math.pow(1 + monthlyRate, tenure) - 1)
    );
  }
};

const calculateTotalInterest = (
  principal: number,
  annualRate: number,
  tenure: number,
  interestType: string
): number => {
  if (interestType === 'flat') {
    return (principal * annualRate * tenure) / (12 * 100);
  } else {
    const monthlyPayment = calculateMonthlyPayment(principal, annualRate, tenure, interestType);
    return monthlyPayment * tenure - principal;
  }
};

const calculateTotalRepayment = (
  principal: number,
  annualRate: number,
  tenure: number,
  interestType: string
): number => {
  const interest = calculateTotalInterest(principal, annualRate, tenure, interestType);
  return principal + interest;
};

const LoanApplications = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [selectedApplication, setSelectedApplication] = useState<LoanApplication | null>(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [reviewAction, setReviewAction] = useState<'approve' | 'reject' | null>(null);
  const [reviewNotes, setReviewNotes] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [applications, setApplications] = useState<LoanApplication[]>([]);
  const [stats, setStats] = useState({
    total: 0,
    draft: 0,
    submitted: 0,
    approved: 0,
    rejected: 0,
  });
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    pages: 0,
  });

  const fetchApplications = useCallback(async () => {
    try {
      setIsLoading(true);
      const response = await loanApplicationService.getAll({
        page: pagination.page,
        limit: pagination.limit,
        status: filterStatus !== 'all' ? filterStatus : undefined,
      });
      
      const responseData = response.data as any;
      const formattedApplications = responseData.applications.map((app: any) => ({
        id: app.id,
        applicationNumber: `LA-${new Date(app.createdAt).getFullYear()}-${String(app.id).slice(0, 4).toUpperCase()}`,
        borrower: {
          id: app.borrower?.id || '',
          name: app.borrower ? `${app.borrower.firstName} ${app.borrower.lastName}` : 'N/A',
          firstName: app.borrower?.firstName,
          lastName: app.borrower?.lastName,
          email: app.borrower?.email || 'N/A',
          phone: app.borrower?.phone || 'N/A',
          creditScore: app.borrower?.riskScore || 0,
          nationalId: app.borrower?.nationalId,
          riskScore: app.borrower?.riskScore,
        },
        loanProduct: {
          id: app.loanProduct?.id || '',
          name: app.loanProduct?.name || 'N/A',
          interestRate: app.loanProduct?.interestRate || 0,
          interestType: app.loanProduct?.interestType || 'flat',
          minAmount: app.loanProduct?.minAmount,
          maxAmount: app.loanProduct?.maxAmount,
        },
        requestedAmount: Number(app.requestedAmount),
        tenure: app.tenure,
        purpose: app.purpose || 'N/A',
        status: app.status,
        appliedDate: app.createdAt,
        createdAt: app.createdAt,
        reviewedBy: app.reviewedBy,
        reviewer: app.reviewer ? {
          id: app.reviewer.id,
          firstName: app.reviewer.firstName,
          lastName: app.reviewer.lastName,
          email: app.reviewer.email,
        } : undefined,
        reviewedAt: app.reviewedAt,
        reviewNotes: app.reviewNotes,
        // Calculate repayment details
        monthlyPayment: calculateMonthlyPayment(
          Number(app.requestedAmount),
          app.loanProduct?.interestRate || 0,
          app.tenure,
          app.loanProduct?.interestType || 'flat'
        ),
        totalInterest: calculateTotalInterest(
          Number(app.requestedAmount),
          app.loanProduct?.interestRate || 0,
          app.tenure,
          app.loanProduct?.interestType || 'flat'
        ),
        totalRepayment: calculateTotalRepayment(
          Number(app.requestedAmount),
          app.loanProduct?.interestRate || 0,
          app.tenure,
          app.loanProduct?.interestType || 'flat'
        ),
      }));
      
      setApplications(formattedApplications);
      setPagination({
        page: responseData.pagination.page,
        limit: responseData.pagination.limit,
        total: responseData.pagination.total,
        pages: responseData.pagination.pages,
      });
    } catch (error: any) {
      console.error('Error fetching applications:', error);
      toast.error(error.response?.data?.message || 'Failed to fetch loan applications');
    } finally {
      setIsLoading(false);
    }
  }, [pagination.page, pagination.limit, filterStatus]);

  const fetchStats = async () => {
    try {
      const response = await loanApplicationService.getStats();
      setStats(response.data);
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  // Fetch applications and stats on component mount and when page/filter changes
  useEffect(() => {
    fetchApplications();
  }, [fetchApplications]);

  useEffect(() => {
    fetchStats();
  }, []);

  const statsCards = [
    {
      title: 'Total Applications',
      value: stats.total.toString(),
      change: '+8%',
      icon: FileText,
      color: 'blue',
      bgColor: 'bg-blue-50 dark:bg-blue-900/10',
      iconColor: 'text-blue-600 dark:text-blue-400',
    },
    {
      title: 'Pending Review',
      value: stats.submitted.toString(),
      change: `${stats.submitted}`,
      icon: Clock,
      color: 'orange',
      bgColor: 'bg-orange-50 dark:bg-orange-900/10',
      iconColor: 'text-orange-600 dark:text-orange-400',
    },
    {
      title: 'Approved',
      value: stats.approved.toString(),
      change: `${stats.approved}`,
      icon: CheckCircle,
      color: 'green',
      bgColor: 'bg-green-50 dark:bg-green-900/10',
      iconColor: 'text-green-600 dark:text-green-400',
    },
    {
      title: 'Rejected',
      value: stats.rejected.toString(),
      change: `${stats.rejected}`,
      icon: XCircle,
      color: 'red',
      bgColor: 'bg-red-50 dark:bg-red-900/10',
      iconColor: 'text-red-600 dark:text-red-400',
    },
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'draft':
        return 'bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-300';
      case 'submitted':
        return 'bg-blue-100 dark:bg-blue-900/20 text-blue-800 dark:text-blue-400';
      case 'approved':
        return 'bg-green-100 dark:bg-green-900/20 text-green-800 dark:text-green-400';
      case 'rejected':
        return 'bg-red-100 dark:bg-red-900/20 text-red-800 dark:text-red-400';
      default:
        return 'bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-300';
    }
  };

  const getCreditScoreColor = (score: number) => {
    if (score >= 750) return 'text-green-600 dark:text-green-400';
    if (score >= 650) return 'text-blue-600 dark:text-blue-400';
    if (score >= 550) return 'text-orange-600 dark:text-orange-400';
    return 'text-red-600 dark:text-red-400';
  };

  // Filter only by search (status filter is handled by backend)
  const filteredApplications = applications.filter((app) => {
    if (!searchQuery) return true;
    
    const applicationNumber = app.applicationNumber || '';
    const borrowerName = app.borrower.name || '';
    const borrowerEmail = app.borrower.email || '';
    
    return (
      applicationNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      borrowerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      borrowerEmail.toLowerCase().includes(searchQuery.toLowerCase())
    );
  });

  const handlePageChange = (newPage: number) => {
    setPagination((prev) => ({ ...prev, page: newPage }));
  };

  const handleFilterChange = (status: string) => {
    setFilterStatus(status);
    setPagination((prev) => ({ ...prev, page: 1 })); // Reset to first page
  };

  const handleViewDetails = (app: LoanApplication) => {
    setSelectedApplication(app);
    setShowDetailModal(true);
  };

  const handleReviewClick = (app: LoanApplication, action: 'approve' | 'reject') => {
    setSelectedApplication(app);
    setReviewAction(action);
    setReviewNotes('');
    setShowReviewModal(true);
  };

  const handleReviewSubmit = async () => {
    if (!selectedApplication || !reviewAction) return;

    setIsProcessing(true);

    try {
      await loanApplicationService.review(selectedApplication.id, {
        action: reviewAction,
        notes: reviewNotes,
      });

      toast.success(
        `Application ${reviewAction === 'approve' ? 'approved' : 'rejected'} successfully!`
      );

      setShowReviewModal(false);
      setSelectedApplication(null);
      setReviewAction(null);
      setReviewNotes('');

      // Refresh applications list and stats
      await fetchApplications();
      await fetchStats();
    } catch (error: any) {
      console.error('Error reviewing application:', error);
      toast.error(
        error.response?.data?.message || 'Failed to process review. Please try again.'
      );
    } finally {
      setIsProcessing(false);
    }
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

        .icon-spin-hover {
          transition: transform 0.3s ease;
        }

        .icon-spin-hover:hover {
          transform: rotate(90deg);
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
                      {isLoading ? (
                        <Loader className="w-6 h-6 animate-spin" />
                      ) : (
                        stat.value
                      )}
                    </p>
                    {!isLoading && (
                      <span className="text-xs font-medium text-green-600 dark:text-green-400">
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
              placeholder="Search by application number, borrower name, or email..."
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
                <option value="draft">Draft</option>
                <option value="submitted">Submitted</option>
                <option value="approved">Approved</option>
                <option value="rejected">Rejected</option>
              </select>
            </div>

            <button className="button-hover px-4 py-2.5 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg text-sm font-medium text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700 flex items-center gap-2">
              <Download className="w-4 h-4" />
              <span className="hidden sm:inline">Export</span>
            </button>
          </div>
        </div>
      </div>

      {/* Applications Table */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <div className="text-center">
              <Loader className="w-10 h-10 text-blue-600 dark:text-blue-400 animate-spin mx-auto mb-4" />
              <p className="text-sm text-gray-600 dark:text-gray-400">Loading applications...</p>
            </div>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 dark:bg-gray-900/50 border-b border-gray-200 dark:border-gray-700">
                  <tr>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider">
                      Application
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider">
                      Borrower
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider">
                      Loan Product
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider">
                      Amount
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider">
                      Tenure
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider">
                      Applied
                    </th>
                    <th className="px-6 py-4 text-right text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                  {filteredApplications.map((app) => (
                    <tr
                      key={app.id}
                      className="hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors"
                    >
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-blue-50 dark:bg-blue-900/20 rounded-lg flex items-center justify-center">
                            <FileText className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                          </div>
                          <div>
                            <div className="text-sm font-semibold text-gray-900 dark:text-white">
                              {app.applicationNumber}
                            </div>
                            <div className="text-xs text-gray-500 dark:text-gray-400">
                              {app.purpose.substring(0, 25)}...
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div>
                          <div className="text-sm font-medium text-gray-900 dark:text-white">
                            {app.borrower.name}
                          </div>
                          {app.borrower.creditScore && app.borrower.creditScore > 0 && (
                            <div className="flex items-center gap-1 mt-1">
                              <span className="text-xs text-gray-500 dark:text-gray-400">
                                Score:
                              </span>
                              <span className={`text-xs font-bold ${getCreditScoreColor(app.borrower.creditScore)}`}>
                                {app.borrower.creditScore}
                              </span>
                            </div>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div>
                          <div className="text-sm font-medium text-gray-900 dark:text-white">
                            {app.loanProduct.name}
                          </div>
                          <div className="text-xs text-gray-500 dark:text-gray-400">
                            {app.loanProduct.interestRate}% {app.loanProduct.interestType}
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="text-sm font-semibold text-gray-900 dark:text-white">
                          ${app.requestedAmount.toLocaleString()}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="text-sm text-gray-900 dark:text-white">
                          {app.tenure} months
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${getStatusColor(
                            app.status
                          )}`}
                        >
                          {app.status === 'submitted' && <Clock className="w-3 h-3 mr-1" />}
                          {app.status === 'approved' && <CheckCircle className="w-3 h-3 mr-1" />}
                          {app.status === 'rejected' && <XCircle className="w-3 h-3 mr-1" />}
                          {app.status.charAt(0).toUpperCase() + app.status.slice(1)}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center gap-1 text-xs text-gray-500 dark:text-gray-400">
                          <Calendar className="w-3.5 h-3.5" />
                          {app.appliedDate ? new Date(app.appliedDate).toLocaleDateString() : 'N/A'}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => handleViewDetails(app)}
                            className="button-hover p-2 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-colors"
                            title="View Details"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          {app.status === 'submitted' && (
                            <>
                              <button
                                onClick={() => handleReviewClick(app, 'approve')}
                                className="button-hover p-2 text-green-600 hover:bg-green-50 dark:hover:bg-green-900/20 rounded-lg transition-colors"
                                title="Approve"
                              >
                                <Check className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => handleReviewClick(app, 'reject')}
                                className="button-hover p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                                title="Reject"
                              >
                                <X className="w-4 h-4" />
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Empty State */}
            {filteredApplications.length === 0 && (
              <div className="text-center py-12">
                <FileText className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                  No applications found
                </h3>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  Try adjusting your search or filter to find what you're looking for.
                </p>
              </div>
            )}

            {/* Pagination */}
            {!isLoading && pagination.pages > 1 && (
              <div className="px-6 py-4 border-t border-gray-200 dark:border-gray-700">
                <div className="flex items-center justify-between">
                  <div className="text-sm text-gray-600 dark:text-gray-400">
                    Showing{' '}
                    <span className="font-medium text-gray-900 dark:text-white">
                      {(pagination.page - 1) * pagination.limit + 1}
                    </span>{' '}
                    to{' '}
                    <span className="font-medium text-gray-900 dark:text-white">
                      {Math.min(pagination.page * pagination.limit, pagination.total)}
                    </span>{' '}
                    of{' '}
                    <span className="font-medium text-gray-900 dark:text-white">
                      {pagination.total}
                    </span>{' '}
                    results
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handlePageChange(pagination.page - 1)}
                      disabled={pagination.page === 1}
                      className="px-3 py-1.5 text-sm font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center gap-1"
                    >
                      <ChevronLeft className="w-4 h-4" />
                      Previous
                    </button>
                    <div className="flex items-center gap-1">
                      {Array.from({ length: Math.min(pagination.pages, 5) }, (_, i) => {
                        let pageNum;
                        if (pagination.pages <= 5) {
                          pageNum = i + 1;
                        } else if (pagination.page <= 3) {
                          pageNum = i + 1;
                        } else if (pagination.page >= pagination.pages - 2) {
                          pageNum = pagination.pages - 4 + i;
                        } else {
                          pageNum = pagination.page - 2 + i;
                        }
                        return (
                          <button
                            key={pageNum}
                            onClick={() => handlePageChange(pageNum)}
                            className={`px-3 py-1.5 text-sm font-medium rounded-lg transition-colors ${
                              pagination.page === pageNum
                                ? 'bg-blue-600 text-white'
                                : 'text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700'
                            }`}
                          >
                            {pageNum}
                          </button>
                        );
                      })}
                    </div>
                    <button
                      onClick={() => handlePageChange(pagination.page + 1)}
                      disabled={pagination.page === pagination.pages}
                      className="px-3 py-1.5 text-sm font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center gap-1"
                    >
                      Next
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* Detail Modal */}
      {showDetailModal && selectedApplication && (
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
                  Application Details
                </h3>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                  {selectedApplication.applicationNumber}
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
                {/* Status Badge */}
                <div className="flex items-center justify-between">
                  <span
                    className={`inline-flex items-center px-3 py-1.5 rounded-full text-sm font-medium ${getStatusColor(
                      selectedApplication.status
                    )}`}
                  >
                    {selectedApplication.status === 'submitted' && <Clock className="w-4 h-4 mr-1.5" />}
                    {selectedApplication.status === 'approved' && <CheckCircle className="w-4 h-4 mr-1.5" />}
                    {selectedApplication.status === 'rejected' && <XCircle className="w-4 h-4 mr-1.5" />}
                    {selectedApplication.status.charAt(0).toUpperCase() + selectedApplication.status.slice(1)}
                  </span>
                    <div className="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400">
                      <Calendar className="w-4 h-4" />
                      Applied: {selectedApplication.appliedDate ? new Date(selectedApplication.appliedDate).toLocaleDateString() : 'N/A'}
                    </div>
                  </div>
    
                    {/* Borrower Details */}
                    <div className="bg-gray-50 dark:bg-gray-900/50 rounded-xl p-5">
                      <div className="flex items-center gap-3 mb-4">
                        <div className="w-10 h-10 bg-blue-50 dark:bg-blue-900/20 rounded-lg flex items-center justify-center">
                          <User className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                        </div>
                        <h4 className="text-base font-semibold text-gray-900 dark:text-white">
                          Borrower Details
                        </h4>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">Name</p>
                      <p className="text-sm font-medium text-gray-900 dark:text-white">
                        {selectedApplication.borrower.name}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">Credit Score</p>
                      {selectedApplication.borrower.creditScore && selectedApplication.borrower.creditScore > 0 ? (
                        <p className={`text-sm font-bold ${getCreditScoreColor(selectedApplication.borrower.creditScore)}`}>
                          {selectedApplication.borrower.creditScore}
                        </p>
                      ) : (
                        <p className="text-sm text-gray-500 dark:text-gray-400">N/A</p>
                      )}
                    </div>
                    <div>
                      <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">Email</p>
                      <p className="text-sm font-medium text-gray-900 dark:text-white">
                        {selectedApplication.borrower.email}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">Phone</p>
                      <p className="text-sm font-medium text-gray-900 dark:text-white">
                        {selectedApplication.borrower.phone}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Loan Details */}
                <div className="bg-gray-50 dark:bg-gray-900/50 rounded-xl p-5">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 bg-green-50 dark:bg-green-900/20 rounded-lg flex items-center justify-center">
                      <DollarSign className="w-5 h-5 text-green-600 dark:text-green-400" />
                    </div>
                    <h4 className="text-base font-semibold text-gray-900 dark:text-white">
                      Loan Details
                    </h4>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">Product</p>
                      <p className="text-sm font-medium text-gray-900 dark:text-white">
                        {selectedApplication.loanProduct.name}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">Interest Rate</p>
                      <p className="text-sm font-medium text-gray-900 dark:text-white">
                        {selectedApplication.loanProduct.interestRate}% ({selectedApplication.loanProduct.interestType})
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">Requested Amount</p>
                      <p className="text-sm font-bold text-gray-900 dark:text-white">
                        ${selectedApplication.requestedAmount.toLocaleString()}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">Tenure</p>
                      <p className="text-sm font-medium text-gray-900 dark:text-white">
                        {selectedApplication.tenure} months
                      </p>
                    </div>
                    <div className="col-span-2">
                      <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">Purpose</p>
                      <p className="text-sm font-medium text-gray-900 dark:text-white">
                        {selectedApplication.purpose}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Repayment Summary */}
                <div className="bg-linear-to-br from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 rounded-xl p-5 border border-blue-200 dark:border-blue-800">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900/30 rounded-lg flex items-center justify-center">
                      <CreditCard className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                    </div>
                    <h4 className="text-base font-semibold text-gray-900 dark:text-white">
                      Repayment Summary
                    </h4>
                  </div>
                  <div className="grid grid-cols-3 gap-4">
                    <div>
                      <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">Monthly Payment</p>
                      <p className="text-lg font-bold text-blue-600 dark:text-blue-400">
                        ${selectedApplication.monthlyPayment ? selectedApplication.monthlyPayment.toLocaleString() : '0'}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">Total Interest</p>
                      <p className="text-lg font-bold text-gray-900 dark:text-white">
                        ${selectedApplication.totalInterest ? selectedApplication.totalInterest.toLocaleString() : '0'}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">Total Repayment</p>
                      <p className="text-lg font-bold text-gray-900 dark:text-white">
                        ${selectedApplication.totalRepayment ? selectedApplication.totalRepayment.toLocaleString() : '0'}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Review Information (if reviewed) */}
                {selectedApplication.reviewedBy && (
                  <div className="bg-gray-50 dark:bg-gray-900/50 rounded-xl p-5">
                    <div className="flex items-center gap-3 mb-4">
                      <div className="w-10 h-10 bg-purple-50 dark:bg-purple-900/20 rounded-lg flex items-center justify-center">
                        <MessageSquare className="w-5 h-5 text-purple-600 dark:text-purple-400" />
                      </div>
                      <h4 className="text-base font-semibold text-gray-900 dark:text-white">
                        Review Information
                      </h4>
                    </div>
                    <div className="space-y-3">
                      <div>
                        <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">Reviewed By</p>
                        <p className="text-sm font-medium text-gray-900 dark:text-white">
                          {selectedApplication.reviewer 
                            ? `${selectedApplication.reviewer.firstName} ${selectedApplication.reviewer.lastName}`
                            : 'N/A'
                          }
                        </p>
                        {selectedApplication.reviewer?.email && (
                          <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                            {selectedApplication.reviewer.email}
                          </p>
                        )}
                      </div>
                      <div>
                        <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">Reviewed At</p>
                        <p className="text-sm font-medium text-gray-900 dark:text-white">
                          {selectedApplication.reviewedAt && new Date(selectedApplication.reviewedAt).toLocaleString()}
                        </p>
                      </div>
                      {selectedApplication.reviewNotes && (
                        <div>
                          <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">Notes</p>
                          <p className="text-sm text-gray-900 dark:text-white bg-white dark:bg-gray-800 p-3 rounded-lg">
                            {selectedApplication.reviewNotes}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Modal Footer */}
            <div className="flex items-center gap-3 px-6 pb-6 border-t border-gray-200 dark:border-gray-700 pt-4">
              {selectedApplication.status === 'submitted' ? (
                <>
                  <button
                    onClick={() => {
                      setShowDetailModal(false);
                      handleReviewClick(selectedApplication, 'reject');
                    }}
                    className="button-hover flex-1 px-4 py-2.5 border border-red-300 dark:border-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 text-red-700 dark:text-red-400 rounded-lg text-sm font-medium flex items-center justify-center gap-2"
                  >
                    <X className="w-4 h-4" />
                    Reject
                  </button>
                  <button
                    onClick={() => {
                      setShowDetailModal(false);
                      handleReviewClick(selectedApplication, 'approve');
                    }}
                    className="button-hover flex-1 px-4 py-2.5 bg-green-600 hover:bg-green-700 text-white rounded-lg text-sm font-medium flex items-center justify-center gap-2"
                  >
                    <Check className="w-4 h-4" />
                    Approve
                  </button>
                </>
              ) : (
                <button
                  onClick={() => setShowDetailModal(false)}
                  className="button-hover w-full px-4 py-2.5 bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300 rounded-lg text-sm font-medium"
                >
                  Close
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Review Modal */}
      {showReviewModal && selectedApplication && reviewAction && (
        <div 
          className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fadeIn"
          onClick={() => setShowReviewModal(false)}
        >
          <div 
            className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl max-w-lg w-full animate-scaleIn"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-start justify-between p-6 border-b border-gray-200 dark:border-gray-700">
              <div className="flex items-center gap-3">
                <div
                  className={`w-12 h-12 ${
                    reviewAction === 'approve'
                      ? 'bg-green-50 dark:bg-green-900/20'
                      : 'bg-red-50 dark:bg-red-900/20'
                  } rounded-full flex items-center justify-center`}
                >
                  {reviewAction === 'approve' ? (
                    <CheckCircle className="w-6 h-6 text-green-600 dark:text-green-400" />
                  ) : (
                    <XCircle className="w-6 h-6 text-red-600 dark:text-red-400" />
                  )}
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                    {reviewAction === 'approve' ? 'Approve' : 'Reject'} Application
                  </h3>
                  <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                    {selectedApplication.applicationNumber}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowReviewModal(false)}
                disabled={isProcessing}
                className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6">
              <div className="bg-gray-50 dark:bg-gray-900/50 rounded-xl p-4 mb-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-600 dark:text-gray-400">Borrower:</span>
                    <span className="font-semibold text-gray-900 dark:text-white">
                      {selectedApplication.borrower.name}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-600 dark:text-gray-400">Amount:</span>
                    <span className="font-semibold text-gray-900 dark:text-white">
                      ${selectedApplication.requestedAmount.toLocaleString()}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-600 dark:text-gray-400">Tenure:</span>
                    <span className="font-semibold text-gray-900 dark:text-white">
                      {selectedApplication.tenure} months
                    </span>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Review Notes
                  <span className="text-gray-400 text-xs ml-1">(Optional)</span>
                </label>
                <textarea
                  value={reviewNotes}
                  onChange={(e) => setReviewNotes(e.target.value)}
                  rows={4}
                  placeholder={`Add notes about why you ${reviewAction === 'approve' ? 'approved' : 'rejected'} this application...`}
                  className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg text-sm text-gray-900 dark:text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                  disabled={isProcessing}
                />
              </div>

              {reviewAction === 'reject' && (
                <div className="mt-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4">
                  <div className="flex gap-3">
                    <AlertCircle className="w-5 h-5 text-red-600 dark:text-red-400 shrink-0 mt-0.5" />
                    <div>
                      <p className="text-sm font-medium text-red-900 dark:text-red-100">
                        This will reject the loan application
                      </p>
                      <p className="text-xs text-red-700 dark:text-red-300 mt-1">
                        The borrower will be notified of the rejection. This action can be reviewed later.
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Modal Actions */}
            <div className="flex items-center gap-3 px-6 pb-6">
              <button
                onClick={() => setShowReviewModal(false)}
                disabled={isProcessing}
                className="button-hover flex-1 px-4 py-2.5 border border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleReviewSubmit}
                disabled={isProcessing}
                className={`button-hover flex-1 px-4 py-2.5 ${
                  reviewAction === 'approve'
                    ? 'bg-green-600 hover:bg-green-700'
                    : 'bg-red-600 hover:bg-red-700'
                } text-white rounded-lg text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 transition-colors`}
              >
                {isProcessing ? (
                  <>
                    <Loader className="w-4 h-4 animate-spin" />
                    Processing...
                  </>
                ) : (
                  <>
                    {reviewAction === 'approve' ? (
                      <Check className="w-4 h-4" />
                    ) : (
                      <X className="w-4 h-4" />
                    )}
                    {reviewAction === 'approve' ? 'Approve' : 'Reject'} Application
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default LoanApplications;
