import React from 'react';
import { LayoutDashboard, Bot, History, User } from 'lucide-react';

export type ActiveTab = 'yt-dashboard' | 'bot' | 'history' | 'account';

interface BottomNavigationProps {
  activeTab: ActiveTab;
  onTabChange: (tab: ActiveTab) => void;
  unreadBotActions?: number;
}

export const BottomNavigation: React.FC<BottomNavigationProps> = ({
  activeTab,
  onTabChange,
  unreadBotActions = 0,
}) => {
  const tabs = [
    {
      id: 'yt-dashboard' as ActiveTab,
      label: 'YouTube',
      icon: LayoutDashboard,
      activeColor: 'text-[#FF3B30]',
      activeBg: 'bg-[#FF3B30]/15',
    },
    {
      id: 'bot' as ActiveTab,
      label: 'Bot',
      icon: Bot,
      activeColor: 'text-[#0A84FF]',
      activeBg: 'bg-[#0A84FF]/15',
      badge: unreadBotActions > 0 ? unreadBotActions : undefined,
    },
    {
      id: 'history' as ActiveTab,
      label: 'Historial',
      icon: History,
      activeColor: 'text-[#FFD60A]',
      activeBg: 'bg-[#FFD60A]/15',
    },
    {
      id: 'account' as ActiveTab,
      label: 'Ajustes',
      icon: User,
      activeColor: 'text-[#30D158]',
      activeBg: 'bg-[#30D158]/15',
    },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 bg-[#161B22]/95 border-t border-white/10 backdrop-blur-lg px-2 py-1.5 md:py-2">
      <div className="max-w-md md:max-w-xl mx-auto flex items-center justify-around">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;

          return (
            <button
              key={tab.id}
              onClick={() => onTabChange(tab.id)}
              className={`flex flex-col items-center justify-center py-1.5 px-3 rounded-xl transition-all relative ${
                isActive ? `${tab.activeColor} ${tab.activeBg}` : 'text-[#8B949E] hover:text-[#E6EDF3]'
              }`}
            >
              <div className="relative">
                <Icon className={`w-5 h-5 ${isActive ? 'scale-110' : ''} transition-transform`} />
                {tab.badge && (
                  <span className="absolute -top-1 -right-2 px-1 py-0.2 bg-[#FF3B30] text-white text-[9px] font-bold rounded-full min-w-[14px] text-center">
                    {tab.badge}
                  </span>
                )}
              </div>
              <span className={`text-[11px] mt-1 font-semibold ${isActive ? 'font-bold' : ''}`}>
                {tab.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
