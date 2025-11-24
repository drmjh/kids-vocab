import React, { useState } from 'react';
import { Word } from '../types';
import { generateStoryFromWords } from '../services/geminiService';
import { BookOpen, Wand2, Volume2 } from 'lucide-react';

interface StoryModeProps {
  words: Word[];
  onBack: () => void;
}

export const StoryMode: React.FC<StoryModeProps> = ({ words, onBack }) => {
  const [storyData, setStoryData] = useState<{ title: string, story: string, translation: string } | null>(null);
  const [loading, setLoading] = useState(false);

  const handleGenerate = async () => {
    setLoading(true);
    const data = await generateStoryFromWords(words);
    setStoryData(data);
    setLoading(false);
  };

  const handleSpeak = () => {
    if (!storyData) return;
    const utterance = new SpeechSynthesisUtterance(storyData.story);
    utterance.lang = 'en-US';
    utterance.rate = 0.9; // Slightly slower for kids
    window.speechSynthesis.speak(utterance);
  };

  return (
    <div className="w-full max-w-3xl mx-auto">
      <button onClick={onBack} className="mb-6 text-gray-500 font-bold hover:text-gray-800">
        &larr; 메뉴로 돌아가기
      </button>

      {!storyData && !loading && (
        <div className="text-center py-20 bg-white rounded-3xl shadow-lg border-4 border-brand-purple/20">
          <Wand2 className="w-24 h-24 text-brand-purple mx-auto mb-6 animate-pulse" />
          <h2 className="text-3xl font-bold text-slate-800 mb-4">매직 스토리 만들기</h2>
          <p className="text-gray-600 mb-8 max-w-md mx-auto">
            공부하고 있는 단어들을 사용해서 AI가 재미있는 동화를 만들어 줄 거예요!
          </p>
          <button
            onClick={handleGenerate}
            className="px-10 py-4 rounded-full bg-brand-purple text-white text-xl font-bold shadow-xl hover:bg-purple-600 hover:scale-105 transition-all flex items-center gap-3 mx-auto"
          >
            <Wand2 className="w-6 h-6" />
            이야기 만들어줘!
          </button>
          <div className="mt-8 flex flex-wrap justify-center gap-2 px-10">
            {words.slice(0, 10).map(w => (
               <span key={w.id} className="px-3 py-1 bg-gray-100 rounded-full text-xs text-gray-500">
                 {w.term}
               </span>
            ))}
            {words.length > 10 && <span className="text-xs text-gray-400 pt-1">...and more</span>}
          </div>
        </div>
      )}

      {loading && (
        <div className="text-center py-32">
          <div className="w-16 h-16 border-4 border-brand-purple border-t-transparent rounded-full animate-spin mx-auto mb-6"></div>
          <h3 className="text-2xl font-bold text-slate-700">이야기를 쓰고 있어요...</h3>
          <p className="text-gray-500 mt-2">잠시만 기다려주세요!</p>
        </div>
      )}

      {storyData && (
        <div className="bg-white rounded-3xl shadow-xl overflow-hidden border-4 border-brand-purple/20">
          <div className="bg-brand-purple p-8 text-white text-center relative">
            <h1 className="text-3xl font-extrabold mb-2">{storyData.title}</h1>
            <button 
              onClick={handleSpeak}
              className="absolute right-6 bottom-[-24px] bg-brand-yellow text-slate-800 p-4 rounded-full shadow-lg hover:bg-yellow-300 hover:scale-110 transition-all"
              title="Read aloud"
            >
              <Volume2 className="w-6 h-6" />
            </button>
          </div>
          
          <div className="p-8 pt-12">
            <div className="prose prose-lg max-w-none mb-8 text-slate-700 leading-loose font-medium">
               {storyData.story.split('\n').map((p, i) => <p key={i}>{p}</p>)}
            </div>

            <div className="border-t-2 border-dashed border-gray-200 pt-6">
               <h4 className="text-sm font-bold text-gray-400 uppercase mb-2">한국어 해석</h4>
               <p className="text-gray-600 whitespace-pre-line leading-relaxed">
                 {storyData.translation}
               </p>
            </div>
          </div>

          <div className="bg-gray-50 p-6 text-center border-t border-gray-100">
             <button 
               onClick={() => setStoryData(null)}
               className="px-6 py-2 rounded-lg border-2 border-brand-purple text-brand-purple font-bold hover:bg-brand-purple hover:text-white transition-colors"
             >
               다른 이야기 만들기
             </button>
          </div>
        </div>
      )}
    </div>
  );
};
