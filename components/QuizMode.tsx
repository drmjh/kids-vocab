import React, { useState, useEffect } from 'react';
import { Word, QuizQuestion } from '../types';
import { CheckCircle, XCircle, Trophy } from 'lucide-react';

interface QuizModeProps {
  words: Word[];
  onBack: () => void;
}

export const QuizMode: React.FC<QuizModeProps> = ({ words, onBack }) => {
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [currentQIndex, setCurrentQIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [showResult, setShowResult] = useState(false);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);

  useEffect(() => {
    generateQuiz();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const generateQuiz = () => {
    // Shuffle words
    const shuffled = [...words].sort(() => 0.5 - Math.random());
    const quizQuestions: QuizQuestion[] = shuffled.map((word) => {
      // 1. Pick a RANDOM definition to test for this word
      const randomDefIndex = Math.floor(Math.random() * word.definitions.length);
      const targetDef = word.definitions[randomDefIndex];
      const targetMeaning = targetDef.meaning;
      const targetPos = targetDef.pos;

      // 2. Get 3 random wrong definitions from OTHER words
      // We flatten all definitions from other words to pick distractors
      const otherWords = words.filter(w => w.id !== word.id);
      const allOtherDefinitions = otherWords.flatMap(w => w.definitions.map(d => d.meaning));
      
      const distractors = allOtherDefinitions
        .sort(() => 0.5 - Math.random())
        .slice(0, 3);
      
      // 3. Combine and shuffle options
      const options = [...distractors, targetMeaning].sort(() => 0.5 - Math.random());
      const correctOptionIndex = options.indexOf(targetMeaning);

      return {
        word,
        options,
        correctOptionIndex,
        hintPos: targetPos
      };
    });

    setQuestions(quizQuestions);
  };

  const handleAnswer = (index: number) => {
    if (selectedOption !== null) return; // Prevent multiple clicks

    setSelectedOption(index);
    const correct = index === questions[currentQIndex].correctOptionIndex;
    setIsCorrect(correct);

    if (correct) {
      setScore(prev => prev + 1);
    }

    setTimeout(() => {
      if (currentQIndex < questions.length - 1) {
        setCurrentQIndex(prev => prev + 1);
        setSelectedOption(null);
        setIsCorrect(null);
      } else {
        setShowResult(true);
      }
    }, 1500);
  };

  if (questions.length === 0) return <div className="text-center p-10">Loading Quiz...</div>;

  if (showResult) {
    return (
      <div className="text-center animate-bounce-slow">
        <Trophy className="w-32 h-32 text-brand-yellow mx-auto mb-6" />
        <h2 className="text-4xl font-bold text-brand-blue mb-4">퀴즈 끝!</h2>
        <p className="text-2xl text-gray-700 mb-8">
          <span className="font-extrabold text-brand-orange">{questions.length}</span> 문제 중 
          <span className="font-extrabold text-brand-green"> {score}</span> 개를 맞췄어요!
        </p>
        <div className="flex gap-4 justify-center">
           <button 
            onClick={onBack} 
            className="px-8 py-3 rounded-xl bg-gray-200 text-gray-700 font-bold hover:bg-gray-300"
          >
            메뉴로 가기
          </button>
          <button 
            onClick={() => {
              setScore(0);
              setCurrentQIndex(0);
              setShowResult(false);
              generateQuiz();
            }}
            className="px-8 py-3 rounded-xl bg-brand-blue text-white font-bold hover:bg-blue-600"
          >
            다시 하기
          </button>
        </div>
      </div>
    );
  }

  const currentQuestion = questions[currentQIndex];

  return (
    <div className="w-full max-w-xl mx-auto">
      <div className="flex justify-between items-center mb-8">
        <button onClick={onBack} className="text-gray-500 font-bold hover:text-gray-800">&larr; 그만하기</button>
        <div className="text-xl font-bold text-brand-purple">
          문제 {currentQIndex + 1} / {questions.length}
        </div>
      </div>

      <div className="bg-white rounded-3xl shadow-lg p-8 mb-6 text-center border-b-8 border-brand-blue">
        <span className="text-sm text-gray-400 uppercase font-bold tracking-wider">이 단어의 뜻은?</span>
        <h2 className="text-5xl font-extrabold text-slate-800 mt-4 mb-2">{currentQuestion.word.term}</h2>
        {currentQuestion.hintPos && (
          <span className="inline-block bg-gray-100 text-gray-500 px-3 py-1 rounded-full text-sm font-bold mt-2">
            Hint: {currentQuestion.hintPos}
          </span>
        )}
      </div>

      <div className="grid grid-cols-1 gap-4">
        {currentQuestion.options.map((option, idx) => {
          let buttonClass = "bg-white hover:bg-gray-50 border-gray-200 text-gray-700";
          
          if (selectedOption !== null) {
             if (idx === currentQuestion.correctOptionIndex) {
               buttonClass = "bg-green-100 border-brand-green text-brand-green ring-2 ring-brand-green";
             } else if (idx === selectedOption) {
               buttonClass = "bg-red-100 border-brand-orange text-brand-orange";
             } else {
               buttonClass = "opacity-50 bg-gray-100";
             }
          }

          return (
            <button
              key={idx}
              onClick={() => handleAnswer(idx)}
              disabled={selectedOption !== null}
              className={`
                p-5 rounded-xl text-xl font-bold text-left transition-all border-4 
                flex justify-between items-center
                ${buttonClass}
                ${selectedOption === null ? 'hover:scale-[1.02] active:scale-95 shadow-md' : ''}
              `}
            >
              <span>{option}</span>
              {selectedOption !== null && idx === currentQuestion.correctOptionIndex && (
                <CheckCircle className="w-6 h-6 text-brand-green" />
              )}
              {selectedOption === idx && idx !== currentQuestion.correctOptionIndex && (
                <XCircle className="w-6 h-6 text-brand-orange" />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};