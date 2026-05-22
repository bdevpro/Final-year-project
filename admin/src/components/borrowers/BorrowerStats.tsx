import { Users, CheckCircle, AlertCircle, XCircle, ArrowUp, ArrowDown } from 'lucide-react';

interface BorrowerStatsProps {
  stats: {
    total: number;
    active: number;
    defaulted: number;
    blacklisted: number;
  };
  isLoading: boolean;
}

const BorrowerStats = ({ stats, isLoading }: BorrowerStatsProps) => {
  const statCards = [
    {
      title: 'Total Borrowers',
      value: stats.total,
      icon: Users,
      trend: '+12%',
      trendUp: true,
      bgGradient: 'from-blue-600 via-blue-500 to-indigo-600',
      iconBg: 'bg-blue-100 dark:bg-blue-900/30',
      iconColor: 'text-blue-600 dark:text-blue-400',
      glowColor: 'shadow-blue-500/20',
    },
    {
      title: 'Active',
      value: stats.active,
      icon: CheckCircle,
      trend: '+8%',
      trendUp: true,
      bgGradient: 'from-green-600 via-emerald-500 to-teal-600',
      iconBg: 'bg-green-100 dark:bg-green-900/30',
      iconColor: 'text-green-600 dark:text-green-400',
      glowColor: 'shadow-green-500/20',
    },
    {
      title: 'Defaulted',
      value: stats.defaulted,
      icon: AlertCircle,
      trend: '-3%',
      trendUp: false,
      bgGradient: 'from-orange-600 via-orange-500 to-amber-600',
      iconBg: 'bg-orange-100 dark:bg-orange-900/30',
      iconColor: 'text-orange-600 dark:text-orange-400',
      glowColor: 'shadow-orange-500/20',
    },
    {
      title: 'Blacklisted',
      value: stats.blacklisted,
      icon: XCircle,
      trend: '+2%',
      trendUp: true,
      bgGradient: 'from-red-600 via-rose-500 to-pink-600',
      iconBg: 'bg-red-100 dark:bg-red-900/30',
      iconColor: 'text-red-600 dark:text-red-400',
      glowColor: 'shadow-red-500/20',
    },
  ];

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className="relative bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700 p-6 overflow-hidden animate-pulse"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="flex-1">
                <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-24 mb-3" />
                <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded w-20" />
              </div>
              <div className="w-14 h-14 bg-gray-200 dark:bg-gray-700 rounded-xl" />
            </div>
            <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-16" />
          </div>
        ))}
      </div>
    );
  }

  return (
    <>
      <style>{`
        @keyframes slideInUp {
          from {
            opacity: 0;
            transform: translateY(30px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes pulse {
          0%, 100% {
            transform: scale(1);
          }
          50% {
            transform: scale(1.05);
          }
        }

        @keyframes shimmer {
          0% {
            background-position: -1000px 0;
          }
          100% {
            background-position: 1000px 0;
          }
        }

        .animate-slide-in-up {
          animation: slideInUp 0.6s ease-out forwards;
        }

        .hover-lift:hover {
          transform: translateY(-8px) scale(1.02);
        }

        .stat-shimmer::before {
          content: '';
          position: absolute;
          top: 0;
          left: -150%;
          width: 50%;
          height: 100%;
          background: linear-gradient(
            90deg,
            transparent,
            rgba(255, 255, 255, 0.1),
            transparent
          );
          animation: shimmer 3s infinite;
        }

        .delay-100 { animation-delay: 0.1s; opacity: 0; }
        .delay-200 { animation-delay: 0.2s; opacity: 0; }
        .delay-300 { animation-delay: 0.3s; opacity: 0; }
        .delay-400 { animation-delay: 0.4s; opacity: 0; }
      `}</style>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {statCards.map((stat, index) => {
          const Icon = stat.icon;
          const TrendIcon = stat.trendUp ? ArrowUp : ArrowDown;
          
          return (
            <div
              key={stat.title}
              className={`relative bg-white dark:bg-gray-800 rounded-2xl shadow-lg hover:shadow-2xl ${stat.glowColor} border border-gray-200 dark:border-gray-700 p-6 overflow-hidden transition-all duration-500 hover-lift animate-slide-in-up delay-${(index + 1) * 100} group cursor-pointer`}
            >
              {/* Animated background shimmer */}
              <div className="stat-shimmer absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
              
              {/* Gradient accent bar */}
              <div className={`absolute top-0 left-0 right-0 h-1 bg-linear-to-r ${stat.bgGradient}`} />
              
              {/* Content */}
              <div className="relative z-10">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-2">
                      {stat.title}
                    </p>
                    <p className="text-4xl font-bold text-gray-900 dark:text-white tracking-tight group-hover:scale-105 transition-transform duration-300">
                      {stat.value.toLocaleString()}
                    </p>
                  </div>
                  
                  {/* Animated icon */}
                  <div className={`${stat.iconBg} rounded-xl p-3.5 shadow-md group-hover:shadow-lg group-hover:scale-110 transition-all duration-300`}>
                    <Icon className={`w-7 h-7 ${stat.iconColor} group-hover:animate-pulse`} />
                  </div>
                </div>

                {/* Trend indicator */}
                <div className="flex items-center gap-1.5">
                  <div className={`flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold ${
                    stat.trendUp 
                      ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400' 
                      : 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400'
                  }`}>
                    <TrendIcon className="w-3 h-3" />
                    <span>{stat.trend}</span>
                  </div>
                  <span className="text-xs text-gray-500 dark:text-gray-500">vs last month</span>
                </div>
              </div>

              {/* Decorative gradient orb */}
              <div className={`absolute -right-8 -bottom-8 w-32 h-32 bg-linear-to-br ${stat.bgGradient} rounded-full opacity-5 group-hover:opacity-10 transition-opacity duration-500 blur-2xl`} />
            </div>
          );
        })}
      </div>
    </>
  );
};

export default BorrowerStats;
