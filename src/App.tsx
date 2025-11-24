import React, { useState } from 'react';
import { Unit, AppMode } from './types';
import { InputArea } from './components/InputArea';
import { FlashcardMode } from './components/FlashcardMode';
import { QuizMode } from './components/QuizMode';
import { StoryMode } from './components/StoryMode';
import { AdminMode } from './components/AdminMode';
import { useVocab } from './hooks/useVocab';
import { ConfirmModal } from './components/ConfirmModal';
import { Book, BrainCircuit, Sparkles, Plus, Trash2, Calendar, ChevronRight, Library, Settings } from 'lucide-react';

const App: React.FC = () => {
  // Use Custom Hook for Data Management
  const { units, addUnit, deleteUnit, updateUnit } = useVocab();
  
  // UI State
  const [selectedUnit, setSelectedUnit] = useState<Unit | null>(null);
  const [mode, setMode] = useState<AppMode>(AppMode.HOME);

  // Modal State
  const [deleteModal, setDeleteModal] = useState<{ isOpen: boolean, unitId: string | null }>({
    isOpen: false,
    unitId: null
  });

  const handleUnitClick = (unit: Unit) => {
    setSelectedUnit(unit);
    setMode(AppMode.UNIT_VIEW);
  };

  const handleBackToHome = () => {
    setSelectedUnit(null);
    setMode(AppMode.HOME);
  };

  const requestDeleteUnit = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setDeleteModal({ isOpen: true, unitId: id });
  };

  const executeDeleteUnit = async () => {
    if (deleteModal.unitId) {
      await deleteUnit(deleteModal.unitId);
      if (selectedUnit?.id === deleteModal.unitId) {
        handleBackToHome();
      }
    }
    setDeleteModal({ isOpen: false, unitId: null });
  };

  const renderContent = () => {
    switch (mode) {
      case AppMode.INPUT:
        return (
          <InputArea
            onSave={async (title, words) => {
              await addUnit(title, words);
              setMode(AppMode.HOME);
            }}
            onCancel={() => setMode(AppMode.HOME)}
          />
        );
      
      case AppMode.ADMIN:
        return (
          <AdminMode
            units={units}
            onDeleteUnit={async (id) => {
              await deleteUnit(id);
              if (selectedUnit?.id === id) setSelectedUnit(null);
            }}
            onUpdateUnit={async (unit) => {
               await updateUnit(unit);
               if (selectedUnit?.id === unit.id) setSelectedUnit(unit);
            }}
            onCreateUnit={() => setMode(AppMode.INPUT)}
            onBack={() => setMode(AppMode.HOME)}
          />
        );

      case AppMode.STUDY:
        return selectedUnit ? <FlashcardMode words={selectedUnit.words} onBack={() => setMode(AppMode.UNIT_VIEW)} /> : null;
      
      case AppMode.QUIZ:
        return selectedUnit ? <QuizMode words={selectedUnit.words} onBack={() => setMode(AppMode.UNIT_VIEW)} /> : null;
      
      case AppMode.STORY:
        return selectedUnit ? <StoryMode words={selectedUnit.words} onBack={() => setMode(AppMode.UNIT_VIEW)} /> : null;

      case AppMode.UNIT_VIEW:
        if (!selectedUnit) return null;
        // Ensure we are displaying the latest version of the unit from the hook
        const currentUnit = units.find(u => u.id === selectedUnit.id) || selectedUnit;

        return (
          <div className="w-full max-w-4xl mx-auto animate-fade-in">
             <button 
               onClick={handleBackToHome}
               className="mb-6 text-gray-500 font-bold hover:text-gray-800 flex items-center gap-1"
             >
               &larr; 다른 단어장 선택하기
             </button>

             <div className="bg-white rounded-3xl p-8 mb-8 shadow-sm border border-gray-100 flex flex-col md:flex-row justify-between items-center gap-4">
                <div>
                  <h2 className="text-3xl font-extrabold text-slate-800 mb-2">{currentUnit.title}</h2>
                  <p className="text-gray-500 flex items-center gap-2">
                    <span className="bg-gray-100 px-2 py-1 rounded text-sm font-bold">{currentUnit.words.length} Words</span>
                    <span className="text-sm">•</span>
                    <span className="text-sm">{new Date(currentUnit.createdAt).toLocaleDateString()}</span>
                  </p>
                </div>
                <div className="hidden md:flex gap-1">
                   {['🍎', '🐶', '🚗', '🌈'].map((emoji, i) => (
                     <div key={i} className="w-10 h-10 bg-slate-50 rounded-full flex items-center justify-center text-xl shadow-inner">{emoji}</div>
                   ))}
                </div>
             </div>

             <h3 className="text-xl font-bold text-slate-700 mb-4 pl-2">어떻게 공부할까요?</h3>

             <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <button
                  onClick={() => setMode(AppMode.STUDY)}
                  className="bg-white p-8 rounded-3xl shadow-lg border-b-8 border-brand-green hover:-translate-y-2 hover:shadow-xl transition-all group"
                >
                  <div className="bg-green-100 w-16 h-16 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                    <Book className="w-8 h-8 text-brand-green" />
                  </div>
                  <h3 className="text-2xl font-extrabold text-slate-800 mb-2">카드 학습</h3>
                  <p className="text-gray-500">카드를 넘기며 외워요.</p>
                </button>

                <button
                  onClick={() => setMode(AppMode.QUIZ)}
                  className="bg-white p-8 rounded-3xl shadow-lg border-b-8 border-brand-orange hover:-translate-y-2 hover:shadow-xl transition-all group"
                >
                  <div className="bg-orange-100 w-16 h-16 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                    <BrainCircuit className="w-8 h-8 text-brand-orange" />
                  </div>
                  <h3 className="text-2xl font-extrabold text-slate-800 mb-2">단어 퀴즈</h3>
                  <p className="text-gray-500">문제를 풀어보세요.</p>
                </button>

                <button
                  onClick={() => setMode(AppMode.STORY)}
                  className="bg-white p-8 rounded-3xl shadow-lg border-b-8 border-brand-purple hover:-translate-y-2 hover:shadow-xl transition-all group relative overflow-hidden"
                >
                  <div className="absolute top-0 right-0 w-24 h-24 bg-brand-purple/10 rounded-bl-full -mr-4 -mt-4"></div>
                  <div className="bg-purple-100 w-16 h-16 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform relative z-10">
                    <Sparkles className="w-8 h-8 text-brand-purple" />
                  </div>
                  <h3 className="text-2xl font-extrabold text-slate-800 mb-2 relative z-10">매직 스토리</h3>
                  <p className="text-gray-500 relative z-10">AI가 동화를 만들어요.</p>
                </button>
              </div>
          </div>
        );

      case AppMode.HOME:
      default:
        return (
          <div className="flex flex-col gap-8 w-full max-w-5xl mx-auto animate-fade-in">
             <div className="flex justify-between items-end px-2">
               <div>
                 <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
                   <Library className="w-6 h-6 text-brand-blue" />
                   나의 단어장
                 </h2>
                 <p className="text-gray-500 text-sm mt-1">공부할 단어장을 선택하세요.</p>
               </div>
               <button
                  onClick={() => setMode(AppMode.INPUT)}
                  className="px-6 py-3 rounded-xl bg-brand-blue text-white font-bold shadow-lg hover:bg-blue-600 transition-all flex items-center gap-2 text-sm"
               >
                 <Plus className="w-5 h-5" />
                 새 단어장 만들기
               </button>
             </div>

             {units.length === 0 ? (
               <div className="text-center py-24 bg-white rounded-3xl border-2 border-dashed border-gray-200">
                 <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
                   <Plus className="w-8 h-8 text-gray-400" />
                 </div>
                 <h3 className="text-xl font-bold text-slate-600 mb-2">아직 단어장이 없어요</h3>
                 <p className="text-gray-400 mb-6">새로운 단어장을 추가해서 공부를 시작해보세요!</p>
               </div>
             ) : (
               <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                 {units.map((unit) => (
                   <div 
                     key={unit.id}
                     onClick={() => handleUnitClick(unit)}
                     className="bg-white rounded-2xl p-6 shadow-md hover:shadow-xl hover:-translate-y-1 transition-all cursor-pointer border border-transparent hover:border-brand-blue group relative overflow-hidden"
                   >
                     <div className="absolute top-0 right-0 w-16 h-16 bg-brand-yellow/10 rounded-bl-full -mr-8 -mt-8 group-hover:bg-brand-yellow/20 transition-colors"></div>
                     
                     <div className="flex justify-between items-start mb-4 relative z-10">
                        <div className="w-12 h-12 rounded-xl bg-blue-50 flex items-center justify-center text-brand-blue font-bold text-xl">
                          {unit.title.charAt(0).toUpperCase()}
                        </div>
                        <button 
                          onClick={(e) => requestDeleteUnit(unit.id, e)}
                          className="p-2 text-gray-300 hover:text-red-500 hover:bg-red-50 rounded-full transition-colors"
                          title="삭제"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                     </div>

                     <h3 className="text-xl font-bold text-slate-800 mb-2 line-clamp-1">{unit.title}</h3>
                     
                     <div className="flex items-center gap-4 text-xs text-gray-500 font-medium mb-4">
                       <span className="flex items-center gap-1 bg-gray-100 px-2 py-1 rounded">
                         <Book className="w-3 h-3" /> {unit.words.length} 단어
                       </span>
                       <span className="flex items-center gap-1">
                         <Calendar className="w-3 h-3" /> {new Date(unit.createdAt).toLocaleDateString()}
                       </span>
                     </div>

                     <div className="w-full py-2 rounded-lg bg-gray-50 text-brand-blue font-bold text-sm text-center group-hover:bg-brand-blue group-hover:text-white transition-colors flex items-center justify-center gap-1">
                       공부하러 가기 <ChevronRight className="w-4 h-4" />
                     </div>
                   </div>
                 ))}
               </div>
             )}
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <header className="bg-white border-b border-slate-200 sticky top-0 z-50">
        <div className="max-w-5xl mx-auto px-6 h-20 flex items-center justify-between">
          <div 
             className="flex items-center gap-3 cursor-pointer"
             onClick={handleBackToHome}
          >
            <div className="w-10 h-10 bg-brand-yellow rounded-xl flex items-center justify-center shadow-sm">
              <span className="text-2xl">🦁</span>
            </div>
            <h1 className="text-2xl font-extrabold text-slate-800 tracking-tight hidden md:block">Kids Vocab Master</h1>
          </div>
          
          <div className="flex items-center gap-3">
             <button
               onClick={() => setMode(AppMode.ADMIN)}
               className={`p-2 rounded-lg transition-colors ${mode === AppMode.ADMIN ? 'bg-gray-100 text-brand-blue' : 'text-gray-400 hover:text-gray-700 hover:bg-gray-100'}`}
               title="관리자 모드"
             >
                <Settings className="w-6 h-6" />
             </button>

             {selectedUnit && mode !== AppMode.HOME && mode !== AppMode.ADMIN && (
               <div className="hidden md:flex items-center px-4 py-1.5 bg-brand-blue/10 text-brand-blue rounded-full text-sm font-bold animate-fade-in">
                 📖 {selectedUnit.title}
               </div>
             )}
          </div>
        </div>
      </header>

      <main className="flex-1 w-full max-w-5xl mx-auto px-6 py-10">
        {renderContent()}
      </main>
      
      <footer className="py-6 text-center text-gray-400 text-sm">
        <p>© 2024 Kids Vocab Master • Powered by Gemini</p>
      </footer>

      <ConfirmModal 
        isOpen={deleteModal.isOpen}
        title="단어장 삭제"
        message="이 단어장을 정말로 삭제하시겠습니까? 안에 있는 모든 단어가 사라져요!"
        onConfirm={executeDeleteUnit}
        onCancel={() => setDeleteModal({ isOpen: false, unitId: null })}
        confirmText="네, 삭제할래요"
        cancelText="아니요, 남겨둘래요"
      />
    </div>
  );
};

export default App;