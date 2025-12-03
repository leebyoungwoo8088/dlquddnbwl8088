import { GoogleGenAI } from "@google/genai";
import { SongConfig } from '../types';
import { GENRE_DEFINITIONS } from '../constants';

const getAIClient = () => {
  if (!process.env.API_KEY) {
    throw new Error("API Key is not configured in the environment.");
  }
  return new GoogleGenAI({ apiKey: process.env.API_KEY });
};

export const generateCampaignSlogan = async (
  name: string,
  party: string,
  region: string
): Promise<string> => {
  const ai = getAIClient();
  
  const prompt = `
    Create a catchy, short, and impactful election campaign slogan (under 20 characters) in Korean.
    
    Context:
    - Candidate: ${name}
    - Party: ${party}
    - Region: ${region}
    
    Requirements:
    - Use rhyme or rhythm if possible.
    - Make it easy to remember.
    - Examples: "기호 1번 홍길동, 마포의 해결사!", "확 바뀐 우리동네, 이순신과 함께"
    
    Output:
    Return ONLY the slogan text. No quotes.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });
    return response.text?.trim() || "";
  } catch (error) {
    console.error("Slogan Generation Error:", error);
    throw error;
  }
};

export const generateCreativeTitle = async (
  name: string,
  genreLabel: string,
  mood: string
): Promise<string> => {
  const ai = getAIClient();

  const prompt = `
    Create a creative and catchy song title for an election campaign song in Korean.
    
    Context:
    - Candidate Name: ${name}
    - Genre: ${genreLabel}
    - Mood: ${mood}
    
    Requirements:
    - It should sound like a hit song title (e.g., "Love Battery", "Super Superman", "Thumbs Up").
    - It can include the name, but doesn't have to.
    - It should feel energetic and memorable.
    - Length: Under 15 characters.
    
    Output:
    Return ONLY the title text. No quotes.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });
    return response.text?.trim() || "";
  } catch (error) {
    console.error("Title Generation Error:", error);
    throw error;
  }
};

export const generateSmartLyrics = async (config: SongConfig): Promise<string> => {
  const ai = getAIClient();
  const genreDef = GENRE_DEFINITIONS[config.genre];

  const prompt = `
    You are a professional lyricist for South Korean election campaign songs (Logo Songs).
    Your task is to write lyrics for a song that users will generate using Suno AI.

    **Campaign Details:**
    - Candidate Name: ${config.candidateName}
    - Party Number: ${config.candidateNumber}
    - Party Name: ${config.partyName}
    - Region: ${config.region}
    - Key Promise: ${config.keyPromise}
    - Song Title: ${config.songTitle}
    - Genre: ${genreDef.label}
    - Mood: ${config.mood}
    - Vocal Gender: ${config.vocalGender}
    - Extra Details: ${config.extraDetails}

    **Musical Analysis & Requirements:**
    1.  **Genre Characteristics**: The lyrics must match the ${genreDef.label} style.
        -   If 'NEW_TROT': Use the "Yonanuki scale" feel in word choice. Structure: Minor Key start (Verse) -> Major Key explosive (Chorus). Use words like '사랑', '배터리', '엄지척', '으라차차'.
        -   If 'POWER_ROCK': Use simple, anthemic chants.
    2.  **Structure**: Strictly follow this structure: [Intro] -> [Verse 1] -> [Pre-Chorus] -> [Chorus] -> [Verse 2] -> [Bridge] -> [Chorus] -> [Outro].
    3.  **Vocal Arrangement**:
        -   The user selected: **${config.vocalGender}**.
        -   If 'DUET', please assign parts effectively (e.g., [Verse 1] (Male), [Verse 2] (Female), [Chorus] (Together)). Add these indicators in the lyrics if helpful, but Suno primarily relies on meta tags.
    4.  **Metatags**: You MUST include musical direction tags in English brackets for Suno AI. 
        -   Examples: [Synthesizer Intro], [Drum Fill], [Brass Hit], [Guitar Solo], [Key Change], [Belting High Note].
        -   Specifically for NEW_TROT: Use [Synth Brass Riff], [Disco Beat Start], [Orchestra Hit].
    5.  **Catchiness**: The [Chorus] must be very repetitive and rhythmic. Clearly state the Candidate Name and Number.
    6.  **Language**: Lyrics in Korean. Metatags in English.
    
    **Output Format:**
    Return ONLY the lyrics text with the tags. Do not add any conversational text.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });
    return response.text || "가사 생성에 실패했습니다.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    throw new Error("가사를 생성하는 중 오류가 발생했습니다. 잠시 후 다시 시도해주세요.");
  }
};