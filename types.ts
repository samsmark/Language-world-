
export enum AppScreen {
  AUTH = 'AUTH',
  ONBOARDING = 'ONBOARDING',
  HOME = 'HOME',
  MATCHING = 'MATCHING',
  CALL = 'CALL',
  PROFILE = 'PROFILE',
  LEADERBOARD = 'LEADERBOARD',
  POST_CALL = 'POST_CALL'
}

export enum Language {
  ENGLISH = 'English',
  SPANISH = 'Spanish',
  FRENCH = 'French',
  GERMAN = 'German',
  JAPANESE = 'Japanese',
  MANDARIN = 'Mandarin',
  HINDI = 'Hindi',
  MARATHI = 'Marathi',
  PORTUGUESE = 'Portuguese',
  RUSSIAN = 'Russian',
  ITALIAN = 'Italian',
  KOREAN = 'Korean',
  DUTCH = 'Dutch',
  TURKISH = 'Turkish',
  ARABIC = 'Arabic',
  BENGALI = 'Bengali',
  PUNJABI = 'Punjabi',
  TELUGU = 'Telugu',
  TAMIL = 'Tamil',
  GUJARATI = 'Gujarati',
  KANNADA = 'Kannada',
  MALAYALAM = 'Malayalam',
  URDU = 'Urdu',
  SWEDISH = 'Swedish',
  NORWEGIAN = 'Norwegian',
  DANISH = 'Danish',
  FINNISH = 'Finnish',
  POLISH = 'Polish',
  THAI = 'Thai',
  VIETNAMESE = 'Vietnamese',
  INDONESIAN = 'Indonesian'
}

export interface SavedPhrase {
  id: string;
  text: string;
  note?: string; // Optional English meaning or context
}

export interface UserProfile {
  name: string;
  nativeLanguage: Language;
  targetLanguages: Language[];
  interests: string[];
  streak: number;
  totalSpeakingMinutes: number;
  points: number;
  avatarColor: string;
  averageRating: number; // 0-5 based on aggregation
  totalRatings: number;
  savedPhrases: SavedPhrase[];
}

export interface PartnerPersona {
  name: string;
  language: Language;
  voiceName: string; // Puck, Charon, Kore, Fenrir, Zephyr
  interests: string[];
  avatarColor: string;
  personality?: string; // e.g., 'Friendly', 'Strict', 'Funny'
}

export interface CallStats {
  durationSeconds: number;
  partnerName: string;
  xpEarned: number;
}

export interface RatingDetail {
  helpfulness: number;
  politeness: number;
  clarity: number;
  comment?: string;
}

export enum ReportReason {
  INAPPROPRIATE_BEHAVIOR = 'Inappropriate Behavior',
  ABUSIVE_LANGUAGE = 'Abusive Language',
  SPAM_SCAM = 'Spam or Scam',
  OTHER = 'Other'
}
