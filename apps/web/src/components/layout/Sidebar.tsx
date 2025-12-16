import { Link, useLocation } from 'react-router-dom';
import { useSettingsStore, useAuthStore } from '@satsight/shared';
import { 
  LayoutDashboard, 
  ArrowLeftRight, 
  Wallet, 
  PieChart, 
  Settings,
  LogOut,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import { useSignOut } from '../../hooks/useAuth';

const navItems = [
  { path: '/', icon: LayoutDashboard, label: 'Dashboard' },
  { path: '/transactions', icon: ArrowLeftRight, label: 'Transactions' },
  { path: '/accounts', icon: Wallet, label: 'Accounts' },
  { path: '/budgets', icon: PieChart, label: 'Budgets' },
  { path: '/settings', icon: Settings, label: 'Settings' },
];

export function Sidebar() {
  const location = useLocation();
  const { profile } = useAuthStore();
  const { sidebarCollapsed, setSidebarCollapsed } = useSettingsStore();
  const signOut = useSignOut();

  return (
    <aside
      className={`
        relative flex flex-col bg-dark-900 border-r border-dark-800
        transition-all duration-300 ease-in-out
        ${sidebarCollapsed ? 'w-20' : 'w-64'}
      `}
    >
      {/* Logo */}
      <div className="h-16 flex items-center px-4 border-b border-dark-800">
        <Link to="/" className="flex items-center gap-3">
          <div className="w-10 h-10 bg-bitcoin-500 rounded-xl flex items-center justify-center flex-shrink-0 bitcoin-glow">
            <svg viewBox="0 0 24 24" className="w-6 h-6 text-white" fill="currentColor">
              <path d="M14.24 10.56C13.93 9.8 12.96 9.55 12.31 9.55H11.18L11.6 7.88H12.73C13.38 7.88 14.06 7.63 14.22 6.88C14.38 6.13 13.84 5.63 13.2 5.63H12.07L12.31 4.5H10.93L10.69 5.63H8.5L8.06 7.88H8.5C8.77 7.88 9 8.11 9 8.38L8.32 11.51C8.27 11.73 8.05 11.88 7.82 11.88H7.38L6.94 14.13H9.13L8.7 16.38H10.08L10.51 14.13H11.64C13.19 14.13 14.68 13.06 15 11.5C15.19 10.63 14.91 10.56 14.24 10.56ZM12.77 11.25C12.62 11.88 12 12.13 11.46 12.13H10.6L11 10.2H11.86C12.4 10.2 12.92 10.63 12.77 11.25Z"/>
            </svg>
          </div>
          {!sidebarCollapsed && (
            <span className="text-xl font-bold text-white">SatSight</span>
          )}
        </Link>
      </div>

      {/* Collapse toggle */}
      <button
        onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
        className="absolute -right-3 top-20 w-6 h-6 bg-dark-800 border border-dark-700 rounded-full flex items-center justify-center text-dark-400 hover:text-white hover:bg-dark-700 transition-colors"
      >
        {sidebarCollapsed ? (
          <ChevronRight className="w-4 h-4" />
        ) : (
          <ChevronLeft className="w-4 h-4" />
        )}
      </button>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-1">
        {navItems.map((item) => {
          const isActive = location.pathname === item.path;
          const Icon = item.icon;

          return (
            <Link
              key={item.path}
              to={item.path}
              className={`
                flex items-center gap-3 px-3 py-3 rounded-xl
                transition-all duration-200
                ${isActive
                  ? 'bg-bitcoin-500/10 text-bitcoin-500 border-l-2 border-bitcoin-500'
                  : 'text-dark-400 hover:text-white hover:bg-dark-800'
                }
              `}
            >
              <Icon className={`w-5 h-5 flex-shrink-0 ${isActive ? 'text-bitcoin-500' : ''}`} />
              {!sidebarCollapsed && (
                <span className="font-medium">{item.label}</span>
              )}
            </Link>
          );
        })}
      </nav>

      {/* User section */}
      <div className="p-3 border-t border-dark-800">
        <div className={`flex items-center gap-3 px-3 py-2 ${sidebarCollapsed ? 'justify-center' : ''}`}>
          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-bitcoin-400 to-bitcoin-600 flex items-center justify-center flex-shrink-0">
            <span className="text-sm font-semibold text-white">
              {profile?.display_name?.[0]?.toUpperCase() || 'U'}
            </span>
          </div>
          {!sidebarCollapsed && (
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-white truncate">
                {profile?.display_name || 'User'}
              </p>
              <p className="text-xs text-dark-500 truncate">
                {profile?.preferred_currency === 'sats' ? 'Sats Mode' : 'USD Mode'}
              </p>
            </div>
          )}
        </div>

        <button
          onClick={signOut}
          className={`
            w-full flex items-center gap-3 px-3 py-2 mt-2 rounded-xl
            text-dark-400 hover:text-red-400 hover:bg-red-500/10
            transition-all duration-200
            ${sidebarCollapsed ? 'justify-center' : ''}
          `}
        >
          <LogOut className="w-5 h-5 flex-shrink-0" />
          {!sidebarCollapsed && <span className="font-medium">Sign Out</span>}
        </button>
      </div>
    </aside>
  );
}


