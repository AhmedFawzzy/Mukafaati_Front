import { useNavigate, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import RoleGuard from "@/components/auth/RoleGuard";

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

const Sidebar = ({ isOpen, onClose }: SidebarProps) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAuth();

  const navItems = [
    { 
      name: "Dashboard", 
      path: "/", 
      icon: "dashboard",
      roles: ['Parent', 'Admin']
    },
    { 
      name: "Tasks", 
      path: "/tasks", 
      icon: "checklist",
      roles: ['Parent', 'Child', 'Admin']
    },
    { 
      name: "Store", 
      path: "/rewards", 
      icon: "store",
      roles: ['Parent', 'Child', 'Admin']
    },
    { 
      name: "Templates", 
      path: "/templates", 
      icon: "content_copy",
      roles: ['Parent', 'Admin']
    },
    { 
      name: "Child Orders", 
      path: "/child-orders", 
      icon: "shopping_bag",
      roles: ['Parent', 'Admin']
    },
    { 
      name: "Wallet", 
      path: "/wallet", 
      icon: "account_balance_wallet",
      roles: ['Child']
    },
    { 
      name: "Children", 
      path: "/children", 
      icon: "family_restroom",
      roles: ['Parent', 'Admin']
    },
  ];

  const isActivePath = (path: string) => {
    // For Child role users, consider wallet page as the dashboard
    if (user?.role === 'Child' && path === '/' && location.pathname === '/wallet') {
      return true;
    }
    return location.pathname === path;
  };

  const handleNavigation = (path: string) => {
    // For Child role users, redirect dashboard to wallet
    if (user?.role === 'Child' && path === '/') {
      navigate('/wallet');
    } else {
      navigate(path);
    }
    onClose(); // Close sidebar on mobile after navigation
  };

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex w-64 h-screen flex-col border-r border-solid border-gray-200 bg-white fixed left-0 top-0 z-40">
        {/* Logo/Branding Header */}
        <div className="flex h-[65px] items-center gap-4 border-b border-solid border-gray-200 px-6">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-white shadow-md">
            <span className="material-symbols-outlined animate-bounce-gentle">stars</span>
          </div>
          <h2 className="text-xl font-bold leading-tight tracking-[-0.015em] text-gray-800">My Reward</h2>
        </div>

        {/* Navigation */}
        <nav className="flex flex-col gap-2 p-4 flex-1">
          {navItems.map((item) => (
            <RoleGuard key={item.path} requiredRoles={item.roles}>
              <button
                onClick={() => handleNavigation(item.path)}
                className={`flex items-center gap-3 rounded-md px-4 py-2 text-sm font-medium transition-all duration-200 hover:bg-gray-100 ${
                  isActivePath(item.path)
                    ? "bg-primary-50 text-primary-600 font-bold"
                    : "text-gray-600"
                }`}
              >
                <span className="material-symbols-outlined">{item.icon}</span>
                <span>{item.name}</span>
              </button>
            </RoleGuard>
          ))}
        </nav>

        {/* User Profile Section */}
        <div className="mt-auto flex flex-col gap-4 border-t border-solid border-gray-200 p-6">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-full bg-gradient-to-br from-primary-glow to-primary bg-cover bg-center flex items-center justify-center text-white font-bold text-sm shadow-md">
              {user?.name.charAt(0).toUpperCase() || 'U'}
            </div>
            <div>
              <p className="text-sm font-bold text-gray-800">{user?.name || 'User'}</p>
              <p className="text-xs text-gray-500">{user?.role || 'User'}</p>
            </div>
          </div>
          <Button 
            variant="outline" 
            onClick={logout}
            className="flex h-10 w-full items-center justify-center gap-2 border-gray-200 bg-white text-sm font-medium text-gray-700 hover:bg-gray-100"
          >
            <span className="material-symbols-outlined">logout</span>
            <span>Log out</span>
          </Button>
        </div>
      </aside>

      {/* Mobile Sidebar */}
      <aside className={`lg:hidden fixed inset-y-0 left-0 z-50 w-64 flex flex-col border-r border-solid border-gray-200 bg-white transform transition-transform duration-300 ease-in-out ${
        isOpen ? 'translate-x-0' : '-translate-x-full'
      }`}>
        {/* Logo/Branding Header with Close Button */}
        <div className="flex h-[65px] items-center gap-4 border-b border-solid border-gray-200 px-6">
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
        <nav className="flex flex-col gap-2 p-4 flex-1">
          {navItems.map((item) => (
            <RoleGuard key={item.path} requiredRoles={item.roles}>
              <button
                onClick={() => handleNavigation(item.path)}
                className={`flex items-center gap-3 rounded-md px-4 py-3 text-base font-medium transition-all duration-200 hover:bg-gray-100 ${
                  isActivePath(item.path)
                    ? "bg-primary-50 text-primary-600 font-bold"
                    : "text-gray-600"
                }`}
              >
                <span className="material-symbols-outlined">{item.icon}</span>
                <span>{item.name}</span>
              </button>
            </RoleGuard>
          ))}
        </nav>

        {/* User Profile Section */}
        <div className="mt-auto flex flex-col gap-4 border-t border-solid border-gray-200 p-6">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-full bg-gradient-to-br from-primary-glow to-primary bg-cover bg-center flex items-center justify-center text-white font-bold text-sm shadow-md">
              {user?.name.charAt(0).toUpperCase() || 'U'}
            </div>
            <div>
              <p className="text-sm font-bold text-gray-800">{user?.name || 'User'}</p>
              <p className="text-xs text-gray-500">{user?.role || 'User'}</p>
            </div>
          </div>
          <Button 
            variant="outline" 
            onClick={logout}
            className="flex h-10 w-full items-center justify-center gap-2 border-gray-200 bg-white text-sm font-medium text-gray-700 hover:bg-gray-100"
          >
            <span className="material-symbols-outlined">logout</span>
            <span>Log out</span>
          </Button>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
