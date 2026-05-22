import { useState } from 'react';
import {
  Settings as SettingsIcon,
  Building2,
  DollarSign,
  Shield,
  Bell,
  Globe,
  Database,
  Save,
  AlertCircle,
  CheckCircle,
  Lock,
  Mail,
  Smartphone,
  Calendar,
  Percent,
  Clock,
} from 'lucide-react';

const Settings = () => {
  const [activeTab, setActiveTab] = useState<
    'company' | 'loan' | 'system' | 'notifications' | 'security' | 'backup'
  >('company');
  const [isSaving, setIsSaving] = useState(false);

  // Company Settings
  const [companySettings, setCompanySettings] = useState({
    companyName: 'MicroLoan Management System',
    email: 'info@microloan.com',
    phone: '+1234567890',
    address: '123 Business Street, City, Country',
    registrationNumber: 'REG-2025-001',
    taxId: 'TAX-123456',
    website: 'https://microloan.com',
    logo: '',
  });

  // Loan Settings
  const [loanSettings, setLoanSettings] = useState({
    defaultInterestRate: 15.0,
    defaultInterestType: 'reducing' as 'flat' | 'reducing',
    defaultPenaltyRate: 2.0,
    defaultProcessingFee: 5.0,
    defaultRepaymentFrequency: 'monthly' as 'weekly' | 'monthly',
    minLoanAmount: 1000,
    maxLoanAmount: 100000,
    minTenure: 1,
    maxTenure: 36,
    gracePeriodDays: 3,
    allowPartialPayments: true,
    autoCalculateInterest: true,
  });

  // System Settings
  const [systemSettings, setSystemSettings] = useState({
    currency: 'USD',
    currencySymbol: '$',
    dateFormat: 'MM/DD/YYYY',
    timeZone: 'UTC',
    fiscalYearStart: '01-01',
    sessionTimeout: 30,
    itemsPerPage: 20,
    enableDarkMode: true,
  });

  // Notification Settings
  const [notificationSettings, setNotificationSettings] = useState({
    emailEnabled: true,
    smsEnabled: false,
    notifyLoanApproval: true,
    notifyLoanDisbursement: true,
    notifyPaymentReceived: true,
    notifyPaymentDue: true,
    notifyPaymentOverdue: true,
    reminderDaysBefore: 3,
    overdueReminderFrequency: 'daily' as 'daily' | 'weekly',
  });

  // Security Settings
  const [securitySettings, setSecuritySettings] = useState({
    passwordMinLength: 8,
    passwordRequireUppercase: true,
    passwordRequireLowercase: true,
    passwordRequireNumbers: true,
    passwordRequireSpecialChars: true,
    passwordExpiryDays: 90,
    maxLoginAttempts: 5,
    lockoutDurationMinutes: 30,
    enableTwoFactor: false,
    sessionIdleTimeout: 30,
  });

  // Backup Settings
  const [backupSettings, setBackupSettings] = useState({
    autoBackupEnabled: true,
    backupFrequency: 'daily' as 'daily' | 'weekly' | 'monthly',
    backupTime: '02:00',
    retentionDays: 30,
    lastBackupDate: '2026-01-10T02:00:00Z',
    backupLocation: '/var/backups/microloan',
  });

  const handleSave = async (section: string) => {
    setIsSaving(true);
    // TODO: API call to save settings
    setTimeout(() => {
      setIsSaving(false);
      alert(`${section} settings saved successfully!`);
    }, 1000);
  };

  const tabs = [
    { id: 'company' as const, label: 'Company Info', icon: Building2 },
    { id: 'loan' as const, label: 'Loan Defaults', icon: DollarSign },
    { id: 'system' as const, label: 'System', icon: Globe },
    { id: 'notifications' as const, label: 'Notifications', icon: Bell },
    { id: 'security' as const, label: 'Security', icon: Shield },
    { id: 'backup' as const, label: 'Backup', icon: Database },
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

        .animate-fadeIn {
          animation: fadeIn 0.5s ease-out;
        }

        .animate-slideIn {
          animation: slideIn 0.3s ease-out;
        }

        @keyframes slideIn {
          from {
            opacity: 0;
            transform: translateX(-10px);
          }
          to {
            opacity: 1;
            transform: translateX(0);
          }
        }

        .button-hover {
          transition: all 0.2s ease;
        }

        .button-hover:hover {
          transform: scale(1.02);
        }

        .card-hover {
          transition: all 0.3s ease;
        }

        .card-hover:hover {
          transform: translateY(-4px);
          box-shadow: 0 12px 24px -8px rgba(0, 0, 0, 0.2);
        }

        .tab-button {
          transition: all 0.2s ease;
        }
      `}</style>

      {/* Header */}
      <div className="bg-linear-to-r from-blue-600 to-purple-600 rounded-2xl shadow-lg p-6 text-white">
        <div className="flex items-center gap-3 mb-2">
          <SettingsIcon className="w-8 h-8" />
          <h1 className="text-2xl font-bold">System Settings</h1>
        </div>
        <p className="text-blue-100">
          Configure system preferences, defaults, and security settings
        </p>
      </div>

      {/* Tabs */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700 overflow-hidden">
        <div className="flex items-center gap-2 p-2 border-b border-gray-200 dark:border-gray-700 overflow-x-auto">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`tab-button flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium whitespace-nowrap ${
                  activeTab === tab.id
                    ? 'bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400'
                    : 'text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700'
                }`}
              >
                <Icon className="w-4 h-4" />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Tab Content */}
        <div className="p-6">
          {/* Company Settings */}
          {activeTab === 'company' && (
            <div className="space-y-6 animate-slideIn">
              <div>
                <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Company Information</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Company Name *
                    </label>
                    <input
                      type="text"
                      value={companySettings.companyName}
                      onChange={(e) =>
                        setCompanySettings({ ...companySettings, companyName: e.target.value })
                      }
                      className="w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-xl text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Email *
                    </label>
                    <input
                      type="email"
                      value={companySettings.email}
                      onChange={(e) => setCompanySettings({ ...companySettings, email: e.target.value })}
                      className="w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-xl text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Phone *
                    </label>
                    <input
                      type="tel"
                      value={companySettings.phone}
                      onChange={(e) => setCompanySettings({ ...companySettings, phone: e.target.value })}
                      className="w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-xl text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Website
                    </label>
                    <input
                      type="url"
                      value={companySettings.website}
                      onChange={(e) => setCompanySettings({ ...companySettings, website: e.target.value })}
                      className="w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-xl text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Registration Number
                    </label>
                    <input
                      type="text"
                      value={companySettings.registrationNumber}
                      onChange={(e) =>
                        setCompanySettings({ ...companySettings, registrationNumber: e.target.value })
                      }
                      className="w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-xl text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Tax ID
                    </label>
                    <input
                      type="text"
                      value={companySettings.taxId}
                      onChange={(e) => setCompanySettings({ ...companySettings, taxId: e.target.value })}
                      className="w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-xl text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Address *
                    </label>
                    <textarea
                      value={companySettings.address}
                      onChange={(e) => setCompanySettings({ ...companySettings, address: e.target.value })}
                      rows={3}
                      className="w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-xl text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>

                <div className="flex justify-end mt-6">
                  <button
                    onClick={() => handleSave('Company')}
                    disabled={isSaving}
                    className="button-hover px-6 py-2.5 bg-linear-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white rounded-xl text-sm font-medium flex items-center gap-2 disabled:opacity-50"
                  >
                    <Save className="w-4 h-4" />
                    Save Changes
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Loan Settings */}
          {activeTab === 'loan' && (
            <div className="space-y-6 animate-slideIn">
              <div>
                <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Default Loan Settings</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      <Percent className="w-4 h-4 inline mr-1" />
                      Default Interest Rate (%)
                    </label>
                    <input
                      type="number"
                      step="0.1"
                      value={loanSettings.defaultInterestRate}
                      onChange={(e) =>
                        setLoanSettings({ ...loanSettings, defaultInterestRate: parseFloat(e.target.value) })
                      }
                      className="w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-xl text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Interest Type
                    </label>
                    <select
                      value={loanSettings.defaultInterestType}
                      onChange={(e) =>
                        setLoanSettings({
                          ...loanSettings,
                          defaultInterestType: e.target.value as 'flat' | 'reducing',
                        })
                      }
                      className="w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-xl text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="flat">Flat Rate</option>
                      <option value="reducing">Reducing Balance</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      <Percent className="w-4 h-4 inline mr-1" />
                      Penalty Rate (% per day)
                    </label>
                    <input
                      type="number"
                      step="0.1"
                      value={loanSettings.defaultPenaltyRate}
                      onChange={(e) =>
                        setLoanSettings({ ...loanSettings, defaultPenaltyRate: parseFloat(e.target.value) })
                      }
                      className="w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-xl text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      <Percent className="w-4 h-4 inline mr-1" />
                      Processing Fee (%)
                    </label>
                    <input
                      type="number"
                      step="0.1"
                      value={loanSettings.defaultProcessingFee}
                      onChange={(e) =>
                        setLoanSettings({ ...loanSettings, defaultProcessingFee: parseFloat(e.target.value) })
                      }
                      className="w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-xl text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Repayment Frequency
                    </label>
                    <select
                      value={loanSettings.defaultRepaymentFrequency}
                      onChange={(e) =>
                        setLoanSettings({
                          ...loanSettings,
                          defaultRepaymentFrequency: e.target.value as 'weekly' | 'monthly',
                        })
                      }
                      className="w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-xl text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="weekly">Weekly</option>
                      <option value="monthly">Monthly</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      <Calendar className="w-4 h-4 inline mr-1" />
                      Grace Period (Days)
                    </label>
                    <input
                      type="number"
                      value={loanSettings.gracePeriodDays}
                      onChange={(e) =>
                        setLoanSettings({ ...loanSettings, gracePeriodDays: parseInt(e.target.value) })
                      }
                      className="w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-xl text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Min Loan Amount
                    </label>
                    <input
                      type="number"
                      value={loanSettings.minLoanAmount}
                      onChange={(e) =>
                        setLoanSettings({ ...loanSettings, minLoanAmount: parseInt(e.target.value) })
                      }
                      className="w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-xl text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Max Loan Amount
                    </label>
                    <input
                      type="number"
                      value={loanSettings.maxLoanAmount}
                      onChange={(e) =>
                        setLoanSettings({ ...loanSettings, maxLoanAmount: parseInt(e.target.value) })
                      }
                      className="w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-xl text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Min Tenure (Months)
                    </label>
                    <input
                      type="number"
                      value={loanSettings.minTenure}
                      onChange={(e) => setLoanSettings({ ...loanSettings, minTenure: parseInt(e.target.value) })}
                      className="w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-xl text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Max Tenure (Months)
                    </label>
                    <input
                      type="number"
                      value={loanSettings.maxTenure}
                      onChange={(e) => setLoanSettings({ ...loanSettings, maxTenure: parseInt(e.target.value) })}
                      className="w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-xl text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                  <label className="flex items-center gap-2 p-4 bg-gray-50 dark:bg-gray-700 rounded-xl cursor-pointer">
                    <input
                      type="checkbox"
                      checked={loanSettings.allowPartialPayments}
                      onChange={(e) =>
                        setLoanSettings({ ...loanSettings, allowPartialPayments: e.target.checked })
                      }
                      className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-2 focus:ring-blue-500"
                    />
                    <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                      Allow Partial Payments
                    </span>
                  </label>

                  <label className="flex items-center gap-2 p-4 bg-gray-50 dark:bg-gray-700 rounded-xl cursor-pointer">
                    <input
                      type="checkbox"
                      checked={loanSettings.autoCalculateInterest}
                      onChange={(e) =>
                        setLoanSettings({ ...loanSettings, autoCalculateInterest: e.target.checked })
                      }
                      className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-2 focus:ring-blue-500"
                    />
                    <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                      Auto-Calculate Interest
                    </span>
                  </label>
                </div>

                <div className="flex justify-end mt-6">
                  <button
                    onClick={() => handleSave('Loan')}
                    disabled={isSaving}
                    className="button-hover px-6 py-2.5 bg-linear-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white rounded-xl text-sm font-medium flex items-center gap-2 disabled:opacity-50"
                  >
                    <Save className="w-4 h-4" />
                    Save Changes
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* System Settings */}
          {activeTab === 'system' && (
            <div className="space-y-6 animate-slideIn">
              <div>
                <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">System Preferences</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Currency
                    </label>
                    <select
                      value={systemSettings.currency}
                      onChange={(e) => setSystemSettings({ ...systemSettings, currency: e.target.value })}
                      className="w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-xl text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="USD">USD - US Dollar</option>
                      <option value="EUR">EUR - Euro</option>
                      <option value="GBP">GBP - British Pound</option>
                      <option value="NGN">NGN - Nigerian Naira</option>
                      <option value="KES">KES - Kenyan Shilling</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Currency Symbol
                    </label>
                    <input
                      type="text"
                      value={systemSettings.currencySymbol}
                      onChange={(e) => setSystemSettings({ ...systemSettings, currencySymbol: e.target.value })}
                      className="w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-xl text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Date Format
                    </label>
                    <select
                      value={systemSettings.dateFormat}
                      onChange={(e) => setSystemSettings({ ...systemSettings, dateFormat: e.target.value })}
                      className="w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-xl text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="MM/DD/YYYY">MM/DD/YYYY</option>
                      <option value="DD/MM/YYYY">DD/MM/YYYY</option>
                      <option value="YYYY-MM-DD">YYYY-MM-DD</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Time Zone
                    </label>
                    <select
                      value={systemSettings.timeZone}
                      onChange={(e) => setSystemSettings({ ...systemSettings, timeZone: e.target.value })}
                      className="w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-xl text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="UTC">UTC</option>
                      <option value="America/New_York">America/New York</option>
                      <option value="Europe/London">Europe/London</option>
                      <option value="Africa/Lagos">Africa/Lagos</option>
                      <option value="Africa/Nairobi">Africa/Nairobi</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Fiscal Year Start
                    </label>
                    <input
                      type="text"
                      value={systemSettings.fiscalYearStart}
                      onChange={(e) => setSystemSettings({ ...systemSettings, fiscalYearStart: e.target.value })}
                      placeholder="MM-DD"
                      className="w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-xl text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      <Clock className="w-4 h-4 inline mr-1" />
                      Session Timeout (Minutes)
                    </label>
                    <input
                      type="number"
                      value={systemSettings.sessionTimeout}
                      onChange={(e) =>
                        setSystemSettings({ ...systemSettings, sessionTimeout: parseInt(e.target.value) })
                      }
                      className="w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-xl text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Items Per Page
                    </label>
                    <select
                      value={systemSettings.itemsPerPage}
                      onChange={(e) =>
                        setSystemSettings({ ...systemSettings, itemsPerPage: parseInt(e.target.value) })
                      }
                      className="w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-xl text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value={10}>10</option>
                      <option value={20}>20</option>
                      <option value={50}>50</option>
                      <option value={100}>100</option>
                    </select>
                  </div>

                  <div>
                    <label className="flex items-center gap-2 p-4 bg-gray-50 dark:bg-gray-700 rounded-xl cursor-pointer">
                      <input
                        type="checkbox"
                        checked={systemSettings.enableDarkMode}
                        onChange={(e) => setSystemSettings({ ...systemSettings, enableDarkMode: e.target.checked })}
                        className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-2 focus:ring-blue-500"
                      />
                      <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                        Enable Dark Mode by Default
                      </span>
                    </label>
                  </div>
                </div>

                <div className="flex justify-end mt-6">
                  <button
                    onClick={() => handleSave('System')}
                    disabled={isSaving}
                    className="button-hover px-6 py-2.5 bg-linear-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white rounded-xl text-sm font-medium flex items-center gap-2 disabled:opacity-50"
                  >
                    <Save className="w-4 h-4" />
                    Save Changes
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Notification Settings */}
          {activeTab === 'notifications' && (
            <div className="space-y-6 animate-slideIn">
              <div>
                <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                  Notification Preferences
                </h2>

                <div className="space-y-4">
                  <div className="bg-blue-50 dark:bg-blue-900/20 rounded-xl p-4 border border-blue-200 dark:border-blue-800">
                    <div className="flex items-start gap-3">
                      <Bell className="w-5 h-5 text-blue-600 dark:text-blue-400 mt-0.5" />
                      <div>
                        <h3 className="text-sm font-semibold text-blue-900 dark:text-blue-100 mb-1">
                          Notification Channels
                        </h3>
                        <p className="text-sm text-blue-800 dark:text-blue-200">
                          Configure which notification channels are active
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <label className="flex items-center gap-2 p-4 bg-gray-50 dark:bg-gray-700 rounded-xl cursor-pointer">
                      <input
                        type="checkbox"
                        checked={notificationSettings.emailEnabled}
                        onChange={(e) =>
                          setNotificationSettings({ ...notificationSettings, emailEnabled: e.target.checked })
                        }
                        className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-2 focus:ring-blue-500"
                      />
                      <Mail className="w-5 h-5 text-gray-500" />
                      <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                        Email Notifications
                      </span>
                    </label>

                    <label className="flex items-center gap-2 p-4 bg-gray-50 dark:bg-gray-700 rounded-xl cursor-pointer">
                      <input
                        type="checkbox"
                        checked={notificationSettings.smsEnabled}
                        onChange={(e) =>
                          setNotificationSettings({ ...notificationSettings, smsEnabled: e.target.checked })
                        }
                        className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-2 focus:ring-blue-500"
                      />
                      <Smartphone className="w-5 h-5 text-gray-500" />
                      <span className="text-sm font-medium text-gray-700 dark:text-gray-300">SMS Notifications</span>
                    </label>
                  </div>

                  <div className="bg-gray-50 dark:bg-gray-700 rounded-xl p-4">
                    <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-3">
                      Notify Users When:
                    </h3>
                    <div className="space-y-2">
                      {[
                        { key: 'notifyLoanApproval', label: 'Loan is approved' },
                        { key: 'notifyLoanDisbursement', label: 'Loan is disbursed' },
                        { key: 'notifyPaymentReceived', label: 'Payment is received' },
                        { key: 'notifyPaymentDue', label: 'Payment is due' },
                        { key: 'notifyPaymentOverdue', label: 'Payment is overdue' },
                      ].map((item) => (
                        <label key={item.key} className="flex items-center gap-2 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={notificationSettings[item.key as keyof typeof notificationSettings] as boolean}
                            onChange={(e) =>
                              setNotificationSettings({ ...notificationSettings, [item.key]: e.target.checked })
                            }
                            className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-2 focus:ring-blue-500"
                          />
                          <span className="text-sm text-gray-700 dark:text-gray-300">{item.label}</span>
                        </label>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Reminder Days Before Due
                      </label>
                      <input
                        type="number"
                        value={notificationSettings.reminderDaysBefore}
                        onChange={(e) =>
                          setNotificationSettings({
                            ...notificationSettings,
                            reminderDaysBefore: parseInt(e.target.value),
                          })
                        }
                        className="w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-xl text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Overdue Reminder Frequency
                      </label>
                      <select
                        value={notificationSettings.overdueReminderFrequency}
                        onChange={(e) =>
                          setNotificationSettings({
                            ...notificationSettings,
                            overdueReminderFrequency: e.target.value as 'daily' | 'weekly',
                          })
                        }
                        className="w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-xl text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                      >
                        <option value="daily">Daily</option>
                        <option value="weekly">Weekly</option>
                      </select>
                    </div>
                  </div>
                </div>

                <div className="flex justify-end mt-6">
                  <button
                    onClick={() => handleSave('Notification')}
                    disabled={isSaving}
                    className="button-hover px-6 py-2.5 bg-linear-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white rounded-xl text-sm font-medium flex items-center gap-2 disabled:opacity-50"
                  >
                    <Save className="w-4 h-4" />
                    Save Changes
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Security Settings */}
          {activeTab === 'security' && (
            <div className="space-y-6 animate-slideIn">
              <div>
                <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Security Settings</h2>

                <div className="bg-red-50 dark:bg-red-900/20 rounded-xl p-4 border border-red-200 dark:border-red-800 mb-6">
                  <div className="flex items-start gap-3">
                    <AlertCircle className="w-5 h-5 text-red-600 dark:text-red-400 mt-0.5" />
                    <div>
                      <h3 className="text-sm font-semibold text-red-900 dark:text-red-100 mb-1">
                        Important Security Notice
                      </h3>
                      <p className="text-sm text-red-800 dark:text-red-200">
                        Changes to security settings will affect all users. Please review carefully before saving.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="space-y-6">
                  <div>
                    <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-3">Password Policy</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          <Lock className="w-4 h-4 inline mr-1" />
                          Minimum Length
                        </label>
                        <input
                          type="number"
                          value={securitySettings.passwordMinLength}
                          onChange={(e) =>
                            setSecuritySettings({
                              ...securitySettings,
                              passwordMinLength: parseInt(e.target.value),
                            })
                          }
                          className="w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-xl text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Password Expiry (Days)
                        </label>
                        <input
                          type="number"
                          value={securitySettings.passwordExpiryDays}
                          onChange={(e) =>
                            setSecuritySettings({
                              ...securitySettings,
                              passwordExpiryDays: parseInt(e.target.value),
                            })
                          }
                          className="w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-xl text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-4">
                      {[
                        { key: 'passwordRequireUppercase', label: 'Require uppercase letters' },
                        { key: 'passwordRequireLowercase', label: 'Require lowercase letters' },
                        { key: 'passwordRequireNumbers', label: 'Require numbers' },
                        { key: 'passwordRequireSpecialChars', label: 'Require special characters' },
                      ].map((item) => (
                        <label key={item.key} className="flex items-center gap-2 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={securitySettings[item.key as keyof typeof securitySettings] as boolean}
                            onChange={(e) =>
                              setSecuritySettings({ ...securitySettings, [item.key]: e.target.checked })
                            }
                            className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-2 focus:ring-blue-500"
                          />
                          <span className="text-sm text-gray-700 dark:text-gray-300">{item.label}</span>
                        </label>
                      ))}
                    </div>
                  </div>

                  <div>
                    <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-3">Login Security</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Max Login Attempts
                        </label>
                        <input
                          type="number"
                          value={securitySettings.maxLoginAttempts}
                          onChange={(e) =>
                            setSecuritySettings({
                              ...securitySettings,
                              maxLoginAttempts: parseInt(e.target.value),
                            })
                          }
                          className="w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-xl text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Lockout Duration (Minutes)
                        </label>
                        <input
                          type="number"
                          value={securitySettings.lockoutDurationMinutes}
                          onChange={(e) =>
                            setSecuritySettings({
                              ...securitySettings,
                              lockoutDurationMinutes: parseInt(e.target.value),
                            })
                          }
                          className="w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-xl text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Session Idle Timeout (Minutes)
                        </label>
                        <input
                          type="number"
                          value={securitySettings.sessionIdleTimeout}
                          onChange={(e) =>
                            setSecuritySettings({
                              ...securitySettings,
                              sessionIdleTimeout: parseInt(e.target.value),
                            })
                          }
                          className="w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-xl text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>

                      <div>
                        <label className="flex items-center gap-2 p-4 bg-gray-50 dark:bg-gray-700 rounded-xl cursor-pointer h-full">
                          <input
                            type="checkbox"
                            checked={securitySettings.enableTwoFactor}
                            onChange={(e) =>
                              setSecuritySettings({ ...securitySettings, enableTwoFactor: e.target.checked })
                            }
                            className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-2 focus:ring-blue-500"
                          />
                          <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                            Enable Two-Factor Authentication
                          </span>
                        </label>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex justify-end mt-6">
                  <button
                    onClick={() => handleSave('Security')}
                    disabled={isSaving}
                    className="button-hover px-6 py-2.5 bg-linear-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white rounded-xl text-sm font-medium flex items-center gap-2 disabled:opacity-50"
                  >
                    <Save className="w-4 h-4" />
                    Save Changes
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Backup Settings */}
          {activeTab === 'backup' && (
            <div className="space-y-6 animate-slideIn">
              <div>
                <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Backup & Maintenance</h2>

                <div className="bg-green-50 dark:bg-green-900/20 rounded-xl p-4 border border-green-200 dark:border-green-800 mb-6">
                  <div className="flex items-start gap-3">
                    <CheckCircle className="w-5 h-5 text-green-600 dark:text-green-400 mt-0.5" />
                    <div>
                      <h3 className="text-sm font-semibold text-green-900 dark:text-green-100 mb-1">
                        Last Backup Successful
                      </h3>
                      <p className="text-sm text-green-800 dark:text-green-200">
                        {new Date(backupSettings.lastBackupDate).toLocaleString()}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="flex items-center gap-2 p-4 bg-gray-50 dark:bg-gray-700 rounded-xl cursor-pointer">
                      <input
                        type="checkbox"
                        checked={backupSettings.autoBackupEnabled}
                        onChange={(e) =>
                          setBackupSettings({ ...backupSettings, autoBackupEnabled: e.target.checked })
                        }
                        className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-2 focus:ring-blue-500"
                      />
                      <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                        Enable Automatic Backups
                      </span>
                    </label>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Backup Frequency
                    </label>
                    <select
                      value={backupSettings.backupFrequency}
                      onChange={(e) =>
                        setBackupSettings({
                          ...backupSettings,
                          backupFrequency: e.target.value as 'daily' | 'weekly' | 'monthly',
                        })
                      }
                      className="w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-xl text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="daily">Daily</option>
                      <option value="weekly">Weekly</option>
                      <option value="monthly">Monthly</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Backup Time
                    </label>
                    <input
                      type="time"
                      value={backupSettings.backupTime}
                      onChange={(e) => setBackupSettings({ ...backupSettings, backupTime: e.target.value })}
                      className="w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-xl text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Retention Period (Days)
                    </label>
                    <input
                      type="number"
                      value={backupSettings.retentionDays}
                      onChange={(e) =>
                        setBackupSettings({ ...backupSettings, retentionDays: parseInt(e.target.value) })
                      }
                      className="w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-xl text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Backup Location
                    </label>
                    <input
                      type="text"
                      value={backupSettings.backupLocation}
                      onChange={(e) => setBackupSettings({ ...backupSettings, backupLocation: e.target.value })}
                      className="w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-xl text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between mt-6 p-4 bg-gray-50 dark:bg-gray-700 rounded-xl">
                  <div>
                    <p className="text-sm font-medium text-gray-900 dark:text-white">Manual Backup</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">Create an immediate backup</p>
                  </div>
                  <button className="button-hover px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium flex items-center gap-2">
                    <Database className="w-4 h-4" />
                    Backup Now
                  </button>
                </div>

                <div className="flex justify-end mt-6">
                  <button
                    onClick={() => handleSave('Backup')}
                    disabled={isSaving}
                    className="button-hover px-6 py-2.5 bg-linear-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white rounded-xl text-sm font-medium flex items-center gap-2 disabled:opacity-50"
                  >
                    <Save className="w-4 h-4" />
                    Save Changes
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Settings;
