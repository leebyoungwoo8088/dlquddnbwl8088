export enum Genre {
  TROT = 'TROT',
  NEW_TROT = 'NEW_TROT',
  DANCE_POP = 'DANCE_POP',
  POWER_ROCK = 'POWER_ROCK',
  EPIC_ORCHESTRAL = 'EPIC_ORCHESTRAL',
}

export enum Mood {
  EXCITING = 'EXCITING', // 신나는, 활기찬
  EMOTIONAL = 'EMOTIONAL', // 감동적인, 호소력 짙은
  CONFIDENT = 'CONFIDENT', // 웅장한, 자신감 넘치는
  FRIENDLY = 'FRIENDLY', // 친근한, 밝은
}

export enum VocalGender {
  MALE = 'MALE',
  FEMALE = 'FEMALE',
  DUET = 'DUET',
}

export interface SongConfig {
  candidateName: string;
  candidateNumber: string;
  partyName: string;
  region: string;
  keyPromise: string;
  songTitle: string;
  genre: Genre;
  mood: Mood;
  vocalGender: VocalGender;
  includeLyrics: boolean;
  extraDetails: string;
}

export interface SavedPreset {
  id: string;
  name: string;
  date: string;
  config: SongConfig;
}

export interface GeneratedResult {
  stylePrompt: string;
  lyricsPrompt: string;
  title: string;
}

export interface GenreDefinition {
  id: Genre;
  label: string;
  bpmRange: string;
  instruments: string[];
  description: string;
  sunoTags: string;
}