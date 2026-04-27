import { Link, useLocation, useNavigate } from 'react-router';
import { LayoutDashboard, User, Settings, History, PlayCircle, Users, Network, Split, Wallet, ChevronRight, ChevronLeft, MessageSquare, LogOut, CreditCard } from 'lucide-react';
import { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Popover, PopoverTrigger, PopoverContent } from './ui/popover';

export function Sidebar() {
  const location = useLocation();
  const navigate = useNavigate();
  const [isExpanded, setIsExpanded] = useState(false);
  const { user, logout } = useAuth();

  const isPlayerSection = location.pathname.startsWith('/player');
  const isAdminSection = location.pathname === '/' || location.pathname.startsWith('/admin');
  const isMessagesSection = location.pathname.startsWith('/messages');

  const handleLogout = () => {
    if (window.confirm('Are you sure you want to log out?')) {
      logout();
    }
  };

  return (
    <div className={`${isExpanded ? 'w-64' : 'w-16'} h-screen bg-white border-r border-gray-200 flex flex-col sticky top-0 transition-all duration-300`}>
      {/* Logo/Header */}
      <div className="p-4 border-b border-gray-200 flex items-center justify-between">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-9 h-9 bg-black rounded-md flex items-center justify-center flex-shrink-0 p-1">
            <img src={`${import.meta.env.BASE_URL}imgs/logo.svg`} alt="GrindSafe" className="w-full h-full object-contain" />
          </div>
          {isExpanded && (
            <div className="min-w-0">
              <h2 className="text-gray-900 font-semibold text-base truncate">GrindSafe</h2>
              <p className="text-gray-500 text-xs truncate">Pro Monitor</p>
            </div>
          )}
        </div>
        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className="p-1.5 hover:bg-gray-100 rounded-md transition-colors flex-shrink-0"
        >
          {isExpanded ? (
            <ChevronLeft className="w-4 h-4 text-gray-500" />
          ) : (
            <ChevronRight className="w-4 h-4 text-gray-500" />
          )}
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-2 space-y-1 overflow-y-auto">
        {/* Admin View - for joao@emonelabs.com and admin accounts */}
        {(user?.email.toLowerCase() === 'joao@emonelabs.com' || user?.role === 'admin') && (
          <div className="space-y-1">
            <Link
              to="/"
              title={!isExpanded ? 'Admin View' : ''}
              className={`
                flex items-center gap-3 px-3 py-2 text-sm font-medium rounded-md transition-colors
                ${location.pathname === '/'
                  ? 'bg-gray-100 text-gray-900' 
                  : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                }
              `}
            >
              <LayoutDashboard className="w-5 h-5 flex-shrink-0" />
              {isExpanded && <span>Admin View</span>}
            </Link>
          </div>
        )}

        {/* Player View - for joao@emonelabs.com and player accounts */}
        {(user?.email.toLowerCase() === 'joao@emonelabs.com' || user?.role === 'player') && (
          <div className="space-y-1">
            <Link
              to="/player"
              title={!isExpanded ? 'Player View' : ''}
              className={`
                flex items-center gap-3 px-3 py-2 text-sm font-medium rounded-md transition-colors
                ${isPlayerSection
                  ? 'bg-gray-100 text-gray-900' 
                  : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                }
              `}>
              <User className="w-5 h-5 flex-shrink-0" />
              {isExpanded && <span>Player View</span>}
            </Link>
          </div>
        )}

        {/* Messages View - visible to all users */}
        <div className="space-y-1">
          <Link
            to="/messages"
            title={!isExpanded ? 'Messages' : ''}
            className={`
              flex items-center gap-3 px-3 py-2 text-sm font-medium rounded-md transition-colors
              ${isMessagesSection
                ? 'bg-gray-100 text-gray-900' 
                : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
              }
            `}>
            <MessageSquare className="w-5 h-5 flex-shrink-0" />
            {isExpanded && <span>Messages</span>}
          </Link>
        </div>
      </nav>

      {/* Footer */}
      <div className="p-4 border-t border-gray-200">
        <Popover>
          <PopoverTrigger asChild>
            <button className="w-full cursor-pointer">
              {isExpanded ? (
                <div className="flex items-center gap-3 p-2 hover:bg-gray-50 rounded-md transition-colors">
                  <div className="w-8 h-8 bg-gray-900 rounded-full flex items-center justify-center flex-shrink-0">
                    <span className="text-white text-xs font-semibold">
                      {user?.username.split(' ').map(n => n[0]).join('').toUpperCase() || 'U'}
                    </span>
                  </div>
                  <div className="flex-1 min-w-0 text-left">
                    <div className="text-sm font-medium text-gray-900 truncate">{user?.username || 'User'}</div>
                    <div className="text-xs text-gray-500 capitalize">{user?.role || 'Guest'}</div>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col items-center p-2 hover:bg-gray-50 rounded-md transition-colors">
                  <div className="w-8 h-8 bg-gray-900 rounded-full flex items-center justify-center">
                    <span className="text-white text-xs font-semibold">
                      {user?.username.split(' ').map(n => n[0]).join('').toUpperCase() || 'U'}
                    </span>
                  </div>
                </div>
              )}
            </button>
          </PopoverTrigger>
          <PopoverContent align="start" side="right" className="w-48">
            <div className="space-y-1">
              <button
                onClick={() => navigate('/settings/usage')}
                className="w-full flex items-center gap-2 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 rounded-md transition-colors cursor-pointer"
              >
                <CreditCard className="w-4 h-4" />
                <span>Usage</span>
              </button>
            </div>
          </PopoverContent>
        </Popover>
        {!isExpanded && (
          <button 
            onClick={handleLogout}
            title="Log Out"
            className="w-full mt-2 p-1.5 hover:bg-red-50 rounded-md transition-colors flex justify-center"
          >
            <LogOut className="w-4 h-4 text-red-600" />
          </button>
        )}
      </div>
    </div>
  );
}
