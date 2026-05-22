/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState, useEffect, useCallback } from 'react';
import {
  Search,
  Plus,
  Edit2,
  Trash2,
  Package,
  DollarSign,
  TrendingUp,
  Clock,
  Calendar,
  CheckCircle,
  XCircle,
  Percent,
  AlertCircle,
  X,
  Sparkles,
  Shield,
  Zap,
  Loader2,
} from 'lucide-react';
import { loanProductService } from '../services/api';
import toast from 'react-hot-toast';
import type { LoanProduct } from '../types';

const LoanProducts = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [selectedProduct, setSelectedProduct] = useState<LoanProduct | null>(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [showFormModal, setShowFormModal] = useState(false);
  const [formMode, setFormMode] = useState<'create' | 'edit'>('create');
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [products, setProducts] = useState<LoanProduct[]>([]);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    minAmount: '',
    maxAmount: '',
    interestRate: '',
    interestType: 'reducing' as 'flat' | 'reducing',
    tenureMin: '',
    tenureMax: '',
    repaymentFrequency: 'monthly' as 'daily' | 'weekly' | 'monthly',
    penaltyRate: '0.5',
    processingFee: '2',
    isActive: true,
  });

  // Fetch loan products
  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      const response = await loanProductService.getAll();
      // Convert string numbers to actual numbers (Sequelize returns DECIMAL as strings)
      const productsData = (response.data || []).map((product: any) => ({
        ...product,
        minAmount: parseFloat(product.minAmount),
        maxAmount: parseFloat(product.maxAmount),
        interestRate: parseFloat(product.interestRate),
        penaltyRate: parseFloat(product.penaltyRate),
        processingFee: parseFloat(product.processingFee),
      }));
      setProducts(productsData);
    } catch (error: any) {
      console.error('Error fetching loan products:', error);
      toast.error(error.response?.data?.message || 'Failed to fetch loan products');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const stats = [
    {
      title: 'Total Products',
      value: products.length.toString(),
      change: '+2',
      icon: Package,
      color: 'blue',
      bgGradient: 'from-blue-500 to-blue-600',
    },
    {
      title: 'Active Products',
      value: products.filter((p) => p.isActive).length.toString(),
      change: '+1',
      icon: CheckCircle,
      color: 'green',
      bgGradient: 'from-green-500 to-green-600',
    },
    {
      title: 'Avg. Interest Rate',
      value: products.filter((p) => p.isActive).length > 0
        ? `${(
            products
              .filter((p) => p.isActive)
              .reduce((sum, p) => sum + p.interestRate, 0) /
            products.filter((p) => p.isActive).length
          ).toFixed(1)}%`
        : '0.0%',
      change: '-0.5%',
      icon: Percent,
      color: 'purple',
      bgGradient: 'from-purple-500 to-purple-600',
    },
    {
      title: 'Total Loan Capacity',
      value: products.filter((p) => p.isActive).length > 0
        ? `$${(
            products
              .filter((p) => p.isActive)
              .reduce((sum, p) => sum + p.maxAmount, 0) / 1000
          ).toFixed(0)}K`
        : '$0K',
      change: '+50K',
      icon: DollarSign,
      color: 'orange',
      bgGradient: 'from-orange-500 to-orange-600',
    },
  ];

  const getProductIcon = (name: string) => {
    if (name.includes('Business')) return Shield;
    if (name.includes('Emergency')) return Zap;
    if (name.includes('Education')) return Sparkles;
    return Package;
  };

  const filteredProducts = products.filter((product) => {
    const matchesSearch =
      product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (product.description?.toLowerCase().includes(searchQuery.toLowerCase()) ?? false);
    const matchesStatus =
      filterStatus === 'all' ||
      (filterStatus === 'active' && product.isActive) ||
      (filterStatus === 'inactive' && !product.isActive);
    return matchesSearch && matchesStatus;
  });

  const handleViewDetails = (product: LoanProduct) => {
    setSelectedProduct(product);
    setShowDetailModal(true);
  };

  const handleEdit = (product: LoanProduct) => {
    setSelectedProduct(product);
    setFormData({
      name: product.name,
      description: product.description || '',
      minAmount: product.minAmount.toString(),
      maxAmount: product.maxAmount.toString(),
      interestRate: product.interestRate.toString(),
      interestType: product.interestType,
      tenureMin: product.tenureMin.toString(),
      tenureMax: product.tenureMax.toString(),
      repaymentFrequency: product.repaymentFrequency,
      penaltyRate: product.penaltyRate.toString(),
      processingFee: product.processingFee.toString(),
      isActive: product.isActive,
    });
    setFormMode('edit');
    setShowFormModal(true);
  };

  const handleDelete = (product: LoanProduct) => {
    setSelectedProduct(product);
    setShowDeleteModal(true);
  };

  const handleCreate = () => {
    setSelectedProduct(null);
    setFormData({
      name: '',
      description: '',
      minAmount: '',
      maxAmount: '',
      interestRate: '',
      interestType: 'reducing',
      tenureMin: '',
      tenureMax: '',
      repaymentFrequency: 'monthly' as 'daily' | 'weekly' | 'monthly',
      penaltyRate: '0.5',
      processingFee: '2',
      isActive: true,
    });
    setFormMode('create');
    setShowFormModal(true);
  };

  const handleFormChange = (field: string, value: string | boolean) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmitForm = async () => {
    try {
      // Validate required fields
      if (!formData.name || !formData.description || !formData.minAmount || 
          !formData.maxAmount || !formData.interestRate || !formData.tenureMin || 
          !formData.tenureMax) {
        toast.error('Please fill in all required fields');
        return;
      }

      const productData = {
        name: formData.name,
        description: formData.description,
        minAmount: parseFloat(formData.minAmount),
        maxAmount: parseFloat(formData.maxAmount),
        interestRate: parseFloat(formData.interestRate),
        interestType: formData.interestType,
        tenureMin: parseInt(formData.tenureMin),
        tenureMax: parseInt(formData.tenureMax),
        repaymentFrequency: formData.repaymentFrequency,
        penaltyRate: parseFloat(formData.penaltyRate),
        processingFee: parseFloat(formData.processingFee),
        isActive: formData.isActive,
      };

      if (formMode === 'create') {
        await loanProductService.create(productData);
        toast.success('Loan product created successfully');
      } else if (selectedProduct) {
        await loanProductService.update(selectedProduct.id, productData);
        toast.success('Loan product updated successfully');
      }

      setShowFormModal(false);
      fetchProducts();
    } catch (error: any) {
      console.error('Error submitting form:', error);
      toast.error(error.response?.data?.message || `Failed to ${formMode} loan product`);
    }
  };

  const handleConfirmDelete = async () => {
    if (!selectedProduct) return;

    try {
      await loanProductService.delete(selectedProduct.id);
      toast.success('Loan product deactivated successfully');
      setShowDeleteModal(false);
      fetchProducts();
    } catch (error: any) {
      console.error('Error deleting product:', error);
      toast.error(error.response?.data?.message || 'Failed to delete loan product');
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

        @keyframes pulse {
          0%, 100% {
            opacity: 1;
          }
          50% {
            opacity: 0.8;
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

        .animate-pulse-slow {
          animation: pulse 3s ease-in-out infinite;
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

        .product-card {
          transition: all 0.3s ease;
        }

        .product-card:hover {
          transform: translateY(-8px);
          box-shadow: 0 20px 40px -15px rgba(0, 0, 0, 0.15);
        }

        .gradient-border {
          position: relative;
          background: linear-gradient(to bottom right, transparent, rgba(255, 255, 255, 0.1));
        }

        .gradient-border::before {
          content: '';
          position: absolute;
          inset: 0;
          border-radius: inherit;
          padding: 1px;
          background: linear-gradient(135deg, rgba(255, 255, 255, 0.2), transparent);
          -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
          -webkit-mask-composite: xor;
          mask-composite: exclude;
        }
      `}</style>      

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <div
              key={index}
              className={`product-card bg-linear-to-br ${stat.bgGradient} rounded-2xl shadow-lg p-6 text-white overflow-hidden relative`}
            >
              <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-16 -mt-16" />
              <div className="relative">
                <div className="flex items-start justify-between mb-4">
                  <Icon className="w-8 h-8 opacity-90" />
                  <span className="text-xs font-semibold bg-white/20 px-2 py-1 rounded-full">
                    {stat.change}
                  </span>
                </div>
                <p className="text-sm font-medium opacity-90 mb-1">{stat.title}</p>
                <p className="text-3xl font-bold">{stat.value}</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Header and Filters */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700 p-6">
        <div className="flex flex-col lg:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search loan products by name or description..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-3 bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-xl text-sm text-gray-900 dark:text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="flex items-center gap-3">
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="px-4 py-3 bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-xl text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
            >
              <option value="all">All Products</option>
              <option value="active">Active Only</option>
              <option value="inactive">Inactive Only</option>
            </select>

            <button
              onClick={handleCreate}
              className="button-hover px-5 py-3 bg-linear-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white rounded-xl text-sm font-medium flex items-center gap-2 shadow-lg"
            >
              <Plus className="w-4 h-4" />
              <span className="hidden sm:inline">New Product</span>
            </button>
          </div>
        </div>
      </div>

      {/* Products Grid */}
      {loading ? (
        <div className="flex justify-center items-center py-20">
          <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProducts.map((product) => {
          const ProductIcon = getProductIcon(product.name);
          return (
            <div
              key={product.id}
              className="product-card bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700 overflow-hidden"
            >
              {/* Card Header with Gradient */}
              <div className={`relative h-32 bg-linear-to-br ${
                product.isActive
                  ? 'from-blue-500 to-purple-600'
                  : 'from-gray-400 to-gray-500'
              } p-6 text-white`}>
                <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-10 -mt-10" />
                <div className="relative flex items-start justify-between h-full">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-white/20 backdrop-blur-sm rounded-xl flex items-center justify-center">
                      <ProductIcon className="w-6 h-6" />
                    </div>
                    <div>
                      <h3 className="font-bold text-lg line-clamp-1">{product.name}</h3>
                      <p className="text-xs opacity-90 mt-0.5">
                        {product.interestRate}% {product.interestType}
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    {product.isActive ? (
                      <span className="px-2.5 py-1 bg-green-500/20 backdrop-blur-sm border border-green-300/30 rounded-lg text-xs font-medium flex items-center gap-1">
                        <CheckCircle className="w-3 h-3" />
                        Active
                      </span>
                    ) : (
                      <span className="px-2.5 py-1 bg-red-500/20 backdrop-blur-sm border border-red-300/30 rounded-lg text-xs font-medium flex items-center gap-1">
                        <XCircle className="w-3 h-3" />
                        Inactive
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Card Body */}
              <div className="p-6 space-y-4">
                <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-2 min-h-10">
                  {product.description}
                </p>

                {/* Key Features Grid */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-linear-to-br from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 rounded-xl p-3 border border-green-200 dark:border-green-800">
                    <div className="flex items-center gap-2 mb-1">
                      <DollarSign className="w-4 h-4 text-green-600 dark:text-green-400" />
                      <p className="text-xs font-medium text-gray-600 dark:text-gray-400">Amount Range</p>
                    </div>
                    <p className="text-sm font-bold text-gray-900 dark:text-white">
                      ${product.minAmount.toLocaleString()} - ${product.maxAmount.toLocaleString()}
                    </p>
                  </div>

                  <div className="bg-linear-to-br from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 rounded-xl p-3 border border-blue-200 dark:border-blue-800">
                    <div className="flex items-center gap-2 mb-1">
                      <Clock className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                      <p className="text-xs font-medium text-gray-600 dark:text-gray-400">Tenure</p>
                    </div>
                    <p className="text-sm font-bold text-gray-900 dark:text-white">
                      {product.tenureMin}-{product.tenureMax} months
                    </p>
                  </div>

                  <div className="bg-linear-to-br from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 rounded-xl p-3 border border-purple-200 dark:border-purple-800">
                    <div className="flex items-center gap-2 mb-1">
                      <TrendingUp className="w-4 h-4 text-purple-600 dark:text-purple-400" />
                      <p className="text-xs font-medium text-gray-600 dark:text-gray-400">Processing Fee</p>
                    </div>
                    <p className="text-sm font-bold text-gray-900 dark:text-white">
                      {product.processingFee}%
                    </p>
                  </div>

                  <div className="bg-linear-to-br from-orange-50 to-red-50 dark:from-orange-900/20 dark:to-red-900/20 rounded-xl p-3 border border-orange-200 dark:border-orange-800">
                    <div className="flex items-center gap-2 mb-1">
                      <Calendar className="w-4 h-4 text-orange-600 dark:text-orange-400" />
                      <p className="text-xs font-medium text-gray-600 dark:text-gray-400">Frequency</p>
                    </div>
                    <p className="text-sm font-bold text-gray-900 dark:text-white capitalize">
                      {product.repaymentFrequency}
                    </p>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-2 pt-2">
                  <button
                    onClick={() => handleViewDetails(product)}
                    className="button-hover flex-1 px-4 py-2.5 bg-blue-50 dark:bg-blue-900/20 hover:bg-blue-100 dark:hover:bg-blue-900/30 text-blue-700 dark:text-blue-300 rounded-xl text-sm font-medium border border-blue-200 dark:border-blue-800"
                  >
                    View Details
                  </button>
                  <button
                    onClick={() => handleEdit(product)}
                    className="button-hover p-2.5 bg-gray-50 dark:bg-gray-700 hover:bg-gray-100 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300 rounded-xl border border-gray-200 dark:border-gray-600"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDelete(product)}
                    className="button-hover p-2.5 bg-red-50 dark:bg-red-900/20 hover:bg-red-100 dark:hover:bg-red-900/30 text-red-600 dark:text-red-400 rounded-xl border border-red-200 dark:border-red-800"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
        </div>
      )}

      {/* Empty State */}
      {!loading && filteredProducts.length === 0 && (
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700 p-12">
          <div className="text-center">
            <Package className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
              No loan products found
            </h3>
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">
              Try adjusting your search or create a new loan product.
            </p>
            <button
              onClick={handleCreate}
              className="button-hover px-6 py-3 bg-linear-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white rounded-xl text-sm font-medium inline-flex items-center gap-2"
            >
              <Plus className="w-4 h-4" />
              Create Loan Product
            </button>
          </div>
        </div>
      )}

      {/* Detail Modal */}
      {showDetailModal && selectedProduct && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fadeIn">
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl max-w-3xl w-full max-h-[90vh] overflow-hidden animate-scaleIn">
            {/* Modal Header with Gradient */}
            <div className={`relative bg-linear-to-br ${
              selectedProduct.isActive
                ? 'from-blue-500 to-purple-600'
                : 'from-gray-400 to-gray-500'
            } p-6 text-white`}>
              <div className="absolute top-0 right-0 w-40 h-40 bg-white/10 rounded-full -mr-20 -mt-20" />
              <div className="relative flex items-start justify-between">
                <div>
                  <h3 className="text-2xl font-bold mb-2">{selectedProduct.name}</h3>
                  <p className="text-sm opacity-90">{selectedProduct.description}</p>
                </div>
                <button
                  onClick={() => setShowDetailModal(false)}
                  className="p-2 hover:bg-white/20 rounded-lg transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Modal Body */}
            <div className="p-6 overflow-y-auto max-h-[calc(90vh-200px)]">
              <div className="space-y-6">
                {/* Status Badge */}
                <div className="flex items-center justify-center">
                  {selectedProduct.isActive ? (
                    <span className="px-4 py-2 bg-green-100 dark:bg-green-900/20 text-green-800 dark:text-green-400 rounded-xl text-sm font-medium flex items-center gap-2">
                      <CheckCircle className="w-4 h-4" />
                      Active Product
                    </span>
                  ) : (
                    <span className="px-4 py-2 bg-red-100 dark:bg-red-900/20 text-red-800 dark:text-red-400 rounded-xl text-sm font-medium flex items-center gap-2">
                      <XCircle className="w-4 h-4" />
                      Inactive Product
                    </span>
                  )}
                </div>

                {/* Loan Amount Details */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-linear-to-br from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 rounded-xl p-5 border border-green-200 dark:border-green-800">
                    <p className="text-xs font-medium text-gray-600 dark:text-gray-400 mb-2">Minimum Amount</p>
                    <p className="text-2xl font-bold text-green-600 dark:text-green-400">
                      ${selectedProduct.minAmount.toLocaleString()}
                    </p>
                  </div>
                  <div className="bg-linear-to-br from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 rounded-xl p-5 border border-green-200 dark:border-green-800">
                    <p className="text-xs font-medium text-gray-600 dark:text-gray-400 mb-2">Maximum Amount</p>
                    <p className="text-2xl font-bold text-green-600 dark:text-green-400">
                      ${selectedProduct.maxAmount.toLocaleString()}
                    </p>
                  </div>
                </div>

                {/* Interest & Fees */}
                <div className="bg-gray-50 dark:bg-gray-900/50 rounded-xl p-5">
                  <h4 className="text-base font-semibold text-gray-900 dark:text-white mb-4">
                    Interest & Fees
                  </h4>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">Interest Rate</p>
                      <p className="text-lg font-bold text-gray-900 dark:text-white">
                        {selectedProduct.interestRate}%
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">Interest Type</p>
                      <p className="text-lg font-bold text-gray-900 dark:text-white capitalize">
                        {selectedProduct.interestType}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">Processing Fee</p>
                      <p className="text-lg font-bold text-gray-900 dark:text-white">
                        {selectedProduct.processingFee}%
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">Penalty Rate</p>
                      <p className="text-lg font-bold text-gray-900 dark:text-white">
                        {selectedProduct.penaltyRate}% /day
                      </p>
                    </div>
                  </div>
                </div>

                {/* Tenure & Repayment */}
                <div className="bg-gray-50 dark:bg-gray-900/50 rounded-xl p-5">
                  <h4 className="text-base font-semibold text-gray-900 dark:text-white mb-4">
                    Tenure & Repayment
                  </h4>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">Minimum Tenure</p>
                      <p className="text-lg font-bold text-gray-900 dark:text-white">
                        {selectedProduct.tenureMin} months
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">Maximum Tenure</p>
                      <p className="text-lg font-bold text-gray-900 dark:text-white">
                        {selectedProduct.tenureMax} months
                      </p>
                    </div>
                    <div className="col-span-2">
                      <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">Repayment Frequency</p>
                      <p className="text-lg font-bold text-gray-900 dark:text-white capitalize">
                        {selectedProduct.repaymentFrequency}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Info Alert */}
                <div className="bg-blue-50 dark:bg-blue-900/20 rounded-xl p-4 border border-blue-200 dark:border-blue-800">
                  <div className="flex items-start gap-3">
                    <AlertCircle className="w-5 h-5 text-blue-600 dark:text-blue-400 mt-0.5 shrink-0" />
                    <div>
                      <p className="text-sm font-medium text-blue-900 dark:text-blue-100 mb-1">
                        Product Information
                      </p>
                      <p className="text-sm text-blue-800 dark:text-blue-200">
                        This loan product is {selectedProduct.isActive ? 'currently available' : 'not available'} for new applications. 
                        Interest is calculated using the {selectedProduct.interestType} rate method.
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
                className="button-hover flex-1 px-4 py-2.5 bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300 rounded-xl text-sm font-medium"
              >
                Close
              </button>
              <button
                onClick={() => {
                  setShowDetailModal(false);
                  handleEdit(selectedProduct);
                }}
                className="button-hover flex-1 px-4 py-2.5 bg-linear-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white rounded-xl text-sm font-medium flex items-center justify-center gap-2"
              >
                <Edit2 className="w-4 h-4" />
                Edit Product
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Form Modal for Create/Edit */}
      {showFormModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fadeIn">
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden animate-scaleIn">
            {/* Modal Header */}
            <div className="flex items-start justify-between p-6 border-b border-gray-200 dark:border-gray-700 bg-linear-to-r from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20">
              <div>
                <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
                  {formMode === 'create' ? 'Create New Loan Product' : 'Edit Loan Product'}
                </h3>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                  {formMode === 'create'
                    ? 'Define a new loan product with its terms and conditions'
                    : 'Update the loan product details and settings'}
                </p>
              </div>
              <button
                onClick={() => setShowFormModal(false)}
                className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
              >
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 overflow-y-auto max-h-[calc(90vh-180px)]">
              <div className="space-y-6">
                {/* Basic Information */}
                <div className="bg-gray-50 dark:bg-gray-900/50 rounded-xl p-5">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 bg-blue-50 dark:bg-blue-900/20 rounded-lg flex items-center justify-center">
                      <Package className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                    </div>
                    <h4 className="text-base font-semibold text-gray-900 dark:text-white">
                      Basic Information
                    </h4>
                  </div>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Product Name <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        value={formData.name}
                        onChange={(e) => handleFormChange('name', e.target.value)}
                        placeholder="e.g., Personal Quick Loan"
                        className="w-full px-4 py-2.5 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Description
                      </label>
                      <textarea
                        value={formData.description}
                        onChange={(e) => handleFormChange('description', e.target.value)}
                        placeholder="Describe the loan product and its benefits..."
                        rows={3}
                        className="w-full px-4 py-2.5 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                      />
                    </div>
                    <div>
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={formData.isActive}
                          onChange={(e) => handleFormChange('isActive', e.target.checked)}
                          className="w-4 h-4 text-blue-600 bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-600 rounded focus:ring-2 focus:ring-blue-500"
                        />
                        <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                          Active (available for new applications)
                        </span>
                      </label>
                    </div>
                  </div>
                </div>

                {/* Loan Amount */}
                <div className="bg-gray-50 dark:bg-gray-900/50 rounded-xl p-5">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 bg-green-50 dark:bg-green-900/20 rounded-lg flex items-center justify-center">
                      <DollarSign className="w-5 h-5 text-green-600 dark:text-green-400" />
                    </div>
                    <h4 className="text-base font-semibold text-gray-900 dark:text-white">
                      Loan Amount Range
                    </h4>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Minimum Amount <span className="text-red-500">*</span>
                      </label>
                      <div className="relative">
                        <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <input
                          type="number"
                          value={formData.minAmount}
                          onChange={(e) => handleFormChange('minAmount', e.target.value)}
                          placeholder="0.00"
                          className="w-full pl-10 pr-4 py-2.5 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Maximum Amount <span className="text-red-500">*</span>
                      </label>
                      <div className="relative">
                        <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <input
                          type="number"
                          value={formData.maxAmount}
                          onChange={(e) => handleFormChange('maxAmount', e.target.value)}
                          placeholder="0.00"
                          className="w-full pl-10 pr-4 py-2.5 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Interest & Fees */}
                <div className="bg-gray-50 dark:bg-gray-900/50 rounded-xl p-5">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 bg-purple-50 dark:bg-purple-900/20 rounded-lg flex items-center justify-center">
                      <Percent className="w-5 h-5 text-purple-600 dark:text-purple-400" />
                    </div>
                    <h4 className="text-base font-semibold text-gray-900 dark:text-white">
                      Interest & Fees
                    </h4>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Interest Rate (%) <span className="text-red-500">*</span>
                      </label>
                      <div className="relative">
                        <Percent className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <input
                          type="number"
                          step="0.01"
                          value={formData.interestRate}
                          onChange={(e) => handleFormChange('interestRate', e.target.value)}
                          placeholder="0.00"
                          className="w-full pl-10 pr-4 py-2.5 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Interest Type <span className="text-red-500">*</span>
                      </label>
                      <select
                        value={formData.interestType}
                        onChange={(e) => handleFormChange('interestType', e.target.value)}
                        className="w-full px-4 py-2.5 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                      >
                        <option value="flat">Flat Rate</option>
                        <option value="reducing">Reducing Balance</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Processing Fee (%) <span className="text-red-500">*</span>
                      </label>
                      <div className="relative">
                        <Percent className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <input
                          type="number"
                          step="0.01"
                          value={formData.processingFee}
                          onChange={(e) => handleFormChange('processingFee', e.target.value)}
                          placeholder="0.00"
                          className="w-full pl-10 pr-4 py-2.5 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Penalty Rate (% per day) <span className="text-red-500">*</span>
                      </label>
                      <div className="relative">
                        <Percent className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <input
                          type="number"
                          step="0.01"
                          value={formData.penaltyRate}
                          onChange={(e) => handleFormChange('penaltyRate', e.target.value)}
                          placeholder="0.00"
                          className="w-full pl-10 pr-4 py-2.5 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Tenure & Repayment */}
                <div className="bg-gray-50 dark:bg-gray-900/50 rounded-xl p-5">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 bg-orange-50 dark:bg-orange-900/20 rounded-lg flex items-center justify-center">
                      <Clock className="w-5 h-5 text-orange-600 dark:text-orange-400" />
                    </div>
                    <h4 className="text-base font-semibold text-gray-900 dark:text-white">
                      Tenure & Repayment Schedule
                    </h4>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Minimum Tenure (months) <span className="text-red-500">*</span>
                      </label>
                      <div className="relative">
                        <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <input
                          type="number"
                          value={formData.tenureMin}
                          onChange={(e) => handleFormChange('tenureMin', e.target.value)}
                          placeholder="1"
                          className="w-full pl-10 pr-4 py-2.5 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Maximum Tenure (months) <span className="text-red-500">*</span>
                      </label>
                      <div className="relative">
                        <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <input
                          type="number"
                          value={formData.tenureMax}
                          onChange={(e) => handleFormChange('tenureMax', e.target.value)}
                          placeholder="12"
                          className="w-full pl-10 pr-4 py-2.5 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                    </div>
                    <div className="md:col-span-2">
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Repayment Frequency <span className="text-red-500">*</span>
                      </label>
                      <select
                        value={formData.repaymentFrequency}
                        onChange={(e) => handleFormChange('repaymentFrequency', e.target.value)}
                        className="w-full px-4 py-2.5 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                      >
                        <option value="daily">Daily</option>
                        <option value="weekly">Weekly</option>
                        <option value="monthly">Monthly</option>
                      </select>
                    </div>
                  </div>
                </div>

                {/* Info Alert */}
                <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-4 border border-blue-200 dark:border-blue-800">
                  <div className="flex items-start gap-3">
                    <AlertCircle className="w-5 h-5 text-blue-600 dark:text-blue-400 mt-0.5 shrink-0" />
                    <div>
                      <p className="text-sm font-medium text-blue-900 dark:text-blue-100 mb-1">
                        Important Notes
                      </p>
                      <ul className="text-sm text-blue-800 dark:text-blue-200 space-y-1 list-disc list-inside">
                        <li>Maximum amount must be greater than minimum amount</li>
                        <li>Maximum tenure must be greater than or equal to minimum tenure</li>
                        <li>Interest rate is the annual percentage rate</li>
                        <li>Penalty rate is charged per day on overdue amounts</li>
                      </ul>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="flex items-center gap-3 px-6 pb-6 border-t border-gray-200 dark:border-gray-700 pt-4">
              <button
                onClick={() => setShowFormModal(false)}
                className="button-hover flex-1 px-4 py-2.5 bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300 rounded-xl text-sm font-medium"
              >
                Cancel
              </button>
              <button
                onClick={handleSubmitForm}
                className="button-hover flex-1 px-4 py-2.5 bg-linear-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white rounded-xl text-sm font-medium flex items-center justify-center gap-2"
              >
                <CheckCircle className="w-4 h-4" />
                {formMode === 'create' ? 'Create Product' : 'Update Product'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteModal && selectedProduct && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fadeIn">
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl max-w-md w-full overflow-hidden animate-scaleIn">
            {/* Modal Header */}
            <div className="p-6 border-b border-gray-200 dark:border-gray-700">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-red-100 dark:bg-red-900/20 rounded-full flex items-center justify-center shrink-0">
                  <AlertCircle className="w-6 h-6 text-red-600 dark:text-red-400" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                    Delete Loan Product
                  </h3>
                  <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                    Are you sure you want to delete this loan product?
                  </p>
                </div>
              </div>
            </div>

            {/* Modal Body */}
            <div className="p-6">
              <div className="bg-gray-50 dark:bg-gray-900/50 rounded-lg p-4 border border-gray-200 dark:border-gray-700">
                <p className="text-sm font-medium text-gray-900 dark:text-white mb-1">
                  {selectedProduct.name}
                </p>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  {selectedProduct.description}
                </p>
              </div>

              <div className="mt-4 bg-red-50 dark:bg-red-900/20 rounded-lg p-4 border border-red-200 dark:border-red-800">
                <div className="flex items-start gap-3">
                  <AlertCircle className="w-5 h-5 text-red-600 dark:text-red-400 mt-0.5 shrink-0" />
                  <div>
                    <p className="text-sm font-medium text-red-900 dark:text-red-100 mb-1">
                      Warning
                    </p>
                    <p className="text-sm text-red-800 dark:text-red-200">
                      This action cannot be undone. The product will be permanently deleted from the system.
                      Active loans using this product will not be affected.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="flex items-center gap-3 px-6 pb-6 border-t border-gray-200 dark:border-gray-700 pt-4">
              <button
                onClick={() => setShowDeleteModal(false)}
                className="button-hover flex-1 px-4 py-2.5 bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300 rounded-xl text-sm font-medium"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmDelete}
                className="button-hover flex-1 px-4 py-2.5 bg-red-600 hover:bg-red-700 text-white rounded-xl text-sm font-medium flex items-center justify-center gap-2"
              >
                <Trash2 className="w-4 h-4" />
                Delete Product
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default LoanProducts;
