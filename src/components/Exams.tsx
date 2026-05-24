import React, { useState, useEffect } from 'react';
import { ExamPaper, SubjectName, UserStats } from '../types';
import { SAMPLE_PDF_BASE64 } from '../data';
import { ArrowLeft, FileText, Search, Timer, Play, CheckCircle2, Award, Calendar, HelpCircle } from 'lucide-react';

interface ExamsProps {
  stats: UserStats;
  setStats: React.Dispatch<React.SetStateAction<UserStats>>;
  onBack: () => void;
  darkMode?: boolean;
}

const DEFAULT_EXAMS: ExamPaper[] = [
  {
    id: 'exam_eco_2025_sujet',
    title: 'Sujet Officiel du Baccalauréat - Économie Générale',
    subject: 'Économie',
    year: 2025,
    type: 'Sujet',
    pdfStream: SAMPLE_PDF_BASE64,
    durationHours: 3,
    sections: [
      'Partie 1: Travail sur documents - Politiques de stabilisation (10 points)',
      'Partie 2: Raisonnement structuré - Rôle du libre-échange (10 points)'
    ]
  },
  {
    id: 'exam_eco_2025_corrige',
    title: 'Corrigé Officiel et Grille - Économie Générale',
    subject: 'Économie',
    year: 2025,
    type: 'Corrigé',
    pdfStream: SAMPLE_PDF_BASE64,
    durationHours: 3
  },
  {
    id: 'exam_eco_2024_sujet',
    title: 'Sujet de Baccalauréat Blanc - Économie & Social',
    subject: 'Économie',
    year: 2024,
    type: 'Sujet',
    pdfStream: SAMPLE_PDF_BASE64,
    durationHours: 3,
    sections: [
      'Partie 1: Mobilité sociale et croissance (10 points)',
      'Partie 2: Élaboration d\'une note ministérielle (10 points)'
    ]
  },
  {
    id: 'exam_math_2025_sujet',
    title: 'Sujet de Baccalauréat - Mathématiques Terminale',
    subject: 'Mathématiques',
    year: 2025,
    type: 'Sujet',
    pdfStream: SAMPLE_PDF_BASE64,
    durationHours: 4,
    sections: [
      'Exercice 1: Analyse de fonctions exponentielles et limites (6 points)',
      'Exercice 2: Géométrie analytique dans l\'espace (5 points)',
      'Exercice 3: Probabilités et variables aléatoires (5 points)',
      'Exercice 4: Suites numériques récurrentes (4 points)'
    ]
  },
  {
    id: 'exam_math_2025_corrige',
    title: 'Corrigé Intégral Détaillé - Mathématiques Terminale',
    subject: 'Mathématiques',
    year: 2025,
    type: 'Corrigé',
    pdfStream: SAMPLE_PDF_BASE64,
    durationHours: 4
  },
  {
    id: 'exam_svt_2025_sujet',
    title: 'Sujet Officiel de Baccalauréat - SVT Spécialité',
    subject: 'SVT',
    year: 2025,
    type: 'Sujet',
    pdfStream: SAMPLE_PDF_BASE64,
    durationHours: 3.5,
    sections: [
      'Partie I: Restitution de connaissances - La réplication de l\'ADN (8 points)',
      'Partie II: Raisonnement scientifique - Analyse géologique des Alpes (12 points)'
    ]
  },
  {
    id: 'exam_pct_2025_sujet',
    title: 'Sujet National du Baccalauréat - PCT',
    subject: 'PCT',
    year: 2025,
    type: 'Sujet',
    pdfStream: SAMPLE_PDF_BASE64,
    durationHours: 4,
    sections: [
      'Chimie: Cinétique chimique et constante d\'acidité (7 points)',
      'Physique 1: Mouvement d\'un projectile de Newton (7 points)',
      'Physique 2: Thermodynamique et transferts thermiques (6 points)'
    ]
  },
  {
    id: 'exam_hist_2025_sujet',
    title: 'Sujet Commun de Baccalauréat - Histoire-Géo',
    subject: 'Histoire-Géo',
    year: 2025,
    type: 'Sujet',
    pdfStream: SAMPLE_PDF_BASE64,
    durationHours: 3,
    sections: [
      'Histoire: Composition - Gouverner la France depuis 1946 (10 points)',
      'Géographie: Analyse de document - L\'Asie de l\'Est (10 points)'
    ]
  }
];

export default function Exams({ stats, setStats, onBack, darkMode }: ExamsProps) {
  const [papers, setPapers] = useState<ExamPaper[]>(() => {
    const saved = localStorage.getItem('eduk_exam_papers');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        return DEFAULT_EXAMS;
      }
    }
    return DEFAULT_EXAMS;
  });

  // State filters
  const [selectedSubject, setSelectedSubject] = useState<SubjectName | 'Tous'>('Tous');
  const [selectedYear, setSelectedYear] = useState<string>('Tous');
  const [selectedType, setSelectedType] = useState<string>('Tous');
  const [searchQuery, setSearchQuery] = useState('');

  // Reader state
  const [selectedPdf, setSelectedPdf] = useState<ExamPaper | null>(null);

  // Simulation mode
  const [activeSimulation, setActiveSimulation] = useState<ExamPaper | null>(null);
  const [timeLeft, setTimeLeft] = useState(0);
  const [draftContent, setDraftContent] = useState('');
  const [showSimSuccess, setShowSimSuccess] = useState(false);

  // Countdown timer effect
  useEffect(() => {
    if (!activeSimulation || timeLeft <= 0) return;

    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(timer);
          handleSubmitSimulation(true); // Auto-submit when out of time
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [activeSimulation, timeLeft]);

  const handleStartSimulation = (paper: ExamPaper) => {
    setActiveSimulation(paper);
    // Convert duration to seconds
    setTimeLeft(Math.floor(paper.durationHours * 3600));
    setDraftContent('');
  };

  const handleSubmitSimulation = (isAuto: boolean = false) => {
    if (!activeSimulation) return;

    // Award XP
    setStats(prev => {
      const newDone = prev.exercisesDone + 1;
      const newPassed = prev.exercisesPassed + 1; // Simulation is always counted as a complete review
      const newRate = Math.round((newPassed / newDone) * 100);
      return {
        ...prev,
        exercisesDone: newDone,
        exercisesPassed: newPassed,
        successRate: newRate
      };
    });

    setActiveSimulation(null);
    setShowSimSuccess(true);
  };

  const getFilteredPapers = () => {
    return papers.filter(p => {
      const matchSubject = selectedSubject === 'Tous' || p.subject === selectedSubject;
      const matchYear = selectedYear === 'Tous' || p.year.toString() === selectedYear;
      const matchType = selectedType === 'Tous' || p.type === selectedType;
      const matchSearch = p.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          p.subject.toLowerCase().includes(searchQuery.toLowerCase());
      return matchSubject && matchYear && matchType && matchSearch;
    });
  };

  const formatTime = (totalSeconds: number) => {
    const hrs = Math.floor(totalSeconds / 3600);
    const mins = Math.floor((totalSeconds % 3600) / 60);
    const secs = totalSeconds % 60;
    return `${hrs.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const filteredList = getFilteredPapers();

  // Screen 1: Active fullscreen simulation
  if (activeSimulation) {
    return (
      <div className={`flex flex-col h-full ${darkMode ? 'bg-slate-950 text-slate-100' : 'bg-slate-50 text-slate-800'}`}>
        <div className={`p-4 flex items-center justify-between border-b ${darkMode ? 'bg-slate-900 border-slate-800' : 'bg-[#1e4ed8] text-white border-blue-700'}`}>
          <div className="flex items-center gap-2">
            <Timer className="w-5 h-5 text-amber-400 animate-pulse" />
            <div>
              <p className="text-xs font-bold leading-none uppercase tracking-wider">Simulation en cours</p>
              <h2 className="text-[11px] font-medium opacity-90 max-w-[200px] truncate">{activeSimulation.title}</h2>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="font-mono text-sm font-extrabold bg-black/30 backdrop-blur px-2.5 py-1 rounded-lg text-amber-300">
              ⏱️ {formatTime(timeLeft)}
            </span>
            <button 
              onClick={() => handleSubmitSimulation(false)}
              className="bg-green-600 hover:bg-green-700 text-white px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer"
            >
              Soumettre
            </button>
          </div>
        </div>

        <div className="flex-1 p-4 overflow-y-auto no-scrollbar space-y-4">
          <div className={`p-4 rounded-xl border ${darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-100'}`}>
            <h3 className="text-xs font-extrabold mb-2.5 flex items-center gap-1">
              📝 Directives et Consignes de l'épreuve
            </h3>
            <ul className="text-[11px] space-y-2 text-slate-500 list-disc list-inside">
              <li>Vous disposez de {activeSimulation.durationHours} heures pour compléter cette épreuve.</li>
              <li>Saisissez vos réponses et brouillons dans la zone dédiée ci-dessous.</li>
              <li>Aucun document extérieur n'est autorisé. Gardez votre focus entier.</li>
            </ul>

            {activeSimulation.sections && activeSimulation.sections.length > 0 && (
              <div className="mt-4 pt-4 border-t border-slate-200/50 dark:border-slate-800/80">
                <span className="text-[10px] uppercase font-bold text-slate-400 block mb-2">Structure de l'examen</span>
                <div className="space-y-2">
                  {activeSimulation.sections.map((sec, idx) => (
                    <div key={idx} className={`p-2 rounded g-2 bg-slate-50 dark:bg-slate-950 text-[10px] font-semibold flex items-center gap-2 border ${darkMode ? 'border-slate-800' : 'border-slate-100'}`}>
                      <span className="text-blue-500">❖</span>
                      <span>{sec}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="flex-1 flex flex-col space-y-2">
            <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Votre Copie Élève (Brouillon & Réponses) :</label>
            <textarea
              value={draftContent}
              onChange={(e) => setDraftContent(e.target.value)}
              placeholder="Écrivez vos démonstrations, analyses et réponses structurées ici... Toutes vos progressions sont gérées localement."
              className="flex-1 w-full min-h-[160px] p-3 rounded-xl border font-mono text-[11px] focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 dark:text-slate-100"
            ></textarea>
          </div>
        </div>
      </div>
    );
  }

  // Screen 2: PDF view modal and reader
  if (selectedPdf) {
    return (
      <div className="flex flex-col h-full bg-slate-900 border border-slate-700 overflow-hidden">
        <div className="bg-slate-800 text-white px-4 py-3 flex justify-between items-center shadow-md">
          <div className="flex items-center gap-2 max-w-[280px]">
            <span className="text-red-400">📄</span>
            <h2 id="pdf-reader-filename" className="text-xs font-bold truncate">
              {selectedPdf.title}
            </h2>
          </div>
          <button 
            onClick={() => setSelectedPdf(null)} 
            className="bg-red-600 hover:bg-red-700 text-white px-3 py-1 rounded-lg text-xs font-bold transition cursor-pointer"
          >
            Fermer
          </button>
        </div>
        <div className="flex-1 bg-slate-700 relative">
          <iframe 
            src={selectedPdf.pdfStream} 
            className="w-full h-full border-0 bg-slate-800"
            title={selectedPdf.title}
          ></iframe>
        </div>
      </div>
    );
  }

  return (
    <div className={`flex flex-col h-full transition-colors duration-200 ${darkMode ? 'bg-slate-950 text-slate-100' : 'bg-[#f8fafc] text-slate-800'}`}>
      
      {/* Simulation success feedback modal */}
      {showSimSuccess && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
          <div className={`p-6 rounded-2xl max-w-sm text-center border space-y-4 shadow-2xl relative ${darkMode ? 'bg-slate-900 border-slate-800 text-white' : 'bg-white border-slate-100 text-slate-800'}`}>
            <span className="text-5xl block animate-bounce">🏆</span>
            <h3 className="font-extrabold text-base">Félicitations pour votre épreuve !</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Votre copie d'examen a été enregistrée avec succès. Votre rigueur et votre assiduité boostent vos progrès.
            </p>
            <div className="bg-blue-50 dark:bg-blue-950/40 p-2.5 rounded-xl border border-blue-100 dark:border-blue-900 text-[10px] font-bold text-blue-600 flex items-center justify-center gap-1.5">
              <span>🚀 +100 points XP de révision accumulés</span>
            </div>
            <button
              onClick={() => setShowSimSuccess(false)}
              className="bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs py-2 w-full rounded-xl transition cursor-pointer"
            >
              Fermer et retourner
            </button>
          </div>
        </div>
      )}

      <div className={`px-4 py-4 flex items-center justify-between shadow-md transition-colors ${
        darkMode ? 'bg-slate-900 border-b border-slate-800 text-white' : 'bg-[#1e4ed8] text-white'
      }`}>
        <div className="flex items-center gap-3">
          <button 
            onClick={onBack} 
            className="text-lg p-1 hover:bg-white/10 rounded-lg transition-all cursor-pointer"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="space-y-0.5">
            <h1 className="text-sm font-bold flex items-center gap-1.5">
              🎓 Épreuves Examens
            </h1>
            <p className="text-[9px] opacity-80 font-bold tracking-wider uppercase">Sujets officiels & simulation</p>
          </div>
        </div>
        
        <div className="bg-white/10 px-2.5 py-1 rounded-lg text-[9px] font-bold tracking-wider uppercase flex items-center gap-1">
          <Award className="w-3.5 h-3.5 text-amber-300 animate-pulse" /> BAC 2024 - 2026
        </div>
      </div>

      <div className="p-4 space-y-4 overflow-y-auto no-scrollbar flex-1">
        
        {/* Simple prompt/tips block */}
        <div className={`p-3 rounded-r-xl border-l-4 flex gap-2.5 items-start ${
          darkMode ? 'bg-slate-900/60 border-slate-600 text-slate-300' : 'bg-blue-50 border-blue-600 text-blue-800'
        }`}>
          <HelpCircle className="w-4 h-4 mt-0.5 shrink-0" />
          <p className="text-[11px] font-semibold leading-relaxed">
            Trouvez les épreuves du Baccalauréat d'Histoire-Géo, de Mathématiques, de SVT et d'<strong>Économie</strong>. Lancez une simulation distract-free de 3h à 4h pour vous évaluer avec chronomètre !
          </p>
        </div>

        {/* Filter bars widget */}
        <div className={`p-3.5 rounded-2xl border space-y-3 ${
          darkMode ? 'bg-slate-900/40 border-slate-800' : 'bg-white border-slate-100'
        }`}>
          {/* Search Input */}
          <div className="relative">
            <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search className="h-3.5 w-3.5 text-slate-400" />
            </span>
            <input
              type="text"
              placeholder="Rechercher par titre ou mot-clé..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="block w-full pl-9 pr-3 py-1.5 text-xs rounded-xl border focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-100"
            />
          </div>

          {/* Core filters group */}
          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className="text-[8px] font-black text-slate-400 uppercase tracking-widest block mb-1">Matière</label>
              <select
                value={selectedSubject}
                onChange={(e) => setSelectedSubject(e.target.value as any)}
                className="block w-full p-1.5 border rounded-lg text-[10px] font-bold bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-100"
              >
                <option value="Tous">Toutes</option>
                <option value="Mathématiques">Maths</option>
                <option value="SVT">SVT</option>
                <option value="PCT">PCT</option>
                <option value="Histoire-Géo">Hist-Géo</option>
                <option value="Économie">Économie</option>
              </select>
            </div>

            <div>
              <label className="text-[8px] font-black text-slate-400 uppercase tracking-widest block mb-1">Année</label>
              <select
                value={selectedYear}
                onChange={(e) => setSelectedYear(e.target.value)}
                className="block w-full p-1.5 border rounded-lg text-[10px] font-bold bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-100"
              >
                <option value="Tous">Toutes</option>
                <option value="2025">2025</option>
                <option value="2024">2024</option>
              </select>
            </div>

            <div>
              <label className="text-[8px] font-black text-slate-400 uppercase tracking-widest block mb-1">Type de Document</label>
              <select
                value={selectedType}
                onChange={(e) => setSelectedType(e.target.value)}
                className="block w-full p-1.5 border rounded-lg text-[10px] font-bold bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-100"
              >
                <option value="Tous">Tous</option>
                <option value="Sujet">Sujet seul</option>
                <option value="Corrigé">Corrigé seul</option>
              </select>
            </div>
          </div>
        </div>

        {/* Papers List */}
        <div className="space-y-2.5">
          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
            Épreuves et Sujets Filtrés ({filteredList.length})
          </p>

          {filteredList.length === 0 ? (
            <div className="text-center py-10 flex flex-col items-center justify-center space-y-2">
              <span className="text-4xl">🍃</span>
              <p className="text-xs font-bold text-slate-400">Aucun sujet ou corrigé trouvé pour vos filtres.</p>
            </div>
          ) : (
            filteredList.map((paper) => (
              <div
                key={paper.id}
                className={`p-4 border rounded-2xl shadow-sm flex flex-col gap-3 transition-colors ${
                  darkMode ? 'bg-slate-900 border-slate-800 text-white' : 'bg-white border-slate-100 text-slate-800'
                }`}
              >
                <div className="flex justify-between items-start gap-2">
                  <div className="space-y-1">
                    <span className={`inline-block px-2 py-0.5 rounded-full text-[8px] font-black uppercase tracking-wider ${
                      paper.type === 'Sujet' 
                        ? 'bg-blue-100 text-blue-800 dark:bg-blue-950/50 dark:text-blue-300' 
                        : 'bg-green-100 text-green-800 dark:bg-green-950/50 dark:text-green-300'
                    }`}>
                      {paper.subject} • {paper.type}
                    </span>
                    <h3 className="text-xs font-extrabold line-clamp-2 leading-snug">{paper.title}</h3>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="text-[10px] font-bold text-slate-400 flex items-center justify-end gap-1">
                      <Calendar className="w-3 h-3" /> {paper.year}
                    </span>
                    <span className="text-[10px] font-bold text-amber-500 font-mono block mt-0.5">⏱️ {paper.durationHours}h</span>
                  </div>
                </div>

                <div className="flex gap-2 pt-2 border-t border-slate-100 dark:border-slate-800/60">
                  <button
                    onClick={() => setSelectedPdf(paper)}
                    className={`flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-xs font-bold transition hover:scale-[1.01] cursor-pointer ${
                      darkMode ? 'bg-slate-800 hover:bg-slate-700 text-white' : 'bg-slate-100 hover:bg-slate-200 text-slate-800'
                    }`}
                  >
                    <FileText className="w-3.5 h-3.5 text-red-500" /> Consulter le PDF
                  </button>

                  {paper.type === 'Sujet' && (
                    <button
                      onClick={() => handleStartSimulation(paper)}
                      className="flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-xs font-bold text-white bg-green-600 hover:bg-green-700 transition hover:scale-[1.01] cursor-pointer"
                    >
                      <Play className="w-3.5 h-3.5 fill-white" /> Certifier (Simulation)
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>

      </div>
    </div>
  );
}
