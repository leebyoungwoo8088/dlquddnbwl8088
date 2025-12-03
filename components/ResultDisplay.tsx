import React, { useState } from 'react';
import { GeneratedResult } from '../types';
import { Copy, Check, ExternalLink, Music2 } from 'lucide-react';

interface ResultDisplayProps {
  result: GeneratedResult | null;
}

export const ResultDisplay: React.FC<ResultDisplayProps> = ({ result }) => {
  const [copiedStyle, setCopiedStyle] = useState(false);
  const [copiedLyrics, setCopiedLyrics] = useState(false);

  if (!result) {
    return (
      <div className="h-full bg-slate-100 rounded-2xl border-2 border-dashed border-slate-300 flex flex-col items-center justify-center text-slate-400 p-8">
        <div className="w-20 h-20 bg-slate-200 rounded-full flex items-center justify-center mb-4">
          <Music2 className="w-10 h-10 text-slate-400" />
        </div>
        <p className="text-lg font-medium text-slate-500">생성된 결과가 여기에 표시됩니다.</p>
        <p className="text-sm mt-2 text-center max-w-xs">
          왼쪽에서 후보자 정보와 스타일을 설정하고 <br/> '생성하기' 버튼을 눌러주세요.
        </p>
      </div>
    );
  }

  const handleCopy = (text: string, setCopied: (v: boolean) => void) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="h-full flex flex-col gap-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-600 to-indigo-600 p-6 rounded-2xl shadow-lg text-white">
        <h2 className="text-2xl font-bold mb-1 flex items-center gap-2">
           🎉 {result.title}
        </h2>
        <p className="text-purple-100 text-sm">
          Suno AI용 프롬프트가 완성되었습니다. 아래 내용을 복사해서 사용하세요.
        </p>
        <a 
          href="https://suno.com/create" 
          target="_blank" 
          rel="noopener noreferrer"
          className="mt-4 inline-flex items-center gap-2 bg-white/20 hover:bg-white/30 px-4 py-2 rounded-lg text-sm font-medium transition-colors backdrop-blur-sm"
        >
          Suno AI 열기 <ExternalLink className="w-4 h-4" />
        </a>
      </div>

      <div className="flex-1 overflow-y-auto custom-scrollbar space-y-6 pr-2">
        {/* Style Prompt Section */}
        <div className="bg-white p-5 rounded-xl shadow-md border border-slate-200">
          <div className="flex justify-between items-center mb-3">
            <div>
              <h3 className="text-sm font-bold text-slate-700 uppercase tracking-wider">
                Style of Music (스타일 프롬프트)
              </h3>
              <p className="text-xs text-slate-500">Suno AI의 'Style of Music' 칸에 붙여넣으세요.</p>
            </div>
            <button
              onClick={() => handleCopy(result.stylePrompt, setCopiedStyle)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                copiedStyle 
                  ? 'bg-green-100 text-green-700 border border-green-200' 
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200 border border-slate-200'
              }`}
            >
              {copiedStyle ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              {copiedStyle ? '복사됨' : '복사'}
            </button>
          </div>
          <div className="bg-slate-50 p-4 rounded-lg border border-slate-200 font-mono text-sm text-slate-700 break-words leading-relaxed">
            {result.stylePrompt}
          </div>
        </div>

        {/* Lyrics Section */}
        <div className="bg-white p-5 rounded-xl shadow-md border border-slate-200 flex-1">
          <div className="flex justify-between items-center mb-3">
            <div>
              <h3 className="text-sm font-bold text-slate-700 uppercase tracking-wider">
                Lyrics (가사)
              </h3>
              <p className="text-xs text-slate-500">Suno AI의 'Lyrics' 칸에 붙여넣으세요.</p>
            </div>
            <button
              onClick={() => handleCopy(result.lyricsPrompt, setCopiedLyrics)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                copiedLyrics 
                  ? 'bg-green-100 text-green-700 border border-green-200' 
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200 border border-slate-200'
              }`}
            >
              {copiedLyrics ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              {copiedLyrics ? '복사됨' : '복사'}
            </button>
          </div>
          <div className="bg-slate-50 p-4 rounded-lg border border-slate-200 font-mono text-sm text-slate-800 whitespace-pre-wrap leading-relaxed h-[400px] overflow-y-auto custom-scrollbar">
            {result.lyricsPrompt}
          </div>
        </div>
      </div>
    </div>
  );
};