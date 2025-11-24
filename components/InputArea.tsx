import React, { useState, useRef } from 'react';
import { Word } from '../types';
import { Save, Trash2, Upload, FileSpreadsheet, HelpCircle, PenTool } from 'lucide-react';

interface InputAreaProps {
  onSave: (title: string, words: Word[]) => void;
  onCancel: () => void;
}

export const InputArea: React.FC<InputAreaProps> = ({ onSave, onCancel }) => {
  const [title, setTitle] = useState('');
  const [inputText, setInputText] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Robust CSV line parser that handles quotes
  const parseCSVLine = (text: string): string[] => {
    const result: string[] = [];
    let current = '';
    let inQuotes = false;
    
    for (let i = 0; i < text.length; i++) {
      const char = text[i];
      
      if (char === '"') {
        if (inQuotes && text[i + 1] === '"') {
          // Handle escaped double quotes
          current += '"';
          i++;
        } else {
          // Toggle quotes state
          inQuotes = !inQuotes;
        }
      } else if (char === ',' && !inQuotes) {
        // Found delimiter outside quotes
        result.push(current.trim());
        current = '';
      } else {
        current += char;
      }
    }
    result.push(current.trim());
    return result;
  };

  const parseText = (text: string) => {
    const lines = text.split(/\r?\n/);
    // Use a Map to aggregate multiple rows for the same word
    const wordMap = new Map<string, Word>();

    lines.forEach((line, index) => {
      if (!line.trim()) return;
      
      // Parse columns
      // 1. Try splitting by Tab first (safest)
      let parts = line.split('\t');
      
      // 2. If no tabs found, try CSV parsing (handling quotes)
      if (parts.length < 2) {
        parts = parseCSVLine(line);
      }
      
      // 3. Fallback: split by pipe if provided
      if (parts.length < 2 && line.includes('|')) {
        parts = line.split('|').map(s => s.trim());
      }

      // Skip logic checks for Header Row (Column Name Row)
      // Check if the first column looks like "Word" or "단어"
      if (index === 0) {
         const firstCol = parts[0]?.toLowerCase() || '';
         const headerKeywords = ['word', 'pos', 'term', '단어', '품사'];
         if (headerKeywords.some(k => firstCol.includes(k))) {
           return; // Skip this line
         }
      }

      if (parts.length >= 1) {
        const rawTerm = parts[0]?.trim();
        if (!rawTerm) return;

        // Clean up term (remove quotes if strictly wrapped)
        const term = rawTerm.replace(/^"|"$/g, '');
        
        // Use lowercase key for aggregation
        const key = term.toLowerCase();

        let pos = '';
        let meaning = '';
        let synonyms: string[] = [];
        let antonyms: string[] = [];

        if (parts.length === 2) {
          meaning = parts[1]?.trim().replace(/^"|"$/g, '');
        } else if (parts.length >= 3) {
          pos = parts[1]?.trim().replace(/^"|"$/g, '');
          meaning = parts[2]?.trim().replace(/^"|"$/g, '');
          
          const synStr = parts[3]?.trim().replace(/^"|"$/g, '');
          const antStr = parts[4]?.trim().replace(/^"|"$/g, '');
          
          // Split synonyms/antonyms by comma or slash, but ignore if empty/dash
          if (synStr && synStr !== '-') {
             synonyms = synStr.split(/[,/]/).map(s => s.trim()).filter(Boolean);
          }
          if (antStr && antStr !== '-') {
             antonyms = antStr.split(/[,/]/).map(s => s.trim()).filter(Boolean);
          }
        } else {
          // If only term exists, skip or set default
           return; 
        }

        // Create new word entry if not exists
        if (!wordMap.has(key)) {
          wordMap.set(key, {
            id: crypto.randomUUID(),
            term: term,
            definitions: [],
            synonyms: [],
            antonyms: []
          });
        }

        const word = wordMap.get(key)!;

        // Add definition if unique for this word
        const exists = word.definitions.some(d => d.pos === pos && d.meaning === meaning);
        if (!exists && meaning) {
           word.definitions.push({ pos, meaning });
        }

        // Merge synonyms and antonyms (avoid duplicates)
        synonyms.forEach(s => { if (!word.synonyms.includes(s)) word.synonyms.push(s); });
        antonyms.forEach(a => { if (!word.antonyms.includes(a)) word.antonyms.push(a); });
      }
    });

    return Array.from(wordMap.values());
  };

  const handleSave = () => {
    if (!title.trim()) {
      alert("단어장 제목을 입력해주세요!");
      return;
    }

    const words = parseText(inputText);
    if (words.length > 0) {
      onSave(title, words);
    } else {
      alert("데이터를 해석할 수 없어요. 형식을 다시 확인해주세요!");
    }
  };

  const handlePasteExample = () => {
    const example = 
`Word,POS,Meaning,Synonyms,Antonyms
Apple,Noun,"사과, 과일",Fruit,-
Run,Verb,달리다,"Sprint, Jog","Walk, Stop"
Run,Noun,달리기,Race,-
Smart,Adj,똑똑한,"Clever, Bright",Stupid`;
    setInputText(example);
    if (!title) setTitle("예시 단어장 (과일과 동작)");
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Auto-fill title from filename if empty
    if (!title) {
      const fileName = file.name.split('.')[0];
      setTitle(fileName);
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target?.result as string;
      if (text) {
        setInputText(text);
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="w-full max-w-4xl mx-auto p-6 bg-white rounded-2xl shadow-xl border-4 border-brand-blue/20 animate-fade-in">
      <h2 className="text-2xl font-bold text-brand-blue mb-4 flex items-center gap-2">
        <FileSpreadsheet className="w-8 h-8" />
        새 단어장 만들기
      </h2>

      <div className="mb-6">
        <label className="block text-sm font-bold text-gray-600 mb-2">단어장 제목</label>
        <div className="relative">
          <PenTool className="absolute left-4 top-3.5 w-5 h-5 text-gray-400" />
          <input 
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="예: Unit 1. 동물 농장"
            className="w-full pl-12 pr-4 py-3 rounded-xl border-2 border-gray-200 focus:border-brand-blue focus:ring-2 focus:ring-brand-blue/20 outline-none font-bold text-lg"
          />
        </div>
      </div>
      
      <div className="bg-blue-50 p-4 rounded-xl mb-6 border border-blue-100">
        <div className="flex items-start gap-3">
          <HelpCircle className="w-6 h-6 text-blue-600 shrink-0 mt-1" />
          <div>
             <h3 className="font-bold text-blue-800 mb-1">입력 가이드 💡</h3>
             <p className="text-sm text-blue-700 leading-relaxed">
               1. 엑셀에서 <strong>CSV</strong> 형식으로 저장해서 올려주세요.<br/>
               2. <strong>뜻에 쉼표(,)</strong>가 있다면 따옴표(")로 감싸주세요.<br/>
               3. 파일 업로드 시 파일 이름이 자동으로 제목이 됩니다.
             </p>
          </div>
        </div>
      </div>

      <textarea
        className="w-full h-64 p-4 border-2 border-gray-200 rounded-xl focus:border-brand-blue focus:ring-2 focus:ring-brand-blue/20 focus:outline-none transition-all text-sm font-mono leading-relaxed whitespace-pre"
        placeholder={`여기에 데이터를 붙여넣거나 파일을 업로드하세요.\n\nWord, POS, Meaning, Synonyms, Antonyms\nApple, Noun, "사과, 과일", Fruit, -`}
        value={inputText}
        onChange={(e) => setInputText(e.target.value)}
      />

      <div className="flex flex-col md:flex-row justify-between items-center gap-4 mt-6">
        <div className="flex gap-3 w-full md:w-auto">
          <input
            type="file"
            accept=".csv,.txt,.tsv"
            ref={fileInputRef}
            className="hidden"
            onChange={handleFileUpload}
          />
          <button
            onClick={() => fileInputRef.current?.click()}
            className="px-5 py-3 rounded-xl bg-gray-100 text-gray-700 font-bold hover:bg-gray-200 transition-colors flex items-center gap-2 flex-1 md:flex-none justify-center"
          >
            <Upload className="w-5 h-5" />
            CSV 파일 선택
          </button>
          <button
            onClick={() => { setInputText(''); setTitle(''); }}
            className="px-5 py-3 rounded-xl bg-gray-100 text-gray-500 font-bold hover:bg-red-100 hover:text-red-500 transition-colors flex items-center gap-2"
          >
            <Trash2 className="w-5 h-5" />
          </button>
        </div>

        <div className="flex gap-3 w-full md:w-auto justify-end">
          <button
            onClick={onCancel}
            className="px-6 py-3 rounded-xl bg-gray-100 text-gray-600 font-bold hover:bg-gray-200 transition-colors"
          >
            취소
          </button>
          <button
            onClick={handlePasteExample}
            className="px-6 py-3 rounded-xl bg-brand-yellow/20 text-brand-yellow-dark font-bold hover:bg-brand-yellow/30 transition-colors text-amber-600"
          >
            예시 넣기
          </button>
          <button
            onClick={handleSave}
            className="px-8 py-3 rounded-xl bg-brand-blue text-white font-bold hover:bg-blue-600 shadow-lg hover:shadow-xl transform hover:-translate-y-1 transition-all flex items-center gap-2"
          >
            <Save className="w-5 h-5" />
            저장하기
          </button>
        </div>
      </div>
    </div>
  );
};