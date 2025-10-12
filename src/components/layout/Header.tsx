import { Button } from "@/components/ui/button";
import { useLocation } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { useBalance } from "@/contexts/BalanceContext";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";

interface HeaderProps {
  onMenuClick: () => void;
}

const Header = ({ onMenuClick }: HeaderProps) => {
  const location = useLocation();
  const { user } = useAuth();
  const { balance } = useBalance();
  
  // Show balance only for Child role users on rewards page and wallet page
  const showBalance = user?.role === 'Child' && (location.pathname === '/rewards' || location.pathname === '/wallet');
  
  console.log('Header: Current path:', location.pathname);
  console.log('Header: Show balance:', showBalance);
  console.log('Header: Current balance:', balance);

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
        <Button 
          variant="ghost" 
          size="sm" 
          className="flex h-10 w-10 items-center justify-center rounded-full bg-gray-100 text-gray-600 hover:bg-gray-200 relative"
        >
          <span className="material-symbols-outlined">notifications</span>
          <span className="absolute right-2 top-2 block h-2 w-2 rounded-full bg-primary animate-glow"></span>
        </Button>
      </div>
    </header>
  );
};

export default Header;