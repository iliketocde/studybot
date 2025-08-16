import { useLocation } from "wouter";
import { useState, useEffect } from "react";
import { Home, Gamepad2, User, BookOpen, MessageCircle } from "lucide-react";

interface BottomNavigationProps {
  className?: string;
}

export function BottomNavigation({ className }: BottomNavigationProps) {
  const [location, navigate] = useLocation();
  const [isVisible, setIsVisible] = useState(true);
  const [lastScrollY, setLastScrollY] = useState(0);

  useEffect(() => {
    const controlNavbar = () => {
      const currentScrollY = window.scrollY;
      
      // Show navbar when scrolling up or at the top
      if (currentScrollY < lastScrollY || currentScrollY < 50) {
        setIsVisible(true);
      }
      // Hide navbar when scrolling down (but not too close to top)
      else if (currentScrollY > lastScrollY && currentScrollY > 50) {
        setIsVisible(false);
      }
      
      setLastScrollY(currentScrollY);
    };

    window.addEventListener('scroll', controlNavbar);
    return () => window.removeEventListener('scroll', controlNavbar);
  }, [lastScrollY]);

  const tabs = [
    { id: "dashboard", label: "Home", icon: Home, path: "/" },
    { id: "subjects", label: "Subjects", icon: BookOpen, path: "/subjects" },
    { id: "games", label: "Games", icon: Gamepad2, path: "/games" },
    { id: "luna", label: "Luna", icon: MessageCircle, path: "/ai-tutor" },
    { id: "profile", label: "Profile", icon: User, path: "/profile" },
  ];

  return (
    <div 
      className={`fixed-bottom-nav border-t border-gray-200 dark:border-gray-700 safe-area-bottom transition-transform duration-300 ${
        isVisible ? 'translate-y-0' : 'translate-y-full'
      } ${className || ''}`} 
      style={{ backgroundColor: 'hsl(var(--card))' }}
    >
      <div className="w-full max-w-md mx-auto">
        <div className="px-4 py-3 pb-safe">
          <div className="flex justify-around items-center">
            {tabs.map((tab) => {
              const isActive = location === tab.path;
              const Icon = tab.icon;
              
              return (
                <button
                  key={tab.id}
                  data-testid={`tab-${tab.id}`}
                  className={`tab-btn flex flex-col items-center py-2 px-2 rounded-lg transition-all duration-200 ${
                    isActive ? 'active text-primary bg-primary/10' : 'text-gray-400 hover:text-primary hover:bg-primary/5'
                  }`}
                  onClick={() => navigate(tab.path)}
                >
                  <Icon className="w-6 h-6 mb-1" />
                  <span className="text-xs font-medium">{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
