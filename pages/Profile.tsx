import React from 'react';
import { UserProfile } from '../types';
import { Settings, BarChart2, Shield, Star } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';

interface ProfileProps {
  user: UserProfile;
}

const data = [
  { name: 'Mon', mins: 12 },
  { name: 'Tue', mins: 19 },
  { name: 'Wed', mins: 3 },
  { name: 'Thu', mins: 25 },
  { name: 'Fri', mins: 15 },
  { name: 'Sat', mins: 45 },
  { name: 'Sun', mins: 30 },
];

export const Profile: React.FC<ProfileProps> = ({ user }) => {
  return (
    <div className="pb-24 pt-8 px-6 bg-slate-900 min-h-screen">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-2xl font-bold text-white">My Profile</h1>
        <button className="p-2 bg-slate-800 rounded-full hover:bg-slate-700">
          <Settings size={20} className="text-slate-400" />
        </button>
      </div>

      <div className="flex flex-col items-center mb-8">
        <div className="w-24 h-24 rounded-full bg-blue-500 flex items-center justify-center text-3xl font-bold text-white mb-4 shadow-xl shadow-blue-500/20">
          {user.name.charAt(0).toUpperCase()}
        </div>
        <h2 className="text-xl font-bold text-white">{user.name}</h2>
        <p className="text-slate-400 text-sm">Native: {user.nativeLanguage} • Learning: {user.targetLanguages.join(', ')}</p>
      </div>

      <div className="grid grid-cols-2 gap-4 mb-8">
        <div className="bg-slate-800 p-4 rounded-xl border border-slate-700 text-center">
          <p className="text-2xl font-bold text-white">{user.streak}</p>
          <p className="text-xs text-slate-400 uppercase">Day Streak</p>
        </div>
        <div className="bg-slate-800 p-4 rounded-xl border border-slate-700 text-center flex flex-col items-center justify-center">
          <div className="flex items-center space-x-1">
            <span className="text-2xl font-bold text-white">{user.averageRating.toFixed(1)}</span>
            <Star size={16} className="text-yellow-400 fill-current" />
          </div>
          <p className="text-xs text-slate-400 uppercase">Quality Rating ({user.totalRatings})</p>
        </div>
      </div>

      <div className="bg-slate-800 p-6 rounded-2xl border border-slate-700 mb-8">
        <div className="flex items-center space-x-2 mb-6">
          <BarChart2 size={20} className="text-blue-400" />
          <h3 className="font-bold text-white">Activity (Minutes)</h3>
        </div>
        <div className="h-48 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data}>
              <XAxis dataKey="name" stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} />
              <YAxis stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} />
              <Tooltip 
                contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '8px', color: '#fff' }}
                cursor={{ fill: 'transparent' }}
              />
              <Bar dataKey="mins" fill="#3b82f6" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="space-y-2">
        <button className="w-full flex items-center justify-between p-4 bg-slate-800 rounded-xl hover:bg-slate-700 transition">
          <div className="flex items-center space-x-3">
            <Shield size={20} className="text-green-500" />
            <span className="text-slate-200">Safety Center</span>
          </div>
          <span className="text-slate-500 text-sm">Report/Block</span>
        </button>
      </div>
    </div>
  );
};