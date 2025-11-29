
import React, { useState } from 'react';
import { AppScreen, UserProfile, PartnerPersona, RatingDetail, ReportReason, SavedPhrase } from './types';
import { Onboarding } from './pages/Onboarding';
import { Auth } from './pages/Auth';
import { Home } from './pages/Home';
import { CallScreen } from './pages/CallScreen';
import { PostCall } from './pages/PostCall';
import { BottomNav } from './components/BottomNav';
import { Leaderboard } from './pages/Leaderboard';
import { Profile } from './pages/Profile';

const App: React.FC = () => {
  const [screen, setScreen] = useState<AppScreen>(AppScreen.AUTH);
  const [user, setUser] = useState<UserProfile | null>(null);
  const [authName, setAuthName] = useState('');
  const [currentPartner, setCurrentPartner] = useState<PartnerPersona | null>(null);
  const [lastCallDuration, setLastCallDuration] = useState(0);

  const handleAuthSuccess = (username: string) => {
    setAuthName(username);
    setScreen(AppScreen.ONBOARDING);
  };

  const handleOnboardingComplete = (profile: UserProfile) => {
    setUser(profile);
    setScreen(AppScreen.HOME);
  };

  const handleFindMatch = (partner: PartnerPersona) => {
    setCurrentPartner(partner);
    setScreen(AppScreen.CALL);
  };

  const handleEndCall = (duration: number) => {
    setLastCallDuration(duration);
    if (user) {
        // Award points immediately upon ending call
        setUser({
            ...user,
            totalSpeakingMinutes: user.totalSpeakingMinutes + Math.floor(duration / 60),
            points: user.points + Math.floor(duration / 10) * 5
        });
    }
    setScreen(AppScreen.POST_CALL);
  };

  const handleAddPhrase = (text: string) => {
    if (user) {
      const newPhrase: SavedPhrase = {
        id: Date.now().toString(),
        text: text,
        note: 'Saved during call'
      };
      setUser({
        ...user,
        savedPhrases: [...user.savedPhrases, newPhrase]
      });
    }
  };

  const handleSubmitRating = (rating: RatingDetail, blocked: boolean, reportReason?: ReportReason) => {
    console.log("Rating submitted:", rating);
    if (blocked) {
      console.log(`User blocked. Reason: ${reportReason || 'None specified'}`);
    }

    // Mock update: In a real app, this would fetch updated stats from the backend
    // simulating the user receiving a rating back from the "partner"
    if (user) {
      const mockIncomingRating = 4 + Math.random(); // Random high rating
      const newTotal = user.totalRatings + 1;
      const newAvg = ((user.averageRating * user.totalRatings) + mockIncomingRating) / newTotal;
      
      setUser({
        ...user,
        averageRating: newAvg,
        totalRatings: newTotal
      });
    }
  };

  const handlePostCallClose = () => {
    setScreen(AppScreen.HOME);
    setCurrentPartner(null);
  };

  if (screen === AppScreen.AUTH) {
    return <Auth onAuthSuccess={handleAuthSuccess} />;
  }

  if (screen === AppScreen.ONBOARDING || !user) {
    return <Onboarding initialName={authName} onComplete={handleOnboardingComplete} />;
  }

  if (screen === AppScreen.CALL && currentPartner) {
    return (
      <CallScreen 
        user={user} 
        partner={currentPartner} 
        onEndCall={handleEndCall} 
        onAddPhrase={handleAddPhrase}
      />
    );
  }

  if (screen === AppScreen.POST_CALL && currentPartner) {
    return (
      <PostCall 
        duration={lastCallDuration} 
        partner={currentPartner} 
        onClose={handlePostCallClose}
        onSubmitRating={handleSubmitRating}
      />
    );
  }

  return (
    <div className="bg-slate-900 min-h-screen text-white font-sans">
      <main className="max-w-lg mx-auto bg-slate-900 min-h-screen relative shadow-2xl overflow-hidden">
        {screen === AppScreen.HOME && (
          <Home user={user} onFindMatch={handleFindMatch} />
        )}
        
        {screen === AppScreen.LEADERBOARD && (
          <Leaderboard />
        )}

        {screen === AppScreen.PROFILE && (
          <Profile user={user} />
        )}

        <BottomNav currentScreen={screen} onNavigate={setScreen} />
      </main>
    </div>
  );
};

export default App;
