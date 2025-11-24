import React, { useState } from 'react';
import { Unit, Word } from '../types';
import { ConfirmModal } from './ConfirmModal';
import { Trash2, Plus, ArrowLeft, Edit3, Settings, FileText, X, Save, RotateCcw } from 'lucide-react';

interface AdminModeProps {
  units: Unit[];
  onDeleteUnit: (id: string) => void;
  onUpdateUnit: (updatedUnit: Unit) => void;
  onCreateUnit: () => void;
  onBack: () => void;
}

export const AdminMode: React.FC<AdminModeProps> = ({ 
  units, 
  onDeleteUnit, 
  onUpdateUnit, 
  onCreateUnit, 
  onBack 
}) => {
  // Instead of storing the whole object, we store the ID.
  // The 'editingUnit' is derived from the props, ensuring it's always up to date.
  const [editingId, setEditingId] = useState<string | null>(null);
  
  const editingUnit = units.find(u => u.id === editingId) || null;

  // States for adding a new word
  const [newTerm, setNewTerm] = useState('');
  const [newPos, setNewPos] = useState('Noun');
  const [newMeaning, setNewMeaning] = useState('');

  // States for inline editing
  const [editingWordId, setEditingWordId] = useState<string | null>(null);
  const [editTerm, setEditTerm] = useState('');
  const [editPos, setEditPos] = useState('');
  const [editMeaning, setEditMeaning] = useState('');

  // Delete Confirmation State
  const [deleteConfirm, setDeleteConfirm] = useState<{ 
    isOpen: boolean; 
    type: 'UNIT' | 'WORD'; 
    id: string; 
    title: string; 
    message: string 
  }>({ isOpen: false, type: 'UNIT', id: '', title: '', message: '' });

  const handleRequestDeleteWord = (wordId: string) => {
    setDeleteConfirm({
      isOpen: true,
      type: 'WORD',
      id: wordId,
      title: '단어 삭제',
      message: '이 단어를 정말 삭제하시겠습니까?'
    });
  };

  const handleRequestDeleteUnit = (unitId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setDeleteConfirm({
      isOpen: true,
      type: 'UNIT',
      id: unitId,
      title: '단어장 삭제',
      message: '이 단어장을 완전히 삭제하시겠습니까? (복구할 수 없어요)'
    });
  };

  const executeDelete = () => {
    if (deleteConfirm.type === 'WORD') {
      if (editingUnit) {
        const updatedWords = editingUnit.words.filter(w => w.id !== deleteConfirm.id);
        const updatedUnit = { ...editingUnit, words: updatedWords };
        onUpdateUnit(updatedUnit);
      }
    } else {
      // Unit Delete
      onDeleteUnit(deleteConfirm.id);
      if (editingId === deleteConfirm.id) setEditingId(null);
    }
    setDeleteConfirm({ ...deleteConfirm, isOpen: false });
  };

  const handleAddWord = () => {
    if (!editingUnit) return;
    if (!newTerm.trim() || !newMeaning.trim()) {
      alert("단어와 뜻을 모두 입력해주세요.");
      return;
    }

    const newWord: Word = {
      id: crypto.randomUUID(),
      term: newTerm.trim(),
      definitions: [{ pos: newPos, meaning: newMeaning.trim() }],
      synonyms: [],
      antonyms: []
    };

    const updatedUnit = { 
      ...editingUnit, 
      words: [newWord, ...editingUnit.words] 
    };

    onUpdateUnit(updatedUnit);

    // Reset form
    setNewTerm('');
    setNewMeaning('');
    setNewPos('Noun');
  };

  const startEditingWord = (word: Word) => {
    setEditingWordId(word.id);
    setEditTerm(word.term);
    setEditPos(word.definitions[0]?.pos || 'Noun');
    setEditMeaning(word.definitions[0]?.meaning || '');
  };

  const cancelEditingWord = () => {
    setEditingWordId(null);
    setEditTerm('');
    setEditPos('');
    setEditMeaning('');
  };

  const saveEditingWord = () => {
    if (!editingUnit || !editingWordId) return;

    const updatedWords = editingUnit.words.map(w => {
      if (w.id === editingWordId) {
        return {
          ...w,
          term: editTerm,
          definitions: [{ ...w.definitions[0], pos: editPos, meaning: editMeaning }]
        };
      }
      return w;
    });

    const updatedUnit = { ...editingUnit, words: updatedWords };
    onUpdateUnit(updatedUnit);
    cancelEditingWord();
  };

  if (editingUnit) {
    return (
      <div className="w-full max-w-4xl mx-auto animate-fade-in pb-20">
        <button 
          onClick={() => setEditingId(null)} 
          className="mb-6 text-gray-500 font-bold hover:text-gray-800 flex items-center gap-1"
        >
          <ArrowLeft className="w-4 h-4" /> 관리 목록으로 돌아가기
        </button>

        <div className="bg-white rounded-3xl p-6 shadow-lg border-2 border-brand-blue/10 mb-6">
          <div className="flex justify-between items-center mb-6 border-b border-gray-100 pb-4">
            <div>
               <h2 className="text-2xl font-extrabold text-slate-800">{editingUnit.title}</h2>
               <p className="text-gray-400 text-sm font-bold">총 {editingUnit.words.length}개의 단어</p>
            </div>
            <div className="bg-blue-50 text-brand-blue px-3 py-1 rounded-lg text-sm font-bold flex items-center gap-2">
              <Edit3 className="w-4 h-4" />
              편집 모드
            </div>
          </div>

          {/* Add Word Form */}
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 mb-6">
            <h3 className="font-bold text-slate-700 mb-3 flex items-center gap-2">
              <Plus className="w-4 h-4 text-brand-green" /> 단어 직접 추가하기
            </h3>
            <div className="flex flex-col md:flex-row gap-3">
              <input 
                type="text" 
                placeholder="단어 (English)" 
                value={newTerm}
                onChange={(e) => setNewTerm(e.target.value)}
                className="flex-1 p-3 rounded-xl border border-gray-300 focus:border-brand-blue focus:ring-2 focus:ring-brand-blue/20 outline-none"
              />
              <select 
                value={newPos}
                onChange={(e) => setNewPos(e.target.value)}
                className="p-3 rounded-xl border border-gray-300 bg-white focus:border-brand-blue outline-none"
              >
                <option value="Noun">Noun (명사)</option>
                <option value="Verb">Verb (동사)</option>
                <option value="Adj">Adj (형용사)</option>
                <option value="Adv">Adv (부사)</option>
                <option value="Prep">Prep (전치사)</option>
              </select>
              <input 
                type="text" 
                placeholder="뜻 (Meaning)" 
                value={newMeaning}
                onChange={(e) => setNewMeaning(e.target.value)}
                className="flex-[1.5] p-3 rounded-xl border border-gray-300 focus:border-brand-blue focus:ring-2 focus:ring-brand-blue/20 outline-none"
              />
              <button 
                onClick={handleAddWord}
                className="px-6 py-3 bg-brand-blue text-white font-bold rounded-xl hover:bg-blue-600 transition-colors shadow-sm whitespace-nowrap"
              >
                추가
              </button>
            </div>
          </div>

          {/* Word List Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="text-gray-400 text-sm border-b border-gray-200">
                  <th className="py-3 px-2 font-bold w-1/4">단어 (Term)</th>
                  <th className="py-3 px-2 font-bold w-1/6">품사 (POS)</th>
                  <th className="py-3 px-2 font-bold w-1/3">뜻 (Meaning)</th>
                  <th className="py-3 px-2 font-bold w-1/6 text-right">관리</th>
                </tr>
              </thead>
              <tbody>
                {editingUnit.words.map((word) => (
                  <tr key={word.id} className="border-b border-gray-100 hover:bg-gray-50 transition-colors group">
                    {editingWordId === word.id ? (
                      // Edit Mode Row
                      <>
                        <td className="py-2 px-2">
                          <input 
                            value={editTerm} 
                            onChange={e => setEditTerm(e.target.value)}
                            className="w-full p-2 border rounded-lg focus:border-brand-blue outline-none"
                          />
                        </td>
                        <td className="py-2 px-2">
                           <select 
                            value={editPos}
                            onChange={(e) => setEditPos(e.target.value)}
                            className="w-full p-2 border rounded-lg text-sm outline-none"
                          >
                            <option value="Noun">Noun</option>
                            <option value="Verb">Verb</option>
                            <option value="Adj">Adj</option>
                            <option value="Adv">Adv</option>
                            <option value="Prep">Prep</option>
                          </select>
                        </td>
                        <td className="py-2 px-2">
                          <input 
                            value={editMeaning} 
                            onChange={e => setEditMeaning(e.target.value)}
                            className="w-full p-2 border rounded-lg focus:border-brand-blue outline-none"
                          />
                        </td>
                        <td className="py-2 px-2 text-right">
                          <div className="flex justify-end gap-1">
                            <button onClick={saveEditingWord} className="p-2 text-white bg-green-500 hover:bg-green-600 rounded-lg shadow-sm" title="저장">
                              <Save className="w-4 h-4" />
                            </button>
                            <button onClick={cancelEditingWord} className="p-2 text-gray-500 bg-gray-100 hover:bg-gray-200 rounded-lg" title="취소">
                              <RotateCcw className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </>
                    ) : (
                      // View Mode Row
                      <>
                        <td className="py-3 px-2 font-bold text-slate-700">{word.term}</td>
                        <td className="py-3 px-2">
                          <span className="text-xs font-bold px-2 py-1 bg-gray-100 text-gray-500 rounded-md">
                            {word.definitions[0]?.pos || '-'}
                          </span>
                        </td>
                        <td className="py-3 px-2 text-slate-600">{word.definitions[0]?.meaning || '-'}</td>
                        <td className="py-3 px-2 text-right">
                          <div className="flex justify-end gap-1">
                            <button 
                              onClick={() => startEditingWord(word)}
                              className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                              title="수정"
                            >
                              <Edit3 className="w-4 h-4" />
                            </button>
                            <button 
                              onClick={(e) => {
                                e.stopPropagation();
                                handleRequestDeleteWord(word.id);
                              }}
                              className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                              title="삭제"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
            {editingUnit.words.length === 0 && (
              <div className="text-center py-10 text-gray-400">
                등록된 단어가 없습니다. 위에서 단어를 추가해보세요!
              </div>
            )}
          </div>
        </div>

        <ConfirmModal 
          isOpen={deleteConfirm.isOpen}
          title={deleteConfirm.title}
          message={deleteConfirm.message}
          onConfirm={executeDelete}
          onCancel={() => setDeleteConfirm({ ...deleteConfirm, isOpen: false })}
          confirmText="삭제하기"
          cancelText="취소"
        />
      </div>
    );
  }

  // Main Admin List View
  return (
    <div className="w-full max-w-5xl mx-auto animate-fade-in">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
            <Settings className="w-7 h-7 text-gray-700" />
            관리자 모드
          </h2>
          <p className="text-gray-500 text-sm mt-1">단어장을 등록, 수정, 삭제할 수 있습니다.</p>
        </div>
        <button 
          onClick={onBack}
          className="px-5 py-2 rounded-xl bg-gray-200 text-gray-700 font-bold hover:bg-gray-300 transition-colors flex items-center gap-2"
        >
          <X className="w-4 h-4" /> 닫기
        </button>
      </div>

      <div className="grid grid-cols-1 gap-6">
        {/* Create New Section */}
        <div className="bg-gradient-to-r from-brand-blue to-blue-500 rounded-2xl p-6 text-white shadow-lg flex justify-between items-center">
          <div>
            <h3 className="text-xl font-bold mb-1">새로운 단어장 만들기</h3>
            <p className="text-blue-100 text-sm">엑셀(CSV) 파일이나 텍스트를 붙여넣어 대량으로 등록하세요.</p>
          </div>
          <button 
            onClick={onCreateUnit}
            className="px-6 py-3 bg-white text-brand-blue font-bold rounded-xl shadow-md hover:scale-105 transition-transform flex items-center gap-2"
          >
            <Plus className="w-5 h-5" />
            등록하기
          </button>
        </div>

        {/* Unit List */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
          <div className="p-4 border-b border-gray-100 bg-gray-50 flex items-center gap-2">
             <FileText className="w-5 h-5 text-gray-500" />
             <span className="font-bold text-gray-700">등록된 단어장 목록 ({units.length})</span>
          </div>
          
          <div className="divide-y divide-gray-100">
            {units.length === 0 ? (
               <div className="p-10 text-center text-gray-400">
                 등록된 단어장이 없습니다.
               </div>
            ) : (
              units.map((unit) => (
                <div key={unit.id} className="p-4 flex items-center justify-between hover:bg-slate-50 transition-colors">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-lg bg-brand-yellow/20 text-amber-600 flex items-center justify-center font-bold">
                       {unit.title.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <h4 className="font-bold text-slate-800 text-lg">{unit.title}</h4>
                      <p className="text-xs text-gray-500">
                        {new Date(unit.createdAt).toLocaleDateString()} • {unit.words.length} 단어
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <button 
                      onClick={() => setEditingId(unit.id)}
                      className="px-4 py-2 rounded-lg border border-gray-200 text-gray-600 font-bold hover:bg-white hover:border-brand-blue hover:text-brand-blue hover:shadow-sm transition-all text-sm flex items-center gap-2"
                    >
                      <Edit3 className="w-4 h-4" />
                      단어 관리
                    </button>
                    <button 
                      onClick={(e) => handleRequestDeleteUnit(unit.id, e)}
                      className="p-2 rounded-lg border border-gray-200 text-gray-400 hover:bg-red-50 hover:border-red-200 hover:text-red-500 transition-all"
                      title="단어장 삭제"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
      
      <ConfirmModal 
        isOpen={deleteConfirm.isOpen}
        title={deleteConfirm.title}
        message={deleteConfirm.message}
        onConfirm={executeDelete}
        onCancel={() => setDeleteConfirm({ ...deleteConfirm, isOpen: false })}
        confirmText="삭제하기"
        cancelText="취소"
      />
    </div>
  );
};