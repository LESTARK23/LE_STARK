import React, { useState } from 'react';
import { Exercise, SubjectName, UserStats } from '../types';
import { ALL_EXERCISES } from '../data';
import { Check, X, ArrowLeft, RotateCcw, Trophy, Sparkles } from 'lucide-react';

interface QuizProps {
  stats: UserStats;
  setStats: React.Dispatch<React.SetStateAction<UserStats>>;
  onBack: () => void;
  darkMode?: boolean;
}

export default function Quiz({ stats, setStats, onBack, darkMode }: QuizProps) {
  const [selectedSubject, setSelectedSubject] = useState<SubjectName | 'Mix' | null>(null);
  const [questions, setQuestions] = useState<Exercise[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);

  const startQuiz = (subj: SubjectName | 'Mix') => {
    let filtered: Exercise[] = [];
    if (subj === 'Mix') {
      filtered = [...ALL_EXERCISES].sort(() => 0.5 - Math.random()).slice(0, 5);
    } else {
      filtered = ALL_EXERCISES.filter(ex => ex.subject === subj);
    }
    setQuestions(filtered);
    setSelectedSubject(subj);
    setCurrentIdx(0);
    setSelectedOption(null);
    setIsAnswered(false);
    setScore(0);
    setFinished(false);
  };

  const handleOptionClick = (optionIdx: number) => {
    if (isAnswered) return;
    setSelectedOption(optionIdx);
    setIsAnswered(true);

    const isCorrect = optionIdx === questions[currentIdx].correctAnswerIdx;
    if (isCorrect) {
      setScore(prev => prev + 1);
    }

    // Update global statistics in real-time
    setStats(prev => {
      const newDone = prev.exercisesDone + 1;
      const newPassed = prev.exercisesPassed + (isCorrect ? 1 : 0);
      const newRate = Math.round((newPassed / newDone) * 100);

      return {
        ...prev,
        exercisesDone: newDone,
        exercisesPassed: newPassed,
        successRate: newRate
      };
    });
  };

  const handleNext = () => {
    if (currentIdx + 1 < questions.length) {
      setCurrentIdx(prev => prev + 1);
      setSelectedOption(null);
      setIsAnswered(false);
    } else {
      setFinished(true);
    }
  };

  if (!selectedSubject) {
    return (
      <div className={`flex flex-col h-full transition-colors duration-200 ${darkMode ? 'bg-slate-950 text-slate-100' : 'bg-[#f8fafc] text-slate-800'}`}>
        <div className={`px-4 py-4 flex items-center gap-3 shadow-md transition-colors ${
          darkMode ? 'bg-slate-900 border-b border-slate-800 text-white' : 'bg-[#16a34a] text-white'
        }`}>
          <button id="quiz-back" onClick={onBack} className="text-lg p-1 hover:bg-white/10 rounded-lg transition-all cursor-pointer">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="text-base font-bold">Sélectionner un Thème</h1>
        </div>

        <div className="p-4 space-y-3 overflow-y-auto no-scrollbar flex-1">
          <div className={`p-3.5 rounded-xl border transition-colors ${
            darkMode ? 'bg-slate-900/60 border-slate-800 text-slate-300' : 'bg-green-50 border-green-200 text-green-800'
          }`}>
            <p className="text-xs font-semibold leading-relaxed">
              💡 Chaque bonne réponse augmente ton taux de réussite et met à jour ton profil ! Choisis une matière ci-dessous pour t'entraîner :
            </p>
          </div>

          <div className="grid grid-cols-1 gap-2.5">
            {[
              { key: 'Mathématiques', title: '📐 Mathématiques' },
              { key: 'SVT', title: '🧬 SVT' },
              { key: 'PCT', title: '🧪 PCT' },
              { key: 'Histoire-Géo', title: '🌍 Histoire-Géographie' },
              { key: 'Économie', title: '💼 Économie (SES)' },
            ].map(subject => (
              <button 
                key={subject.key}
                onClick={() => startQuiz(subject.key as SubjectName)} 
                className={`w-full border p-4 rounded-xl flex items-center justify-between shadow-sm font-bold text-sm transition-all text-left duration-200 ${
                  darkMode 
                    ? 'bg-slate-900 border-slate-805 border-slate-800 text-slate-100 hover:bg-slate-800' 
                    : 'bg-white border-slate-100 text-slate-800 hover:bg-slate-50'
                }`}
              >
                <span className="flex items-center gap-2">{subject.title}</span>
                <span className="text-slate-400">→</span>
              </button>
            ))}
            
            <button 
              onClick={() => startQuiz('Mix')} 
              className="w-full bg-gradient-to-r from-green-600 to-emerald-600 text-white p-4 rounded-xl flex items-center justify-between shadow-md font-bold text-sm hover:opacity-95 transition-all text-left cursor-pointer"
            >
              <span className="flex items-center gap-2">⚡ Entraînement Mixte (5 questions)</span>
              <span>🔥</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (questions.length === 0) {
    return (
      <div className={`flex flex-col h-full transition-colors duration-200 ${darkMode ? 'bg-slate-950 text-slate-100' : 'bg-[#f8fafc] text-slate-800'}`}>
        <div className={`px-4 py-4 flex items-center gap-3 shadow-md transition-colors ${
          darkMode ? 'bg-slate-900 border-b border-slate-800 text-white' : 'bg-[#16a34a] text-white'
        }`}>
          <button onClick={() => setSelectedSubject(null)} className="text-lg p-1 hover:bg-white/10 rounded-lg cursor-pointer">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="text-base font-bold">{selectedSubject}</h1>
        </div>
        <div className="flex-1 flex flex-col justify-center items-center p-8 text-center space-y-2">
          <span className="text-4xl text-slate-300">📭</span>
          <p className="text-sm font-bold text-slate-500">Aucune question n'est configurée pour cette matière.</p>
          <button onClick={() => setSelectedSubject(null)} className="mt-4 bg-slate-800 text-white text-xs font-bold px-4 py-2 rounded-xl cursor-pointer">
            Retour
          </button>
        </div>
      </div>
    );
  }

  const currentQuestion = questions[currentIdx];

  return (
    <div className={`flex flex-col h-full transition-colors duration-200 ${darkMode ? 'bg-slate-950 text-slate-100' : 'bg-[#f8fafc] text-slate-800'}`}>
      <div className={`px-4 py-4 flex justify-between items-center shadow-md transition-colors ${
        darkMode ? 'bg-slate-900 border-b border-slate-800 text-white' : 'bg-[#16a34a] text-white'
      }`}>
        <div className="flex items-center gap-2">
          <button onClick={() => setSelectedSubject(null)} className="text-lg p-1 hover:bg-white/10 rounded-lg cursor-pointer">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="text-xs font-black uppercase tracking-wider">{selectedSubject}</h1>
        </div>
        <span className="text-xs font-mono bg-black/20 text-white px-2.5 py-0.5 rounded-full font-bold">
          Q: {currentIdx + 1} / {questions.length}
        </span>
      </div>

      <div className="p-4 flex-1 overflow-y-auto no-scrollbar space-y-4">
        {!finished ? (
          <>
            {/* Progress status */}
            <div className={`w-full h-1.5 rounded-full overflow-hidden ${darkMode ? 'bg-slate-800' : 'bg-slate-100'}`}>
              <div 
                className="bg-green-500 h-full transition-all duration-300"
                style={{ width: `${((currentIdx + 1) / questions.length) * 100}%` }}
              ></div>
            </div>

            {/* Question card */}
            <div className={`rounded-2xl p-5 border shadow-sm space-y-4 transition-colors ${
              darkMode ? 'bg-slate-900 border-slate-800 text-white' : 'bg-white border-slate-100 text-slate-800'
            }`}>
              <span className={`text-[10px] uppercase font-extrabold px-2.5 py-0.5 rounded-md ${
                darkMode ? 'bg-slate-800 text-green-400 border border-slate-700/50' : 'bg-green-50 text-green-600'
              }`}>
                {currentQuestion.subject}
              </span>
              <h2 className="text-sm font-black leading-snug">
                {currentQuestion.question}
              </h2>
            </div>

            {/* Options list */}
            <div className="space-y-2">
              {currentQuestion.options.map((option, idx) => {
                let btnStyle = darkMode 
                  ? "bg-slate-900 text-slate-200 border border-slate-800 hover:bg-slate-850" 
                  : "bg-white text-slate-700 border border-slate-100 hover:bg-slate-50";
                let iconEl = null;

                if (isAnswered) {
                  if (idx === currentQuestion.correctAnswerIdx) {
                    btnStyle = "bg-green-950/40 text-green-400 border-2 border-green-500 font-extrabold";
                    iconEl = <Check className="w-4 h-4 text-green-400" />;
                  } else if (idx === selectedOption) {
                    btnStyle = "bg-red-950/40 text-red-400 border-2 border-red-500 font-extrabold";
                    iconEl = <X className="w-4 h-4 text-red-500" />;
                  } else {
                    btnStyle = darkMode 
                      ? "bg-slate-900/30 text-slate-600 border border-slate-850 opacity-40" 
                      : "bg-white text-slate-400 border border-slate-100 opacity-60";
                  }
                }

                return (
                  <button
                    key={idx}
                    disabled={isAnswered}
                    onClick={() => handleOptionClick(idx)}
                    className={`w-full p-3.5 rounded-xl text-xs text-left shadow-sm transition-all flex justify-between items-center cursor-pointer ${btnStyle}`}
                  >
                    <span className="font-semibold">{option}</span>
                    {iconEl}
                  </button>
                );
              })}
            </div>

            {/* Explanation panel */}
            {isAnswered && (
              <div className={`p-4 rounded-r-xl space-y-1 border-l-4 shadow-sm ${
                darkMode ? 'bg-slate-900 border-blue-500 text-slate-300' : 'bg-blue-50 border-blue-500 text-blue-900'
              }`}>
                <p className={`text-xs font-bold flex items-center gap-1 ${darkMode ? 'text-blue-400' : 'text-blue-950'}`}>
                  <span>💡 Justification pédagogique</span>
                </p>
                <p className="text-[11px] leading-relaxed">
                  {currentQuestion.explanation}
                </p>
              </div>
            )}
          </>
        ) : (
          /* Finished screen */
          <div className="py-8 text-center space-y-5 flex flex-col items-center">
            <div className="relative">
              <div className={`w-24 h-24 rounded-full flex items-center justify-center border-4 shadow-inner ${
                darkMode ? 'bg-slate-900 border-amber-500/80' : 'bg-amber-50 border-amber-400'
              }`}>
                <Trophy className="w-12 h-12 text-amber-500" />
              </div>
              <Sparkles className="w-6 h-6 text-amber-400 absolute -top-1 -right-1 animate-pulse" />
            </div>

            <div className="space-y-1 max-w-[280px]">
              <h2 className="text-lg font-black">Série Terminée !</h2>
              <p className="text-xs text-slate-400">
                Tu as répondu correctement à <strong className={darkMode ? 'text-white' : 'text-slate-800'}>{score}</strong> sur <strong className={darkMode ? 'text-white' : 'text-slate-800'}>{questions.length}</strong> questions de {selectedSubject}.
              </p>
            </div>

            <div className={`rounded-2xl p-4 border shadow-sm grid grid-cols-2 gap-4 w-full text-center ${
              darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-100'
            }`}>
              <div>
                <p className={`text-xl font-extrabold ${darkMode ? 'text-blue-400' : 'text-blue-600'}`}>{Math.round((score / questions.length) * 100)}%</p>
                <p className="text-[10px] text-slate-400 font-medium">Réussite du jour</p>
              </div>
              <div>
                <p className={`text-xl font-extrabold ${darkMode ? 'text-green-400' : 'text-green-600'}`}>+{score * 10} XP</p>
                <p className="text-[10px] text-slate-400 font-medium">EXP Remportée</p>
              </div>
            </div>

            <div className="space-y-2 w-full pt-2">
              <button
                onClick={() => startQuiz(selectedSubject)}
                className={`w-full font-bold py-3 rounded-xl text-xs flex justify-center items-center gap-2 transition cursor-pointer ${
                  darkMode ? 'bg-slate-800 text-white hover:bg-slate-700' : 'bg-slate-800 text-white hover:bg-slate-750'
                }`}
              >
                <RotateCcw className="w-4 h-4" /> Recommencer cette série
              </button>
              <button
                onClick={() => setSelectedSubject(null)}
                className={`w-full font-bold py-3 text-xs shadow-sm transition rounded-xl text-center cursor-pointer ${
                  darkMode ? 'bg-slate-900 text-purple-400 border border-slate-800 hover:bg-slate-800' : 'bg-blue-50 text-blue-600 hover:bg-blue-100'
                }`}
              >
                Changer de thème
              </button>
            </div>
          </div>
        )}
      </div>

      {isAnswered && !finished && (
        <div className={`p-4 border-t transition-colors duration-200 ${
          darkMode ? 'bg-slate-950 border-slate-800' : 'bg-white border-slate-100'
        }`}>
          <button
            onClick={handleNext}
            className="w-full bg-green-600 text-white py-3 rounded-xl font-bold text-xs hover:bg-green-700 transition cursor-pointer"
          >
            Question Suivante →
          </button>
        </div>
      )}
    </div>
  );
}
