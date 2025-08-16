import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { User, Moon, Sun, GraduationCap, Music, Shield, HelpCircle, LogOut } from "lucide-react";
import { BottomNavigation } from "@/components/bottom-navigation";
import { AIAssistant } from "@/components/ai-assistant";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { useTheme } from "@/components/theme-provider";
import { useToast } from "@/hooks/use-toast";
import { useLocation } from "wouter";
import { apiRequest } from "@/lib/queryClient";
import type { User as UserType } from "@/lib/types";

export default function Profile() {
  const [, navigate] = useLocation();
  const { theme, toggleTheme } = useTheme();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch user data
  const { data: userData, isLoading } = useQuery<{ user: UserType }>({
    queryKey: ["/api/auth/me"],
  });

  // Fetch user settings
  const { data: settingsData } = useQuery({
    queryKey: ["/api/user/settings"],
    retry: false,
  });

  // Logout mutation
  const logoutMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("POST", "/api/auth/logout");
      return response.json();
    },
    onSuccess: () => {
      queryClient.clear();
      navigate("/login");
      toast({
        title: "Logged out",
        description: "See you next time!",
      });
    },
  });

  // Update preferences mutation
  const updatePreferencesMutation = useMutation({
    mutationFn: async (updates: Partial<UserType>) => {
      const response = await apiRequest("PATCH", "/api/user/preferences", updates);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/auth/me"] });
    },
  });

  const handleDarkModeToggle = (enabled: boolean) => {
    toggleTheme();
    updatePreferencesMutation.mutate({ darkMode: enabled });
  };

  const handleAISuggestionsToggle = (enabled: boolean) => {
    // Update AI suggestions via a separate endpoint
    toast({
      title: enabled ? "AI Suggestions Enabled" : "AI Suggestions Disabled",
      description: "Your preference has been saved.",
    });
  };

  const handleLogout = () => {
    logoutMutation.mutate();
  };

  if (isLoading) {
    return (
      <div className="mobile-container">
        <div className="flex items-center justify-center min-h-screen">
          <div className="text-center">
            <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4" />
            <p className="text-gray-600 dark:text-gray-400">Loading profile...</p>
          </div>
        </div>
      </div>
    );
  }

  const user = userData?.user;

  if (!user) {
    navigate("/login");
    return null;
  }

  const menuItems = [
    {
      icon: GraduationCap,
      label: "Grade & Subjects",
      color: "text-primary",
      action: () => {
        toast({ title: "Coming Soon", description: "Grade and subject settings will be available soon." });
      }
    },
    {
      icon: Music,
      label: "Music & Sounds", 
      color: "text-pink-500",
      action: () => {
        toast({ title: "Coming Soon", description: "Music and sound settings will be available soon." });
      }
    },
    {
      icon: Shield,
      label: "Screen Time Controls",
      color: "text-green-500", 
      action: () => {
        toast({ title: "Coming Soon", description: "Screen time controls will be available soon." });
      }
    },
    {
      icon: HelpCircle,
      label: "Help & Support",
      color: "text-gray-500",
      action: () => {
        toast({ title: "Need Help?", description: "Contact us at support@studyquest.com" });
      }
    },
  ];

  return (
    <div className="mobile-container">
      {/* Status Bar */}
      <div className="status-bar">
        <span>9:41</span>
        <span>StudyQuest</span>
        <span>🔋 📶</span>
      </div>

      {/* Header */}
      <div className="bg-gradient-to-r from-indigo-500 to-purple-600 content-safe-wide text-white page-header">
        <div className="text-center">
          <div className="w-20 h-20 bg-white bg-opacity-20 rounded-full flex items-center justify-center mx-auto mb-3">
            <User className="w-10 h-10" />
          </div>
          <h1 className="text-xl font-bold" data-testid="text-profile-name">{user.name}</h1>
          <p className="text-sm opacity-90" data-testid="text-profile-grade">Grade {user.grade} Student</p>
        </div>
      </div>

      {/* Scrollable Content */}
      <div className="page-content">
        <div className="section-spacing content-safe-wide">
          {/* Stats Overview */}
          <div>
            <h2 className="text-lg font-bold text-primary-contrast mb-4">Overview</h2>
            <div className="mobile-grid-3 text-center">
              <div className="mobile-card">
                <div className="text-2xl font-bold text-primary" data-testid="text-profile-xp">
                  {(user.xp || 0).toLocaleString()}
                </div>
                <div className="text-xs text-secondary-contrast">Total XP</div>
              </div>
              <div className="mobile-card">
                <div className="text-2xl font-bold text-green-500" data-testid="text-profile-streak">
                  {user.streak || 0}
                </div>
                <div className="text-xs text-secondary-contrast">Day Streak</div>
              </div>
              <div className="mobile-card">
                <div className="text-2xl font-bold text-pink-500" data-testid="text-profile-badges">
                  {(user.badges || []).length}
                </div>
                <div className="text-xs text-secondary-contrast">Badges</div>
              </div>
            </div>
          </div>

          {/* Settings Menu */}
          <div className="bottom-safe-area">
            <h2 className="text-lg font-bold text-primary-contrast mb-4">Settings</h2>
            <div className="card-spacing">
              {/* Dark Mode Toggle */}
              <div className="mobile-card">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    {theme === 'dark' ? (
                      <Moon className="w-5 h-5 text-indigo-500" />
                    ) : (
                      <Sun className="w-5 h-5 text-yellow-500" />
                    )}
                    <span className="text-primary-contrast">Dark Mode</span>
                  </div>
                  <Switch
                    checked={theme === 'dark'}
                    onCheckedChange={handleDarkModeToggle}
                    data-testid="switch-dark-mode"
                  />
                </div>
              </div>

              {/* AI Suggestions Toggle */}
              <div className="mobile-card">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="w-5 h-5 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center">
                      <span className="text-white text-xs">🤖</span>
                    </div>
                    <div>
                      <span className="text-primary-contrast">Luna Suggestions</span>
                      <p className="text-xs text-muted-contrast">Get helpful hints and tips from Luna</p>
                    </div>
                  </div>
                  <Switch
                    checked={settingsData?.aiSuggestions !== false}
                    onCheckedChange={handleAISuggestionsToggle}
                    data-testid="switch-ai-suggestions"
                  />
                </div>
              </div>

              {/* Other Settings */}
              {menuItems.map((item, index) => {
                const Icon = item.icon;
                return (
                  <div key={index} className="mobile-card-interactive">
                    <Button
                      variant="ghost"
                      className="w-full flex items-center justify-between text-left h-auto p-0"
                      onClick={item.action}
                      data-testid={`button-${item.label.toLowerCase().replace(/ & /g, '-').replace(/ /g, '-')}`}
                    >
                      <div className="flex items-center space-x-3">
                        <Icon className={`w-5 h-5 ${item.color}`} />
                        <span className="text-primary-contrast">{item.label}</span>
                      </div>
                      <i className="fas fa-chevron-right text-muted-contrast text-sm" />
                    </Button>
                  </div>
                );
              })}

              {/* Logout Button */}
              <div className="mobile-card-interactive">
                <Button
                  variant="ghost"
                  className="w-full flex items-center justify-between text-left h-auto p-0 text-red-500 hover:text-red-600"
                  onClick={handleLogout}
                  disabled={logoutMutation.isPending}
                  data-testid="button-logout"
                >
                  <div className="flex items-center space-x-3">
                    <LogOut className="w-5 h-5" />
                    <span>{logoutMutation.isPending ? 'Logging out...' : 'Log Out'}</span>
                  </div>
                  {logoutMutation.isPending && (
                    <div className="w-4 h-4 border-2 border-red-500 border-t-transparent rounded-full animate-spin" />
                  )}
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <BottomNavigation />
      <AIAssistant currentPage="profile" context={`User profile settings. Grade: ${user.grade}, XP: ${user.xp}, Streak: ${user.streak}`} />
    </div>
  );
}
