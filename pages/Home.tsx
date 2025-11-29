
import React, { useState, useMemo } from 'react';
import { UserProfile, Language, PartnerPersona } from '../types';
import { Search, Globe, Zap, Sliders, UserCheck, Sparkles } from 'lucide-react';

interface HomeProps {
  user: UserProfile;
  onFindMatch: (partner: PartnerPersona) => void;
}

// Predefined personas for popular languages
const PREDEFINED_PERSONAS: PartnerPersona[] = [
  { name: 'Maria', language: Language.SPANISH, voiceName: 'Puck', interests: ['Travel', 'Cooking', 'Music'], avatarColor: '#ec4899', personality: 'Friendly' },
  { name: 'Alejandro', language: Language.SPANISH, voiceName: 'Kore', interests: ['Football', 'History', 'Politics'], avatarColor: '#f59e0b', personality: 'Professional' },
  { name: 'Sophie', language: Language.FRENCH, voiceName: 'Fenrir', interests: ['Art', 'Fashion', 'Wine'], avatarColor: '#8b5cf6', personality: 'Enthusiastic' },
  { name: 'Hans', language: Language.GERMAN, voiceName: 'Charon', interests: ['Engineering', 'Hiking', 'Beer'], avatarColor: '#10b981', personality: 'Direct' },
  { name: 'Kenji', language: Language.JAPANESE, voiceName: 'Zephyr', interests: ['Anime', 'Tech', 'Sushi'], avatarColor: '#ef4444', personality: 'Polite' },
  { name: 'Li', language: Language.MANDARIN, voiceName: 'Puck', interests: ['History', 'Tea', 'Business'], avatarColor: '#eab308', personality: 'Wise' },
  { name: 'Aarav', language: Language.HINDI, voiceName: 'Kore', interests: ['Cinema', 'Cricket', 'Food'], avatarColor: '#d97706', personality: 'Friendly' },
  { name: 'Ananya', language: Language.MARATHI, voiceName: 'Puck', interests: ['Literature', 'Theater', 'Travel'], avatarColor: '#be123c', personality: 'Warm' },
];

const PERSONALITY_TYPES = ['Friendly', 'Professional', 'Funny', 'Enthusiastic', 'Patient', 'Strict Tutor'];

// Helper to determine voice based on personality preference
const getVoiceForPersonality = (personality: string): string => {
  switch (personality) {
    case 'Professional': return 'Charon'; // Deeper, more serious
    case 'Strict Tutor': return 'Fenrir'; // Clear, authoritative
    case 'Funny': return 'Puck'; // Higher pitch, expressive
    case 'Enthusiastic': return 'Zephyr'; // Energetic
    case 'Patient': return 'Kore'; // Calm
    default: return 'Puck'; // Default friendly
  }
};

// Advanced matching logic
const getPartnerForLanguage = (
  lang: Language, 
  userInterests: string[], 
  preferredPersonality: string
): PartnerPersona => {
  
  // 1. Filter predefined personas by language
  const languageMatches = PREDEFINED_PERSONAS.filter(p => p.language === lang);

  // 2. Score them based on Interest Overlap and Personality Match
  // (In a real backend, this would be a database query)
  let bestMatch: PartnerPersona | null = null;
  let highestScore = -1;

  for (const p of languageMatches) {
    let score = 0;
    
    // Interest overlap score
    const sharedInterests = p.interests.filter(i => userInterests.includes(i));
    score += sharedInterests.length * 2;

    // Personality match score (if predefined persona has a personality)
    if (p.personality === preferredPersonality) {
      score += 3;
    }

    if (score > highestScore) {
      highestScore = score;
      bestMatch = p;
    }
  }

  // 3. If we found a good predefined match (threshold can vary), return it
  // But if the user wants a specific personality that isn't available, we might prefer dynamic generation.
  // For this demo, if the score is low (< 2) or no match found, we generate dynamic.
  if (bestMatch && highestScore >= 2) {
    return bestMatch;
  }

  // 4. Fallback: Dynamic AI Partner Generation
  // This creates a custom persona perfectly tailored to the user's request
  const randomColor = '#' + Math.floor(Math.random()*16777215).toString(16);
  
  // Pick an interest from the user to make it relevant
  const primaryInterest = userInterests.length > 0 
    ? userInterests[Math.floor(Math.random() * userInterests.length)] 
    : 'Culture';

  const secondaryInterest = 'Daily Life';

  return {
    name: `Native ${lang} Speaker`, // Could use a name generator library
    language: lang,
    voiceName: getVoiceForPersonality(preferredPersonality),
    interests: [primaryInterest, secondaryInterest, 'Conversation'],
    avatarColor: randomColor,
    personality: preferredPersonality
  };
};

export const Home: React.FC<HomeProps> = ({ user, onFindMatch }) => {
  const [selectedLang, setSelectedLang] = useState<Language>(user.targetLanguages[0] || Language.SPANISH);
  const [selectedPersonality, setSelectedPersonality] = useState('Friendly');
  const [showPreferences, setShowPreferences] = useState(false);
  const [isSearching, setIsSearching] = useState(false);

  // Sort languages: User's target languages first, then the rest alphabetically
  const sortedLanguages = useMemo(() => {
    const allLangs = Object.values(Language);
    const targets = new Set(user.targetLanguages);
    
    const targetLangs = allLangs.filter(l => targets.has(l));
    const otherLangs = allLangs.filter(l => !targets.has(l)).sort();
    
    return [...targetLangs, ...otherLangs];
  }, [user.targetLanguages]);

  const handleMatch = () => {
    setIsSearching(true);
    
    // Simulate searching delay for realism
    setTimeout(() => {
      const partner = getPartnerForLanguage(selectedLang, user.interests, selectedPersonality);
      onFindMatch(partner);
      setIsSearching(false);
    }, 2500);
  };

  if (isSearching) {
    return (
      <div className="flex flex-col items-center justify-center h-screen bg-slate-900 p-6 space-y-8">
        <div className="relative">
          <div className="absolute inset-0 bg-blue-500 blur-xl opacity-20 animate-pulse rounded-full"></div>
          <div className="w-32 h-32 bg-slate-800 rounded-full flex items-center justify-center border-4 border-blue-500/30 animate-spin-slow">
            <Globe size={48} className="text-blue-400 animate-pulse" />
          </div>
        </div>
        <div className="text-center">
          <h2 className="text-2xl font-bold text-white mb-2">Finding your partner...</h2>
          <p className="text-slate-400">Looking for a <span className="text-blue-400 font-bold">{selectedPersonality}</span> {selectedLang} speaker</p>
        </div>
        
        <div className="w-full max-w-xs space-y-3">
           <div className="flex items-center space-x-3 bg-slate-800/50 p-3 rounded-lg border border-slate-700">
             <div className="w-2 h-2 rounded-full bg-green-500 animate-ping"></div>
             <span className="text-sm text-slate-300">Scanning active users...</span>
           </div>
           <div className="flex items-center space-x-3 bg-slate-800/50 p-3 rounded-lg border border-slate-700">
             <div className="w-2 h-2 rounded-full bg-blue-500 animate-ping delay-75"></div>
             <span className="text-sm text-slate-300">Matching interests: {user.interests[0] || 'General'}...</span>
           </div>
        </div>
      </div>
    );
  }

  return (
    <div className="pb-24 pt-8 px-6 bg-slate-900 min-h-screen">
      <header className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-2xl font-bold text-white">Hello, {user.name} 👋</h1>
          <p className="text-slate-400 text-sm">Which language are we learning today?</p>
        </div>
        <div className="flex items-center space-x-2 bg-slate-800 px-3 py-1.5 rounded-full border border-slate-700">
          <Zap size={16} className="text-yellow-400 fill-current" />
          <span className="text-sm font-bold">{user.streak} Day Streak</span>
        </div>
      </header>

      {/* Language Tabs */}
      <div className="mb-6">
         <p className="text-xs text-slate-500 uppercase font-bold mb-2">Select Language</p>
         <div className="flex space-x-3 overflow-x-auto no-scrollbar pb-4">
           {sortedLanguages.map((lang) => (
             <button
               key={lang}
               onClick={() => setSelectedLang(lang)}
               className={`flex-shrink-0 px-6 py-3 rounded-xl border font-medium transition-all ${
                 selectedLang === lang
                   ? 'bg-blue-600 border-blue-500 text-white shadow-lg shadow-blue-500/20'
                   : 'bg-slate-800 border-slate-700 text-slate-400 hover:border-slate-600'
               }`}
             >
               {lang}
             </button>
           ))}
         </div>
      </div>

      {/* Match Preferences Toggle */}
      <div className="mb-6">
        <button 
          onClick={() => setShowPreferences(!showPreferences)}
          className="flex items-center space-x-2 text-sm text-slate-400 hover:text-white transition"
        >
          <Sliders size={16} />
          <span>Customize Match Preferences</span>
        </button>

        {showPreferences && (
          <div className="mt-3 bg-slate-800/50 border border-slate-700 rounded-xl p-4 animate-slide-down">
            <p className="text-xs text-slate-500 uppercase font-bold mb-3">Partner Personality</p>
            <div className="grid grid-cols-2 gap-2">
              {PERSONALITY_TYPES.map((type) => (
                <button
                  key={type}
                  onClick={() => setSelectedPersonality(type)}
                  className={`px-3 py-2 rounded-lg text-xs font-medium border transition-colors ${
                    selectedPersonality === type
                      ? 'bg-blue-600/20 border-blue-500 text-blue-400'
                      : 'bg-slate-800 border-slate-700 text-slate-400 hover:bg-slate-700'
                  }`}
                >
                  {type}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Main Action */}
      <div className="relative group cursor-pointer" onClick={handleMatch}>
        <div className="absolute inset-0 bg-gradient-to-r from-blue-600 to-purple-600 rounded-3xl blur opacity-75 group-hover:opacity-100 transition duration-500"></div>
        <div className="relative bg-slate-900 border border-slate-700 rounded-3xl p-8 flex flex-col items-center text-center space-y-6">
          <div className="w-20 h-20 bg-slate-800 rounded-full flex items-center justify-center border border-slate-600 relative">
             <Search size={32} className="text-blue-400" />
             <div className="absolute -bottom-2 -right-2 bg-slate-700 rounded-full p-1.5 border border-slate-600">
               <Sparkles size={14} className="text-yellow-400" />
             </div>
          </div>
          <div>
            <h2 className="text-2xl font-bold text-white mb-2">Speak {selectedLang}</h2>
            <div className="flex items-center justify-center space-x-2 text-slate-400 text-sm">
              <UserCheck size={14} />
              <span>Matching with a <strong>{selectedPersonality}</strong> partner</span>
            </div>
          </div>
          <button className="w-full py-3 bg-white text-slate-900 font-bold rounded-xl hover:bg-slate-200 transition">
            Start Call
          </button>
        </div>
      </div>

      {/* Daily Goal */}
      <div className="mt-8 bg-slate-800 rounded-2xl p-6 border border-slate-700">
        <div className="flex justify-between items-center mb-4">
          <h3 className="font-bold text-slate-200">Daily Goal</h3>
          <span className="text-xs text-slate-400">5 / 15 mins</span>
        </div>
        <div className="w-full bg-slate-700 rounded-full h-3 overflow-hidden">
          <div className="bg-green-500 h-full rounded-full w-1/3"></div>
        </div>
      </div>
    </div>
  );
};
