import React from 'react';
import { AppScreen } from '../types';
import { MessageCircle, User, Trophy, Globe } from 'lucide-react';

interface BottomNavProps {
  currentScreen: AppScreen;
  onNavigate: (screen: AppScreen) => void;
}

export const BottomNav: React.FC<BottomNavProps> = ({ currentScreen, onNavigate }) => {
  const navItemClass = (screen: AppScreen) => 
    `flex flex-col items-center justify-center w-full h-full space-y-1 ${
      currentScreen === screen ? 'text-blue-400' : 'text-slate-400 hover:text-slate-200'
    }`;

  return (
    <div className="fixed bottom-0 left-0 z-50 w-full h-16 bg-slate-900 border-t border-slate-800">
      <div className="grid h-full max-w-lg grid-cols-3 mx-auto font-medium">
        <button 
          onClick={() => onNavigate(AppScreen.HOME)} 
          className={navItemClass(AppScreen.HOME)}
        >
          <Globe size={24} />
          <span className="text-xs">Practice</span>
        </button>
        <button 
          onClick={() => onNavigate(AppScreen.LEADERBOARD)} 
          className={navItemClass(AppScreen.LEADERBOARD)}
        >
          <Trophy size={24} />
          <span className="text-xs">Leaderboard</span>
        </button>
        <button 
          onClick={() => onNavigate(AppScreen.PROFILE)} 
          className={navItemClass(AppScreen.PROFILE)}
        >
          <User size={24} />
          <span className="text-xs">Profile</span>
        </button>
      </div>
    </div>
  );
};
