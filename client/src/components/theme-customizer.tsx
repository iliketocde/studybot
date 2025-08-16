import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

import { Palette, Lock, Star, Trophy, CheckCircle } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { User } from "@shared/schema";

interface Theme {
  id: string;
  name: string;
  description: string;
  preview: string;
  colors: {
    primary: string;
    secondary: string;
    accent: string;
    background: string;
  };
  unlockRequirement: {
    type: 'xp' | 'badge' | 'level';
    value: number | string;
    description: string;
  };
  unlocked?: boolean;
}

const availableThemes: Theme[] = [
  {
    id: 'default-purple',
    name: 'Classic Purple',
    description: 'The original StudyQuest theme',
    preview: '🟣',
    colors: {
      primary: 'hsl(265 60% 60%)',
      secondary: 'hsl(285 75% 65%)',
      accent: 'hsl(320 80% 65%)',
      background: 'hsl(0 0% 100%)'
    },
    unlockRequirement: {
      type: 'xp',
      value: 0,
      description: 'Available from start'
    }
  },
  {
    id: 'ocean-blue',
    name: 'Ocean Explorer',
    description: 'Deep blue tones for focused learning',
    preview: '🌊',
    colors: {
      primary: 'hsl(220 90% 56%)',
      secondary: 'hsl(200 100% 50%)',
      accent: 'hsl(180 100% 40%)',
      background: 'hsl(210 100% 98%)'
    },
    unlockRequirement: {
      type: 'xp',
      value: 500,
      description: 'Unlock at 500 XP'
    }
  },
  {
    id: 'forest-green',
    name: 'Nature Scholar',
    description: 'Earthy greens for natural learning',
    preview: '🌲',
    colors: {
      primary: 'hsl(120 60% 50%)',
      secondary: 'hsl(140 70% 45%)',
      accent: 'hsl(160 80% 40%)',
      background: 'hsl(120 20% 98%)'
    },
    unlockRequirement: {
      type: 'xp',
      value: 1000,
      description: 'Unlock at 1000 XP'
    }
  },
  {
    id: 'sunset-orange',
    name: 'Sunset Achiever',
    description: 'Warm oranges for motivation',
    preview: '🌅',
    colors: {
      primary: 'hsl(25 90% 55%)',
      secondary: 'hsl(45 100% 50%)',
      accent: 'hsl(15 100% 60%)',
      background: 'hsl(30 50% 98%)'
    },
    unlockRequirement: {
      type: 'level',
      value: 5,
      description: 'Unlock at Level 5'
    }
  },
  {
    id: 'math-master',
    name: 'Math Master Gold',
    description: 'Golden theme for math excellence',
    preview: '🏆',
    colors: {
      primary: 'hsl(45 100% 50%)',
      secondary: 'hsl(35 100% 55%)',
      accent: 'hsl(25 100% 60%)',
      background: 'hsl(50 30% 98%)'
    },
    unlockRequirement: {
      type: 'badge',
      value: 'math-master',
      description: 'Earn Math Master badge'
    }
  },
  {
    id: 'science-genius',
    name: 'Science Genius',
    description: 'Electric blue for science lovers',
    preview: '⚡',
    colors: {
      primary: 'hsl(240 100% 60%)',
      secondary: 'hsl(260 80% 65%)',
      accent: 'hsl(280 90% 70%)',
      background: 'hsl(240 20% 98%)'
    },
    unlockRequirement: {
      type: 'badge',
      value: 'science-genius',
      description: 'Earn Science Genius badge'
    }
  },
  {
    id: 'reading-champion',
    name: 'Reading Champion',
    description: 'Rich burgundy for book lovers',
    preview: '📚',
    colors: {
      primary: 'hsl(340 80% 45%)',
      secondary: 'hsl(320 70% 50%)',
      accent: 'hsl(300 60% 55%)',
      background: 'hsl(340 10% 98%)'
    },
    unlockRequirement: {
      type: 'badge',
      value: 'reading-champion',
      description: 'Earn Reading Champion badge'
    }
  },
  {
    id: 'ultimate-scholar',
    name: 'Ultimate Scholar',
    description: 'Rainbow gradient for true masters',
    preview: '🌈',
    colors: {
      primary: 'hsl(270 100% 60%)',
      secondary: 'hsl(290 100% 65%)',
      accent: 'hsl(310 100% 70%)',
      background: 'hsl(280 20% 98%)'
    },
    unlockRequirement: {
      type: 'level',
      value: 20,
      description: 'Unlock at Level 20'
    }
  }
];

interface ThemeCustomizerProps {
  user: User;
}

export function ThemeCustomizer({ user }: ThemeCustomizerProps) {
  const [selectedTheme, setSelectedTheme] = useState<string>('default-purple');
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const applyThemeMutation = useMutation({
    mutationFn: async (themeId: string) => {
      const response = await apiRequest("POST", "/api/user/theme", { themeId });
      return response.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["/api/auth/me"] });
      applyThemeToDOM(data.theme);
      toast({
        title: "Theme Applied!",
        description: "Your new theme has been saved successfully.",
      });
    },
  });

  const applyThemeToDOM = (theme: Theme) => {
    const root = document.documentElement;
    Object.entries(theme.colors).forEach(([key, value]) => {
      root.style.setProperty(`--theme-${key}`, value);
      if (key === 'primary') {
        root.style.setProperty('--primary', value);
      }
    });
  };

  const checkIfUnlocked = (theme: Theme): boolean => {
    const userLevel = Math.floor((user.xp || 0) / 100) + 1;
    const userBadges = Array.isArray(user.badges) ? user.badges : [];

    switch (theme.unlockRequirement.type) {
      case 'xp':
        return (user.xp || 0) >= (theme.unlockRequirement.value as number);
      case 'level':
        return userLevel >= (theme.unlockRequirement.value as number);
      case 'badge':
        return userBadges.includes(theme.unlockRequirement.value as string);
      default:
        return false;
    }
  };

  const handleThemeSelect = (themeId: string) => {
    const theme = availableThemes.find(t => t.id === themeId);
    if (!theme) return;

    if (checkIfUnlocked(theme)) {
      setSelectedTheme(themeId);
      applyThemeMutation.mutate(themeId);
    } else {
      toast({
        title: "Theme Locked",
        description: theme.unlockRequirement.description,
        variant: "destructive",
      });
    }
  };

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className="flex items-center space-x-2">
          <Palette className="w-4 h-4" />
          <span>Customize Theme</span>
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center space-x-2">
            <Palette className="w-5 h-5" />
            <span>Choose Your Theme</span>
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Current Stats */}
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Your Progress</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span>Level</span>
                <Badge variant="outline">{Math.floor((user.xp || 0) / 100) + 1}</Badge>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span>XP</span>
                <Badge variant="outline">{user.xp || 0}</Badge>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span>Badges</span>
                <Badge variant="outline">{Array.isArray(user.badges) ? user.badges.length : 0}</Badge>
              </div>
            </CardContent>
          </Card>

          {/* Theme Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {availableThemes.map((theme) => {
              const isUnlocked = checkIfUnlocked(theme);
              const isSelected = selectedTheme === theme.id;

              return (
                <Card 
                  key={theme.id}
                  className={`cursor-pointer transition-all duration-200 ${
                    isSelected ? 'ring-2 ring-primary border-primary' : 'hover:shadow-md'
                  } ${!isUnlocked ? 'opacity-60' : ''}`}
                  onClick={() => handleThemeSelect(theme.id)}
                >
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center space-x-3">
                        <div className="text-2xl">{theme.preview}</div>
                        <div>
                          <h3 className="font-semibold text-sm">{theme.name}</h3>
                          <p className="text-xs text-gray-600 dark:text-gray-400">{theme.description}</p>
                        </div>
                      </div>
                      {isSelected && isUnlocked && (
                        <CheckCircle className="w-5 h-5 text-green-500" />
                      )}
                      {!isUnlocked && (
                        <Lock className="w-4 h-4 text-gray-400" />
                      )}
                    </div>

                    {/* Color Preview */}
                    <div className="flex space-x-1 mb-3">
                      <div 
                        className="w-6 h-6 rounded"
                        style={{ backgroundColor: theme.colors.primary }}
                      />
                      <div 
                        className="w-6 h-6 rounded"
                        style={{ backgroundColor: theme.colors.secondary }}
                      />
                      <div 
                        className="w-6 h-6 rounded"
                        style={{ backgroundColor: theme.colors.accent }}
                      />
                    </div>

                    {/* Unlock Requirement */}
                    <div className="flex items-center justify-between">
                      <Badge 
                        variant={isUnlocked ? "default" : "secondary"}
                        className="text-xs"
                      >
                        {isUnlocked ? (
                          <div className="flex items-center space-x-1">
                            <Star className="w-3 h-3" />
                            <span>Unlocked</span>
                          </div>
                        ) : (
                          theme.unlockRequirement.description
                        )}
                      </Badge>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          {/* Unlock Progress */}
          <Card>
            <CardHeader>
              <CardTitle className="text-sm flex items-center space-x-2">
                <Trophy className="w-4 h-4" />
                <span>Keep Learning to Unlock More Themes!</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2 text-sm">
                <p className="text-gray-600 dark:text-gray-400">
                  Complete learning activities, earn badges, and level up to unlock amazing new themes.
                </p>
                <div className="flex flex-wrap gap-2 mt-3">
                  <Badge variant="outline">Math Master Badge</Badge>
                  <Badge variant="outline">Science Genius Badge</Badge>
                  <Badge variant="outline">Reading Champion Badge</Badge>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </DialogContent>
    </Dialog>
  );
}