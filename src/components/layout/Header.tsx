import { Button } from "@/components/ui/button";
import { useNavigate, useLocation } from "react-router-dom";

const Header = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const navItems = [
    { name: "Dashboard", path: "/" },
    { name: "Tasks", path: "/tasks" },
    { name: "Rewards", path: "/rewards" },
    { name: "Children", path: "/children" },
  ];

  const isActivePath = (path: string) => {
    return location.pathname === path;
  };

  return (
    <header className="sticky top-0 z-50 flex items-center justify-between border-b border-border bg-card/80 px-6 py-3 backdrop-blur-sm lg:px-10">
      <div className="flex items-center gap-4">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-md">
          <span className="material-symbols-outlined text-2xl animate-bounce-gentle">stars</span>
        </div>
        <h1 className="text-xl font-bold text-foreground">My Reward</h1>
      </div>

      <nav className="hidden items-center gap-8 md:flex">
        {navItems.map((item) => (
          <button
            key={item.path}
            onClick={() => navigate(item.path)}
            className={`text-sm font-medium transition-all duration-200 hover:text-primary ${
              isActivePath(item.path)
                ? "text-primary font-bold border-b-2 border-primary pb-1"
                : "text-muted-foreground"
            }`}
          >
            {item.name}
          </button>
        ))}
      </nav>

      <div className="flex items-center gap-4">
        <Button variant="ghost" size="sm" className="relative rounded-full p-2">
          <span className="material-symbols-outlined">notifications</span>
          <span className="absolute right-2 top-2 block h-2 w-2 rounded-full bg-primary animate-glow"></span>
        </Button>
        
        <div className="h-10 w-10 rounded-full bg-gradient-to-br from-primary-glow to-primary bg-cover bg-center flex items-center justify-center text-white font-bold text-sm shadow-md">
          P
        </div>
      </div>
    </header>
  );
};

export default Header;