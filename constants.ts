import { Genre, GenreDefinition, Mood, VocalGender } from './types';

// Based on the user's detailed analysis of "Love Battery" and election song trends
export const GENRE_DEFINITIONS: Record<Genre, GenreDefinition> = {
  [Genre.NEW_TROT]: {
    id: Genre.NEW_TROT,
    label: "홍진영 스타일 (뉴 트로트)",
    bpmRange: "126-135 BPM",
    instruments: ["Drum Machine (Disco Kick)", "Synth Brass", "Orchestra Hit", "Electric Guitar Riff"],
    description: "전통 5음계 멜로디와 서양의 유로 댄스 비트의 결합. 단조(Verse)에서 장조(Chorus)로 전환되며 감정을 고조시키는 스타일.",
    sunoTags: "K-Trot, Semi-Trot, Disco Trot, Euro-Dance Beat, 130 BPM, Synth Brass, Orchestra Hit, Electric Guitar Riff, Minor Verse Major Chorus, Catchy Hook, Yonanuki Scale, Upbeat"
  },
  [Genre.TROT]: {
    id: Genre.TROT,
    label: "정통 트로트",
    bpmRange: "110-120 BPM",
    instruments: ["Accordion", "Brass Section", "Acoustic Drum", "Bass Guitar"],
    description: "중장년층을 타겟으로 한 구성지고 꺾기가 강조된 정통 스타일. 쿵짝쿵짝 2비트 리듬.",
    sunoTags: "Traditional K-Trot, Pong-Jjak Rhythm, Accordion, Brass, Emotional, Vibrato, 2-beat Rhythm"
  },
  [Genre.DANCE_POP]: {
    id: Genre.DANCE_POP,
    label: "아이돌 댄스 팝",
    bpmRange: "120-130 BPM",
    instruments: ["Modern Synths", "Heavy Bass", "Electronic Drums"],
    description: "젊은 층을 타겟으로 한 트렌디하고 청량한 아이돌 음악 스타일.",
    sunoTags: "K-Pop, Dance Pop, Energetic, Synthesizer, Bright, Youthful, Summer Vibe, Hook-heavy"
  },
  [Genre.POWER_ROCK]: {
    id: Genre.POWER_ROCK,
    label: "파워 록 (응원가 스타일)",
    bpmRange: "140-150 BPM",
    instruments: ["Distorted Electric Guitar", "Live Drums", "Cheering Crowd"],
    description: "야구장 응원가처럼 에너지가 넘치고 다같이 부르기 좋은 스타일. 강렬한 일렉기타 사운드.",
    sunoTags: "Stadium Rock, Anthem, Cheering, Electric Guitar, Powerful Drums, High Energy, Victory, Fast Tempo"
  },
  [Genre.EPIC_ORCHESTRAL]: {
    id: Genre.EPIC_ORCHESTRAL,
    label: "웅장한 오케스트라",
    bpmRange: "80-100 BPM",
    instruments: ["Full Orchestra", "Timpani", "Choir"],
    description: "비장함과 진정성을 강조하는 영화 예고편 스타일. 서사적인 빌드업.",
    sunoTags: "Epic Orchestral, Cinematic, Hans Zimmer Style, Choir, Timpani, Grand, Hopeful, Building Up, Emotional"
  }
};

export const MOOD_TAGS: Record<Mood, string> = {
  [Mood.EXCITING]: "Exciting, High Energy, Uplifting, Festival Atmosphere",
  [Mood.EMOTIONAL]: "Emotional, Sincere, Touching, Melodic, Sentimental",
  [Mood.CONFIDENT]: "Confident, Strong, Bold, Trustworthy, Powerful",
  [Mood.FRIENDLY]: "Friendly, Bright, Cheerful, Easy Listening, Major Key"
};

export const VOCAL_GENDER_TAGS: Record<VocalGender, string> = {
  [VocalGender.MALE]: "Male Vocals",
  [VocalGender.FEMALE]: "Female Vocals",
  [VocalGender.DUET]: "Male and Female Duet, Mixed Vocals"
};

export const LYRICS_STRUCTURE_TEMPLATE = `
[Intro]
(Instrumental Build-up)
(Catchy Hook)

[Verse 1]
{Region}의 희망 {CandidateName}
기호 {Number}번 믿어주세요
우리의 꿈을 이뤄줄 사람
{Promise} 약속 지킵니다

[Pre-Chorus]
달려라 달려 {CandidateName}
여러분의 손을 잡아주세요
힘내라 힘 {CandidateName}
세상을 바꿔봐요

[Chorus]
{CandidateName}! (화이팅!)
기호 {Number}번! (최고!)
사랑의 배터리처럼 에너지가 넘쳐요
믿고 찍어봐요 {CandidateName}
우리네 살림살이 나아집니다

[Post-Chorus]
으라차차 {CandidateName}
기호 {Number}번 {CandidateName}

[Bridge]
진심을 다해 일하겠습니다
여러분의 목소리를 듣겠습니다

[Chorus]
{CandidateName}! (화이팅!)
기호 {Number}번! (최고!)
행복한 {Region} 만들 사람 누구?
바로 바로 {CandidateName}!

[Outro]
기호 {Number}번 {CandidateName}!
사랑합니다!
`;