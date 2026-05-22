import { X, Mail, Phone, MapPin, TrendingUp, FileText, Edit, Trash2, Plus } from 'lucide-react';
import type { Borrower } from '../../types';

interface BorrowerModalProps {
  borrower: Borrower;
  onClose: () => void;
  onEdit: (id: string) => void;
  onDelete: (borrower: Borrower) => void;
  onViewLoans: (id: string) => void;
  onCreateLoan: (id: string) => void;
}

const BorrowerModal = ({ borrower, onClose, onEdit, onDelete, onViewLoans, onCreateLoan }: BorrowerModalProps) => {
  const fullName = borrower.middleName
    ? `${borrower.firstName || ''} ${borrower.middleName} ${borrower.lastName || ''}`
    : `${borrower.firstName || ''} ${borrower.lastName || ''}`;

  const firstName = borrower.firstName || 'U';
  const middleName = borrower.middleName || '';
  const lastName = borrower.lastName || 'N';
  
  const initials = borrower.middleName
    ? `${firstName[0]}${middleName[0]}${lastName[0]}`
    : `${firstName[0]}${lastName[0]}`;

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'active':
        return 'bg-green-100 text-green-700 dark:bg-green-900/20 dark:text-green-400';
      case 'defaulted':
        return 'bg-red-100 text-red-700 dark:bg-red-900/20 dark:text-red-400';
      case 'blacklisted':
        return 'bg-gray-100 text-gray-700 dark:bg-gray-900/20 dark:text-gray-400';
      default:
        return 'bg-gray-100 text-gray-700 dark:bg-gray-900/20 dark:text-gray-400';
    }
  };

  const getCreditScoreColor = (score: number) => {
    if (score >= 750) return 'text-green-600 dark:text-green-400';
    if (score >= 650) return 'text-yellow-600 dark:text-yellow-400';
    return 'text-red-600 dark:text-red-400';
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex items-center justify-center min-h-screen px-4 pt-4 pb-20 text-center sm:block sm:p-0">
        {/* Background overlay */}
        <div
          className="fixed inset-0 transition-opacity bg-gray-500 dark:bg-gray-900 bg-opacity-75 dark:bg-opacity-75"
          onClick={onClose}
        />

        {/* Modal panel */}
        <div className="inline-block align-bottom bg-white dark:bg-gray-800 rounded-xl text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-2xl sm:w-full">
          {/* Header */}
          <div className="bg-linear-to-r from-blue-600 to-purple-600 px-6 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <div className="w-16 h-16 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center text-2xl font-bold text-white border-4 border-white/30 shadow-xl">
                  {initials}
                </div>
                <div>
                  <h3 className="text-xl font-bold text-white">{fullName}</h3>
                  <span
                    className={`inline-block px-3 py-1 text-xs font-medium rounded-full mt-1 ${getStatusColor(
                      borrower.status
                    )}`}
                  >
                    {borrower.status}
                  </span>
                </div>
              </div>
              <button
                onClick={onClose}
                className="text-white hover:bg-white/20 rounded-lg p-2 transition-colors"
              >
                <X className="w-6 h-6" />
              </button>
            </div>
          </div>

          {/* Content */}
          <div className="px-6 py-6 space-y-6">
            {/* Contact Information */}
            <div>
              <h4 className="text-sm font-semibold text-gray-900 dark:text-white mb-3">
                Contact Information
              </h4>
              <div className="space-y-2">
                {borrower.email && (
                  <div className="flex items-center text-sm text-gray-600 dark:text-gray-400">
                    <Mail className="w-4 h-4 mr-3 text-gray-400" />
                    <span>{borrower.email}</span>
                  </div>
                )}
                <div className="flex items-center text-sm text-gray-600 dark:text-gray-400">
                  <Phone className="w-4 h-4 mr-3 text-gray-400" />
                  <span>{borrower.phone}</span>
                </div>
                {borrower.address && (
                  <div className="flex items-center text-sm text-gray-600 dark:text-gray-400">
                    <MapPin className="w-4 h-4 mr-3 text-gray-400" />
                    <span>{borrower.address}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Personal Details */}
            <div>
              <h4 className="text-sm font-semibold text-gray-900 dark:text-white mb-3">
                Personal Details
              </h4>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs text-gray-500 dark:text-gray-400">National ID</label>
                  <p className="text-sm font-medium text-gray-900 dark:text-white">
                    {borrower.nationalId}
                  </p>
                </div>
                {borrower.employmentStatus && (
                  <div>
                    <label className="text-xs text-gray-500 dark:text-gray-400">Employment Status</label>
                    <p className="text-sm font-medium text-gray-900 dark:text-white capitalize">
                      {borrower.employmentStatus}
                    </p>
                  </div>
                )}
                {borrower.monthlyIncome && (
                  <div>
                    <label className="text-xs text-gray-500 dark:text-gray-400">Monthly Income</label>
                    <p className="text-sm font-medium text-gray-900 dark:text-white">
                      ${borrower.monthlyIncome.toLocaleString()}
                    </p>
                  </div>
                )}
                <div>
                  <label className="text-xs text-gray-500 dark:text-gray-400">Member Since</label>
                  <p className="text-sm font-medium text-gray-900 dark:text-white">
                    {new Date(borrower.createdAt).toLocaleDateString()}
                  </p>
                </div>
              </div>
            </div>

            {/* Financial Overview */}
            <div>
              <h4 className="text-sm font-semibold text-gray-900 dark:text-white mb-3">
                Financial Overview
              </h4>
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-linear-to-br from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-800/20 rounded-lg p-4 border border-blue-200 dark:border-blue-800">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-medium text-blue-600 dark:text-blue-400">
                      Risk Score
                    </span>
                    <TrendingUp className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                  </div>
                  <div className={`text-2xl font-bold ${getCreditScoreColor(borrower.riskScore)}`}>
                    {borrower.riskScore}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Actions Footer */}
          <div className="bg-gray-50 dark:bg-gray-900 px-6 py-4 flex flex-wrap gap-2 justify-end">
            <button
              onClick={() => onViewLoans(borrower.id)}
              className="inline-flex items-center px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
            >
              <FileText className="w-4 h-4 mr-2" />
              View Loans
            </button>
            <button
              onClick={() => onCreateLoan(borrower.id)}
              className="inline-flex items-center px-4 py-2 text-sm font-medium text-white bg-green-600 hover:bg-green-700 rounded-lg transition-colors"
            >
              <Plus className="w-4 h-4 mr-2" />
              Create Loan
            </button>
            <button
              onClick={() => onEdit(borrower.id)}
              className="inline-flex items-center px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors"
            >
              <Edit className="w-4 h-4 mr-2" />
              Edit
            </button>
            <button
              onClick={() => onDelete(borrower)}
              className="inline-flex items-center px-4 py-2 text-sm font-medium text-white bg-red-600 hover:bg-red-700 rounded-lg transition-colors"
            >
              <Trash2 className="w-4 h-4 mr-2" />
              Delete
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BorrowerModal;
