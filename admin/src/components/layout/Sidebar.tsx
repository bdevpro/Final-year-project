import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  Users,
  FileText,
  DollarSign,
  TrendingUp,
  CreditCard,
  Settings,
  BarChart3,
  UserCheck,
  Wallet,
  X,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { useAuth } from "../../contexts/AuthContext";
import { UserRole } from "../../types";
import type { UserRole as UserRoleType } from "../../types";
import { cn } from "../../lib/utils";

interface NavItem {
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  path: string;
  roles: UserRoleType[];
}

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
  isCollapsed: boolean;
  onToggleCollapse: () => void;
}

const Sidebar = ({ isOpen, onClose, isCollapsed, onToggleCollapse }: SidebarProps) => {
  const { user } = useAuth();

  const adminNavItems: NavItem[] = [
    {
      label: "Dashboard",
      icon: LayoutDashboard,
      path: "/",
      roles: [UserRole.ADMIN, UserRole.LOAN_OFFICER, UserRole.FINANCE_OFFICER],
    },
    {
      label: "Borrowers",
      icon: Users,
      path: "/borrowers",
      roles: [UserRole.ADMIN, UserRole.LOAN_OFFICER],
    },
    {
      label: "Loan Applications",
      icon: FileText,
      path: "/loan-applications",
      roles: [UserRole.ADMIN, UserRole.LOAN_OFFICER],
    },
    {
      label: "Active Loans",
      icon: CreditCard,
      path: "/loans",
      roles: [UserRole.ADMIN, UserRole.LOAN_OFFICER, UserRole.FINANCE_OFFICER],
    },
    {
      label: "Disbursements",
      icon: TrendingUp,
      path: "/disbursements",
      roles: [UserRole.ADMIN, UserRole.FINANCE_OFFICER],
    },
    {
      label: "Payments",
      icon: DollarSign,
      path: "/payments",
      roles: [UserRole.ADMIN, UserRole.FINANCE_OFFICER],
    },
    {
      label: "Loan Products",
      icon: Wallet,
      path: "/loan-products",
      roles: [UserRole.ADMIN],
    },
    {
      label: "Reports",
      icon: BarChart3,
      path: "/reports",
      roles: [UserRole.ADMIN, UserRole.FINANCE_OFFICER, UserRole.AUDITOR],
    },
    {
      label: "Accounting",
      icon: TrendingUp,
      path: "/accounting",
      roles: [UserRole.ADMIN, UserRole.FINANCE_OFFICER],
    },
    {
      label: "User Management",
      icon: UserCheck,
      path: "/users",
      roles: [UserRole.ADMIN],
    },
    {
      label: "Settings",
      icon: Settings,
      path: "/settings",
      roles: [UserRole.ADMIN],
    },
  ];

  const borrowerNavItems: NavItem[] = [
    {
      label: "Dashboard",
      icon: LayoutDashboard,
      path: "/borrower",
      roles: [UserRole.BORROWER],
    },
    {
      label: "My Loans",
      icon: CreditCard,
      path: "/borrower/loans",
      roles: [UserRole.BORROWER],
    },
    {
      label: "Applications",
      icon: FileText,
      path: "/borrower/applications",
      roles: [UserRole.BORROWER],
    },
    {
      label: "Payments",
      icon: DollarSign,
      path: "/borrower/payments",
      roles: [UserRole.BORROWER],
    },
    {
      label: "Profile",
      icon: UserCheck,
      path: "/borrower/profile",
      roles: [UserRole.BORROWER],
    },
  ];

  const navItems =
    user?.role === UserRole.BORROWER ? borrowerNavItems : adminNavItems;

  const filteredNavItems = navItems.filter((item) =>
    user?.role ? item.roles.includes(user.role) : false
  );

  return (
    <>
      {/* Overlay for mobile */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40 lg:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          "fixed top-0 left-0 z-50 h-screen bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-800 transition-all duration-300 ease-in-out lg:translate-x-0 overflow-x-hidden",
          isOpen ? "translate-x-0" : "-translate-x-full",
          isCollapsed ? "w-20" : "w-64"
        )}
      >
        {/* Logo & Close Button */}
        <div className="relative flex items-center justify-between h-16 px-6 border-b border-gray-200 dark:border-gray-800">
          <div className={cn("flex items-center space-x-3", isCollapsed && "justify-center w-full")}>
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center shadow-sm">
              <Wallet className="w-5 h-5 text-white" />
            </div>
            {!isCollapsed && (
              <span className="text-xl font-bold text-gray-900 dark:text-white">
                MicroLoan
              </span>
            )}
          </div>
          {!isCollapsed && (
            <button
              onClick={onClose}
              className="lg:hidden text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
            >
              <X className="w-5 h-5" />
            </button>
          )}
          
          {/* Collapse Toggle on Division Line */}
          <button
            onClick={onToggleCollapse}
            className="hidden lg:flex absolute -right-3 top-1/2 -translate-y-1/2 w-6 h-6 items-center justify-center bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-full text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 shadow-sm hover:shadow-md transition-all z-10"
            title={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {isCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-3 py-4 overflow-y-auto overflow-x-hidden">
          <ul className="space-y-1">
            {filteredNavItems.map((item) => (
              <li key={item.path}>
                <NavLink
                  to={item.path}
                  onClick={onClose}
                  className={({ isActive }) =>
                    cn(
                      "flex items-center space-x-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors duration-200 group relative",
                      isActive
                        ? "bg-blue-50 text-blue-600 dark:bg-blue-900/20 dark:text-blue-400"
                        : "text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800",
                      isCollapsed && "justify-center"
                    )
                  }
                  title={isCollapsed ? item.label : ""}
                >
                  <item.icon className="w-5 h-5 shrink-0" />
                  {!isCollapsed && <span>{item.label}</span>}
                  
                  {/* Tooltip for collapsed state */}
                  {isCollapsed && (
                    <div className="absolute left-full ml-2 px-3 py-1.5 bg-gray-900 dark:bg-gray-700 text-white text-xs rounded-lg whitespace-nowrap opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 pointer-events-none z-50">
                      {item.label}
                      <div className="absolute right-full top-1/2 -translate-y-1/2 border-4 border-transparent border-r-gray-900 dark:border-r-gray-700" />
                    </div>
                  )}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
      </aside>
    </>
  );
};

export default Sidebar;
