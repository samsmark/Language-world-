import React from 'react';
import { Trophy, Medal, User } from 'lucide-react';

export const Leaderboard: React.FC = () => {
  const users = [
    { name: 'Sarah J.', points: 12450, lang: 'Spanish', rank: 1 },
    { name: 'Mike Chen', points: 11200, lang: 'English', rank: 2 },
    { name: 'Elara V.', points: 9800, lang: 'French', rank: 3 },
    { name: 'You', points: 450, lang: 'Spanish', rank: 45 },
  ];

  return (
    <div className="pb-24 pt-8 px-6 bg-slate-900 min-h-screen">
      <div className="text-center mb-8">
        <h1 className="text-2xl font-bold text-white mb-2">Global Leaderboard</h1>
        <p className="text-slate-400 text-sm">Top learners this week</p>
      </div>

      <div className="space-y-4">
        {users.slice(0, 3).map((u) => (
          <div key={u.rank} className="bg-slate-800 p-4 rounded-xl border border-slate-700 flex items-center relative overflow-hidden">
             {u.rank === 1 && <div className="absolute top-0 right-0 p-2"><Trophy size={16} className="text-yellow-400" /></div>}
             <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold mr-4 ${
               u.rank === 1 ? 'bg-yellow-500/20 text-yellow-500' :
               u.rank === 2 ? 'bg-slate-400/20 text-slate-300' :
               'bg-orange-500/20 text-orange-500'
             }`}>
               #{u.rank}
             </div>
             <div className="flex-1">
               <h3 className="font-bold text-white">{u.name}</h3>
               <p className="text-xs text-slate-400">Learning {u.lang}</p>
             </div>
             <div className="text-right">
               <p className="font-mono font-bold text-blue-400">{u.points.toLocaleString()}</p>
               <p className="text-xs text-slate-500">XP</p>
             </div>
          </div>
        ))}

        <div className="my-6 border-t border-slate-800"></div>

        {/* User Rank */}
        <div className="bg-blue-900/20 border border-blue-500/30 p-4 rounded-xl flex items-center">
             <div className="w-10 h-10 rounded-full flex items-center justify-center font-bold mr-4 bg-blue-600 text-white">
               #45
             </div>
             <div className="flex-1">
               <h3 className="font-bold text-white">You</h3>
               <p className="text-xs text-slate-400">Keep practicing!</p>
             </div>
             <div className="text-right">
               <p className="font-mono font-bold text-blue-400">450</p>
               <p className="text-xs text-slate-500">XP</p>
             </div>
        </div>
      </div>
    </div>
  );
};
