import { motion } from 'framer-motion';
import { Home, ArrowLeftRight, Target, Settings, Wallet, User } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';
import { cn } from '@/lib/utils';

interface NavItem {
  icon: React.ElementType;
  label: string;
  id: string;
  path: string;
}

const navItems: NavItem[] = [
  { icon: Home, label: 'Home', id: 'home', path: '/dashboard' },
  { icon: ArrowLeftRight, label: 'Transactions', id: 'transactions', path: '/transactions' },
  { icon: Wallet, label: 'Accounts', id: 'accounts', path: '/accounts' },
  { icon: Target, label: 'Goals', id: 'goals', path: '/goals' },
  { icon: Settings, label: 'Settings', id: 'settings', path: '/settings' },
];

interface BottomNavProps {
  activeTab?: string;
  onTabChange?: (tab: string) => void;
}

export function BottomNav({ activeTab, onTabChange }: BottomNavProps) {
  const navigate = useNavigate();
  const location = useLocation();

  const handleNavClick = (item: NavItem) => {
    // If onTabChange is provided (case of Index.tsx with local state), use it
    if (onTabChange) {
      onTabChange(item.id);
    }
    // Always navigate using React Router
    navigate(item.path);
  };

  // Determines the active tab based on the current route or the provided activeTab
  const getActiveTab = () => {
    if (activeTab) return activeTab;
    
    const currentPath = location.pathname;
    const currentItem = navItems.find(item => item.path === currentPath);
    return currentItem?.id || 'home';
  };

  const currentActiveTab = getActiveTab();

  return (
    <motion.nav
      key={location.pathname}
      initial={{ y: 100 }}
      animate={{ y: 0 }}
      transition={{ type: 'spring', damping: 20, stiffness: 200 }}
      className="fixed bottom-0 left-0 right-0 bg-card/95 backdrop-blur-lg border-t border-border px-2 pb-safe z-40"
    >
      <div className="flex items-center justify-around h-16 max-w-lg mx-auto">
        {navItems.map((item) => {
          const isActive = currentActiveTab === item.id;
          const Icon = item.icon;
          
          return (
            <button
              key={item.id}
              onClick={() => handleNavClick(item)}
              className={cn(
                "flex flex-col items-center justify-center gap-1 px-4 py-2 rounded-xl transition-all",
                isActive && "bg-primary/10"
              )}
            >
              <Icon className={cn(
                "h-5 w-5 transition-colors",
                isActive ? "text-primary" : "text-muted-foreground"
              )} />
              <span className={cn(
                "text-[10px] font-medium transition-colors",
                isActive ? "text-primary" : "text-muted-foreground"
              )}>
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </motion.nav>
  );
}
