export interface Coach {
  id: string;
  name: string;
  avatar: string;
  personality: string;
  color: string;
}

export interface Poem {
  id: string;
  title: string;
  author: string;
  content: string[]; // Array of lines
  grade: number;
  tags: string[];
  translation?: string;
  badges: {
    fill: boolean;
    puzzle: boolean;
    story: boolean;
    relay: boolean;
    master: boolean;
  };
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'ai';
  text: string;
  isAudio?: boolean;
}

export interface AssessmentResult {
  accuracy: number;
  fluency: number;
  emotion: number;
  finalScore: number;
  directorNote: string;
  highlightedText: Array<{ text: string; status: 'correct' | 'wrong' | 'perfect' }>;
}

export enum AppView {
  ONBOARDING = 'ONBOARDING',
  DASHBOARD = 'DASHBOARD',
  POEM_DETAIL = 'POEM_DETAIL',
  COACH_SESSION = 'COACH_SESSION',
  RESULT = 'RESULT',
}

export enum CoachMode {
  STORY = 'STORY',
  RELAY = 'RELAY',
  STAGE = 'STAGE',
}
