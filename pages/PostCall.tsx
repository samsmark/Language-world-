import React, { useState } from 'react';
import { PartnerPersona, RatingDetail, ReportReason } from '../types';
import { CheckCircle, Star, Shield, AlertTriangle, Ban, X } from 'lucide-react';

interface PostCallProps {
  duration: number;
  partner: PartnerPersona;
  onClose: () => void;
  onSubmitRating: (rating: RatingDetail, blocked: boolean, report?: ReportReason) => void;
}

export const PostCall: React.FC<PostCallProps> = ({ duration, partner, onClose, onSubmitRating }) => {
  const [ratings, setRatings] = useState({ helpfulness: 0, politeness: 0, clarity: 0 });
  const [showReportModal, setShowReportModal] = useState(false);
  const [reportReason, setReportReason] = useState<ReportReason | null>(null);
  const [isBlocked, setIsBlocked] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const points = Math.floor(duration / 10) * 5;

  const handleRate = (category: keyof typeof ratings, score: number) => {
    setRatings(prev => ({ ...prev, [category]: score }));
  };

  const handleSubmit = () => {
    // Basic validation: Ensure at least one star is clicked in each category
    if (ratings.helpfulness === 0 || ratings.politeness === 0 || ratings.clarity === 0) {
      alert("Please rate all categories to continue.");
      return;
    }
    onSubmitRating(ratings, isBlocked, reportReason || undefined);
    setSubmitted(true);
    setTimeout(onClose, 1500);
  };

  const renderStars = (category: keyof typeof ratings, label: string) => (
    <div className="flex flex-col items-center space-y-1">
      <span className="text-xs text-slate-400 font-medium uppercase tracking-wider">{label}</span>
      <div className="flex space-x-2">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            onClick={() => handleRate(category, star)}
            className="focus:outline-none transform transition hover:scale-110"
          >
            <Star
              size={24}
              className={`${
                star <= ratings[category] ? 'text-yellow-400 fill-current' : 'text-slate-600'
              } transition-colors duration-200`}
            />
          </button>
        ))}
      </div>
    </div>
  );

  if (showReportModal) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/95 p-6 animate-fade-in">
        <div className="w-full max-w-sm bg-slate-800 rounded-2xl border border-slate-700 p-6 space-y-6">
          <div className="flex justify-between items-center">
            <h3 className="text-xl font-bold text-red-500 flex items-center gap-2">
              <AlertTriangle size={24} /> Report User
            </h3>
            <button onClick={() => setShowReportModal(false)} className="text-slate-400 hover:text-white">
              <X size={24} />
            </button>
          </div>
          <p className="text-slate-300 text-sm">
            Please select a reason for reporting {partner.name}. This helps keep our community safe.
          </p>
          <div className="space-y-2">
            {Object.values(ReportReason).map((reason) => (
              <button
                key={reason}
                onClick={() => setReportReason(reason)}
                className={`w-full p-3 rounded-lg text-left text-sm font-medium transition ${
                  reportReason === reason
                    ? 'bg-red-500/20 text-red-400 border border-red-500/50'
                    : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
                }`}
              >
                {reason}
              </button>
            ))}
          </div>
          <button
            onClick={() => {
              setIsBlocked(true);
              setShowReportModal(false);
            }}
            disabled={!reportReason}
            className="w-full py-3 bg-red-600 disabled:bg-slate-600 disabled:text-slate-400 text-white font-bold rounded-xl transition"
          >
            Submit Report & Block
          </button>
        </div>
      </div>
    );
  }

  if (submitted) {
    return (
      <div className="h-screen bg-slate-900 flex flex-col items-center justify-center p-6 text-center animate-fade-in">
        <div className="w-24 h-24 bg-blue-500/20 rounded-full flex items-center justify-center mb-6 animate-bounce">
          <CheckCircle size={48} className="text-blue-500" />
        </div>
        <h2 className="text-2xl font-bold text-white">Feedback Received!</h2>
        <p className="text-slate-400 mt-2">Updating your progress...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-900 flex flex-col items-center py-10 px-6 animate-fade-in overflow-y-auto">
      <div className="w-24 h-24 bg-green-500/20 rounded-full flex items-center justify-center mb-6">
        <CheckCircle size={48} className="text-green-500" />
      </div>
      
      <div className="text-center mb-8">
        <h2 className="text-3xl font-bold text-white mb-2">Session Complete!</h2>
        <p className="text-slate-400">
          You practiced {partner.language} with <span className="text-blue-400 font-bold">{partner.name}</span>.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-4 w-full max-w-sm mb-8">
        <div className="bg-slate-800 p-4 rounded-xl border border-slate-700 text-center">
          <p className="text-xs text-slate-400 uppercase tracking-wider mb-1">Duration</p>
          <p className="text-2xl font-bold text-white font-mono">
            {Math.floor(duration / 60)}m {duration % 60}s
          </p>
        </div>
        <div className="bg-slate-800 p-4 rounded-xl border border-slate-700 text-center">
          <p className="text-xs text-slate-400 uppercase tracking-wider mb-1">XP Earned</p>
          <p className="text-2xl font-bold text-yellow-400">+{points}</p>
        </div>
      </div>

      <div className="w-full max-w-sm bg-slate-800/50 p-6 rounded-2xl border border-slate-700 space-y-6 mb-8">
        <h3 className="text-lg font-bold text-white text-center">How was your partner?</h3>
        
        {renderStars('helpfulness', 'Helpfulness')}
        {renderStars('politeness', 'Politeness')}
        {renderStars('clarity', 'Clarity')}
        
        <div className="border-t border-slate-700 pt-4 mt-4">
           <div className="flex justify-between items-center">
             <button
               onClick={() => setIsBlocked(!isBlocked)}
               className={`flex items-center space-x-2 text-sm font-medium transition ${
                 isBlocked ? 'text-red-400' : 'text-slate-400 hover:text-slate-200'
               }`}
             >
               <Ban size={16} />
               <span>{isBlocked ? 'User Blocked' : 'Block User'}</span>
             </button>

             <button
               onClick={() => setShowReportModal(true)}
               className="flex items-center space-x-2 text-sm font-medium text-slate-400 hover:text-red-400 transition"
             >
               <AlertTriangle size={16} />
               <span>Report</span>
             </button>
           </div>
        </div>
      </div>

      <button 
        onClick={handleSubmit}
        className="w-full max-w-sm py-4 bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-bold rounded-xl shadow-lg hover:shadow-blue-500/20 transform transition hover:scale-[1.02]"
      >
        Submit Feedback
      </button>
    </div>
  );
};