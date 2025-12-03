import React, { useState, useEffect, useRef, useMemo } from 'react';
import { SongConfig, Genre, Mood, VocalGender, SavedPreset } from '../types';
import { GENRE_DEFINITIONS } from '../constants';
import { generateCampaignSlogan, generateCreativeTitle } from '../services/geminiService';
import { Music, User, MapPin, Star, Sparkles, Activity, FileText, Mic2, Disc, Wand2, Flag, Save, FolderOpen, Upload, Download, Trash2, X, Plus } from 'lucide-react';

interface InputFormProps {
  config: SongConfig;
  onChange: (key: keyof SongConfig, value: any) => void;
  onConfigLoad: (newConfig: SongConfig) => void;
  onGenerate: () => void;
  isGenerating: boolean;
}

const PRESET_STORAGE_KEY = 'VOTEBEAT_PRESETS';

export const InputForm: React.FC<InputFormProps> = ({ config, onChange, onConfigLoad, onGenerate, isGenerating }) => {
  const [loadingSlogan, setLoadingSlogan] = useState(false);
  const [loadingTitle, setLoadingTitle] = useState(false);
  
  // Modal States
  const [showSaveModal, setShowSaveModal] = useState(false);
  const [showLoadModal, setShowLoadModal] = useState(false);
  const [saveName, setSaveName] = useState('');
  const [presets, setPresets] = useState<SavedPreset[]>([]);
  
  // File Input Ref
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Load presets from LocalStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem(PRESET_STORAGE_KEY);
    if (saved) {
      try {
        setPresets(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to load presets", e);
      }
    }
  }, []);

  // --- Auto-completion Suggestions ---
  const candidateNameSuggestions = useMemo(() => {
    // Extract unique candidate names from saved presets
    const fromPresets = presets.map(p => p.config.candidateName).filter(Boolean) as string[];
    // Use Set to remove duplicates
    return Array.from(new Set(fromPresets)).sort();
  }, [presets]);

  const partyNameSuggestions = useMemo(() => {
    // Common political parties in South Korea
    const defaults = [
      "국민의힘", "더불어민주당", "조국혁신당", "개혁신당", 
      "진보당", "기본소득당", "새로운미래", "사회민주당", "무소속"
    ];
    const fromPresets = presets.map(p => p.config.partyName).filter(Boolean) as string[];
    return Array.from(new Set([...defaults, ...fromPresets])).sort();
  }, [presets]);

  const regionSuggestions = useMemo(() => {
    // Comprehensive list of regions including short and full names
    const defaults = [
      // Short names
      "서울", "부산", "대구", "인천", "광주", "대전", "울산", "세종", 
      "경기", "강원", "충북", "충남", "전북", "전남", "경북", "경남", "제주",
      // Full administrative names
      "서울특별시", "부산광역시", "대구광역시", "인천광역시", "광주광역시", "대전광역시", "울산광역시", "세종특별자치시",
      "경기도", "강원특별자치도", "충청북도", "충청남도", "전북특별자치도", "전라남도", "경상북도", "경상남도", "제주특별자치도"
    ];
    const fromPresets = presets.map(p => p.config.region).filter(Boolean) as string[];
    return Array.from(new Set([...defaults, ...fromPresets])).sort();
  }, [presets]);

  const handleAutoSlogan = async () => {
    if (!config.candidateName || !config.partyName) {
      alert("공약 생성을 위해 후보자 이름과 정당명을 먼저 입력해주세요.");
      return;
    }
    setLoadingSlogan(true);
    try {
      const slogan = await generateCampaignSlogan(config.candidateName, config.partyName, config.region);
      onChange('keyPromise', slogan);
    } catch (e) {
      alert("슬로건 생성 실패");
    } finally {
      setLoadingSlogan(false);
    }
  };

  const handleAutoTitle = async () => {
    if (!config.candidateName) {
      alert("제목 생성을 위해 후보자 이름을 먼저 입력해주세요.");
      return;
    }
    setLoadingTitle(true);
    try {
      const genreLabel = GENRE_DEFINITIONS[config.genre].label;
      const title = await generateCreativeTitle(config.candidateName, genreLabel, config.mood);
      onChange('songTitle', title);
    } catch (e) {
      alert("제목 생성 실패");
    } finally {
      setLoadingTitle(false);
    }
  };

  // --- Data Management Functions ---

  const handleSavePreset = () => {
    if (!saveName.trim()) {
      alert("저장할 이름을 입력해주세요.");
      return;
    }
    
    const newPreset: SavedPreset = {
      id: Date.now().toString(),
      name: saveName,
      date: new Date().toISOString(),
      config: { ...config }
    };

    const updatedPresets = [...presets, newPreset];
    setPresets(updatedPresets);
    localStorage.setItem(PRESET_STORAGE_KEY, JSON.stringify(updatedPresets));
    setShowSaveModal(false);
    setSaveName('');
    alert("설정이 저장되었습니다.");
  };

  const handleLoadPreset = (preset: SavedPreset) => {
    if (confirm(`'${preset.name}' 설정을 불러오시겠습니까? 현재 작성 중인 내용은 사라집니다.`)) {
      onConfigLoad(preset.config);
      setShowLoadModal(false);
    }
  };

  const handleDeletePreset = (id: string) => {
    if (confirm("정말로 이 설정을 삭제하시겠습니까?")) {
      const updatedPresets = presets.filter(p => p.id !== id);
      setPresets(updatedPresets);
      localStorage.setItem(PRESET_STORAGE_KEY, JSON.stringify(updatedPresets));
    }
  };

  const handleExportJson = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(config, null, 2));
    const downloadAnchorNode = document.createElement('a');
    downloadAnchorNode.setAttribute("href", dataStr);
    downloadAnchorNode.setAttribute("download", `votebeat_config_${config.candidateName || 'untitled'}.json`);
    document.body.appendChild(downloadAnchorNode);
    downloadAnchorNode.click();
    downloadAnchorNode.remove();
  };

  const handleImportJsonClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const content = e.target?.result as string;
        const parsedConfig = JSON.parse(content);
        
        // Basic validation (check for a required field)
        if (parsedConfig && parsedConfig.genre) {
           onConfigLoad(parsedConfig);
           alert("설정 파일을 성공적으로 불러왔습니다.");
        } else {
           throw new Error("Invalid config format");
        }
      } catch (error) {
        alert("파일을 불러오는 중 오류가 발생했습니다. 올바른 JSON 파일인지 확인해주세요.");
        console.error(error);
      }
    };
    reader.readAsText(file);
    // Reset input
    event.target.value = '';
  };

  return (
    <div className="bg-white p-6 rounded-2xl shadow-xl border border-slate-200 h-full flex flex-col relative">
      <div className="flex justify-between items-start mb-4">
        <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
          <Activity className="w-5 h-5 text-indigo-600" />
          선거송 파라미터 설정
        </h2>
        
        {/* Data Management Toolbar */}
        <div className="flex items-center gap-1">
          <button 
            onClick={() => setShowSaveModal(true)}
            className="p-2 text-slate-600 hover:bg-indigo-50 hover:text-indigo-600 rounded-lg transition-colors group relative"
            title="현재 설정 저장 (Save Preset)"
          >
            <Save className="w-4 h-4" />
          </button>
          
          <button 
            onClick={() => setShowLoadModal(true)}
            className="p-2 text-slate-600 hover:bg-indigo-50 hover:text-indigo-600 rounded-lg transition-colors group relative"
            title="저장된 설정 불러오기 (Load Preset)"
          >
            <FolderOpen className="w-4 h-4" />
          </button>
          
          <div className="w-px h-4 bg-slate-200 mx-1"></div>

          <button 
            onClick={handleExportJson}
            className="p-2 text-slate-600 hover:bg-indigo-50 hover:text-indigo-600 rounded-lg transition-colors group relative"
            title="파일로 내보내기 (Export JSON)"
          >
            <Download className="w-4 h-4" />
          </button>

          <button 
            onClick={handleImportJsonClick}
            className="p-2 text-slate-600 hover:bg-indigo-50 hover:text-indigo-600 rounded-lg transition-colors group relative"
            title="파일에서 가져오기 (Import JSON)"
          >
            <Upload className="w-4 h-4" />
          </button>
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleFileChange} 
            accept=".json" 
            className="hidden" 
          />
        </div>
      </div>

      <div className="space-y-6 overflow-y-auto flex-1 pr-2 custom-scrollbar">
        {/* Candidate Info Section */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="bg-slate-50 px-4 py-3 border-b border-slate-100 flex items-center gap-2">
             <div className="p-1.5 bg-white rounded-md shadow-sm border border-slate-100">
               <User className="w-3.5 h-3.5 text-indigo-600" />
             </div>
             <h3 className="text-sm font-bold text-slate-700">후보자 기본 정보</h3>
          </div>
          
          <div className="p-4 space-y-4">
            {/* Row 1: Name & Number */}
            <div className="grid grid-cols-12 gap-3">
              <div className="col-span-8">
                <label className="block text-xs font-semibold text-slate-500 mb-1.5 ml-1">후보자 이름</label>
                <div className="relative group">
                  <User className="absolute left-3 top-3 w-4 h-4 text-slate-400 group-focus-within:text-indigo-500 transition-colors" />
                  <input
                    type="text"
                    value={config.candidateName}
                    onChange={(e) => onChange('candidateName', e.target.value)}
                    placeholder="예: 홍길동"
                    list="candidate-name-suggestions"
                    className="w-full pl-10 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500 outline-none transition-all text-sm font-medium text-slate-800 placeholder:text-slate-400"
                  />
                  <datalist id="candidate-name-suggestions">
                    {candidateNameSuggestions.map((name, i) => <option key={i} value={name} />)}
                  </datalist>
                </div>
              </div>
              <div className="col-span-4">
                <label className="block text-xs font-semibold text-slate-500 mb-1.5 ml-1">기호</label>
                <div className="relative group">
                  <div className="absolute left-3 top-2.5 w-4 h-5 flex items-center justify-center">
                    <span className="text-slate-400 font-bold text-lg group-focus-within:text-indigo-500 transition-colors">#</span>
                  </div>
                  <input
                    type="text"
                    value={config.candidateNumber}
                    onChange={(e) => onChange('candidateNumber', e.target.value)}
                    placeholder="1"
                    className="w-full pl-8 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500 outline-none transition-all text-sm font-bold text-center text-slate-800 placeholder:text-slate-300"
                  />
                </div>
              </div>
            </div>

            {/* Row 2: Party & Region */}
            <div className="grid grid-cols-2 gap-3">
               <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1.5 ml-1">소속 정당</label>
                <div className="relative group">
                  <Flag className="absolute left-3 top-3 w-4 h-4 text-slate-400 group-focus-within:text-indigo-500 transition-colors" />
                  <input
                    type="text"
                    value={config.partyName}
                    onChange={(e) => onChange('partyName', e.target.value)}
                    placeholder="희망당"
                    list="party-name-suggestions"
                    className="w-full pl-10 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500 outline-none transition-all text-sm text-slate-700 placeholder:text-slate-400"
                  />
                  <datalist id="party-name-suggestions">
                    {partyNameSuggestions.map((party, i) => <option key={i} value={party} />)}
                  </datalist>
                </div>
              </div>
               <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1.5 ml-1">지역구</label>
                <div className="relative group">
                  <MapPin className="absolute left-3 top-3 w-4 h-4 text-slate-400 group-focus-within:text-indigo-500 transition-colors" />
                  <input
                    type="text"
                    value={config.region}
                    onChange={(e) => onChange('region', e.target.value)}
                    placeholder="서울 마포구"
                    list="region-suggestions"
                    className="w-full pl-10 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500 outline-none transition-all text-sm text-slate-700 placeholder:text-slate-400"
                  />
                  <datalist id="region-suggestions">
                    {regionSuggestions.map((region, i) => <option key={i} value={region} />)}
                  </datalist>
                </div>
              </div>
            </div>

            {/* Key Promise + AI Button */}
            <div>
              <div className="flex justify-between items-end mb-1.5 ml-1">
                 <label className="block text-xs font-semibold text-slate-500">핵심 공약 / 슬로건</label>
                 <button 
                    onClick={handleAutoSlogan}
                    disabled={loadingSlogan}
                    className="text-[10px] flex items-center gap-1 text-indigo-600 bg-indigo-50 hover:bg-indigo-100 px-2.5 py-1 rounded-full transition-colors border border-indigo-100 font-medium"
                 >
                   {loadingSlogan ? (
                     <div className="w-3 h-3 border-2 border-indigo-200 border-t-indigo-600 rounded-full animate-spin" />
                   ) : (
                     <Wand2 className="w-3 h-3" />
                   )}
                   AI 자동완성
                 </button>
              </div>
              <div className="relative group">
                <Star className="absolute left-3 top-3 w-4 h-4 text-slate-400 group-focus-within:text-yellow-500 transition-colors" />
                <input
                  type="text"
                  value={config.keyPromise}
                  onChange={(e) => onChange('keyPromise', e.target.value)}
                  placeholder="예: 주차난 해결, 아이 키우기 좋은 도시"
                  className="w-full pl-10 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500 outline-none transition-all text-sm text-slate-700 placeholder:text-slate-400 shadow-sm"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Musical Style Section */}
        <div className="bg-white rounded-xl border border-indigo-100 shadow-sm overflow-hidden">
           <div className="bg-indigo-50/50 px-4 py-3 border-b border-indigo-100 flex items-center gap-2">
             <div className="p-1.5 bg-white rounded-md shadow-sm border border-indigo-100">
               <Music className="w-3.5 h-3.5 text-indigo-600" />
             </div>
             <h3 className="text-sm font-bold text-indigo-900">음악 스타일 설정</h3>
          </div>

          <div className="p-4 space-y-5">
            {/* Song Title + AI Button */}
            <div>
              <div className="flex justify-between items-end mb-1.5 ml-1">
                 <label className="block text-xs font-semibold text-slate-500">노래 제목 (Song Title)</label>
                 <button 
                    onClick={handleAutoTitle}
                    disabled={loadingTitle}
                    className="text-[10px] flex items-center gap-1 text-pink-600 bg-pink-50 hover:bg-pink-100 px-2.5 py-1 rounded-full transition-colors border border-pink-100 font-medium"
                 >
                   {loadingTitle ? (
                     <div className="w-3 h-3 border-2 border-pink-200 border-t-pink-600 rounded-full animate-spin" />
                   ) : (
                     <Wand2 className="w-3 h-3" />
                   )}
                   AI 추천
                 </button>
              </div>
              <div className="relative group">
                <Disc className="absolute left-3 top-3 w-4 h-4 text-slate-400 group-focus-within:text-pink-500 transition-colors" />
                <input
                  type="text"
                  value={config.songTitle}
                  onChange={(e) => onChange('songTitle', e.target.value)}
                  placeholder="예: 사랑의 배터리 (비워두면 자동 생성)"
                  className="w-full pl-10 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500 outline-none transition-all text-sm text-slate-700 placeholder:text-slate-400"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-2 ml-1">장르 선택</label>
              <div className="grid grid-cols-1 gap-2">
                {Object.values(GENRE_DEFINITIONS).map((genre) => (
                  <label 
                    key={genre.id} 
                    className={`relative flex items-center p-3 rounded-lg border cursor-pointer transition-all ${
                      config.genre === genre.id 
                        ? 'bg-white border-indigo-500 shadow-md ring-1 ring-indigo-500' 
                        : 'bg-slate-50/50 border-slate-200 hover:border-indigo-300'
                    }`}
                  >
                    <input
                      type="radio"
                      name="genre"
                      value={genre.id}
                      checked={config.genre === genre.id}
                      onChange={() => onChange('genre', genre.id)}
                      className="w-4 h-4 text-indigo-600 focus:ring-indigo-500 border-gray-300"
                    />
                    <div className="ml-3 flex-1">
                      <div className="flex justify-between">
                        <span className={`block text-sm font-medium ${config.genre === genre.id ? 'text-indigo-900' : 'text-slate-700'}`}>
                          {genre.label}
                        </span>
                        <span className="text-xs text-slate-500 font-mono">{genre.bpmRange}</span>
                      </div>
                      <span className="block text-xs text-slate-500 mt-0.5">{genre.description}</span>
                    </div>
                  </label>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-2 ml-1">곡 분위기</label>
                <div className="grid grid-cols-1 gap-2">
                  {Object.values(Mood).map((mood) => (
                    <button
                      key={mood}
                      type="button"
                      onClick={() => onChange('mood', mood)}
                      className={`px-3 py-2.5 text-xs rounded-lg border transition-all text-left truncate ${
                        config.mood === mood
                          ? 'bg-indigo-600 text-white border-indigo-600 shadow-md'
                          : 'bg-white text-slate-600 border-slate-200 hover:border-indigo-300 hover:bg-slate-50'
                      }`}
                    >
                      {mood === Mood.EXCITING && "🔥 신나는/활기찬"}
                      {mood === Mood.EMOTIONAL && "💧 감동적인"}
                      {mood === Mood.CONFIDENT && "🦁 웅장한/자신감"}
                      {mood === Mood.FRIENDLY && "😊 친근한/밝은"}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-2 ml-1">보컬 성별</label>
                <div className="grid grid-cols-1 gap-2">
                  {Object.values(VocalGender).map((gender) => (
                    <button
                      key={gender}
                      type="button"
                      onClick={() => onChange('vocalGender', gender)}
                      className={`px-3 py-2.5 text-xs rounded-lg border transition-all flex items-center gap-2 ${
                        config.vocalGender === gender
                          ? 'bg-pink-600 text-white border-pink-600 shadow-md'
                          : 'bg-white text-slate-600 border-slate-200 hover:border-pink-300 hover:bg-slate-50'
                      }`}
                    >
                      <Mic2 className="w-3.5 h-3.5" />
                      {gender === VocalGender.MALE && "남성"}
                      {gender === VocalGender.FEMALE && "여성"}
                      {gender === VocalGender.DUET && "혼성"}
                    </button>
                  ))}
                </div>
              </div>
            </div>
            
            <div>
               <label className="block text-xs font-semibold text-slate-500 mb-1.5 ml-1">추가 요청사항</label>
               <div className="relative group">
                  <FileText className="absolute left-3 top-3 w-4 h-4 text-slate-400 group-focus-within:text-indigo-500 transition-colors" />
                  <input
                    type="text"
                    value={config.extraDetails}
                    onChange={(e) => onChange('extraDetails', e.target.value)}
                    placeholder="예: 나레이션 포함, 특정 악기 강조"
                    className="w-full pl-10 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500 outline-none transition-all text-sm text-slate-700 placeholder:text-slate-400"
                  />
               </div>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-6 pt-4 border-t border-slate-100">
        <button
          onClick={onGenerate}
          disabled={isGenerating || !config.candidateName}
          className={`w-full py-4 px-6 rounded-xl text-white font-bold text-lg shadow-lg flex items-center justify-center gap-2 transition-all transform hover:scale-[1.02] active:scale-[0.98] ${
            isGenerating 
              ? 'bg-slate-400 cursor-not-allowed' 
              : !config.candidateName
                ? 'bg-indigo-300 cursor-not-allowed'
                : 'bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700'
          }`}
        >
          {isGenerating ? (
            <>
              <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              프롬프트 생성 중...
            </>
          ) : (
            <>
              <Sparkles className="w-5 h-5" />
              Suno AI 프롬프트 생성하기
            </>
          )}
        </button>
        {!config.candidateName && (
          <p className="text-center text-xs text-red-400 mt-2">
            * 후보자 이름을 입력해주세요
          </p>
        )}
      </div>

      {/* Save Modal */}
      {showSaveModal && (
        <div className="absolute inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center rounded-2xl">
           <div className="bg-white p-6 rounded-xl shadow-2xl w-80 animate-in fade-in zoom-in duration-200">
              <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
                <Save className="w-5 h-5 text-indigo-600" />
                설정 저장하기
              </h3>
              <input 
                type="text" 
                value={saveName} 
                onChange={(e) => setSaveName(e.target.value)}
                placeholder="설정 이름 (예: 홍길동 마포구)"
                className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none mb-4 text-sm"
                autoFocus
              />
              <div className="flex gap-2 justify-end">
                <button 
                  onClick={() => setShowSaveModal(false)}
                  className="px-3 py-2 text-slate-500 hover:bg-slate-100 rounded-lg text-sm font-medium"
                >
                  취소
                </button>
                <button 
                  onClick={handleSavePreset}
                  className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-bold hover:bg-indigo-700"
                >
                  저장
                </button>
              </div>
           </div>
        </div>
      )}

      {/* Load Modal */}
      {showLoadModal && (
        <div className="absolute inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center rounded-2xl">
           <div className="bg-white p-6 rounded-xl shadow-2xl w-full max-w-sm max-h-[80%] flex flex-col animate-in fade-in zoom-in duration-200">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                  <FolderOpen className="w-5 h-5 text-indigo-600" />
                  저장된 설정 불러오기
                </h3>
                <button onClick={() => setShowLoadModal(false)} className="text-slate-400 hover:text-slate-600">
                  <X className="w-5 h-5" />
                </button>
              </div>
              
              <div className="flex-1 overflow-y-auto custom-scrollbar space-y-2 min-h-[200px]">
                {presets.length === 0 ? (
                  <div className="text-center text-slate-400 py-10 flex flex-col items-center">
                    <FolderOpen className="w-10 h-10 mb-2 opacity-30" />
                    <p className="text-sm">저장된 설정이 없습니다.</p>
                  </div>
                ) : (
                  presets.map(preset => (
                    <div key={preset.id} className="p-3 border border-slate-100 rounded-lg hover:border-indigo-300 hover:bg-indigo-50/30 transition-all group flex justify-between items-center">
                       <div className="cursor-pointer flex-1" onClick={() => handleLoadPreset(preset)}>
                         <p className="font-bold text-slate-700 text-sm group-hover:text-indigo-700">{preset.name}</p>
                         <p className="text-xs text-slate-400">
                           {new Date(preset.date).toLocaleDateString()} {new Date(preset.date).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                         </p>
                       </div>
                       <button 
                         onClick={(e) => { e.stopPropagation(); handleDeletePreset(preset.id); }}
                         className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded transition-colors"
                         title="삭제"
                       >
                         <Trash2 className="w-4 h-4" />
                       </button>
                    </div>
                  ))
                )}
              </div>
           </div>
        </div>
      )}
    </div>
  );
};