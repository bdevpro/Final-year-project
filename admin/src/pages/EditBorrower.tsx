/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { borrowerService } from '../services/api';
import toast from 'react-hot-toast';
import {
  ArrowLeft,
  User,
  Mail,
  Phone,
  MapPin,
  CreditCard,
  Briefcase,
  DollarSign,
  AlertCircle,
  Check,
  Loader,
  File,
  Upload,
  X as XIcon,
  Download,
  Eye,
  Trash2,
} from 'lucide-react';

interface FormData {
  firstName: string;
  middleName: string;
  lastName: string;
  email: string;
  phone: string;
  nationalId: string;
  address: string;
  employmentStatus: string;
  monthlyIncome: string;
  status: string;
}

interface FormErrors {
  [key: string]: string;
}

interface ExistingDocument {
  id: string;
  documentType: string;
  fileName: string;
  fileSize: number;
  status: 'PENDING' | 'VERIFIED' | 'REJECTED';
  createdAt: string;
}

interface NewDocument {
  type: string;
  file: File | null;
  preview?: string;
}

const EditBorrower = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState<FormData>({
    firstName: '',
    middleName: '',
    lastName: '',
    email: '',
    phone: '',
    nationalId: '',
    address: '',
    employmentStatus: '',
    monthlyIncome: '',
    status: 'active',
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [showSuccessMessage, setShowSuccessMessage] = useState(false);
  const [existingDocuments, setExistingDocuments] = useState<ExistingDocument[]>([]);
  const [newDocuments, setNewDocuments] = useState<NewDocument[]>([]);
  const [deletingDocId, setDeletingDocId] = useState<string | null>(null);
  const [documentToDelete, setDocumentToDelete] = useState<ExistingDocument | null>(null);
  const [previewDocument, setPreviewDocument] = useState<{ id: string; fileName: string; url: string } | null>(null);
  const [isLoadingPreview, setIsLoadingPreview] = useState(false);

  const documentTypes = [
    { value: 'NATIONAL_ID', label: 'National ID' },
    { value: 'PASSPORT', label: 'Passport' },
    { value: 'DRIVERS_LICENSE', label: "Driver's License" },
    { value: 'UTILITY_BILL', label: 'Utility Bill' },
    { value: 'BANK_STATEMENT', label: 'Bank Statement' },
    { value: 'EMPLOYMENT_LETTER', label: 'Employment Letter' },
    { value: 'PROOF_OF_INCOME', label: 'Proof of Income' },
    { value: 'BUSINESS_REGISTRATION', label: 'Business Registration' },
    { value: 'TAX_CERTIFICATE', label: 'Tax Certificate' },
    { value: 'OTHER', label: 'Other' },
  ];

  const employmentOptions = [
    'Employed',
    'Self-Employed',
    'Unemployed',
    'Retired',
    'Student',
  ];

  const statusOptions = [
    { value: 'active', label: 'Active' },
    { value: 'inactive', label: 'Inactive' },
    { value: 'defaulted', label: 'Defaulted' },
  ];

  useEffect(() => {
    // Fetch borrower data
    const fetchBorrowerData = async () => {
      if (!id) {
        toast.error('Invalid borrower ID');
        navigate('/borrowers');
        return;
      }

      setIsLoading(true);
      try {
        // Fetch borrower data from API
        const response = await borrowerService.getById(id);
        const borrower = response.data.borrower || response.data;
        
        setFormData({
          firstName: borrower.firstName || '',
          middleName: borrower.middleName || '',
          lastName: borrower.lastName || '',
          email: borrower.email || '',
          phone: borrower.phone || '',
          nationalId: borrower.nationalId || '',
          address: borrower.address || '',
          employmentStatus: borrower.employmentStatus || '',
          monthlyIncome: borrower.monthlyIncome ? borrower.monthlyIncome.toString() : '',
          status: borrower.status || 'active',
        });
        
        // Fetch existing documents
        try {
          const docsResponse = await borrowerService.getDocuments(id);
          const documents = docsResponse.data?.documents || docsResponse.data || [];
          setExistingDocuments(documents);
        } catch (docError) {
          console.error('Error fetching documents:', docError);
          // Don't fail the entire load if documents fail
        }
      } catch (error: any) {
        console.error('Error fetching borrower:', error);
        const errorMessage = error.response?.data?.message || 'Failed to load borrower data';
        toast.error(errorMessage);
        setErrors({ submit: errorMessage });
        // Redirect back if borrower not found
        if (error.response?.status === 404) {
          setTimeout(() => navigate('/borrowers'), 2000);
        }
      } finally {
        setIsLoading(false);
      }
    };

    if (id) {
      fetchBorrowerData();
    }
  }, [id]);

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};

    if (!formData.firstName.trim()) {
      newErrors.firstName = 'First name is required';
    }
    if (!formData.lastName.trim()) {
      newErrors.lastName = 'Last name is required';
    }
    if (!formData.phone.trim()) {
      newErrors.phone = 'Phone number is required';
    } else if (!/^[+]?[(]?[0-9]{1,4}[)]?[-\s.]?[(]?[0-9]{1,4}[)]?[-\s.]?[0-9]{1,9}$/.test(formData.phone)) {
      newErrors.phone = 'Invalid phone number format';
    }
    if (!formData.nationalId.trim()) {
      newErrors.nationalId = 'National ID is required';
    }

    if (formData.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Invalid email address';
    }
    if (formData.monthlyIncome && parseFloat(formData.monthlyIncome) < 0) {
      newErrors.monthlyIncome = 'Monthly income must be a positive number';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    if (errors[name]) {
      setErrors((prev) => ({
        ...prev,
        [name]: '',
      }));
    }
  };

  const handleAddDocument = () => {
    setNewDocuments([...newDocuments, { type: 'NATIONAL_ID', file: null }]);
  };

  const handleDocumentTypeChange = (index: number, type: string) => {
    const updated = [...newDocuments];
    updated[index].type = type;
    setNewDocuments(updated);
  };

  const handleFileChange = (index: number, file: File | null) => {
    const updated = [...newDocuments];
    updated[index].file = file;
    if (file && file.type.startsWith('image/')) {
      updated[index].preview = URL.createObjectURL(file);
    }
    setNewDocuments(updated);
  };

  const handleRemoveNewDocument = (index: number) => {
    setNewDocuments(newDocuments.filter((_, i) => i !== index));
  };

  const handleDeleteExistingDocument = async () => {
    if (!documentToDelete) return;

    setDeletingDocId(documentToDelete.id);
    try {
      await borrowerService.deleteDocument(documentToDelete.id);
      setExistingDocuments(existingDocuments.filter(doc => doc.id !== documentToDelete.id));
      toast.success('Document deleted successfully');
      setDocumentToDelete(null);
    } catch (error: any) {
      console.error('Error deleting document:', error);
      toast.error(error.response?.data?.message || 'Failed to delete document');
    } finally {
      setDeletingDocId(null);
    }
  };

  const handleViewDocument = async (doc: ExistingDocument) => {
    setIsLoadingPreview(true);
    try {
      const blob = await borrowerService.downloadDocument(doc.id);
      const url = window.URL.createObjectURL(blob);
      setPreviewDocument({ id: doc.id, fileName: doc.fileName, url });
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

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'VERIFIED':
        return 'bg-green-100 dark:bg-green-900/20 text-green-800 dark:text-green-400';
      case 'PENDING':
        return 'bg-yellow-100 dark:bg-yellow-900/20 text-yellow-800 dark:text-yellow-400';
      case 'REJECTED':
        return 'bg-red-100 dark:bg-red-900/20 text-red-800 dark:text-red-400';
      default:
        return 'bg-gray-100 dark:bg-gray-900/20 text-gray-800 dark:text-gray-400';
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    if (!id) {
      toast.error('Invalid borrower ID');
      return;
    }

    setIsSubmitting(true);

    try {
      const submitData: any = {
        firstName: formData.firstName,
        lastName: formData.lastName,
        phone: formData.phone,
        nationalId: formData.nationalId,
        status: formData.status,
      };

      // Add optional fields only if they have values
      if (formData.middleName?.trim()) {
        submitData.middleName = formData.middleName;
      }
      if (formData.email?.trim()) {
        submitData.email = formData.email;
      }
      if (formData.address?.trim()) {
        submitData.address = formData.address;
      }
      if (formData.employmentStatus) {
        submitData.employmentStatus = formData.employmentStatus;
      }
      if (formData.monthlyIncome) {
        submitData.monthlyIncome = parseFloat(formData.monthlyIncome);
      }

      // Update borrower
      await borrowerService.update(id, submitData);

      // Upload new documents if any
      if (newDocuments.length > 0) {
        const uploadPromises = newDocuments
          .filter(doc => doc.file)
          .map(async (doc) => {
            const docFormData = new FormData();
            docFormData.append('document', doc.file!);
            docFormData.append('documentType', doc.type);

            await borrowerService.uploadDocument(id, docFormData);
          });

        try {
          await Promise.all(uploadPromises);
        } catch (uploadError) {
          console.error('Error uploading documents:', uploadError);
          toast.error('Borrower updated but some documents failed to upload');
        }
      }

      toast.success('Borrower updated successfully!');
      
      setTimeout(() => {
        navigate('/borrowers');
      }, 1000);
    } catch (error: any) {
      console.error('Error updating borrower:', error);
      const errorMessage = error.response?.data?.message || 'Failed to update borrower. Please try again.';
      toast.error(errorMessage);
      setErrors({ submit: errorMessage });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-100">
        <div className="text-center">
          <Loader className="w-12 h-12 text-blue-600 animate-spin mx-auto mb-4" />
          <p className="text-gray-600 dark:text-gray-400">Loading borrower data...</p>
        </div>
      </div>
    );
  }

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

        .animate-fadeIn {
          animation: fadeIn 0.5s ease-out;
        }

        .animate-slideDown {
          animation: slideDown 0.3s ease-out;
        }

        .input-focus {
          transition: all 0.2s ease;
        }

        .input-focus:focus {
          transform: translateY(-2px);
          box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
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
      `}</style>

      {/* Header */}
      <div className="flex items-center gap-4">
        <button
          onClick={() => navigate('/borrowers')}
          className="button-hover p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
        >
          <ArrowLeft className="w-5 h-5 text-gray-600 dark:text-gray-400" />
        </button>
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white">
            Edit Borrower
          </h1>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Update borrower information
          </p>
        </div>
      </div>

      {/* Success Message */}
      {showSuccessMessage && (
        <div className="animate-slideDown bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-xl p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center">
              <Check className="w-5 h-5 text-green-600 dark:text-green-400" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-green-900 dark:text-green-100">
                Borrower Updated Successfully!
              </h3>
              <p className="text-xs text-green-700 dark:text-green-300 mt-1">
                Redirecting to borrowers list...
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Error Message */}
      {errors.submit && (
        <div className="animate-slideDown bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl p-4">
          <div className="flex items-center gap-3">
            <AlertCircle className="w-5 h-5 text-red-600 dark:text-red-400" />
            <p className="text-sm text-red-900 dark:text-red-100">{errors.submit}</p>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Personal Information */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 bg-blue-50 dark:bg-blue-900/20 rounded-lg flex items-center justify-center">
              <User className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                Personal Information
              </h2>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Basic details about the borrower
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <label htmlFor="firstName" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                First Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                id="firstName"
                name="firstName"
                value={formData.firstName}
                onChange={handleChange}
                className={`input-focus w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-700 border ${
                  errors.firstName ? 'border-red-500' : 'border-gray-300 dark:border-gray-600'
                } rounded-lg text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all`}
              />
              {errors.firstName && (
                <p className="mt-1 text-xs text-red-600 dark:text-red-400 flex items-center gap-1">
                  <AlertCircle className="w-3 h-3" />
                  {errors.firstName}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="middleName" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Middle Name <span className="text-gray-400 text-xs">(Optional)</span>
              </label>
              <input
                type="text"
                id="middleName"
                name="middleName"
                value={formData.middleName}
                onChange={handleChange}
                className="input-focus w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
              />
            </div>

            <div>
              <label htmlFor="lastName" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Last Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                id="lastName"
                name="lastName"
                value={formData.lastName}
                onChange={handleChange}
                className={`input-focus w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-700 border ${
                  errors.lastName ? 'border-red-500' : 'border-gray-300 dark:border-gray-600'
                } rounded-lg text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all`}
              />
              {errors.lastName && (
                <p className="mt-1 text-xs text-red-600 dark:text-red-400 flex items-center gap-1">
                  <AlertCircle className="w-3 h-3" />
                  {errors.lastName}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Contact Information */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 bg-green-50 dark:bg-green-900/20 rounded-lg flex items-center justify-center">
              <Phone className="w-5 h-5 text-green-600 dark:text-green-400" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                Contact Information
              </h2>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                How to reach the borrower
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label htmlFor="phone" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Phone Number <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="tel"
                  id="phone"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  className={`input-focus w-full pl-10 pr-4 py-2.5 bg-gray-50 dark:bg-gray-700 border ${
                    errors.phone ? 'border-red-500' : 'border-gray-300 dark:border-gray-600'
                  } rounded-lg text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all`}
                />
              </div>
              {errors.phone && (
                <p className="mt-1 text-xs text-red-600 dark:text-red-400 flex items-center gap-1">
                  <AlertCircle className="w-3 h-3" />
                  {errors.phone}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Email Address <span className="text-gray-400 text-xs">(Optional)</span>
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="email"
                  id="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  className={`input-focus w-full pl-10 pr-4 py-2.5 bg-gray-50 dark:bg-gray-700 border ${
                    errors.email ? 'border-red-500' : 'border-gray-300 dark:border-gray-600'
                  } rounded-lg text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all`}
                />
              </div>
              {errors.email && (
                <p className="mt-1 text-xs text-red-600 dark:text-red-400 flex items-center gap-1">
                  <AlertCircle className="w-3 h-3" />
                  {errors.email}
                </p>
              )}
            </div>

            <div className="md:col-span-2">
              <label htmlFor="address" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Address <span className="text-gray-400 text-xs">(Optional)</span>
              </label>
              <div className="relative">
                <MapPin className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                <textarea
                  id="address"
                  name="address"
                  value={formData.address}
                  onChange={handleChange}
                  rows={3}
                  className="input-focus w-full pl-10 pr-4 py-2.5 bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all resize-none"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Identification & Employment */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 bg-purple-50 dark:bg-purple-900/20 rounded-lg flex items-center justify-center">
              <CreditCard className="w-5 h-5 text-purple-600 dark:text-purple-400" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                Identification & Employment
              </h2>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Verification and financial details
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label htmlFor="nationalId" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                National ID <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <CreditCard className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  id="nationalId"
                  name="nationalId"
                  value={formData.nationalId}
                  onChange={handleChange}
                  className={`input-focus w-full pl-10 pr-4 py-2.5 bg-gray-50 dark:bg-gray-700 border ${
                    errors.nationalId ? 'border-red-500' : 'border-gray-300 dark:border-gray-600'
                  } rounded-lg text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all`}
                />
              </div>
              {errors.nationalId && (
                <p className="mt-1 text-xs text-red-600 dark:text-red-400 flex items-center gap-1">
                  <AlertCircle className="w-3 h-3" />
                  {errors.nationalId}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="employmentStatus" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Employment Status <span className="text-gray-400 text-xs">(Optional)</span>
              </label>
              <div className="relative">
                <Briefcase className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                <select
                  id="employmentStatus"
                  name="employmentStatus"
                  value={formData.employmentStatus}
                  onChange={handleChange}
                  className="input-focus w-full pl-10 pr-4 py-2.5 bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all cursor-pointer"
                >
                  <option value="">Select status</option>
                  {employmentOptions.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="monthlyIncome" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Monthly Income <span className="text-gray-400 text-xs">(Optional)</span>
              </label>
              <div className="relative">
                <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="number"
                  id="monthlyIncome"
                  name="monthlyIncome"
                  value={formData.monthlyIncome}
                  onChange={handleChange}
                  min="0"
                  step="0.01"
                  className={`input-focus w-full pl-10 pr-4 py-2.5 bg-gray-50 dark:bg-gray-700 border ${
                    errors.monthlyIncome ? 'border-red-500' : 'border-gray-300 dark:border-gray-600'
                  } rounded-lg text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all`}
                />
              </div>
              {errors.monthlyIncome && (
                <p className="mt-1 text-xs text-red-600 dark:text-red-400 flex items-center gap-1">
                  <AlertCircle className="w-3 h-3" />
                  {errors.monthlyIncome}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="status" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Status <span className="text-red-500">*</span>
              </label>
              <select
                id="status"
                name="status"
                value={formData.status}
                onChange={handleChange}
                className="input-focus w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all cursor-pointer"
              >
                {statusOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* KYC Documents */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-green-50 dark:bg-green-900/20 rounded-lg flex items-center justify-center">
                <File className="w-5 h-5 text-green-600 dark:text-green-400" />
              </div>
              <div>
                <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                  KYC Documents
                </h2>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  Manage identification and verification documents
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleAddDocument}
              className="button-hover px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg text-sm font-medium flex items-center gap-2 transition-colors"
            >
              <Upload className="w-4 h-4" />
              Upload New
            </button>
          </div>

          {/* Existing Documents */}
          {existingDocuments.length > 0 && (
            <div className="mb-6">
              <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-3">
                Existing Documents
              </h3>
              <div className="space-y-2">
                {existingDocuments.map((doc) => (
                  <div
                    key={doc.id}
                    className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg border border-gray-200 dark:border-gray-600"
                  >
                    <div className="flex items-center gap-3 flex-1">
                      <File className="w-5 h-5 text-gray-400" />
                      <div className="flex-1">
                        <p className="text-sm font-medium text-gray-900 dark:text-white">
                          {documentTypes.find(t => t.value === doc.documentType)?.label || doc.documentType}
                        </p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                          {doc.fileName} • {(doc.fileSize / 1024).toFixed(2)} KB
                        </p>
                      </div>
                      <span
                        className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(
                          doc.status
                        )}`}
                      >
                        {doc.status}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 ml-4">
                      <button
                        type="button"
                        onClick={() => handleViewDocument(doc)}
                        disabled={isLoadingPreview}
                        className="button-hover p-2 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-colors disabled:opacity-50"
                        title="View document"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          try {
                            const blob = await borrowerService.downloadDocument(doc.id);
                            const url = window.URL.createObjectURL(blob);
                            const a = document.createElement('a');
                            a.href = url;
                            a.download = doc.fileName;
                            a.click();
                            window.URL.revokeObjectURL(url);
                            toast.success('Document downloaded successfully');
                          } catch (error: any) {
                            console.error('Error downloading document:', error);
                            toast.error('Failed to download document');
                          }
                        }}
                        className="button-hover p-2 text-green-600 hover:bg-green-50 dark:hover:bg-green-900/20 rounded-lg transition-colors"
                        title="Download document"
                      >
                        <Download className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDocumentToDelete(doc)}
                        disabled={deletingDocId === doc.id}
                        className="button-hover p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors disabled:opacity-50"
                        title="Delete document"
                      >
                        {deletingDocId === doc.id ? (
                          <div className="w-4 h-4 border-2 border-red-600 border-t-transparent rounded-full animate-spin" />
                        ) : (
                          <Trash2 className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* New Documents to Upload */}
          {newDocuments.length > 0 && (
            <div>
              <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-3">
                New Documents
              </h3>
              <div className="space-y-4">
                {newDocuments.map((doc, index) => (
                  <div
                    key={index}
                    className="flex items-start gap-4 p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg border border-gray-200 dark:border-gray-600"
                  >
                    <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Document Type
                        </label>
                        <select
                          value={doc.type}
                          onChange={(e) => handleDocumentTypeChange(index, e.target.value)}
                          className="w-full px-3 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                        >
                          {documentTypes.map((type) => (
                            <option key={type.value} value={type.value}>
                              {type.label}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Upload File
                        </label>
                        <input
                          type="file"
                          accept="image/*,application/pdf"
                          onChange={(e) => handleFileChange(index, e.target.files?.[0] || null)}
                          className="w-full text-sm text-gray-900 dark:text-gray-300 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-blue-50 dark:file:bg-blue-900/20 file:text-blue-700 dark:file:text-blue-400 hover:file:bg-blue-100 dark:hover:file:bg-blue-900/30 file:cursor-pointer"
                        />
                        {doc.file && (
                          <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                            {doc.file.name} ({(doc.file.size / 1024).toFixed(2)} KB)
                          </p>
                        )}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemoveNewDocument(index)}
                      className="button-hover p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                      title="Remove document"
                    >
                      <XIcon className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {existingDocuments.length === 0 && newDocuments.length === 0 && (
            <div className="text-center py-8 bg-gray-50 dark:bg-gray-700/50 rounded-lg border-2 border-dashed border-gray-300 dark:border-gray-600">
              <File className="w-12 h-12 text-gray-400 mx-auto mb-3" />
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                No documents uploaded yet
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-500">
                Click "Upload New" to add KYC documents
              </p>
            </div>
          )}
        </div>

        {/* Form Actions */}
        <div className="flex items-center justify-end gap-4 pt-6 border-t border-gray-200 dark:border-gray-700">
          <button
            type="button"
            onClick={() => navigate('/borrowers')}
            disabled={isSubmitting}
            className="button-hover px-6 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="button-hover px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 transition-colors"
          >
            {isSubmitting ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                Updating...
              </>
            ) : (
              <>
                <Check className="w-4 h-4" />
                Update Borrower
              </>
            )}
          </button>
        </div>
      </form>

      {/* Delete Document Confirmation Modal */}
      {documentToDelete && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4" onClick={() => setDocumentToDelete(null)}>
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl max-w-md w-full" onClick={(e) => e.stopPropagation()}>
            {/* Modal Header */}
            <div className="p-6 border-b border-gray-200 dark:border-gray-700">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-red-100 dark:bg-red-900/20 rounded-full flex items-center justify-center">
                  <AlertCircle className="w-6 h-6 text-red-600 dark:text-red-400" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                    Delete Document
                  </h3>
                  <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
                    This action cannot be undone
                  </p>
                </div>
              </div>
            </div>

            {/* Modal Body */}
            <div className="p-6">
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                Are you sure you want to delete this document?
              </p>
              <div className="bg-gray-50 dark:bg-gray-900/50 rounded-lg p-4 border border-gray-200 dark:border-gray-700">
                <div className="flex items-center gap-3">
                  <File className="w-5 h-5 text-gray-400" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                      {documentTypes.find(t => t.value === documentToDelete.documentType)?.label || documentToDelete.documentType}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
                      {documentToDelete.fileName}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="flex items-center justify-end gap-3 p-6 border-t border-gray-200 dark:border-gray-700">
              <button
                onClick={() => setDocumentToDelete(null)}
                disabled={deletingDocId === documentToDelete.id}
                className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteExistingDocument}
                disabled={deletingDocId === documentToDelete.id}
                className="inline-flex items-center px-4 py-2 text-sm font-medium text-white bg-red-600 hover:bg-red-700 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {deletingDocId === documentToDelete.id ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                    Deleting...
                  </>
                ) : (
                  <>
                    <Trash2 className="w-4 h-4 mr-2" />
                    Delete Document
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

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
              </div>
              <button
                onClick={handleClosePreview}
                className="ml-4 p-2 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
              >
                <XIcon className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Content */}
            <div className="flex-1 overflow-auto p-4">
              <div className="flex items-center justify-center h-full">
                <img
                  src={previewDocument.url}
                  alt={previewDocument.fileName}
                  className="max-w-full max-h-full object-contain"
                  onError={(e) => {
                    // If image fails to load, show PDF iframe instead
                    const target = e.target as HTMLImageElement;
                    const iframe = document.createElement('iframe');
                    iframe.src = previewDocument.url;
                    iframe.className = 'w-full h-full min-h-[600px] rounded border border-gray-200 dark:border-gray-700';
                    iframe.title = previewDocument.fileName;
                    target.parentElement?.replaceChild(iframe, target);
                  }}
                />
              </div>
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

export default EditBorrower;
