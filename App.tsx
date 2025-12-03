import React, { useState, useRef } from 'react';
import { BrainCircuit, Sparkles, BookOpen, ScrollText, AlertTriangle, ChevronRight, Activity, Award, Upload, FileText, Loader2 } from 'lucide-react';
import { analyzeNovel } from './services/geminiService';
import { parseDocument } from './services/fileParser';
import { AnalysisRadar } from './components/RadarChart';
import { ThrillCurve } from './components/ThrillCurve';
import { FamousSceneCard } from './components/FamousSceneCard';
import { EvaluationResult, AnalysisStatus } from './types';

function App() {
  const [inputText, setInputText] = useState('');
  const [status, setStatus] = useState<AnalysisStatus>(AnalysisStatus.IDLE);
  const [result, setResult] = useState<EvaluationResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleAnalyze = async () => {
    if (!inputText.trim()) return;
    
    setStatus(AnalysisStatus.ANALYZING);
    setError(null);
    
    try {
      const data = await analyzeNovel(inputText);
      setResult(data);
      setStatus(AnalysisStatus.COMPLETE);
    } catch (err: any) {
      console.error(err);
      setError(err.message || "分析过程中发生意外错误。");
      setStatus(AnalysisStatus.ERROR);
    }
  };

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    setError(null);

    try {
      const text = await parseDocument(file);
      if (text.trim().length === 0) {
          throw new Error("无法从文件中提取文本。");
      }
      setInputText(text);
    } catch (err: any) {
      setError(err.message || "文件上传和解析失败。");
    } finally {
      setIsUploading(false);
      // Reset input value to allow selecting the same file again if needed
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const DimensionCard = ({ title, score, analysis, strengths, weaknesses, icon: Icon }: any) => (
    <div className="bg-zinc-900/50 border border-zinc-800 rounded-xl p-6 backdrop-blur-sm">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
            <div className={`p-2 rounded-lg bg-zinc-800 text-zinc-300`}>
                <Icon className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-display font-semibold text-white">{title}</h3>
        </div>
        <div className={`text-2xl font-bold font-display ${score >= 80 ? 'text-emerald-400' : score >= 60 ? 'text-yellow-400' : 'text-rose-400'}`}>
            {score}
        </div>
      </div>
      <p className="text-sm text-zinc-400 mb-4 leading-relaxed">{analysis}</p>
      
      <div className="grid grid-cols-2 gap-4 text-xs">
         <div>
            <span className="text-emerald-500 font-bold uppercase tracking-wider mb-2 block">亮点 (Strengths)</span>
            <ul className="space-y-1">
                {strengths.map((s: string, i: number) => (
                    <li key={i} className="flex items-start gap-1.5 text-zinc-400">
                        <span className="text-emerald-500 mt-0.5">•</span> {s}
                    </li>
                ))}
            </ul>
         </div>
         <div>
            <span className="text-rose-500 font-bold uppercase tracking-wider mb-2 block">不足 (Weaknesses)</span>
            <ul className="space-y-1">
                {weaknesses.map((w: string, i: number) => (
                    <li key={i} className="flex items-start gap-1.5 text-zinc-400">
                        <span className="text-rose-500 mt-0.5">•</span> {w}
                    </li>
                ))}
            </ul>
         </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 font-sans selection:bg-brand-500/30">
      
      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-zinc-800 bg-zinc-950/80 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <BrainCircuit className="w-6 h-6 text-brand-400" />
            <span className="text-xl font-display font-bold tracking-tight">ThrillPoint<span className="text-brand-400">.ai</span></span>
          </div>
          <div className="flex items-center gap-4 text-sm font-medium text-zinc-400">
            <span className="hidden sm:block">核心理念：爽点即货币</span>
            <a href="#" className="hover:text-white transition-colors">使用文档</a>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        
        {/* Initial Input State */}
        {status === AnalysisStatus.IDLE && (
          <div className="max-w-3xl mx-auto text-center space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <div className="space-y-4">
              <h1 className="text-4xl md:text-6xl font-display font-bold text-white">
                评估小说的漫改/剧改潜力 <br/>
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-300 to-brand-600">
                  让创作价值可视化
                </span>
              </h1>
              <p className="text-lg text-zinc-400 max-w-2xl mx-auto">
                上传你的大纲或前三章正文。AI 将基于行业标准，深度分析"爽点"密度、主角能动性以及视觉化改编潜力。
              </p>
            </div>

            <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-2 shadow-2xl shadow-brand-900/10 relative">
              <textarea
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder="在此粘贴小说大纲、简介或正文内容 (建议 5000 字以内)..."
                className="w-full h-64 bg-transparent border-0 text-zinc-100 placeholder:text-zinc-600 focus:ring-0 resize-none p-4 text-sm leading-relaxed"
              />
              
              {/* Overlay for upload loading state */}
              {isUploading && (
                <div className="absolute inset-0 bg-zinc-900/80 flex items-center justify-center backdrop-blur-sm rounded-xl">
                   <div className="flex flex-col items-center gap-2">
                       <Loader2 className="w-8 h-8 text-brand-400 animate-spin" />
                       <span className="text-zinc-300 font-medium">正在解析文件内容...</span>
                   </div>
                </div>
              )}

              <div className="flex flex-wrap justify-between items-center px-4 py-3 border-t border-zinc-800 gap-3">
                <div className="flex items-center gap-3">
                    <span className="text-xs text-zinc-500 hidden sm:inline">{inputText.length} 字符</span>
                    
                    {/* File Upload Button */}
                    <input 
                        type="file" 
                        ref={fileInputRef}
                        className="hidden" 
                        accept=".txt,.pdf,.docx"
                        onChange={handleFileUpload}
                    />
                    <button 
                        onClick={() => fileInputRef.current?.click()}
                        disabled={isUploading}
                        className="text-xs flex items-center gap-1.5 px-3 py-1.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 rounded-md transition-colors border border-zinc-700"
                    >
                        {isUploading ? <Loader2 className="w-3 h-3 animate-spin"/> : <Upload className="w-3 h-3" />}
                        上传文档 (PDF, Word, TXT)
                    </button>
                    {error && (
                        <span className="text-xs text-rose-400 flex items-center gap-1">
                             <AlertTriangle className="w-3 h-3" /> {error}
                        </span>
                    )}
                </div>

                <button
                  onClick={handleAnalyze}
                  disabled={!inputText.trim() || isUploading}
                  className="bg-brand-600 hover:bg-brand-500 disabled:opacity-50 disabled:cursor-not-allowed text-white px-6 py-2.5 rounded-lg font-medium transition-all flex items-center gap-2"
                >
                  <Sparkles className="w-4 h-4" />
                  开始评估
                </button>
              </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-left opacity-70">
                <div className="p-4 rounded-lg border border-zinc-800 bg-zinc-900/30">
                    <Activity className="w-5 h-5 text-brand-400 mb-2" />
                    <h3 className="font-bold text-sm text-zinc-200">爽点节奏分析</h3>
                    <p className="text-xs text-zinc-500 mt-1">检测铺垫、高潮与释放的循环节奏。</p>
                </div>
                <div className="p-4 rounded-lg border border-zinc-800 bg-zinc-900/30">
                    <ScrollText className="w-5 h-5 text-brand-400 mb-2" />
                    <h3 className="font-bold text-sm text-zinc-200">名场面识别</h3>
                    <p className="text-xs text-zinc-500 mt-1">自动识别具有视觉冲击力的关键场景。</p>
                </div>
                <div className="p-4 rounded-lg border border-zinc-800 bg-zinc-900/30">
                    <Award className="w-5 h-5 text-brand-400 mb-2" />
                    <h3 className="font-bold text-sm text-zinc-200">商业潜力评估</h3>
                    <p className="text-xs text-zinc-500 mt-1">综合评分，直观展现漫改/剧改价值。</p>
                </div>
            </div>
          </div>
        )}

        {/* Loading State */}
        {status === AnalysisStatus.ANALYZING && (
          <div className="flex flex-col items-center justify-center min-h-[50vh] space-y-6 animate-in fade-in duration-500">
            <div className="relative">
              <div className="w-16 h-16 border-4 border-zinc-800 rounded-full"></div>
              <div className="absolute top-0 left-0 w-16 h-16 border-4 border-t-brand-500 border-r-transparent border-b-transparent border-l-transparent rounded-full animate-spin"></div>
              <BrainCircuit className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-6 h-6 text-brand-500 animate-pulse" />
            </div>
            <div className="text-center space-y-2">
              <h2 className="text-xl font-display font-medium text-white">正在分析叙事结构...</h2>
              <p className="text-sm text-zinc-500">扫描爽点分布，识别主角动机，计算剧情节奏。</p>
            </div>
          </div>
        )}

        {/* Error State */}
        {status === AnalysisStatus.ERROR && (
          <div className="max-w-xl mx-auto text-center pt-20">
            <div className="bg-rose-500/10 border border-rose-500/20 p-8 rounded-2xl flex flex-col items-center">
                <AlertTriangle className="w-12 h-12 text-rose-500 mb-4" />
                <h2 className="text-xl font-bold text-white mb-2">分析失败</h2>
                <p className="text-zinc-400 mb-6">{error}</p>
                <button 
                    onClick={() => setStatus(AnalysisStatus.IDLE)}
                    className="text-white bg-zinc-800 hover:bg-zinc-700 px-6 py-2 rounded-lg"
                >
                    重试
                </button>
            </div>
          </div>
        )}

        {/* Results Dashboard */}
        {status === AnalysisStatus.COMPLETE && result && (
          <div className="space-y-8 animate-in fade-in slide-in-from-bottom-8 duration-700">
            
            {/* Top Bar: Title & Overall Score */}
            <div className="flex flex-col lg:flex-row gap-6">
                <div className="flex-1 bg-zinc-900 border border-zinc-800 rounded-2xl p-6 lg:p-8 relative overflow-hidden group">
                    <div className="absolute top-0 right-0 w-64 h-64 bg-brand-600/10 blur-[100px] rounded-full -translate-y-1/2 translate-x-1/2 group-hover:bg-brand-600/20 transition-colors duration-1000"></div>
                    <div className="relative z-10">
                        <div className="flex items-center gap-2 mb-4">
                            <span className="px-2 py-1 rounded bg-zinc-800 text-xs font-mono text-zinc-400">分析完成</span>
                        </div>
                        <h1 className="text-3xl md:text-4xl font-display font-bold text-white mb-2">{result.title}</h1>
                        <p className="text-zinc-400 line-clamp-2 max-w-2xl">{result.summary}</p>
                        
                        <div className="mt-8 p-4 bg-zinc-950/50 rounded-lg border border-zinc-800/50">
                            <h4 className="text-sm font-bold text-zinc-500 uppercase tracking-widest mb-2">改编建议</h4>
                            <p className="text-zinc-200">{result.adaptationVerdict}</p>
                        </div>
                    </div>
                </div>

                <div className="w-full lg:w-80 bg-zinc-900 border border-zinc-800 rounded-2xl p-6 flex flex-col items-center justify-center relative overflow-hidden">
                    <h3 className="text-sm font-medium text-zinc-500 uppercase tracking-widest mb-4">综合评分</h3>
                    <div className="relative">
                         <svg className="w-40 h-40 transform -rotate-90">
                            <circle
                            cx="80"
                            cy="80"
                            r="70"
                            stroke="currentColor"
                            strokeWidth="10"
                            fill="transparent"
                            className="text-zinc-800"
                            />
                            <circle
                            cx="80"
                            cy="80"
                            r="70"
                            stroke="currentColor"
                            strokeWidth="10"
                            fill="transparent"
                            strokeDasharray={440}
                            strokeDashoffset={440 - (440 * result.overallScore) / 100}
                            className={`transition-all duration-1000 ease-out ${result.overallScore > 80 ? 'text-brand-500' : 'text-yellow-500'}`}
                            />
                        </svg>
                        <span className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-5xl font-display font-bold text-white">
                            {result.overallScore}
                        </span>
                    </div>
                </div>
            </div>

            {/* Middle Section: Radar & Rhythm */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6">
                    <div className="flex items-center justify-between mb-6">
                         <h3 className="text-lg font-display font-bold text-white">维度分析</h3>
                         <div className="flex gap-2">
                             <div className="flex items-center gap-1 text-xs text-zinc-500"><span className="w-2 h-2 rounded-full bg-brand-500"></span> 得分</div>
                         </div>
                    </div>
                    <AnalysisRadar data={result.dimensions} />
                </div>

                <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6">
                    <div className="flex items-center justify-between mb-2">
                         <h3 className="text-lg font-display font-bold text-white">爽点节奏曲线</h3>
                         <span className="text-xs text-zinc-500">章节进展</span>
                    </div>
                    <p className="text-xs text-zinc-400 mb-4">
                        可视化爽点密度分布。理想模型应遵循：铺垫 → 释放 → 爆发 的循环。
                    </p>
                    <ThrillCurve data={result.thrillRhythm} />
                </div>
            </div>

            {/* Detailed Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <DimensionCard 
                    title="爽点系统"
                    icon={Activity}
                    {...result.dimensions.highPoints}
                />
                <DimensionCard 
                    title="人物引擎"
                    icon={BrainCircuit}
                    {...result.dimensions.characters}
                />
                <DimensionCard 
                    title="剧情与结构"
                    icon={BookOpen}
                    {...result.dimensions.plot}
                />
                <DimensionCard 
                    title="改编与视觉化"
                    icon={Sparkles}
                    {...result.dimensions.adaptation}
                />
            </div>

            {/* Famous Scenes */}
            <div className="space-y-6 pt-8 border-t border-zinc-800">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                        <h2 className="text-2xl font-display font-bold text-white">名场面画廊</h2>
                        <p className="text-zinc-400 text-sm">决定改编价值的关键视觉奇观。</p>
                    </div>
                    <button 
                        onClick={() => setStatus(AnalysisStatus.IDLE)}
                        className="text-sm text-zinc-400 hover:text-white flex items-center gap-1 transition-colors"
                    >
                        评估另一部作品 <ChevronRight className="w-4 h-4" />
                    </button>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {result.famousScenes.map((scene) => (
                        <FamousSceneCard key={scene.id} scene={scene} />
                    ))}
                </div>
            </div>

          </div>
        )}
      </main>
    </div>
  );
}

export default App;