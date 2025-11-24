import React, { useState, useEffect } from 'react';
import { Word } from '../types';
import { generateExampleSentence, explainWordForChild } from '../services/geminiService';
import { Volume2, ArrowLeft, ArrowRight, Sparkles, RefreshCw, Tag, GraduationCap, MessageCircle, Box, Zap, Link, Layers } from 'lucide-react';

interface FlashcardModeProps {
  words: Word[];
  onBack: () => void;
}

export const FlashcardMode: React.FC<FlashcardModeProps> = ({ words, onBack }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  
  // States for English Example (Front)
  const [example, setExample] = useState<string | null>(null);
  const [loadingExample, setLoadingExample] = useState(false);

  // States for AI Teacher Explanation (Back)
  const [teacherExplanation, setTeacherExplanation] = useState<string | null>(null);
  const [loadingExplanation, setLoadingExplanation] = useState(false);

  const currentWord = words[currentIndex];

  useEffect(() => {
    // Reset states when card changes
    setIsFlipped(false);
    setExample(currentWord.example || null);
    setTeacherExplanation(null); 
    setLoadingExplanation(false);
    setLoadingExample(false);
  }, [currentIndex, currentWord]);

  const handleSpeak = (text: string, lang: 'en-US' | 'ko-KR' = 'en-US', e?: React.MouseEvent) => {
    e?.stopPropagation();
    
    // Cancel current speech if any
    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = lang;
    
    // Adjust rate for kids
    utterance.rate = 0.9; 
    
    window.speechSynthesis.speak(utterance);
  };

  const handleGenerateExample = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (example) return;
    
    setLoadingExample(true);
    const sentence = await generateExampleSentence(currentWord.term);
    setExample(sentence);
    currentWord.example = sentence; 
    setLoadingExample(false);
  };

  const handleAskTeacher = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (teacherExplanation) {
        handleSpeak(teacherExplanation, 'ko-KR');
        return;
    }

    setLoadingExplanation(true);
    const explanation = await explainWordForChild(currentWord.term);
    setTeacherExplanation(explanation);
    setLoadingExplanation(false);
  };

  const nextCard = () => {
    if (currentIndex < words.length - 1) setCurrentIndex(prev => prev + 1);
  };

  const prevCard = () => {
    if (currentIndex > 0) setCurrentIndex(prev => prev - 1);
  };

  // Helper to determine icon and style based on POS
  const getPosStyle = (pos: string) => {
    const lower = pos.toLowerCase();
    
    if (lower.includes('noun') || lower.includes('명사')) {
      return { 
        icon: Box, 
        bg: 'bg-blue-100', 
        text: 'text-blue-600', 
        border: 'border-blue-500',
        label: 'Noun (이름씨)'
      };
    }
    if (lower.includes('verb') || lower.includes('동사')) {
      return { 
        icon: Zap, 
        bg: 'bg-red-100', 
        text: 'text-red-600', 
        border: 'border-red-500',
        label: 'Verb (움직씨)'
      };
    }
    if (lower.includes('adj') || lower.includes('형용')) {
      return { 
        icon: Sparkles, 
        bg: 'bg-amber-100', 
        text: 'text-amber-600', 
        border: 'border-amber-500',
        label: 'Adjective (꾸밈씨)'
      };
    }
    if (lower.includes('adv') || lower.includes('부사')) {
      return { 
        icon: Layers, 
        bg: 'bg-green-100', 
        text: 'text-green-600', 
        border: 'border-green-500',
        label: 'Adverb'
      };
    }
    if (lower.includes('prep') || lower.includes('conj')) {
      return { 
        icon: Link, 
        bg: 'bg-purple-100', 
        text: 'text-purple-600', 
        border: 'border-purple-500',
        label: pos 
      };
    }
    
    return { 
      icon: Tag, 
      bg: 'bg-gray-100', 
      text: 'text-gray-600', 
      border: 'border-gray-500',
      label: pos 
    };
  };

  // Collect unique POS tags for display on front
  // Fix: Ensure pos is strictly typed as string to avoid 'unknown' type error in map
  const uniquePos: string[] = Array.from(new Set(currentWord.definitions.map(d => d.pos).filter((p): p is string => !!p)));

  return (
    <div className="w-full max-w-2xl mx-auto flex flex-col items-center">
      <div className="w-full flex justify-between items-center mb-6">
        <button onClick={onBack} className="text-gray-500 hover:text-gray-800 font-bold">
          &larr; 돌아가기
        </button>
        <span className="bg-brand-purple/10 text-brand-purple px-4 py-1 rounded-full font-bold">
          {currentIndex + 1} / {words.length}
        </span>
      </div>

      {/* Card Container - Height ~40vh */}
      <div 
        className="w-full h-[55vh] min-h-[550px] cursor-pointer perspective-1000 group"
        onClick={() => setIsFlipped(!isFlipped)}
      >
        <div className={`relative w-full h-full transition-transform duration-500 transform-style-3d ${isFlipped ? 'rotate-y-180' : ''}`}>
          
          {/* Front (English) */}
          <div className="absolute w-full h-full backface-hidden bg-white rounded-3xl shadow-2xl border-b-[8px] border-brand-blue flex flex-col items-center p-6 justify-between">
            
            <div className="w-full flex justify-between items-start">
              <span className="text-gray-400 text-xs font-bold uppercase tracking-wider">English</span>
              {uniquePos.length > 0 && (
                <div className="flex flex-wrap justify-end gap-2">
                   {uniquePos.map((pos, i) => {
                     const style = getPosStyle(pos);
                     const Icon = style.icon;
                     return (
                        <span key={i} className={`px-2 py-1 rounded-lg ${style.bg} ${style.text} text-xs font-bold flex items-center gap-1 shadow-sm`}>
                          <Icon className="w-3 h-3" />
                          {pos}
                        </span>
                     );
                   })}
                </div>
              )}
            </div>
            
            <div className="flex flex-col items-center justify-center flex-1 w-full my-2">
              <h2 className="text-6xl md:text-7xl font-extrabold text-slate-800 mb-6 text-center break-words w-full leading-tight">
                {currentWord.term}
              </h2>
              
              <button 
                onClick={(e) => handleSpeak(currentWord.term, 'en-US', e)}
                className="p-4 rounded-full bg-brand-blue/10 text-brand-blue hover:bg-brand-blue/20 transition-colors shadow-sm"
              >
                <Volume2 className="w-8 h-8" />
              </button>
            </div>

            <div className="w-full mt-2">
              {!example && !loadingExample && (
                <button
                  onClick={handleGenerateExample}
                  className="w-full py-3 rounded-xl border-2 border-dashed border-brand-yellow text-amber-600 font-bold text-base hover:bg-brand-yellow/10 flex items-center justify-center gap-2 transition-all"
                >
                  <Sparkles className="w-4 h-4" />
                  AI 문장 만들기
                </button>
              )}
              
              {loadingExample && (
                <div className="w-full py-3 text-center text-gray-400 animate-pulse text-base">
                  ✨ 문장을 만들고 있어요...
                </div>
              )}

              {example && (
                <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 text-center relative group/example shadow-sm">
                   <p className="text-lg text-slate-600 italic leading-relaxed">"{example}"</p>
                   <button 
                      onClick={(e) => handleSpeak(example, 'en-US', e)}
                      className="absolute top-2 right-2 p-1 text-gray-400 hover:text-brand-blue"
                   >
                     <Volume2 className="w-4 h-4" />
                   </button>
                </div>
              )}
            </div>
          </div>

          {/* Back (Korean + Details + AI Teacher) */}
          <div className="absolute w-full h-full backface-hidden rotate-y-180 bg-brand-orange rounded-3xl shadow-2xl border-b-[8px] border-red-600 flex flex-col items-center p-6 text-slate-800 overflow-y-auto custom-scrollbar">
             
             <div className="w-full text-center mt-1 mb-3 shrink-0">
               <span className="text-white/80 text-xs font-bold uppercase tracking-wider border-b border-white/30 pb-1">Meaning</span>
             </div>
             
             {/* Definitions Cards */}
             <div className="w-full mb-4 shrink-0 flex flex-col gap-3">
               {currentWord.definitions.map((def, idx) => {
                 const style = getPosStyle(def.pos);
                 const Icon = style.icon;
                 
                 return (
                   <div key={idx} className={`bg-white rounded-xl p-4 shadow-md border-l-[6px] ${style.border} flex flex-col`}>
                      {def.pos && (
                        <div className={`flex items-center gap-1.5 mb-1 text-xs font-bold ${style.text} uppercase`}>
                          <Icon className="w-3 h-3" />
                          {def.pos}
                        </div>
                      )}
                      <div className="text-2xl font-extrabold text-slate-800 leading-snug break-keep">
                         {def.meaning}
                      </div>
                   </div>
                 );
               })}
             </div>

             {/* AI Teacher Section */}
             <div 
               className="w-full mt-1 mb-4 bg-white/95 backdrop-blur-sm rounded-2xl p-4 text-slate-700 shadow-md flex flex-col gap-3 shrink-0"
               onClick={(e) => e.stopPropagation()} 
             >
                <div className="flex items-center gap-2 mb-1">
                  <div className="p-1.5 bg-brand-yellow rounded-full shadow-sm">
                    <GraduationCap className="w-4 h-4 text-white" />
                  </div>
                  <span className="font-bold text-sm text-slate-600">AI 선생님 설명</span>
                </div>

                {!teacherExplanation && !loadingExplanation && (
                  <button
                    onClick={handleAskTeacher}
                    className="w-full py-3 bg-brand-yellow/20 text-brand-yellow-dark rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-brand-yellow/30 transition-colors"
                  >
                    <MessageCircle className="w-5 h-5" />
                    쉽게 설명해주세요!
                  </button>
                )}

                {loadingExplanation && (
                  <div className="flex items-center justify-center gap-2 py-4 text-brand-orange font-bold animate-pulse">
                    <GraduationCap className="w-6 h-6" />
                    선생님이 생각중이에요...
                  </div>
                )}

                {teacherExplanation && (
                  <div className="bg-brand-yellow/10 rounded-xl p-3 relative border border-brand-yellow/20">
                    <p className="text-base leading-relaxed font-medium break-keep text-slate-700">
                      {teacherExplanation}
                    </p>
                    <button 
                      onClick={(e) => handleSpeak(teacherExplanation, 'ko-KR', e)}
                      className="absolute bottom-2 right-2 p-2 bg-white rounded-full text-brand-orange shadow-sm hover:scale-110 transition-transform border border-brand-orange/20"
                    >
                      <Volume2 className="w-4 h-4" />
                    </button>
                  </div>
                )}
             </div>

             {/* Synonyms/Antonyms */}
             <div className="w-full space-y-3 mb-4 shrink-0">
               {(currentWord.synonyms.length > 0 || currentWord.antonyms.length > 0) && (
                 <div className="w-full bg-white/20 backdrop-blur-md rounded-2xl p-4 text-left space-y-3 shadow-inner border border-white/10">
                   
                   {/* Synonyms */}
                   {currentWord.synonyms.length > 0 && (
                     <div>
                       <span className="text-xs font-bold text-green-100 uppercase block mb-2 flex items-center gap-2">
                         <div className="w-1.5 h-1.5 bg-green-300 rounded-full"></div> 유의어 (Synonyms)
                       </span>
                       <div className="flex flex-wrap gap-2">
                         {currentWord.synonyms.map((syn, i) => (
                           <span key={i} className="px-2 py-1 bg-green-800/20 rounded-lg text-sm font-bold text-white border border-green-400/30 shadow-sm">
                             {syn}
                           </span>
                         ))}
                       </div>
                     </div>
                   )}

                   {/* Antonyms */}
                   {currentWord.antonyms.length > 0 && (
                     <div className={currentWord.synonyms.length > 0 ? "pt-3 border-t border-white/20" : ""}>
                       <span className="text-xs font-bold text-red-100 uppercase block mb-2 flex items-center gap-2">
                         <div className="w-1.5 h-1.5 bg-red-300 rounded-full"></div> 반의어 (Antonyms)
                       </span>
                       <div className="flex flex-wrap gap-2">
                         {currentWord.antonyms.map((ant, i) => (
                           <span key={i} className="px-2 py-1 bg-red-900/20 rounded-lg text-sm font-bold text-white border border-red-400/30 shadow-sm">
                             {ant}
                           </span>
                         ))}
                       </div>
                     </div>
                   )}

                 </div>
               )}
             </div>
          </div>

        </div>
      </div>

      {/* Controls */}
      <div className="flex items-center gap-4 mt-6 w-full justify-center">
        <button 
          onClick={prevCard}
          disabled={currentIndex === 0}
          className={`p-4 rounded-xl flex items-center justify-center transition-all ${
            currentIndex === 0 
            ? 'bg-gray-200 text-gray-400 cursor-not-allowed' 
            : 'bg-white text-slate-700 shadow-lg hover:scale-105 active:scale-95 border-b-4 border-gray-300'
          }`}
        >
          <ArrowLeft className="w-6 h-6" />
        </button>

        <button 
          onClick={() => setIsFlipped(!isFlipped)}
          className="px-8 py-4 rounded-xl bg-brand-green text-white text-lg font-bold shadow-lg border-b-4 border-green-600 active:border-b-0 active:translate-y-1 transition-all flex items-center gap-2 hover:bg-green-500"
        >
          <RefreshCw className="w-5 h-5" />
          카드 뒤집기
        </button>

        <button 
          onClick={nextCard}
          disabled={currentIndex === words.length - 1}
          className={`p-4 rounded-xl flex items-center justify-center transition-all ${
            currentIndex === words.length - 1
            ? 'bg-gray-200 text-gray-400 cursor-not-allowed' 
            : 'bg-white text-slate-700 shadow-lg hover:scale-105 active:scale-95 border-b-4 border-gray-300'
          }`}
        >
          <ArrowRight className="w-6 h-6" />
        </button>
      </div>
    </div>
  );
};