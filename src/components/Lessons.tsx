import { useState } from 'react';
import { PdfDocument, SubjectName } from '../types';
import { ArrowLeft, FileText } from 'lucide-react';

interface LessonsProps {
  pdfs: PdfDocument[];
  onBack: () => void;
  darkMode?: boolean;
}

export default function Lessons({ pdfs, onBack, darkMode }: LessonsProps) {
  const [currentView, setCurrentView] = useState<'subjects' | 'list' | 'pdf'>('subjects');
  const [selectedSubject, setSelectedSubject] = useState<SubjectName | null>(null);
  const [selectedPdf, setSelectedPdf] = useState<PdfDocument | null>(null);

  const handleSubjectSelect = (subj: SubjectName) => {
    setSelectedSubject(subj);
    setCurrentView('list');
  };

  const handleOpenPdf = (pdf: PdfDocument) => {
    setSelectedPdf(pdf);
    setCurrentView('pdf');
  };

  const getFilteredPdfs = () => {
    if (!selectedSubject) return [];
    return pdfs.filter(p => p.subject === selectedSubject);
  };

  if (currentView === 'pdf' && selectedPdf) {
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
            onClick={() => {
              setSelectedPdf(null);
              setCurrentView('list');
            }} 
            className="bg-red-600 hover:bg-red-700 text-white px-3 py-1 rounded-lg text-xs font-bold transition cursor-pointer"
          >
            Fermer
          </button>
        </div>
        <div className="flex-1 bg-slate-700 relative">
          <iframe 
            id="pdf-view-frame" 
            src={selectedPdf.pdfStream} 
            className="w-full h-full border-0 bg-slate-800"
            title={selectedPdf.title}
          ></iframe>
        </div>
      </div>
    );
  }

  if (currentView === 'list' && selectedSubject) {
    const list = getFilteredPdfs();

    return (
      <div className={`flex flex-col h-full transition-colors duration-200 ${darkMode ? 'bg-slate-950 text-slate-100' : 'bg-[#f8fafc] text-slate-850'}`}>
        <div className={`px-4 py-4 flex items-center gap-3 shadow-md transition-colors ${
          darkMode ? 'bg-slate-900 border-b border-slate-800 text-white' : 'bg-[#1e4ed8] text-white'
        }`}>
          <button 
            onClick={() => {
              setSelectedSubject(null);
              setCurrentView('subjects');
            }} 
            className="text-lg p-1 hover:bg-white/10 rounded-lg transition-all cursor-pointer"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 id="browser-subject-title" className="text-sm font-bold">
            Cours : {selectedSubject}
          </h1>
        </div>

        <div className="p-4 space-y-3 overflow-y-auto no-scrollbar flex-1">
          {list.length === 0 ? (
            <div className="text-center py-16 space-y-3 flex flex-col items-center justify-center">
              <span className="text-4xl text-slate-500">📭</span>
              <p className="text-xs font-bold text-slate-400 max-w-[190px] leading-relaxed">
                Aucun cours disponible en PDF pour le moment pour cette matière.
              </p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {list.map(doc => (
                <div 
                  key={doc.id} 
                  className={`p-4 rounded-xl border shadow-sm flex items-center justify-between transition-colors ${
                    darkMode ? 'bg-slate-900 border-slate-800 text-slate-100' : 'bg-white border-slate-100 text-slate-800'
                  }`}
                >
                  <div className="space-y-0.5 max-w-[240px]">
                    <p className={`text-xs font-bold truncate ${darkMode ? 'text-white' : 'text-slate-800'}`}>{doc.title}</p>
                    <span className="text-[10px] text-slate-400 font-medium flex items-center gap-1">
                      <FileText className="w-3 h-3 text-red-500" /> Document PDF
                    </span>
                  </div>
                  <button 
                    onClick={() => handleOpenPdf(doc)} 
                    className="bg-blue-600 text-white text-xs font-bold px-4 py-2 rounded-xl shadow-sm hover:bg-blue-700 transition-all cursor-pointer"
                  >
                    👁️ Lire
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className={`flex flex-col h-full transition-colors duration-200 ${darkMode ? 'bg-slate-950 text-slate-105 text-slate-100' : 'bg-[#f8fafc] text-slate-800'}`}>
      <div className={`px-4 py-4 flex items-center gap-3 shadow-md transition-colors ${
        darkMode ? 'bg-slate-900 border-b border-slate-800 text-white' : 'bg-[#1e4ed8] text-white'
      }`}>
        <button 
          onClick={onBack} 
          className="text-lg p-1 hover:bg-white/10 rounded-lg transition-all cursor-pointer"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="text-base font-bold">Sélectionner une matière</h1>
      </div>

      <div className="p-4 space-y-3 overflow-y-auto no-scrollbar flex-1">
         {[
          { key: 'Mathématiques', title: '📐 Mathématiques' },
          { key: 'SVT', title: '🧬 SVT' },
          { key: 'PCT', title: '🧪 PCT' },
          { key: 'Histoire-Géo', title: '🌍 Histoire-Géographie' },
          { key: 'Économie', title: '💼 Économie (SES)' },
        ].map((subject) => (
          <button 
            key={subject.key}
            onClick={() => handleSubjectSelect(subject.key as SubjectName)} 
            className={`w-full border p-4 rounded-xl flex items-center justify-between shadow-sm font-bold text-sm transition text-left duration-200 ${
              darkMode 
                ? 'bg-slate-900 hover:bg-slate-800 border-slate-800 text-slate-100 shadow-slate-900/10' 
                : 'bg-white hover:bg-slate-50 border-slate-100 text-slate-800'
            }`}
          >
            <span className="flex items-center gap-2">{subject.title}</span>
            <span className="text-slate-400">→</span>
          </button>
        ))}
      </div>
    </div>
  );
}
