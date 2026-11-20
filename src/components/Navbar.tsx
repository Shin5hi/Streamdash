import React from 'react';
import { Tv, User } from 'lucide-react';
import { UserSession } from '../types';

interface NavbarProps {
  user: UserSession | null;
  isLive: boolean;
  streamDuration?: string;
  onOpenAccount: () => void;
  onGoHome: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  user,
  isLive,
  streamDuration = '01:45:22',
  onOpenAccount,
  onGoHome,
}) => {
  return (
    <header className="sticky top-0 z-40 w-full bg-[#161B22]/95 border-b border-white/10 backdrop-blur-md px-4 py-3">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        {/* Brand */}
        <div className="flex items-center gap-3">
          <button
            onClick={onGoHome}
            className="flex items-center gap-2.5 hover:opacity-90 transition-opacity"
          >
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#FF3B30] to-[#FF6B35] flex items-center justify-center shadow-sm">
              <Tv className="w-4 h-4 text-white" />
            </div>
            <span className="font-extrabold text-base tracking-tight text-white">
              StreamDash
            </span>
          </button>

          <span className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#FF3B30]/15 border border-[#FF3B30]/30 text-xs font-bold text-[#FF453A]">
            <span className="w-2 h-2 rounded-full bg-[#FF3B30]" />
            YouTube
          </span>
        </div>

        {/* Live Status & Profile */}
        <div className="flex items-center gap-3">
          {isLive ? (
            <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-[#FF3B30]/15 border border-[#FF3B30]/30 text-[#FF453A] text-xs font-bold">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#FF3B30] opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-[#FF3B30]"></span>
              </span>
              <span>LIVE</span>
              <span className="text-[#8B949E] font-medium hidden md:inline">· {streamDuration}</span>
            </div>
          ) : (
            <div className="px-3 py-1 rounded-full bg-[#21262D] border border-white/5 text-[#8B949E] text-xs font-semibold">
              OFFLINE
            </div>
          )}

          {/* User profile avatar / button */}
          <button
            onClick={onOpenAccount}
            className="flex items-center gap-2 pl-2 pr-1 py-1 rounded-xl bg-[#21262D] hover:bg-[#30363D] border border-white/5 transition-colors"
          >
            <span className="text-xs font-semibold text-[#E6EDF3] hidden lg:inline max-w-[120px] truncate">
              {user?.displayName || 'Streamer'}
            </span>
            <div className="w-7 h-7 rounded-lg overflow-hidden bg-[#30363D] flex items-center justify-center">
              {user?.avatarUrl ? (
                <img src={user.avatarUrl} alt="Avatar" className="w-full h-full object-cover" />
              ) : (
                <User className="w-4 h-4 text-[#8B949E]" />
              )}
            </div>
          </button>
        </div>
      </div>
    </header>
  );
};
