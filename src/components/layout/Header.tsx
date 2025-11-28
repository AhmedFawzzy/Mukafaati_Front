import { Button } from "@/components/ui/button";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { useBalance } from "@/contexts/BalanceContext";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { NotificationBell } from "@/components/notifications/NotificationBell";
import { useState, useRef, useEffect } from "react";

interface HeaderProps {
  onMenuClick: () => void;
}

const Header = ({ onMenuClick }: HeaderProps) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { balance } = useBalance();
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const profileMenuRef = useRef<HTMLDivElement>(null);

  // Show balance only for Child role users on rewards page and wallet page
  const showBalance = user?.role === 'Child' && (location.pathname === '/rewards' || location.pathname === '/wallet');

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (profileMenuRef.current && !profileMenuRef.current.contains(event.target as Node)) {
        setShowProfileMenu(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/login');
    } catch (error) {
      console.error('Logout failed:', error);
    }
  };

  const getInitials = () => {
    if (!user) return 'U';
    const firstName = user.firstName || '';
    const lastName = user.lastName || '';
    return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase() || 'U';
  };

  return (
    <header className="flex h-[65px] items-center justify-between whitespace-nowrap border-b border-solid border-gray-200 bg-white px-4 sm:px-6 lg:px-10">
      {/* Mobile Menu Button */}
      <Button
        variant="ghost"
        size="sm"
        onClick={onMenuClick}
        className="lg:hidden flex h-10 w-10 items-center justify-center rounded-full text-gray-600 hover:bg-gray-100"
      >
        <span className="material-symbols-outlined">menu</span>
      </Button>

      {/* Mobile Title */}
      <div className="lg:hidden flex items-center gap-2">
        <div className="flex h-6 w-6 items-center justify-center rounded-full bg-primary text-white">
          <span className="material-symbols-outlined text-sm">stars</span>
        </div>
        <h1 className="text-lg font-bold text-gray-800">My Reward</h1>
      </div>

      {/* Desktop spacer */}
      <div className="hidden lg:block"></div>

      {/* Right side items */}
      <div className="flex items-center gap-4">
        {/* Balance Display (only for Child role users on rewards and wallet pages) */}
        {showBalance && (
          <div className="flex items-center gap-3 rounded-full bg-primary-100 px-4 py-2">
            <span className="material-symbols-outlined text-primary-600">local_activity</span>
            <p className="text-sm sm:text-lg font-bold text-primary-800">Your Balance: {balance} Points</p>
          </div>
        )}

        {/* Language Switcher */}
        <LanguageSwitcher />

        {/* Notifications */}
        <NotificationBell />

        {/* Profile Section */}
        <div className="relative" ref={profileMenuRef}>
          <button
            onClick={() => setShowProfileMenu(!showProfileMenu)}
            className="flex items-center gap-2 rounded-full hover:bg-gray-100 p-1 transition-colors"
          >
            {user?.profileImageUrl ? (
              <img
                src={user.profileImageUrl}
                alt={`${user.firstName} ${user.lastName}`}
                className="h-9 w-9 rounded-full object-cover border-2 border-gray-200"
              />
            ) : (
              <div className="h-9 w-9 rounded-full bg-primary text-white flex items-center justify-center font-semibold text-sm border-2 border-gray-200">
                {getInitials()}
              </div>
            )}
            <span className="material-symbols-outlined text-gray-600 hidden sm:block">
              {showProfileMenu ? 'expand_less' : 'expand_more'}
            </span>
          </button>

          {/* Dropdown Menu */}
          {showProfileMenu && (
            <div className="absolute right-0 mt-2 w-64 bg-white rounded-lg shadow-lg border border-gray-200 py-2 z-50">
              {/* User Info */}
              <div className="px-4 py-3 border-b border-gray-200">
                <p className="text-sm font-semibold text-gray-800">
                  {user?.firstName} {user?.lastName}
                </p>
                <p className="text-xs text-gray-500">{user?.email}</p>
                <p className="text-xs text-gray-400 mt-1">
                  {user?.role}
                </p>
              </div>

              {/* Menu Items */}
              <div className="py-1">
                <button
                  onClick={() => {
                    navigate('/profile');
                    setShowProfileMenu(false);
                  }}
                  className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-100 flex items-center gap-3"
                >
                  <span className="material-symbols-outlined text-gray-600">person</span>
                  View Profile
                </button>

                <button
                  onClick={() => {
                    navigate('/settings');
                    setShowProfileMenu(false);
                  }}
                  className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-100 flex items-center gap-3"
                >
                  <span className="material-symbols-outlined text-gray-600">settings</span>
                  Settings
                </button>
              </div>

              {/* Logout */}
              <div className="border-t border-gray-200 py-1">
                <button
                  onClick={handleLogout}
                  className="w-full px-4 py-2 text-left text-sm text-red-600 hover:bg-red-50 flex items-center gap-3"
                >
                  <span className="material-symbols-outlined text-red-600">logout</span>
                  Logout
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;