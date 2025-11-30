import { useNavigate, useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/contexts/LanguageContext";
import RoleGuard from "@/components/auth/RoleGuard";

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

const Sidebar = ({ isOpen, onClose }: SidebarProps) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { t } = useTranslation();
  const { user, logout } = useAuth();
  const { isRTL } = useLanguage();

  const navItems = [
    {
      name: t('navigation.dashboard'),
      path: "/",
      icon: "dashboard",
      roles: ['Parent', 'Admin']
    },
    {
      name: t('navigation.tasks'),
      path: "/tasks",
      icon: "checklist",
      roles: ['Parent', 'Child', 'Admin']
    },
    {
      name: t('navigation.pendingTasks'),
      path: "/pending-tasks",
      icon: "pending_actions",
      roles: ['Parent', 'Admin']
    },
    {
      name: t('navigation.rewards'),
      path: "/rewards",
      icon: "store",
      roles: ['Parent', 'Child', 'Admin']
    },
    {
      name: t('navigation.taskTemplates'),
      path: "/templates",
      icon: "content_copy",
      roles: ['Parent', 'Admin']
    },
    {
      name: t('navigation.childOrders'),
      path: "/child-orders",
      icon: "shopping_bag",
      roles: ['Parent', 'Admin']
    },
    {
      name: t('navigation.wallet'),
      path: "/wallet",
      icon: "account_balance_wallet",
      roles: ['Child']
    },
    {
      name: t('navigation.children'),
      path: "/children",
      icon: "family_restroom",
      roles: ['Parent', 'Admin']
    },
    {
      name: t('navigation.familyTree'),
      path: "/family-tree",
      icon: "account_tree",
      roles: ['Parent', 'Admin']
    },
    {
      name: t('navigation.tools'),
      path: "/tools",
      icon: "auto_stories",
      roles: ['Parent', 'Child', 'Admin']
    },
  ];

  const isActivePath = (path: string) => {
    return location.pathname === path;
  };

  const handleNavigation = (path: string) => {
    // Navigate to the specified path
    navigate(path);
    onClose(); // Close sidebar on mobile after navigation
  };

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className={`hidden lg:flex w-64 h-screen flex-col border-solid border-gray-200 bg-white fixed top-0 z-40 ${isRTL
          ? 'right-0 border-l'
          : 'left-0 border-r'
        }`}>
        {/* Logo/Branding Header */}
        <div className={`flex h-[65px] items-center gap-4 border-b border-solid border-gray-200 px-6 ${isRTL ? '' : ''
          }`}>
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-white shadow-md">
            <span className="material-symbols-outlined animate-bounce-gentle">stars</span>
          </div>
          <h2 className="text-xl font-bold leading-tight tracking-[-0.015em] text-gray-800">{t('common.appName')}</h2>
        </div>

        {/* Navigation */}
        <nav className={`flex flex-col gap-2 p-4 flex-1 ${isRTL ? 'text-right' : 'text-left'}`}>
          {navItems.map((item) => (
            <RoleGuard key={item.path} requiredRoles={item.roles}>
              <button
                onClick={() => handleNavigation(item.path)}
                className={`flex items-center gap-3 rounded-md px-4 py-2 text-sm font-medium transition-all duration-200 hover:bg-gray-100 ${isActivePath(item.path)
                    ? "bg-primary-50 text-primary-600 font-bold"
                    : "text-gray-600"
                  } ${isRTL ? ' justify-start' : 'justify-start'}`}
              >
                <span className="material-symbols-outlined">{item.icon}</span>
                <span className={`${isRTL ? 'text-right' : 'text-left'}`}>{item.name}</span>
              </button>
            </RoleGuard>
          ))}
        </nav>

        {/* User Profile Section */}
        <div className="mt-auto flex flex-col gap-4 border-t border-solid border-gray-200 p-6">
          <div className={`flex items-center gap-3 ${isRTL ? 'flex-row-reverse' : ''}`}>
            <div className="h-10 w-10 rounded-full bg-gradient-to-br from-primary-glow to-primary bg-cover bg-center flex items-center justify-center text-white font-bold text-sm shadow-md">
              {user?.name.charAt(0).toUpperCase() || 'U'}
            </div>
            <div className={isRTL ? 'text-right' : 'text-left'}>
              <p className="text-sm font-bold text-gray-800">{user?.name || 'User'}</p>
              <p className="text-xs text-gray-500">{isRTL && user?.arabicRole ? user.arabicRole : (user?.role || 'User')}</p>
            </div>
          </div>
          <Button
            variant="outline"
            onClick={logout}
            className={`flex h-10 w-full items-center justify-center gap-2 border-gray-200 bg-white text-sm font-medium text-gray-700 hover:bg-gray-100 ${isRTL ? 'flex-row-reverse' : ''
              }`}
          >
            <span className="material-symbols-outlined">logout</span>
            <span>{t('navigation.logout')}</span>
          </Button>
        </div>
      </aside>

      {/* Mobile Sidebar */}
      <aside className={`lg:hidden fixed inset-y-0 z-50 w-64 flex flex-col border-solid border-gray-200 bg-white transform transition-transform duration-300 ease-in-out ${isRTL
          ? `right-0 border-l ${isOpen ? 'translate-x-0' : 'translate-x-full'}`
          : `left-0 border-r ${isOpen ? 'translate-x-0' : '-translate-x-full'}`
        }`}>
        {/* Logo/Branding Header with Close Button */}
        <div className={`flex h-[65px] items-center gap-4 border-b border-solid border-gray-200 px-6 ${isRTL ? 'flex-row-reverse' : ''
          }`}>
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-white shadow-md">
            <span className="material-symbols-outlined animate-bounce-gentle">stars</span>
          </div>
          <h2 className="text-xl font-bold leading-tight tracking-[-0.015em] text-gray-800 flex-1">My Reward</h2>
          <button
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-full hover:bg-gray-100 text-gray-500"
          >
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>

        {/* Navigation */}
        <nav className={`flex flex-col gap-2 p-4 flex-1 ${isRTL ? 'text-right' : 'text-left'}`}>
          {navItems.map((item) => (
            <RoleGuard key={item.path} requiredRoles={item.roles}>
              <button
                onClick={() => handleNavigation(item.path)}
                className={`flex items-center gap-3 rounded-md px-4 py-3 text-base font-medium transition-all duration-200 hover:bg-gray-100 ${isActivePath(item.path)
                    ? "bg-primary-50 text-primary-600 font-bold"
                    : "text-gray-600"
                  } ${isRTL ? ' justify-start' : 'justify-start'}`}
              >
                <span className="material-symbols-outlined">{item.icon}</span>
                <span className={`${isRTL ? 'text-right' : 'text-left'}`}>{item.name}</span>
              </button>
            </RoleGuard>
          ))}
        </nav>

        {/* User Profile Section */}
        <div className="mt-auto flex flex-col gap-4 border-t border-solid border-gray-200 p-6">
          <div className={`flex items-center gap-3 ${isRTL ? 'flex-row-reverse' : ''}`}>
            <div className="h-10 w-10 rounded-full bg-gradient-to-br from-primary-glow to-primary bg-cover bg-center flex items-center justify-center text-white font-bold text-sm shadow-md">
              {user?.name.charAt(0).toUpperCase() || 'U'}
            </div>
            <div className={isRTL ? 'text-right' : 'text-left'}>
              <p className="text-sm font-bold text-gray-800">{user?.name || 'User'}</p>
              <p className="text-xs text-gray-500">{isRTL && user?.arabicRole ? user.arabicRole : (user?.role || 'User')}</p>
            </div>
          </div>
          <Button
            variant="outline"
            onClick={logout}
            className={`flex h-10 w-full items-center justify-center gap-2 border-gray-200 bg-white text-sm font-medium text-gray-700 hover:bg-gray-100 ${isRTL ? 'flex-row-reverse' : ''
              }`}
          >
            <span className="material-symbols-outlined">logout</span>
            <span>{t('navigation.logout')}</span>
          </Button>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
