import React, { useState, useEffect } from 'react';
import { UserSession } from './types';
import { authService } from './services/authService';
import { youTubeService } from './services/youtubeService';
import { AuthScreen } from './components/AuthScreen';
import { Navbar } from './components/Navbar';
import { BottomNavigation, ActiveTab } from './components/BottomNavigation';
import { YouTubeDashboard } from './components/YouTubeDashboard';
import { YouTubeLiveChat } from './components/YouTubeLiveChat';
import { YouTubeAnalytics } from './components/YouTubeAnalytics';
import { BotSettings } from './components/BotSettings';
import { StreamHistory } from './components/StreamHistory';
import { StreamerAccount } from './components/StreamerAccount';
import { YouTubeChannelConnectModal } from './components/YouTubeChannelConnectModal';

export const App: React.FC = () => {
  const [session, setSession] = useState<UserSession | null>(() => authService.getSession());
  const [activeTab, setActiveTab] = useState<ActiveTab>('yt-dashboard');
  const [subScreen, setSubScreen] = useState<'none' | 'yt-chat' | 'yt-analytics'>('none');

  const [ytConnectOpen, setYtConnectOpen] = useState(false);
  const [isLive, setIsLive] = useState(true);
  const [streamDuration, setStreamDuration] = useState('01:45:22');

  useEffect(() => {
    const unsubAuth = authService.subscribe((s) => setSession(s));
    const unsubYT = youTubeService.subscribeMetrics((m) => {
      setIsLive(m.isLive);
      setStreamDuration(m.streamDuration);
    });

    return () => {
      unsubAuth();
      unsubYT();
    };
  }, []);

  const handleTabChange = (tab: ActiveTab) => {
    setActiveTab(tab);
    setSubScreen('none');
  };

  const handleLogout = () => {
    authService.logout();
    setSubScreen('none');
    setActiveTab('yt-dashboard');
  };

  if (!session) {
    return <AuthScreen onLoginSuccess={() => setSession(authService.getSession())} />;
  }

  if (subScreen === 'yt-chat') {
    return (
      <div className="min-h-screen bg-[#0D1117] text-[#E6EDF3]">
        <YouTubeLiveChat onBack={() => setSubScreen('none')} />
      </div>
    );
  }

  if (subScreen === 'yt-analytics') {
    return (
      <div className="min-h-screen bg-[#0D1117] text-[#E6EDF3]">
        <Navbar
          user={session}
          isLive={isLive}
          streamDuration={streamDuration}
          onOpenAccount={() => handleTabChange('account')}
          onGoHome={() => handleTabChange('yt-dashboard')}
        />
        <YouTubeAnalytics onBack={() => setSubScreen('none')} />
        <BottomNavigation activeTab={activeTab} onTabChange={handleTabChange} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0D1117] text-[#E6EDF3] flex flex-col font-sans">
      <Navbar
        user={session}
        isLive={isLive}
        streamDuration={streamDuration}
        onOpenAccount={() => handleTabChange('account')}
        onGoHome={() => handleTabChange('yt-dashboard')}
      />

      <main className="flex-1 w-full overflow-x-hidden">
        {activeTab === 'yt-dashboard' && (
          <YouTubeDashboard
            onOpenChat={() => setSubScreen('yt-chat')}
            onOpenAnalytics={() => setSubScreen('yt-analytics')}
            onOpenConnect={() => setYtConnectOpen(true)}
            onStartStreamModal={() => setYtConnectOpen(true)}
          />
        )}

        {activeTab === 'bot' && <BotSettings />}

        {activeTab === 'history' && <StreamHistory />}

        {activeTab === 'account' && (
          <StreamerAccount user={session} onLogout={handleLogout} />
        )}
      </main>

      <BottomNavigation activeTab={activeTab} onTabChange={handleTabChange} />

      <YouTubeChannelConnectModal
        isOpen={ytConnectOpen}
        onClose={() => setYtConnectOpen(false)}
      />
    </div>
  );
};

export default App;
