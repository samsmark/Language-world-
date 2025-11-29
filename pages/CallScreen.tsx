import React, { useEffect, useState, useRef } from 'react';
import { PartnerPersona, UserProfile, SavedPhrase } from '../types';
import { GeminiLiveService } from '../services/geminiLiveService';
import { AudioVisualizer } from '../components/AudioVisualizer';
import { Mic, MicOff, PhoneOff, Flag, Sparkles, BookOpen, Plus, X, ChevronDown, GraduationCap } from 'lucide-react';
import { generateIcebreaker } from '../services/contentService';

interface CallScreenProps {
  user: UserProfile;
  partner: PartnerPersona;
  onEndCall: (duration: number) => void;
  onAddPhrase: (text: string) => void;
}

export const CallScreen: React.FC<CallScreenProps> = ({ user, partner, onEndCall, onAddPhrase }) => {
  const [isMuted, setIsMuted] = useState(false);
  const [volume, setVolume] = useState(0);
  const [duration, setDuration] = useState(0);
  const [icebreaker, setIcebreaker] = useState<string | null>(null);
  const [loadingIcebreaker, setLoadingIcebreaker] = useState(false);
  const [isTutorMode, setIsTutorMode] = useState(false);
  
  // Phrase Book State
  const [showPhrases, setShowPhrases] = useState(false);
  const [newPhraseInput, setNewPhraseInput] = useState('');
  
  const liveService = useRef<GeminiLiveService | null>(null);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    // Init Live Service
    liveService.current = new GeminiLiveService((vol) => {
      setVolume(vol);
    });

    // Start Connection
    liveService.current.startSession(partner, user.interests).catch(err => {
      console.error("Failed to start call", err);
    });

    // Start Timer
    timerRef.current = window.setInterval(() => {
      setDuration(d => d + 1);
    }, 1000);

    return () => {
      if (liveService.current) {
        liveService.current.disconnect();
      }
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, [partner, user.interests]);

  const handleEndCall = () => {
    if (liveService.current) {
      liveService.current.disconnect();
    }
    onEndCall(duration);
  };

  const handleIcebreaker = async () => {
    setLoadingIcebreaker(true);
    const suggestion = await generateIcebreaker(partner.language, user.interests, partner.interests);
    setIcebreaker(suggestion);
    setLoadingIcebreaker(false);
  };

  const handleTutorToggle = () => {
    const newMode = !isTutorMode;
    setIsTutorMode(newMode);
    if (liveService.current) {
      liveService.current.toggleTutorMode(newMode);
    }
  };

  const handleAddNewPhrase = (e: React.FormEvent) => {
    e.preventDefault();
    if (newPhraseInput.trim()) {
      onAddPhrase(newPhraseInput.trim());
      setNewPhraseInput('');
    }
  };

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  return (
    <div className="h-screen bg-slate-900 flex flex-col relative overflow-hidden">
      {/* Background Ambience */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-blue-600 rounded-full blur-[100px] opacity-20"></div>
        <div className="absolute bottom-1/4 right-1/4 w-64 h-64 bg-purple-600 rounded-full blur-[100px] opacity-20"></div>
      </div>

      {/* Header */}
      <div className="relative z-10 p-6 flex justify-between items-start">
        <div className="flex items-center space-x-2 bg-slate-800/60 backdrop-blur-md px-3 py-1.5 rounded-full border border-slate-700">
          <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse"></div>
          <span className="text-white font-mono text-sm">{formatTime(duration)}</span>
        </div>
        <div className="flex space-x-3">
          <button 
             onClick={() => setShowPhrases(true)}
             className="p-2 bg-slate-800/60 backdrop-blur-md rounded-full text-slate-300 hover:text-blue-400 hover:bg-slate-700 border border-slate-700 transition"
          >
             <BookOpen size={20} />
          </button>
          <button className="p-2 text-slate-400 hover:text-red-400 transition">
            <Flag size={20} />
          </button>
        </div>
      </div>

      {/* Main Visualizer Area */}
      <div className="flex-1 flex flex-col items-center justify-center relative z-10 px-6">
        <div className="relative w-64 h-64 flex items-center justify-center mb-8">
           <AudioVisualizer volume={volume} isActive={true} color={partner.avatarColor} />
           
           {/* Partner Avatar / Info Overlay */}
           <div className="absolute bottom-0 bg-slate-800/80 backdrop-blur-md border border-slate-700 px-4 py-2 rounded-xl flex flex-col items-center transform translate-y-1/2">
              <span className="text-lg font-bold text-white">{partner.name}</span>
              <span className="text-xs text-slate-300">Native {partner.language} Speaker</span>
           </div>
        </div>

        {/* Icebreaker Prompt */}
        <div className="mt-12 w-full max-w-sm">
           {icebreaker ? (
             <div className="bg-slate-800/80 border border-slate-700 p-4 rounded-xl animate-fade-in">
               <p className="text-slate-200 text-center text-sm">{icebreaker}</p>
               <button 
                onClick={() => setIcebreaker(null)}
                className="mt-2 w-full text-xs text-slate-400 hover:text-white"
               >
                 Dismiss
               </button>
             </div>
           ) : (
             <button 
              onClick={handleIcebreaker}
              disabled={loadingIcebreaker}
              className="w-full flex items-center justify-center space-x-2 bg-slate-800/50 hover:bg-slate-800 border border-slate-700 text-slate-300 py-3 rounded-xl transition"
             >
               <Sparkles size={16} className={loadingIcebreaker ? 'animate-spin' : ''} />
               <span>{loadingIcebreaker ? 'Thinking...' : 'Need a topic?'}</span>
             </button>
           )}
        </div>
      </div>

      {/* Controls */}
      <div className="relative z-10 p-8 pb-12 flex justify-center items-center space-x-6">
        <button 
          onClick={handleTutorToggle}
          className={`p-4 rounded-full border transition-all duration-300 group relative ${
            isTutorMode 
              ? 'bg-blue-600 border-blue-500 text-white shadow-lg shadow-blue-500/40' 
              : 'bg-slate-700 border-slate-600 text-slate-400 hover:bg-slate-600'
          }`}
        >
          <GraduationCap size={24} />
          <span className="absolute -top-10 left-1/2 transform -translate-x-1/2 bg-slate-800 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition whitespace-nowrap border border-slate-700">
            {isTutorMode ? 'Disable Tutor' : 'Enable Tutor'}
          </span>
        </button>

        <button 
          onClick={() => setIsMuted(!isMuted)}
          className={`p-4 rounded-full border transition-all duration-300 ${
            isMuted 
              ? 'bg-slate-700 border-slate-600 text-slate-400' 
              : 'bg-white text-slate-900 border-white hover:scale-105'
          }`}
        >
          {isMuted ? <MicOff size={24} /> : <Mic size={24} />}
        </button>

        <button 
          onClick={handleEndCall}
          className="p-6 bg-red-500 rounded-full text-white shadow-lg shadow-red-500/40 hover:bg-red-600 hover:scale-105 transition-all duration-300"
        >
          <PhoneOff size={32} />
        </button>
      </div>

      {/* Saved Phrases / Cheat Sheet Overlay */}
      {showPhrases && (
        <div className="absolute inset-0 z-50 bg-slate-900/95 backdrop-blur-sm flex flex-col animate-slide-up">
           <div className="p-4 border-b border-slate-800 flex justify-between items-center bg-slate-900">
             <div className="flex items-center space-x-2">
                <BookOpen size={20} className="text-blue-400" />
                <h3 className="font-bold text-white">Saved Phrases</h3>
             </div>
             <button onClick={() => setShowPhrases(false)} className="p-2 hover:bg-slate-800 rounded-full text-slate-400">
                <ChevronDown size={24} />
             </button>
           </div>
           
           <div className="flex-1 overflow-y-auto p-4 space-y-3">
             {user.savedPhrases.length === 0 ? (
               <div className="text-center text-slate-500 mt-10">
                 <p>No saved phrases yet.</p>
                 <p className="text-xs">Add phrases you want to practice!</p>
               </div>
             ) : (
               user.savedPhrases.map((phrase) => (
                 <div key={phrase.id} className="bg-slate-800 p-4 rounded-xl border border-slate-700 hover:border-slate-600 transition group">
                   <p className="text-white font-medium">{phrase.text}</p>
                   {phrase.note && <p className="text-sm text-slate-400 mt-1">{phrase.note}</p>}
                 </div>
               ))
             )}
           </div>

           <div className="p-4 bg-slate-900 border-t border-slate-800">
             <form onSubmit={handleAddNewPhrase} className="relative">
               <input 
                 type="text" 
                 value={newPhraseInput}
                 onChange={(e) => setNewPhraseInput(e.target.value)}
                 placeholder="Quickly save a new phrase..."
                 className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 pr-12 text-white focus:outline-none focus:border-blue-500"
               />
               <button 
                 type="submit"
                 disabled={!newPhraseInput.trim()}
                 className="absolute right-2 top-2 p-1.5 bg-blue-600 text-white rounded-lg disabled:opacity-50 disabled:bg-slate-700"
               >
                 <Plus size={20} />
               </button>
             </form>
           </div>
        </div>
      )}
    </div>
  );
};