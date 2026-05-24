import { useState, useEffect } from 'react';
import { PdfDocument, UserStats, SubjectName, UserAccount } from './types';
import { DEFAULT_PDFS } from './data';
import Lessons from './components/Lessons';
import logoUrl from './assets/images/logo_daxome_educ_1779632456140.png';
import Quiz from './components/Quiz';
import Exams from './components/Exams';
import Assistant from './components/Assistant';
import Profile from './components/Profile';
import Admin from './components/Admin';
import Auth from './components/Auth';
import { Sparkles, BookOpen, User, ShieldCheck, LogOut, GraduationCap } from 'lucide-react';

export default function App() {
  const [currentUser, setCurrentUser] = useState<UserAccount | null>(() => {
    const savedUser = localStorage.getItem('eduk_current_user');
    if (savedUser) {
      try {
        const user = JSON.parse(savedUser) as UserAccount;
        if (user.email === "kpakporethice@gmail.com") {
          user.role = "admin";
          user.userGrade = "Admin";
          localStorage.setItem('eduk_current_user', JSON.stringify(user));
        }
        return user;
      } catch (e) {
        return null;
      }
    }
    return null;
  });

  const [darkMode, setDarkMode] = useState<boolean>(() => {
    return localStorage.getItem('eduk_dark_mode') === 'true';
  });

  useEffect(() => {
    localStorage.setItem('eduk_dark_mode', darkMode ? 'true' : 'false');
  }, [darkMode]);

  const [activeScreen, setActiveScreen] = useState<'home' | 'lessons' | 'quiz' | 'exams' | 'profile' | 'admin' | 'assistant'>('home');

  const containerResponsiveClass = "w-full h-[100dvh] app-container-fit md:max-w-5xl md:rounded-[24px] md:border bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-100 border-transparent md:border-slate-200/80 dark:md:border-slate-800/80 shadow-none md:shadow-2xl relative flex flex-col overflow-hidden transition-all duration-300 safe-top safe-bottom";

  // Load PDFs database
  const [pdfs, setPdfs] = useState<PdfDocument[]>(() => {
    const saved = localStorage.getItem('eduk_app_pdfs');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        return DEFAULT_PDFS;
      }
    }
    return DEFAULT_PDFS;
  });

  // Current session stats, initialized from localStorage if available, or defaults
  const [stats, setStats] = useState<UserStats>(() => {
    const savedUser = localStorage.getItem('eduk_current_user');
    if (savedUser) {
      try {
        const u = JSON.parse(savedUser) as UserAccount;
        if (u.email === "kpakporethice@gmail.com") {
          u.role = "admin";
          u.userGrade = "Admin";
        }
        const rate = u.exercisesDone > 0 
          ? Math.round((u.exercisesPassed / u.exercisesDone) * 100) 
          : 0;
        return {
          exercisesDone: u.exercisesDone,
          exercisesPassed: u.exercisesPassed,
          successRate: rate,
          avatarUrl: u.avatarUrl || '',
          userName: u.userName || 'Utilisateur',
          userGrade: u.userGrade || 'Admin'
        };
      } catch (e) {
        // ignore
      }
    }
    return {
      exercisesDone: 0,
      exercisesPassed: 0,
      successRate: 0,
      avatarUrl: '',
      userName: 'Utilisateur',
      userGrade: 'Terminale'
    };
  });

  // Synchronise les comptes avec le serveur de base de données centralisé
  const triggerServerAccountsSync = async (localAccountsJson?: string) => {
    try {
      const payloadStr = localAccountsJson || localStorage.getItem('eduk_accounts') || '{}';
      const payload = JSON.parse(payloadStr);
      const response = await fetch('/api/db/accounts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (response.ok) {
        const serverMerged = await response.json();
        
        // Robust bidirectional safety: avoid overriding newly created local accounts
        const currentLocalStr = localAccountsJson || localStorage.getItem('eduk_accounts') || '{}';
        let currentLocal = {};
        try {
          currentLocal = JSON.parse(currentLocalStr);
        } catch (e) {}
        
        const finalMerged = { ...currentLocal, ...serverMerged };
        localStorage.setItem('eduk_accounts', JSON.stringify(finalMerged));
        return finalMerged;
      }
    } catch (err) {
      console.error('Erreur lors de la synchronisation des comptes:', err);
    }
    return null;
  };

  const triggerServerPdfsSync = async (localPdfsList?: PdfDocument[]) => {
    try {
      const payload = localPdfsList || pdfs;
      const response = await fetch('/api/db/pdfs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (response.ok) {
        const merged = await response.json();
        localStorage.setItem('eduk_app_pdfs', JSON.stringify(merged));
        setPdfs(merged);
        return merged;
      }
    } catch (err) {
      console.error('Erreur lors de la synchronisation des PDFs:', err);
    }
    return null;
  };

  // Perform startup bidirectional database sync so multi-device/multi-player accounts are shared
  useEffect(() => {
    const runMainSync = async () => {
      // Sync accounts
      await triggerServerAccountsSync();
      // Sync PDFs
      await triggerServerPdfsSync();
    };
    runMainSync();
  }, []);

  // Sync stats back to the user account & localStorage without a ping-pong loop
  useEffect(() => {
    if (currentUser) {
      const isAlwaysAdmin = currentUser.email === "admin@edumax.com" || currentUser.email === "kpakporethice@gmail.com";
      const newRole = (stats.userGrade === "Admin" || isAlwaysAdmin) ? "admin" : "student";
      const updatedUser: UserAccount = {
        ...currentUser,
        userName: stats.userName,
        userGrade: stats.userGrade,
        avatarUrl: stats.avatarUrl,
        exercisesDone: stats.exercisesDone,
        exercisesPassed: stats.exercisesPassed,
        role: newRole
      };

      // Check if actually changed to prevent redundant updates
      if (
        updatedUser.userName !== currentUser.userName ||
        updatedUser.userGrade !== currentUser.userGrade ||
        updatedUser.avatarUrl !== currentUser.avatarUrl ||
        updatedUser.exercisesDone !== currentUser.exercisesDone ||
        updatedUser.exercisesPassed !== currentUser.exercisesPassed ||
        updatedUser.role !== currentUser.role
      ) {
        setCurrentUser(updatedUser);
        localStorage.setItem('eduk_current_user', JSON.stringify(updatedUser));

        // Also update in accounts catalog
        const accountsSaved = localStorage.getItem('eduk_accounts');
        if (accountsSaved) {
          try {
            const accounts = JSON.parse(accountsSaved);
            if (!accounts[updatedUser.email]) {
              accounts[updatedUser.email] = {
                account: updatedUser,
                pass: "pass123" // placeholder pass if new
              };
            } else {
              accounts[updatedUser.email].account = updatedUser;
            }
            const newAccountsJson = JSON.stringify(accounts);
            localStorage.setItem('eduk_accounts', newAccountsJson);
            // Server push sync
            triggerServerAccountsSync(newAccountsJson);
          } catch(e) {
            console.error(e);
          }
        }
      }
    }
  }, [stats]);

  const handleLoginSuccess = async (user: UserAccount, targetAccountsJson?: string) => {
    setCurrentUser(user);
    localStorage.setItem('eduk_current_user', JSON.stringify(user));
    
    // Explicitly update stats on login to avoid any stale defaults
    const rate = user.exercisesDone > 0 
      ? Math.round((user.exercisesPassed / user.exercisesDone) * 100) 
      : 0;
    setStats({
      exercisesDone: user.exercisesDone,
      exercisesPassed: user.exercisesPassed,
      successRate: rate,
      avatarUrl: user.avatarUrl || '',
      userName: user.userName || 'Utilisateur',
      userGrade: user.userGrade || 'Terminale'
    });

    // Sync state on login
    await triggerServerAccountsSync(targetAccountsJson);

    setActiveScreen('home');
  };

  const handleUpdateUser = async (updatedUser: UserAccount) => {
    setCurrentUser(updatedUser);
    localStorage.setItem('eduk_current_user', JSON.stringify(updatedUser));
    
    // Also save to accounts database
    const saved = localStorage.getItem('eduk_accounts');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed[updatedUser.email]) {
          parsed[updatedUser.email].account = updatedUser;
          const updatedJson = JSON.stringify(parsed);
          localStorage.setItem('eduk_accounts', updatedJson);
          // Sync with server
          await triggerServerAccountsSync(updatedJson);
        }
      } catch (e) {
        console.error("Error updates on localStorage", e);
      }
    }
  };

  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem('eduk_current_user');
    setActiveScreen('home');
  };

  // Dynamic count calculation helper for home screen subjects progress 
  const getSubjectCount = (sub: SubjectName): number => {
    return pdfs.filter(item => item.subject === sub).length;
  };

  if (!currentUser) {
    return (
      <div className={`h-[100dvh] min-h-[100dvh] w-full overflow-hidden ${darkMode ? 'bg-slate-900' : 'bg-[#f8fafc]'} flex flex-col justify-center items-center md:p-4 font-sans antialiased`}>
        <div className={containerResponsiveClass}>
          <Auth onLoginSuccess={handleLoginSuccess} />
        </div>
      </div>
    );
  }

  return (
    <div className={`h-[100dvh] min-h-[100dvh] w-full overflow-hidden ${darkMode ? 'bg-slate-900' : 'bg-[#f8fafc]'} flex flex-col justify-center items-center md:p-4 font-sans antialiased transition-colors duration-200`}>
      
      {/* Full-view responsive container */}
      <div className={containerResponsiveClass}>
        
        {activeScreen === 'home' && (
          <div id="screen-home" className="flex flex-col flex-1 h-full overflow-hidden">
            
            {/* Nav Title branding */}
            <div className={`px-5 pt-3.5 pb-3.5 flex items-center justify-between shadow-md transition-colors ${darkMode ? 'bg-slate-900 border-b border-slate-800' : 'bg-benin-green-dark text-white'}`}>
              <div className="flex items-center gap-2.5">
                <img
                  src={logoUrl}
                  alt="MyDAXOME EDUC Logo"
                  className="w-9 h-9 rounded-xl shadow-lg object-cover border-2 border-benin-yellow"
                  referrerPolicy="no-referrer"
                />
                <h1 className="text-lg font-extrabold tracking-tight">MyDAXOME EDUC</h1>
              </div>
              <div className="flex items-center gap-2">
                {currentUser?.role === 'admin' && (
                  <button 
                    onClick={() => setActiveScreen('admin')}
                    className={`text-[10px] font-mono font-bold px-2.5 py-1 rounded-full flex items-center gap-1 border cursor-pointer ${
                      darkMode 
                        ? 'bg-slate-800/80 text-yellow-200 border-slate-700 hover:bg-slate-700' 
                        : 'bg-benin-yellow text-benin-green-dark border-benin-yellow hover:bg-yellow-400'
                    }`}
                    title="Tableau de bord administration"
                  >
                    <ShieldCheck className="w-3.5 h-3.5" /> ADMIN
                  </button>
                )}
                <button
                  onClick={handleLogout}
                  className={`p-1 rounded-lg transition cursor-pointer ${
                    darkMode ? 'text-slate-400 hover:text-white hover:bg-slate-800' : 'text-blue-100 hover:text-white hover:bg-blue-700'
                  }`}
                  title="Se déconnecter"
                  id="action-logout"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            </div>
            {/* National Benin Flag Accent line */}
            <div className="flex h-[4px] w-full shrink-0">
              <div className="bg-benin-green w-[30%]"></div>
              <div className="bg-benin-yellow w-[35%]"></div>
              <div className="bg-benin-red w-[35%]"></div>
            </div>

            {/* Main view widgets */}
            <div className="p-4 flex-1 overflow-y-auto no-scrollbar space-y-4">
              
              {/* Greetings Header widget */}
              <div className="flex justify-between items-center mt-2 mb-4">
                <div className="space-y-0.5">
                  <h2 className={`text-xl font-black ${darkMode ? 'text-white' : 'text-[#1e293b]'}`}>
                    Bonjour {stats.userName} 👋
                  </h2>
                  <span className={`inline-block text-[10px] font-black uppercase tracking-wider px-3 py-0.5 rounded-full ${
                    darkMode ? 'bg-slate-800 text-slate-300 border border-slate-700' : 'bg-blue-100 text-blue-700'
                  }`}>
                    Classe: {stats.userGrade}
                  </span>
                </div>
                
                {/* Dynamically synchronized smart avatar loaded from local storage file upload */}
                <div 
                  id="home-avatar" 
                  onClick={() => setActiveScreen('profile')}
                  className="w-12 h-12 bg-[#2563eb] rounded-full flex items-center justify-center text-white font-black text-lg shadow-sm overflow-hidden bg-cover bg-center cursor-pointer hover:scale-105 transition duration-200"
                  style={stats.avatarUrl ? { backgroundImage: `url(${stats.avatarUrl})` } : undefined}
                >
                  {!stats.avatarUrl && stats.userName.charAt(0).toUpperCase()}
                </div>
              </div>

              {/* Responsive Header Cards Grid Layout */}
              <div id="home-upper-grid" className="grid grid-cols-1 md:grid-cols-12 gap-4 mb-4">
                
                {/* Banner Column */}
                <div className="col-span-1 md:col-span-5 flex flex-col justify-center">
                  <div className={`p-4 rounded-xl flex items-center gap-3 shadow-sm border-l-4 h-full ${
                    darkMode ? 'bg-slate-900 border-slate-600 text-slate-300' : 'bg-blue-50 border-blue-600 text-blue-800'
                  }`}>
                    <span className="text-xl">🎯</span>
                    <p className="text-xs font-semibold leading-relaxed">
                      {stats.exercisesDone === 0 
                        ? "C'est parti ! Évaluez vos connaissances ou révisez vos cours." 
                        : "Excellent travail de révision ! Continuez à progresser dans toutes les matières."}
                    </p>
                  </div>
                </div>

                {/* Scorecard Column */}
                <div className="col-span-1 md:col-span-7">
                  <div className={`rounded-2xl p-4 shadow-sm border space-y-4 bg-white dark:bg-slate-900 h-full ${
                    darkMode ? 'border-slate-800 text-slate-100' : 'border-slate-100 text-slate-800'
                  }`}>
                    <div className="text-xs font-bold flex items-center justify-between">
                      <span className={`flex items-center gap-1 font-extrabold ${darkMode ? 'text-white' : 'text-slate-850'}`}>📊 Votre Progression Globale</span>
                      <span className="text-[10px] text-slate-400 font-mono tracking-widest text-[9px]">LIVE XP</span>
                    </div>
                    <div className="grid grid-cols-3 gap-2 text-center">
                      <div>
                        <p className={`text-xl font-black leading-none ${darkMode ? 'text-blue-400' : 'text-blue-600'}`}>{stats.exercisesDone}</p>
                        <p className="text-[9px] text-slate-400 font-bold mt-1 uppercase">Ex. faits</p>
                      </div>
                      <div>
                        <p className={`text-xl font-black leading-none ${darkMode ? 'text-green-400' : 'text-green-600'}`}>{stats.exercisesPassed}</p>
                        <p className="text-[9px] text-slate-400 font-bold mt-1 uppercase">Réussis</p>
                      </div>
                      <div>
                        <p className={`text-xl font-black leading-none ${darkMode ? 'text-orange-400' : 'text-orange-600'}`}>{stats.successRate}%</p>
                        <p className="text-[9px] text-slate-400 font-bold mt-1 uppercase">Succès</p>
                      </div>
                    </div>

                    {/* Progress bar container */}
                    <div className={`w-full h-2 rounded-full overflow-hidden border ${
                      darkMode ? 'bg-slate-800 border-slate-700/50' : 'bg-slate-100 border-slate-200/50'
                    }`}>
                      <div 
                        className="bg-blue-600 h-full transition-all duration-500" 
                        style={{ width: `${stats.successRate}%` }}
                      ></div>
                    </div>
                  </div>
                </div>

              </div>

              {/* Subject status cards layout matching specifications */}
              <div className="space-y-2 mb-4">
                <div className={`text-xs font-bold flex items-center gap-1 ${darkMode ? 'text-slate-300' : 'text-slate-800'}`}>
                  📚 <span className="font-extrabold uppercase text-[10px] tracking-wider text-slate-500">Progression par matière</span>
                </div>
                
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2">
                  <div className={`border rounded-xl p-3 text-center flex flex-col items-center justify-between min-h-[95px] shadow-sm bg-white ${
                    darkMode ? 'bg-slate-900 border-slate-800 text-white' : 'bg-white border-slate-100'
                  }`}>
                    <span className="text-xl">📐</span>
                    <p className={`text-[10px] font-black truncate w-full ${darkMode ? 'text-slate-200' : 'text-slate-700'}`}>Maths</p>
                    <span className="text-[9px] text-slate-400 font-bold">
                      {getSubjectCount('Mathématiques')} cours
                    </span>
                  </div>
                  <div className={`border rounded-xl p-3 text-center flex flex-col items-center justify-between min-h-[95px] shadow-sm bg-white ${
                    darkMode ? 'bg-slate-900 border-slate-800 text-white' : 'bg-white border-slate-100'
                  }`}>
                    <span className="text-xl">🧬</span>
                    <p className={`text-[10px] font-black truncate w-full ${darkMode ? 'text-slate-200' : 'text-slate-700'}`}>SVT</p>
                    <span className="text-[9px] text-slate-400 font-bold">
                      {getSubjectCount('SVT')} cours
                    </span>
                  </div>
                  <div className={`border rounded-xl p-3 text-center flex flex-col items-center justify-between min-h-[95px] shadow-sm bg-white ${
                    darkMode ? 'bg-slate-900 border-slate-800 text-white' : 'bg-white border-slate-100'
                  }`}>
                    <span className="text-xl">🧪</span>
                    <p className={`text-[10px] font-black truncate w-full ${darkMode ? 'text-slate-200' : 'text-slate-700'}`}>PCT</p>
                    <span className="text-[9px] text-slate-400 font-bold">
                      {getSubjectCount('PCT')} cours
                    </span>
                  </div>
                  <div className={`border rounded-xl p-3 text-center flex flex-col items-center justify-between min-h-[95px] shadow-sm bg-white ${
                    darkMode ? 'bg-slate-900 border-slate-800 text-white' : 'bg-white border-slate-100'
                  }`}>
                    <span className="text-xl">🌍</span>
                    <p className={`text-[10px] font-black truncate w-full ${darkMode ? 'text-slate-200' : 'text-slate-700'}`}>Hist-Géo</p>
                    <span className="text-[9px] text-slate-400 font-bold">
                      {getSubjectCount('Histoire-Géo')} cours
                    </span>
                  </div>
                  <div className={`border rounded-xl p-3 text-center flex flex-col items-center justify-between min-h-[95px] shadow-sm bg-white ${
                    darkMode ? 'bg-slate-900 border-slate-800 text-white' : 'bg-white border-slate-100'
                  }`}>
                    <span className="text-xl">📊</span>
                    <p className={`text-[10px] font-black truncate w-full ${darkMode ? 'text-slate-200' : 'text-slate-700'}`}>Économie</p>
                    <span className="text-[9px] text-slate-400 font-bold">
                      {getSubjectCount('Économie')} cours
                    </span>
                  </div>
                </div>
              </div>

              {/* Main functional tiles matrix navigation */}
              <div className="space-y-2">
                <div className={`text-xs font-bold flex items-center gap-1 ${darkMode ? 'text-slate-300' : 'text-slate-800'}`}>
                  🚀 <span className="font-extrabold uppercase text-[10px] tracking-wider text-slate-500">Accès rapides</span>
                </div>
                
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3 pb-8">
                  <button 
                    onClick={() => setActiveScreen('lessons')} 
                    className="bg-benin-green text-white p-4 rounded-2xl text-left shadow-md flex flex-col justify-between h-28 cursor-pointer hover:bg-benin-green-dark border-r-4 border-benin-yellow hover:scale-[1.02] transition duration-200 w-full"
                  >
                    <BookOpen className="w-5 h-5 text-yellow-100" />
                    <div>
                      <p className="font-extrabold text-xs">Cours</p>
                      <p className="text-[9px] text-yellow-1050 text-white/90 font-semibold leading-tight">Réviser la théorie</p>
                    </div>
                  </button>

                  <button 
                    onClick={() => setActiveScreen('quiz')} 
                    className="bg-benin-green-dark text-white p-4 rounded-2xl text-left shadow-md flex flex-col justify-between h-28 cursor-pointer hover:opacity-90 border-r-4 border-benin-red hover:scale-[1.02] transition duration-200 w-full"
                  >
                    <span className="text-xl">✍️</span>
                    <div>
                      <p className="font-extrabold text-xs">Exercices</p>
                      <p className="text-[9px] text-white/90 font-semibold leading-tight">S'entraîner et tester</p>
                    </div>
                  </button>

                  <button 
                    onClick={() => setActiveScreen('exams')} 
                    className="bg-benin-red text-white p-4 rounded-2xl text-left shadow-md flex flex-col justify-between h-28 cursor-pointer hover:bg-red-700 border-r-4 border-benin-yellow hover:scale-[1.02] transition duration-200 w-full"
                  >
                    <GraduationCap className="w-5 h-5 text-yellow-100" />
                    <div>
                      <p className="font-extrabold text-xs">Épreuves</p>
                      <p className="text-[9px] text-white/90 font-semibold leading-tight">Sujets & Simulations</p>
                    </div>
                  </button>

                  <button 
                    onClick={() => setActiveScreen('assistant')} 
                    className="bg-benin-yellow text-slate-900 p-4 rounded-2xl text-left shadow-md flex flex-col justify-between h-28 cursor-pointer hover:bg-yellow-400 border-r-4 border-benin-red hover:scale-[1.02] transition duration-200 w-full"
                  >
                    <Sparkles className="w-5 h-5 text-benin-green-dark" />
                    <div>
                      <p className="font-extrabold text-xs">Tuteur IA</p>
                      <p className="text-[9px] text-slate-800 font-semibold leading-tight font-sans">Soutien instantané</p>
                    </div>
                  </button>

                  <button 
                    onClick={() => setActiveScreen('profile')} 
                    className="bg-slate-800 text-white p-4 rounded-2xl text-left shadow-md flex flex-col justify-between h-28 cursor-pointer hover:bg-slate-700 border-r-4 border-benin-green hover:scale-[1.02] transition duration-200 w-full cols-span-2 sm:col-span-1"
                  >
                    <User className="w-5 h-5 text-benin-yellow" />
                    <div>
                      <p className="font-extrabold text-xs">Mon Profil</p>
                      <p className="text-[9px] text-slate-300 font-semibold leading-tight">Gérer mes stats</p>
                    </div>
                  </button>
                </div>
              </div>

              {/* Copyright Stark-Corp */}
              <div id="home-copyright" className={`mt-8 pt-4 border-t text-center text-[10px] font-medium tracking-wide ${darkMode ? 'border-slate-800/60 text-slate-500' : 'border-slate-100 text-slate-400'}`}>
                © 2024 - 2026 Stark-Corp. Tous droits réservés.
              </div>

            </div>
          </div>
        )}

        {/* Modular Views with consistent back controls */}
        {activeScreen === 'lessons' && (
          <Lessons 
            pdfs={pdfs}
            onBack={() => setActiveScreen('home')}
            darkMode={darkMode}
          />
        )}

        {activeScreen === 'quiz' && (
          <Quiz 
            stats={stats}
            setStats={setStats}
            onBack={() => setActiveScreen('home')}
            darkMode={darkMode}
          />
        )}

        {activeScreen === 'exams' && (
          <Exams 
            stats={stats}
            setStats={setStats}
            onBack={() => setActiveScreen('home')}
            darkMode={darkMode}
          />
        )}

        {activeScreen === 'assistant' && (
          <Assistant 
            onBack={() => setActiveScreen('home')}
            stats={stats}
            darkMode={darkMode}
          />
        )}

        {activeScreen === 'profile' && (
          <Profile 
            stats={stats}
            setStats={setStats}
            onBack={() => setActiveScreen('home')}
            onOpenAdmin={() => setActiveScreen('admin')}
            darkMode={darkMode}
            onToggleDarkMode={() => setDarkMode(!darkMode)}
            isAdmin={currentUser?.role === 'admin'}
            currentUser={currentUser!}
            onUpdateUser={handleUpdateUser}
          />
        )}

        {activeScreen === 'admin' && (
          currentUser?.role === 'admin' ? (
            <Admin 
              pdfs={pdfs}
              setPdfs={setPdfs}
              onBack={() => setActiveScreen('home')}
              darkMode={darkMode}
            />
          ) : (
            <div className={`p-8 text-center flex-1 flex flex-col items-center justify-center space-y-4 ${darkMode ? 'bg-slate-950 text-slate-100' : 'bg-[#f1f5f9] text-slate-800'}`}>
              <div className="w-16 h-16 bg-red-100 dark:bg-red-950/40 text-red-500 rounded-full flex items-center justify-center text-2xl">⚠️</div>
              <h2 className="font-extrabold text-[#1e293b] dark:text-white text-base">Accès réservé aux administrateurs</h2>
              <p className="text-xs text-slate-500 max-w-[280px] mx-auto">
                Désolé, votre compte actuel ne possède pas les permissions nécessaires pour accéder au portail d'administration de MyDAXOME EDUC.
              </p>
              <button 
                onClick={() => setActiveScreen('home')} 
                className="bg-blue-600 text-white rounded-xl px-5 py-2 text-xs font-bold cursor-pointer hover:bg-blue-700 transition"
              >
                Retour à la page d'accueil
              </button>
            </div>
          )
        )}

      </div>
    </div>
  );
}
