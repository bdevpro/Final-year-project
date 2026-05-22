import { Mail, Phone, MapPin, Calendar, TrendingUp, MoreVertical, Eye, Edit } from 'lucide-react';
import type { Borrower } from '../../types';
import { useState } from 'react';

interface BorrowerCardProps {
  borrower: Borrower;
  onView: (borrower: Borrower) => void;
  onEdit: (id: string) => void;
}

const BorrowerCard = ({ borrower, onView, onEdit }: BorrowerCardProps) => {
  const [showDropdown, setShowDropdown] = useState(false);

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

  const fullName = borrower.middleName
    ? `${borrower.firstName || ''} ${borrower.middleName} ${borrower.lastName || ''}`
    : `${borrower.firstName || ''} ${borrower.lastName || ''}`;

  const firstName = borrower.firstName || 'U';
  const middleName = borrower.middleName || '';
  const lastName = borrower.lastName || 'N';
  
  const initials = borrower.middleName
    ? `${firstName[0]}${middleName[0]}${lastName[0]}`
    : `${firstName[0]}${lastName[0]}`;

  return (
    <div 
      onClick={() => onView(borrower)}
      className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 hover:shadow-xl hover:scale-[1.02] hover:-translate-y-1 transition-all duration-300 overflow-hidden cursor-pointer group"
    >
      <div className="p-6">
        {/* Header with Avatar and Actions */}
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center space-x-3">
            <div className="w-12 h-12 bg-linear-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white font-semibold shadow-lg group-hover:shadow-xl group-hover:scale-110 transition-all duration-300">
              {initials}
            </div>
            <div>
              <h3 className="font-semibold text-gray-900 dark:text-white">
                {fullName}
              </h3>
              <span
                className={`inline-block px-2.5 py-0.5 text-xs font-medium rounded-full mt-1 ${getStatusColor(
                  borrower.status
                )}`}
              >
                {borrower.status}
              </span>
            </div>
          </div>

          {/* Actions Dropdown */}
          <div className="relative">
            <button
              onClick={(e) => {
                e.stopPropagation();
                setShowDropdown(!showDropdown);
              }}
              className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
            >
              <MoreVertical className="w-5 h-5 text-gray-500 dark:text-gray-400" />
            </button>

            {showDropdown && (
              <>
                <div
                  className="fixed inset-0 z-10"
                  onClick={() => setShowDropdown(false)}
                />
                <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 py-1 z-20">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onView(borrower);
                      setShowDropdown(false);
                    }}
                    className="w-full flex items-center space-x-2 px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
                  >
                    <Eye className="w-4 h-4" />
                    <span>View Details</span>
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onEdit(borrower.id);
                      setShowDropdown(false);
                    }}
                    className="w-full flex items-center space-x-2 px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
                  >
                    <Edit className="w-4 h-4" />
                    <span>Edit</span>
                  </button>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Contact Information */}
        <div className="space-y-2 mb-4">
          {borrower.email && (
            <div className="flex items-center text-sm text-gray-600 dark:text-gray-400">
              <Mail className="w-4 h-4 mr-2 shrink-0" />
              <span className="truncate">{borrower.email}</span>
            </div>
          )}
          <div className="flex items-center text-sm text-gray-600 dark:text-gray-400">
            <Phone className="w-4 h-4 mr-2 shrink-0" />
            <span>{borrower.phone}</span>
          </div>
          {borrower.address && (
            <div className="flex items-center text-sm text-gray-600 dark:text-gray-400">
              <MapPin className="w-4 h-4 mr-2 shrink-0" />
              <span className="truncate">{borrower.address}</span>
            </div>
          )}
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 gap-3 pt-4 border-t border-gray-200 dark:border-gray-700">
          <div>
            <div className="flex items-center text-xs text-gray-500 dark:text-gray-400 mb-1">
              <TrendingUp className="w-3.5 h-3.5 mr-1" />
              Risk Score
            </div>
            <div className={`text-lg font-semibold ${getCreditScoreColor(borrower.riskScore)}`}>
              {borrower.riskScore}
            </div>
          </div>
          <div>
            <div className="flex items-center text-xs text-gray-500 dark:text-gray-400 mb-1">
              <Calendar className="w-3.5 h-3.5 mr-1" />
              Joined
            </div>
            <div className="text-sm font-medium text-gray-900 dark:text-white">
              {new Date(borrower.createdAt).toLocaleDateString()}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BorrowerCard;
