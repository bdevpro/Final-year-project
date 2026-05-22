/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import type { Borrower } from '../types';
import { borrowerService } from '../services/api';
import toast from 'react-hot-toast';
import BorrowerStats from '../components/borrowers/BorrowerStats';
import BorrowerFilters from '../components/borrowers/BorrowerFilters';
import BorrowerCard from '../components/borrowers/BorrowerCard';

const Borrowers = () => {
  const navigate = useNavigate();
  const [borrowers, setBorrowers] = useState<Borrower[]>([]);
  const [stats, setStats] = useState({
    total: 0,
    active: 0,
    defaulted: 0,
    blacklisted: 0,
  });
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [isLoading, setIsLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  // Fetch borrowers stats
  const fetchStats = async () => {
    try {
      const response = await borrowerService.getStats();
      setStats(response.data);
    } catch (error: any) {
      console.error('Error fetching stats:', error);
      toast.error('Failed to load borrower statistics');
    }
  };

  // Fetch borrowers
  const fetchBorrowers = async () => {
    setIsLoading(true);
    try {
      const params: any = {
        page: currentPage,
        limit: 12,
      };

      if (filterStatus !== 'all') {
        params.status = filterStatus;
      }

      if (searchQuery.trim()) {
        params.search = searchQuery;
      }

      const response = await borrowerService.getAll(params);
      const responseData = response.data as any;
      const borrowersData = responseData.borrowers || responseData || [];
      const paginationData = responseData.pagination || {};
      
      setBorrowers(borrowersData);
      setTotalPages(paginationData.pages || 1);
    } catch (error: any) {
      console.error('Error fetching borrowers:', error);
      toast.error(error.response?.data?.message || 'Failed to load borrowers');
    } finally {
      setIsLoading(false);
    }
  };

  // Initial load
  useEffect(() => {
    fetchStats();
    fetchBorrowers();
  }, []);

  // Refetch when filters change
  useEffect(() => {
    fetchBorrowers();
  }, [currentPage, filterStatus, searchQuery]);

  // Handle view borrower
  const handleViewBorrower = (borrower: Borrower) => {
    navigate(`/borrowers/${borrower.id}`);
  };

  // Handle edit borrower
  const handleEditBorrower = (id: string) => {
    navigate(`/borrowers/edit/${id}`);
  };

  // Handle export
  const handleExport = () => {
    toast.success('Export functionality coming soon!');
  };

  // Handle add new
  const handleAddNew = () => {
    navigate('/borrowers/add');
  };

  // Handle view loans
  const handleViewLoans = (id: string) => {
    navigate(`/active-loans?borrowerId=${id}`);
  };

  // Handle create loan
  const handleCreateLoan = (id: string) => {
    navigate(`/loan-applications/new?borrowerId=${id}`);
  };

  return (
    <div className="space-y-6">
      <style>{`
        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translateY(20px);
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

        .animate-fade-in-up {
          animation: fadeInUp 0.5s ease-out forwards;
        }

        .animate-scale-in {
          animation: scaleIn 0.4s ease-out forwards;
        }

        .stagger-1 { animation-delay: 0.1s; opacity: 0; }
        .stagger-2 { animation-delay: 0.2s; opacity: 0; }
        .stagger-3 { animation-delay: 0.3s; opacity: 0; }
        .stagger-4 { animation-delay: 0.4s; opacity: 0; }
        .stagger-5 { animation-delay: 0.5s; opacity: 0; }
        .stagger-6 { animation-delay: 0.6s; opacity: 0; }
        .stagger-7 { animation-delay: 0.7s; opacity: 0; }
        .stagger-8 { animation-delay: 0.8s; opacity: 0; }
        .stagger-9 { animation-delay: 0.9s; opacity: 0; }
        .stagger-10 { animation-delay: 1s; opacity: 0; }
        .stagger-11 { animation-delay: 1.1s; opacity: 0; }
        .stagger-12 { animation-delay: 1.2s; opacity: 0; }
      `}</style>

      {/* Stats */}
      <BorrowerStats stats={stats} isLoading={isLoading} />

      {/* Filters */}
      <BorrowerFilters
        searchQuery={searchQuery}
        filterStatus={filterStatus}
        onSearchChange={setSearchQuery}
        onFilterChange={setFilterStatus}
        onExport={handleExport}
        onAddNew={handleAddNew}
      />

      {/* Borrowers Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {[...Array(8)].map((_, i) => (
            <div
              key={i}
              className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6 animate-pulse"
            >
              <div className="flex items-center space-x-3 mb-4">
                <div className="w-12 h-12 bg-gray-200 dark:bg-gray-700 rounded-full" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-3/4" />
                  <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-1/2" />
                </div>
              </div>
              <div className="space-y-2">
                <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded" />
                <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded" />
                <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-5/6" />
              </div>
            </div>
          ))}
        </div>
      ) : borrowers.length > 0 ? (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {borrowers.map((borrower, index) => (
              <div
                key={borrower.id}
                className={`animate-scale-in stagger-${(index % 12) + 1}`}
              >
                <BorrowerCard
                  borrower={borrower}
                  onView={handleViewBorrower}
                  onEdit={handleEditBorrower}
                />
              </div>
            ))}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex justify-center items-center space-x-2 mt-8">
              <button
                onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
                disabled={currentPage === 1}
                className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                Previous
              </button>
              <span className="text-sm text-gray-600 dark:text-gray-400">
                Page {currentPage} of {totalPages}
              </span>
              <button
                onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
                disabled={currentPage === totalPages}
                className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                Next
              </button>
            </div>
          )}
        </>
      ) : (
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-12 text-center">
          <div className="max-w-md mx-auto">
            <div className="w-16 h-16 bg-gray-100 dark:bg-gray-700 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg
                className="w-8 h-8 text-gray-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
                />
              </svg>
            </div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
              No borrowers found
            </h3>
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">
              {searchQuery || filterStatus !== 'all'
                ? 'Try adjusting your search or filter criteria'
                : 'Get started by adding your first borrower'}
            </p>
            {!searchQuery && filterStatus === 'all' && (
              <button
                onClick={handleAddNew}
                className="inline-flex items-center px-4 py-2 text-sm font-medium text-white bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 rounded-lg shadow-sm hover:shadow-md transition-all duration-200"
              >
                Add Borrower
              </button>
            )}  
          </div>
        </div>
      )}
    </div>
  );
};

export default Borrowers;
