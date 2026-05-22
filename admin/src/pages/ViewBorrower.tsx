/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Mail, Phone, MapPin, TrendingUp, FileText, Edit, Plus, User, Briefcase, DollarSign, Calendar, Download, File, Eye, X } from 'lucide-react';
import type { Borrower } from '../types';
import { borrowerService } from '../services/api';
import toast from 'react-hot-toast';

interface BorrowerDocument {
  id: string;
  documentType: string;
  fileName: string;
  fileSize: number;
  mimeType?: string;
  status: string;
  createdAt: string;
}

const ViewBorrower = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [borrower, setBorrower] = useState<Borrower | null>(null);
  const [documents, setDocuments] = useState<BorrowerDocument[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingDocuments, setIsLoadingDocuments] = useState(false);
  const [previewDocument, setPreviewDocument] = useState<{ id: string; fileName: string; mimeType: string; url: string } | null>(null);
  const [isLoadingPreview, setIsLoadingPreview] = useState(false);

  useEffect(() => {
    if (id) {
      fetchBorrower();
      fetchDocuments();
    }
  }, [id]);

  const fetchBorrower = async () => {
    try {
      setIsLoading(true);
      const response = await borrowerService.getById(id!);
      setBorrower(response.data);
    } catch (error: any) {
      console.error('Error fetching borrower:', error);
      toast.error(error.response?.data?.message || 'Failed to load borrower details');
      navigate('/borrowers');
    } finally {
      setIsLoading(false);
    }
  };

  const fetchDocuments = async () => {
    try {
      setIsLoadingDocuments(true);
      const response = await borrowerService.getDocuments(id!);
      setDocuments(response.data || []);
    } catch (error: any) {
      console.error('Error fetching documents:', error);
      // Don't show error toast for documents as it's not critical
    } finally {
      setIsLoadingDocuments(false);
    }
  };

  const handleEdit = () => {
    navigate(`/borrowers/edit/${id}`);
  };

  const handleViewLoans = () => {
    navigate(`/loans?borrowerId=${id}`);
  };

  const handleCreateLoan = () => {
    navigate(`/loan-applications/create?borrowerId=${id}`);
  };

  const handleDownloadDocument = async (documentId: string, fileName: string) => {
    try {
      const blob = await borrowerService.downloadDocument(documentId);
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = fileName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      toast.success('Document downloaded successfully');
    } catch (error: any) {
      console.error('Error downloading document:', error);
      toast.error('Failed to download document');
    }
  };

  const handleViewDocument = async (doc: BorrowerDocument) => {
    try {
      setIsLoadingPreview(true);
      const blob = await borrowerService.downloadDocument(doc.id);
      const url = window.URL.createObjectURL(blob);
      setPreviewDocument({
        id: doc.id,
        fileName: doc.fileName,
        mimeType: doc.mimeType || 'application/octet-stream',
        url,
      });
    } catch (error: any) {
      console.error('Error loading document:', error);
      toast.error('Failed to load document preview');
    } finally {
      setIsLoadingPreview(false);
    }
  };

  const handleClosePreview = () => {
    if (previewDocument?.url) {
      window.URL.revokeObjectURL(previewDocument.url);
    }
    setPreviewDocument(null);
  };

  const getDocumentTypeLabel = (type: string) => {
    const labels: Record<string, string> = {
      NATIONAL_ID: 'National ID',
      PASSPORT: 'Passport',
      DRIVERS_LICENSE: "Driver's License",
      UTILITY_BILL: 'Utility Bill',
      BANK_STATEMENT: 'Bank Statement',
      EMPLOYMENT_LETTER: 'Employment Letter',
      PROOF_OF_INCOME: 'Proof of Income',
      BUSINESS_REGISTRATION: 'Business Registration',
      TAX_CERTIFICATE: 'Tax Certificate',
      OTHER: 'Other',
    };
    return labels[type] || type;
  };

  const getStatusBadgeColor = (status: string) => {
    switch (status.toUpperCase()) {
      case 'VERIFIED':
        return 'bg-green-100 text-green-700 dark:bg-green-900/20 dark:text-green-400';
      case 'PENDING':
        return 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/20 dark:text-yellow-400';
      case 'REJECTED':
        return 'bg-red-100 text-red-700 dark:bg-red-900/20 dark:text-red-400';
      default:
        return 'bg-gray-100 text-gray-700 dark:bg-gray-900/20 dark:text-gray-400';
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
  };

  if (isLoading) {
    return (
      <div className="w-full">
        {/* Header Skeleton */}
        <div className="mb-6 animate-pulse">
          <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded w-48 mb-4"></div>
          <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-64"></div>
        </div>

        {/* Main Card Skeleton */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
          <div className="bg-linear-to-r from-blue-600 to-purple-600 p-8 animate-pulse">
            <div className="flex items-center space-x-4">
              <div className="w-24 h-24 bg-white/20 rounded-full"></div>
              <div className="flex-1">
                <div className="h-8 bg-white/20 rounded w-64 mb-2"></div>
                <div className="h-6 bg-white/20 rounded w-32"></div>
              </div>
            </div>
          </div>
          <div className="p-8">
            <div className="space-y-6">
              <div className="h-48 bg-gray-200 dark:bg-gray-700 rounded"></div>
              <div className="h-48 bg-gray-200 dark:bg-gray-700 rounded"></div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!borrower) {
    return null;
  }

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
    <div className="w-full">
      {/* Header */}
      <div className="mb-6">
        <button
          onClick={() => navigate('/borrowers')}
          className="inline-flex items-center text-sm text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white mb-4 transition-colors"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Borrowers
        </button>
      </div>

      {/* Main Card */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
        {/* Header with Gradient Background */}
        <div className="bg-linear-to-r from-blue-600 to-purple-600 p-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="w-24 h-24 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center text-3xl font-bold text-white border-4 border-white/30 shadow-xl">
                {initials}
              </div>
              <div>
                <h2 className="text-3xl font-bold text-white mb-2">{fullName}</h2>
                <span
                  className={`inline-block px-3 py-1 text-sm font-medium rounded-full ${getStatusColor(
                    borrower.status
                  )}`}
                >
                  {borrower.status}
                </span>
              </div>
            </div>
            <div className="flex gap-2">
              <button
                onClick={handleEdit}
                className="inline-flex items-center px-4 py-2 text-sm font-medium text-white bg-white/20 hover:bg-white/30 rounded-lg transition-colors backdrop-blur-sm"
              >
                <Edit className="w-4 h-4 mr-2" />
                Edit
              </button>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="p-8 space-y-8">
          {/* Contact Information */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center">
              <Mail className="w-5 h-5 mr-2 text-blue-600 dark:text-blue-400" />
              Contact Information
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {borrower.email && (
                <div className="flex items-start space-x-3 p-4 bg-gray-50 dark:bg-gray-900/50 rounded-lg">
                  <Mail className="w-5 h-5 text-gray-400 mt-0.5" />
                  <div>
                    <label className="text-xs font-medium text-gray-500 dark:text-gray-400">
                      Email Address
                    </label>
                    <p className="text-sm font-medium text-gray-900 dark:text-white">
                      {borrower.email}
                    </p>
                  </div>
                </div>
              )}
              <div className="flex items-start space-x-3 p-4 bg-gray-50 dark:bg-gray-900/50 rounded-lg">
                <Phone className="w-5 h-5 text-gray-400 mt-0.5" />
                <div>
                  <label className="text-xs font-medium text-gray-500 dark:text-gray-400">
                    Phone Number
                  </label>
                  <p className="text-sm font-medium text-gray-900 dark:text-white">
                    {borrower.phone}
                  </p>
                </div>
              </div>
              {borrower.address && (
                <div className="flex items-start space-x-3 p-4 bg-gray-50 dark:bg-gray-900/50 rounded-lg">
                  <MapPin className="w-5 h-5 text-gray-400 mt-0.5" />
                  <div>
                    <label className="text-xs font-medium text-gray-500 dark:text-gray-400">
                      Address
                    </label>
                    <p className="text-sm font-medium text-gray-900 dark:text-white">
                      {borrower.address}
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Personal Details */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center">
              <User className="w-5 h-5 mr-2 text-purple-600 dark:text-purple-400" />
              Personal Details
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="p-4 bg-gray-50 dark:bg-gray-900/50 rounded-lg">
                <label className="text-xs font-medium text-gray-500 dark:text-gray-400 flex items-center mb-1">
                  <FileText className="w-4 h-4 mr-1" />
                  National ID
                </label>
                <p className="text-sm font-medium text-gray-900 dark:text-white">
                  {borrower.nationalId}
                </p>
              </div>
              {borrower.employmentStatus && (
                <div className="p-4 bg-gray-50 dark:bg-gray-900/50 rounded-lg">
                  <label className="text-xs font-medium text-gray-500 dark:text-gray-400 flex items-center mb-1">
                    <Briefcase className="w-4 h-4 mr-1" />
                    Employment Status
                  </label>
                  <p className="text-sm font-medium text-gray-900 dark:text-white capitalize">
                    {borrower.employmentStatus}
                  </p>
                </div>
              )}
              {borrower.monthlyIncome && (
                <div className="p-4 bg-gray-50 dark:bg-gray-900/50 rounded-lg">
                  <label className="text-xs font-medium text-gray-500 dark:text-gray-400 flex items-center mb-1">
                    <DollarSign className="w-4 h-4 mr-1" />
                    Monthly Income
                  </label>
                  <p className="text-sm font-medium text-gray-900 dark:text-white">
                    ${borrower.monthlyIncome.toLocaleString()}
                  </p>
                </div>
              )}
              <div className="p-4 bg-gray-50 dark:bg-gray-900/50 rounded-lg">
                <label className="text-xs font-medium text-gray-500 dark:text-gray-400 flex items-center mb-1">
                  <Calendar className="w-4 h-4 mr-1" />
                  Member Since
                </label>
                <p className="text-sm font-medium text-gray-900 dark:text-white">
                  {new Date(borrower.createdAt).toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                  })}
                </p>
              </div>
            </div>
          </div>

          {/* Financial Overview */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center">
              <TrendingUp className="w-5 h-5 mr-2 text-green-600 dark:text-green-400" />
              Financial Overview
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <div className="bg-linear-to-br from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-800/20 rounded-lg p-6 border border-blue-200 dark:border-blue-800">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-sm font-medium text-blue-600 dark:text-blue-400">
                    Risk Score
                  </span>
                  <TrendingUp className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                </div>
                <div className={`text-4xl font-bold ${getCreditScoreColor(borrower.riskScore)}`}>
                  {borrower.riskScore}
                </div>
                <p className="text-xs text-blue-600 dark:text-blue-400 mt-2">
                  {borrower.riskScore >= 750
                    ? 'Excellent'
                    : borrower.riskScore >= 650
                    ? 'Good'
                    : 'Fair'}
                </p>
              </div>

              <div className="bg-linear-to-br from-green-50 to-green-100 dark:from-green-900/20 dark:to-green-800/20 rounded-lg p-6 border border-green-200 dark:border-green-800">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-sm font-medium text-green-600 dark:text-green-400">
                    Status
                  </span>
                  <User className="w-5 h-5 text-green-600 dark:text-green-400" />
                </div>
                <div className="text-2xl font-bold text-green-600 dark:text-green-400 capitalize">
                  {borrower.status.toLowerCase()}
                </div>
                <p className="text-xs text-green-600 dark:text-green-400 mt-2">
                  Current borrower status
                </p>
              </div>

              <div className="bg-linear-to-br from-purple-50 to-purple-100 dark:from-purple-900/20 dark:to-purple-800/20 rounded-lg p-6 border border-purple-200 dark:border-purple-800">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-sm font-medium text-purple-600 dark:text-purple-400">
                    Last Updated
                  </span>
                  <Calendar className="w-5 h-5 text-purple-600 dark:text-purple-400" />
                </div>
                <div className="text-lg font-bold text-purple-600 dark:text-purple-400">
                  {new Date(borrower.updatedAt).toLocaleDateString()}
                </div>
                <p className="text-xs text-purple-600 dark:text-purple-400 mt-2">
                  Profile updated
                </p>
              </div>
            </div>
          </div>

          {/* KYC Documents Section */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center">
              <FileText className="w-5 h-5 mr-2 text-indigo-600 dark:text-indigo-400" />
              KYC Documents
            </h3>
            {isLoadingDocuments ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="p-4 bg-gray-50 dark:bg-gray-900/50 rounded-lg animate-pulse">
                    <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-3/4 mb-2"></div>
                    <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-1/2"></div>
                  </div>
                ))}
              </div>
            ) : documents.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {documents.map((doc) => (
                  <div
                    key={doc.id}
                    className="p-4 bg-gray-50 dark:bg-gray-900/50 rounded-lg border border-gray-200 dark:border-gray-700 hover:border-blue-300 dark:hover:border-blue-600 transition-colors"
                  >
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex items-center space-x-2">
                        <File className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                        <span className="text-sm font-medium text-gray-900 dark:text-white">
                          {getDocumentTypeLabel(doc.documentType)}
                        </span>
                      </div>
                      <span className={`px-2 py-0.5 text-xs font-medium rounded-full ${getStatusBadgeColor(doc.status)}`}>
                        {doc.status}
                      </span>
                    </div>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mb-1 truncate" title={doc.fileName}>
                      {doc.fileName}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mb-3">
                      {formatFileSize(doc.fileSize)} • {new Date(doc.createdAt).toLocaleDateString()}
                    </p>
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleViewDocument(doc)}
                        disabled={isLoadingPreview}
                        className="flex-1 inline-flex items-center justify-center px-3 py-1.5 text-xs font-medium text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/20 hover:bg-blue-100 dark:hover:bg-blue-900/30 rounded-lg transition-colors disabled:opacity-50"
                      >
                        <Eye className="w-3.5 h-3.5 mr-1.5" />
                        View
                      </button>
                      <button
                        onClick={() => handleDownloadDocument(doc.id, doc.fileName)}
                        className="flex-1 inline-flex items-center justify-center px-3 py-1.5 text-xs font-medium text-gray-600 dark:text-gray-400 bg-gray-50 dark:bg-gray-800 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
                      >
                        <Download className="w-3.5 h-3.5 mr-1.5" />
                        Download
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 bg-gray-50 dark:bg-gray-900/50 rounded-lg border border-gray-200 dark:border-gray-700">
                <FileText className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                <p className="text-sm text-gray-600 dark:text-gray-400">No documents uploaded yet</p>
              </div>
            )}
          </div>

          {/* Action Buttons */}
          <div className="pt-6 border-t border-gray-200 dark:border-gray-700">
            <div className="flex flex-wrap gap-3">
              <button
                onClick={handleViewLoans}
                className="inline-flex items-center px-6 py-3 text-sm font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors shadow-sm"
              >
                <FileText className="w-4 h-4 mr-2" />
                View Loans
              </button>
              <button
                onClick={handleCreateLoan}
                className="inline-flex items-center px-6 py-3 text-sm font-medium text-white bg-linear-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 rounded-lg transition-colors shadow-sm"
              >
                <Plus className="w-4 h-4 mr-2" />
                Create Loan Application
              </button>
            </div>
          </div>
        </div>
      </div>
      {/* Document Preview Modal */}
      {previewDocument && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4" onClick={handleClosePreview}>
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl max-w-5xl w-full max-h-[90vh] flex flex-col" onClick={(e) => e.stopPropagation()}>
            {/* Modal Header */}
            <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700">
              <div className="flex-1 min-w-0">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white truncate">
                  {previewDocument.fileName}
                </h3>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
                  {previewDocument.mimeType}
                </p>
              </div>
              <button
                onClick={handleClosePreview}
                className="ml-4 p-2 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Content */}
            <div className="flex-1 overflow-auto p-4">
              {previewDocument.mimeType.startsWith('image/') ? (
                <div className="flex items-center justify-center h-full">
                  <img
                    src={previewDocument.url}
                    alt={previewDocument.fileName}
                    className="max-w-full max-h-full object-contain"
                  />
                </div>
              ) : previewDocument.mimeType === 'application/pdf' ? (
                <iframe
                  src={previewDocument.url}
                  className="w-full h-full min-h-150 rounded border border-gray-200 dark:border-gray-700"
                  title={previewDocument.fileName}
                />
              ) : (
                <div className="flex flex-col items-center justify-center h-full py-12">
                  <FileText className="w-16 h-16 text-gray-400 mb-4" />
                  <p className="text-gray-600 dark:text-gray-400 mb-4">
                    Preview not available for this file type
                  </p>
                  <button
                    onClick={() => {
                      const a = document.createElement('a');
                      a.href = previewDocument.url;
                      a.download = previewDocument.fileName;
                      a.click();
                    }}
                    className="inline-flex items-center px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors"
                  >
                    <Download className="w-4 h-4 mr-2" />
                    Download File
                  </button>
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="flex items-center justify-end gap-3 p-4 border-t border-gray-200 dark:border-gray-700">
              <button
                onClick={handleClosePreview}
                className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors"
              >
                Close
              </button>
              <button
                onClick={() => {
                  const a = document.createElement('a');
                  a.href = previewDocument.url;
                  a.download = previewDocument.fileName;
                  a.click();
                }}
                className="inline-flex items-center px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors"
              >
                <Download className="w-4 h-4 mr-2" />
                Download
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ViewBorrower;
