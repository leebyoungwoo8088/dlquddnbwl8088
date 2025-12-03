import React, { useState } from 'react';
import { SongConfig, Genre, Mood, VocalGender, GeneratedResult } from './types';
import { GENRE_DEFINITIONS, MOOD_TAGS, VOCAL_GENDER_TAGS } from './constants';
import { InputForm } from './components/InputForm';
import { ResultDisplay } from './components/ResultDisplay';
import { generateSmartLyrics } from './services/geminiService';
import { Vote } from 'lucide-react';

const INITIAL_CONFIG: SongConfig = {
  candidateName: '',
  candidateNumber: '',
  partyName: '',
  region: '',
  keyPromise: '',
  songTitle: '',
  genre: Genre.NEW_TROT,
  mood: Mood.EXCITING,
  vocalGender: VocalGender.FEMALE,
  includeLyrics: true,
  extraDetails: ''
};

export default function App() {
  const [config, setConfig] = useState<SongConfig>(INITIAL_CONFIG);
  const [result, setResult] = useState<GeneratedResult | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);

  const handleConfigChange = (key: keyof SongConfig, value: any) => {
    setConfig(prev => ({ ...prev, [key]: value }));
  };

  const handleConfigLoad = (newConfig: SongConfig) => {
    setConfig(newConfig);
  };

  const handleGenerate = async () => {
    setIsGenerating(true);
    setResult(null);

    try {
      // 1. Generate Lyrics via Gemini
      let lyrics = '';
      if (config.includeLyrics) {
        lyrics = await generateSmartLyrics(config);
      } else {
        lyrics = "[Instrumental]\n(Please create your own lyrics or switch to 'Custom Mode')";
      }

      // 2. Construct Style Prompt based on analysis
      const genreDef = GENRE_DEFINITIONS[config.genre];
      const moodTags = MOOD_TAGS[config.mood];
      const vocalTags = VOCAL_GENDER_TAGS[config.vocalGender];
      
      // Combine strict genre tags with mood, vocal gender, and extra details
      // Ensuring the style prompt is within Suno's character limit (approx 120 chars is best, but can go up to 200)
      const stylePrompt = `${genreDef.sunoTags}, ${moodTags}, ${vocalTags}`;

      // Use user provided title or fallback to default
      const displayTitle = config.songTitle 
        ? config.songTitle 
        : `${config.candidateName} - ${genreDef.label} 선거송`;

      setResult({
        title: displayTitle,
        stylePrompt: stylePrompt,
        lyricsPrompt: lyrics
      });

    } catch (error) {
      alert("생성 중 오류가 발생했습니다. 다시 시도해주세요.");
      console.error(error);
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col font-sans text-slate-900">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-indigo-600 p-2 rounded-lg">
              <Vote className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-xl font-black bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
              VoteBeat AI
            </h1>
            <span className="text-xs font-medium px-2 py-1 bg-slate-100 text-slate-500 rounded-full border border-slate-200 ml-2">
              For Suno AI
            </span>
          </div>
          <div className="text-xs text-slate-400 font-medium hidden sm:block">
            Powered by Google Gemini 2.5 Flash
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 h-[calc(100vh-7rem)] min-h-[600px]">
          {/* Left Column: Input Form */}
          <div className="lg:col-span-5 h-full">
            <InputForm 
              config={config} 
              onChange={handleConfigChange} 
              onConfigLoad={handleConfigLoad}
              onGenerate={handleGenerate}
              isGenerating={isGenerating}
            />
          </div>

          {/* Right Column: Result Display */}
          <div className="lg:col-span-7 h-full">
            <ResultDisplay result={result} />
          </div>
        </div>
      </main>
    </div>
  );
}