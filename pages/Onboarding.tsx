
import React, { useState, useEffect } from 'react';
import { AppScreen, Language, UserProfile } from '../types';

interface OnboardingProps {
  initialName?: string;
  onComplete: (profile: UserProfile) => void;
}

export const Onboarding: React.FC<OnboardingProps> = ({ initialName = '', onComplete }) => {
  const [name, setName] = useState(initialName);
  const [nativeLang, setNativeLang] = useState<Language>(Language.ENGLISH);
  const [targetLang, setTargetLang] = useState<Language>(Language.SPANISH);
  const [interestsInput, setInterestsInput] = useState('');

  // Update name if initialName changes (e.g., coming from Auth)
  useEffect(() => {
    if (initialName) setName(initialName);
  }, [initialName]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name) return;

    const interests = interestsInput.split(',').map(s => s.trim()).filter(s => s.length > 0);
    
    // Default phrases to help new users get started
    const defaultPhrases = [
      { id: '1', text: 'Could you please repeat that?', note: 'Polite request' },
      { id: '2', text: 'How do you say...?', note: 'Asking for vocabulary' },
      { id: '3', text: 'Please speak a bit slower.', note: 'Speed control' },
      { id: '4', text: 'I don\'t understand.', note: 'Clarification' }
    ];

    const newProfile: UserProfile = {
      name,
      nativeLanguage: nativeLang,
      targetLanguages: [targetLang],
      interests: interests.length > 0 ? interests : ['Travel', 'Culture', 'Food'],
      streak: 0,
      totalSpeakingMinutes: 0,
      points: 0,
      avatarColor: '#3b82f6',
      averageRating: 5.0, // Start with a perfect rating to be optimistic
      totalRatings: 0,
      savedPhrases: defaultPhrases
    };

    onComplete(newProfile);
  };

  // Sort languages alphabetically for the dropdown
  const sortedLanguages = Object.values(Language).sort();

  return (
    <div className="min-h-screen bg-slate-900 flex flex-col items-center justify-center p-6 animate-fade-in">
      <div className="w-full max-w-md space-y-8">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-white mb-2">
            Complete your Profile
          </h1>
          <p className="text-slate-400">Tell us a bit more about yourself to get matched.</p>
        </div>

        <form onSubmit={handleSubmit} className="bg-slate-800 p-8 rounded-2xl shadow-xl space-y-6 border border-slate-700">
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">Display Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-4 py-3 bg-slate-900 border border-slate-700 rounded-xl text-white focus:ring-2 focus:ring-blue-500 outline-none"
              placeholder="e.g. Polyglot Pete"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">Native Language</label>
            <select
              value={nativeLang}
              onChange={(e) => setNativeLang(e.target.value as Language)}
              className="w-full px-4 py-3 bg-slate-900 border border-slate-700 rounded-xl text-white outline-none"
            >
              {sortedLanguages.map(l => (
                <option key={l} value={l}>{l}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">I want to practice</label>
            <select
              value={targetLang}
              onChange={(e) => setTargetLang(e.target.value as Language)}
              className="w-full px-4 py-3 bg-slate-900 border border-slate-700 rounded-xl text-white outline-none"
            >
              {sortedLanguages.map(l => (
                <option key={l} value={l}>{l}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">Interests (comma separated)</label>
            <input
              type="text"
              value={interestsInput}
              onChange={(e) => setInterestsInput(e.target.value)}
              className="w-full px-4 py-3 bg-slate-900 border border-slate-700 rounded-xl text-white focus:ring-2 focus:ring-blue-500 outline-none"
              placeholder="Travel, Movies, Coding..."
            />
          </div>

          <button
            type="submit"
            className="w-full py-4 bg-gradient-to-r from-blue-500 to-purple-600 rounded-xl font-bold text-white shadow-lg transform transition hover:scale-[1.02]"
          >
            Finish Setup
          </button>
        </form>
      </div>
    </div>
  );
};
