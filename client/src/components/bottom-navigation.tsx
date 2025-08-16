import { useLocation } from "wouter";
import { Home, Book, Gamepad2, Bot, User } from "lucide-react";

interface BottomNavigationProps {
  className?: string;
}

export function BottomNavigation({ className }: BottomNavigationProps) {
  const [location, navigate] = useLocation();

  const tabs = [
    { id: "dashboard", label: "Home", icon: Home, path: "/dashboard" },
    { id: "subjects", label: "Subjects", icon: Book, path: "/subjects" },
    { id: "games", label: "Games", icon: Gamepad2, path: "/games" },
    { id: "ai-assistant", label: "AI Assistant", icon: Bot, path: "/ai-tutor" },
    { id: "profile", label: "Profile", icon: User, path: "/profile" },
  ];

  return (
    <div className={`fixed bottom-0 left-0 right-0 border-t border-gray-200 dark:border-gray-700 z-50 ${className || ''}`} style={{ backgroundColor: 'hsl(var(--card))' }}>
      <div className="mobile-container">
        <div className="px-4 py-2">
          <div className="flex justify-around">
            {tabs.map((tab) => {
              const isActive = location === tab.path;
              const Icon = tab.icon;
              
              return (
                <button
                  key={tab.id}
                  data-testid={`tab-${tab.id}`}
                  className={`tab-btn flex flex-col items-center py-2 ${
                    isActive ? 'active text-primary' : 'text-gray-400'
                  }`}
                  onClick={() => navigate(tab.path)}
                >
                  <Icon className="w-6 h-6 mb-1" />
                  <span className="text-xs">{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
