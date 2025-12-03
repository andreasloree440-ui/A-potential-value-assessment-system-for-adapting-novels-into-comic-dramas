import React, { useState } from 'react';
import { Scene } from '../types';
import { generateSceneImage } from '../services/geminiService';
import { Image, Loader2, Wand2 } from 'lucide-react';

interface Props {
  scene: Scene;
}

export const FamousSceneCard: React.FC<Props> = ({ scene }) => {
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = async () => {
    setLoading(true);
    setError(null);
    try {
      // Use the visual prompt provided by the analysis
      const url = await generateSceneImage(scene.visualPrompt + " --aspect-ratio 16:9 --style cinematic, detailed, masterpiece");
      setImageUrl(url);
    } catch (e) {
      console.error(e);
      setError("图片生成失败，请重试");
    } finally {
      setLoading(false);
    }
  };

  const getBadgeColor = (type: string) => {
    switch(type) {
      case 'Growth': return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';
      case 'Resource': return 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20';
      case 'Face-slapping': return 'bg-rose-500/10 text-rose-400 border-rose-500/20';
      case 'Status': return 'bg-blue-500/10 text-blue-400 border-blue-500/20';
      case 'Emotional': return 'bg-purple-500/10 text-purple-400 border-purple-500/20';
      default: return 'bg-gray-500/10 text-gray-400 border-gray-500/20';
    }
  };

  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden flex flex-col hover:border-zinc-700 transition-colors">
      <div className="relative aspect-video bg-zinc-950 flex items-center justify-center group">
        {imageUrl ? (
          <img src={imageUrl} alt={scene.title} className="w-full h-full object-cover animate-in fade-in duration-700" />
        ) : (
          <div className="flex flex-col items-center gap-3 p-6 text-center">
             {loading ? (
                 <Loader2 className="w-8 h-8 text-brand-400 animate-spin" />
             ) : (
                 <>
                    <Image className="w-10 h-10 text-zinc-700" />
                    <p className="text-sm text-zinc-500">尚未生成场景视觉图</p>
                 </>
             )}
          </div>
        )}
        
        {/* Overlay Button */}
        {!imageUrl && !loading && (
            <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center backdrop-blur-sm">
                <button 
                    onClick={handleGenerate}
                    className="flex items-center gap-2 bg-brand-600 hover:bg-brand-500 text-white px-4 py-2 rounded-lg font-medium transition-transform transform active:scale-95"
                >
                    <Wand2 className="w-4 h-4" />
                    生成场景图
                </button>
            </div>
        )}
        
        {/* Type Badge */}
        <div className={`absolute top-3 left-3 px-2 py-1 rounded text-xs border uppercase font-bold tracking-wider ${getBadgeColor(scene.type)}`}>
            {scene.type}
        </div>
      </div>

      <div className="p-4 flex-1 flex flex-col">
        <div className="flex justify-between items-start mb-2">
            <h3 className="text-lg font-display font-bold text-white leading-tight">{scene.title}</h3>
            <span className="flex items-center text-xs font-mono text-zinc-400 bg-zinc-800 px-1.5 py-0.5 rounded">
                冲击力: {scene.impactScore}/10
            </span>
        </div>
        <p className="text-sm text-zinc-400 line-clamp-3 mb-4">{scene.description}</p>
        <div className="mt-auto pt-4 border-t border-zinc-800">
            <p className="text-xs text-zinc-600 font-mono truncate">Prompt: {scene.visualPrompt}</p>
        </div>
      </div>
    </div>
  );
};