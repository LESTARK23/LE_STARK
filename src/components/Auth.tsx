import React, { useState, useEffect } from 'react';
import { UserStats, UserAccount } from '../types';
import { Mail, Lock, User, GraduationCap, ArrowRight, ArrowLeft, KeyRound, CheckCircle2, Fingerprint, ShieldAlert } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import logoUrl from '../assets/images/logo_daxome_educ_1779632456140.png';

interface AuthProps {
  onLoginSuccess: (user: UserAccount, syncAccountsJson?: string) => void;
}

export default function Auth({ onLoginSuccess }: AuthProps) {
  const [mode, setMode] = useState<'login' | 'signup' | 'forgot'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [userName, setUserName] = useState('');
  const [userGrade, setUserGrade] = useState('Terminale');
  const [userRole, setUserRole] = useState<'student' | 'admin'>('student');
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // States for Quick Login Config
  const [saveSessionForQuickLogin, setSaveSessionForQuickLogin] = useState<boolean>(true);
  const [quickLoginAccounts, setQuickLoginAccounts] = useState<any[]>(() => {
    const saved = localStorage.getItem('eduk_quick_logins');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        return [];
      }
    }
    return [];
  });
  const [isQuickConnecting, setIsQuickConnecting] = useState<string | null>(null);

  const handleRegisterQuickLogin = (account: UserAccount) => {
    if (saveSessionForQuickLogin) {
      const saved = localStorage.getItem('eduk_quick_logins');
      let quickList: any[] = [];
      if (saved) {
        try {
          quickList = JSON.parse(saved);
        } catch (e) {}
      }
      quickList = quickList.filter((x: any) => x.email !== account.email);
      quickList.unshift({
        email: account.email,
        userName: account.userName,
        avatarUrl: account.avatarUrl,
        userGrade: account.userGrade,
        role: account.role
      });
      const sliced = quickList.slice(0, 4);
      setQuickLoginAccounts(sliced);
      localStorage.setItem('eduk_quick_logins', JSON.stringify(sliced));
    }
  };

  const handleDeleteQuickLogin = (e: React.MouseEvent, emailToDelete: string) => {
    e.stopPropagation(); // Avoid triggering login
    const updated = quickLoginAccounts.filter(acc => acc.email !== emailToDelete);
    setQuickLoginAccounts(updated);
    localStorage.setItem('eduk_quick_logins', JSON.stringify(updated));
  };

  const handleQuickLoginClick = (acc: any) => {
    setError(null);
    setSuccess(null);
    setIsQuickConnecting(acc.email);

    setTimeout(() => {
      const accounts = getAccounts();
      const userRecord = accounts[acc.email.toLowerCase().trim()];
      if (userRecord) {
        if (userRecord.account.twoFactorEnabled) {
          const code = Math.floor(100000 + Math.random() * 900000).toString();
          setTwoFactorCode(code);
          setTwoFactorAccount(userRecord.account);
          setIsTwoFactorStep(true);
          setEnteredTwoFactorCode('');
          setError(null);
          setSuccess('Double facteur actif : Saisissez le code de sécurité temporaire.');
          setIsQuickConnecting(null);
          return;
        }
        onLoginSuccess(userRecord.account, JSON.stringify(accounts));
      } else {
        setError("Ce compte est introuvable dans la base locale.");
        setIsQuickConnecting(null);
      }
    }, 800);
  };

  // Forgot password flow states
  const [forgotStep, setForgotStep] = useState<1 | 2>(1);
  const [generatedCode, setGeneratedCode] = useState('');
  const [enteredCode, setEnteredCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');

  // 2FA login states
  const [isTwoFactorStep, setIsTwoFactorStep] = useState(false);
  const [twoFactorAccount, setTwoFactorAccount] = useState<UserAccount | null>(null);
  const [twoFactorCode, setTwoFactorCode] = useState('');
  const [enteredTwoFactorCode, setEnteredTwoFactorCode] = useState('');

  // Biometric login states
  const [showBiometricScreen, setShowBiometricScreen] = useState(false);
  const [biometricAccounts, setBiometricAccounts] = useState<UserAccount[]>([]);
  const [selectedBioAccount, setSelectedBioAccount] = useState<UserAccount | null>(null);
  const [biometricScanProgress, setBiometricScanProgress] = useState(0);
  const [biometricScanStatus, setBiometricScanStatus] = useState<'idle' | 'scanning' | 'success' | 'failed'>('idle');

  const [hasBiometricAccounts, setHasBiometricAccounts] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem('eduk_accounts');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        const list = Object.values(parsed).map((entry: any) => entry.account) as UserAccount[];
        const filtered = list.filter(acc => acc.biometricsEnabled);
        setHasBiometricAccounts(filtered.length > 0);
      } catch (e) {
        // ignore
      }
    }
  }, []);

  useEffect(() => {
    let interval: any;
    if (showBiometricScreen && selectedBioAccount && biometricScanStatus === 'idle') {
      setBiometricScanProgress(0);
      setBiometricScanStatus('scanning');
      
      const stepTime = 15; // ms
      interval = setInterval(() => {
        setBiometricScanProgress(prev => {
          if (prev >= 100) {
            clearInterval(interval);
            setBiometricScanStatus('success');
            // Complete login after a brief sweet gap
            setTimeout(() => {
              if (selectedBioAccount.twoFactorEnabled) {
                const code = Math.floor(100000 + Math.random() * 900000).toString();
                setTwoFactorCode(code);
                setTwoFactorAccount(selectedBioAccount);
                setIsTwoFactorStep(true);
                setShowBiometricScreen(false);
                setBiometricScanStatus('idle');
              } else {
                onLoginSuccess(selectedBioAccount, localStorage.getItem('eduk_accounts') || undefined);
              }
            }, 1000);
            return 100;
          }
          return prev + 2;
        });
      }, stepTime);
    }
    return () => clearInterval(interval);
  }, [showBiometricScreen, selectedBioAccount, biometricScanStatus]);

  const handleTriggerBiometricLogin = () => {
    setError(null);
    setSuccess(null);
    const saved = localStorage.getItem('eduk_accounts');
    if (!saved) {
      setError("Aucun profil n'est mémorisé sur cet appareil.");
      return;
    }
    try {
      const parsed = JSON.parse(saved);
      const list = Object.values(parsed).map((entry: any) => entry.account) as UserAccount[];
      const filtered = list.filter(acc => acc.biometricsEnabled);
      if (filtered.length === 0) {
        setError("Aucun profil n'a activé la biométrie. Connectez-vous d'abord et activez-la dans 'Mon Profil' !");
        return;
      }
      
      setBiometricAccounts(filtered);
      if (filtered.length === 1) {
        setSelectedBioAccount(filtered[0]);
      } else {
        setSelectedBioAccount(null); // Let them choose
      }
      setShowBiometricScreen(true);
      setBiometricScanProgress(0);
      setBiometricScanStatus('idle');
    } catch (e) {
      setError("Erreur de décryptage des informations de session.");
    }
  };

  const handleVerifyTwoFactor = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!enteredTwoFactorCode) {
      setError('Veuillez saisir le code à 6 chiffres.');
      return;
    }
    if (enteredTwoFactorCode === twoFactorCode) {
      if (twoFactorAccount) {
        onLoginSuccess(twoFactorAccount, localStorage.getItem('eduk_accounts') || undefined);
      }
    } else {
      setError('Code de validation 2FA incorrect. Veuillez réessayer.');
    }
  };

  // Default initial avatar values
  const AVATARS = [
    'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80',
  ];
  const [selectedAvatar, setSelectedAvatar] = useState(AVATARS[0]);

  const getAccounts = (): Record<string, { account: UserAccount; pass: string }> => {
    const saved = localStorage.getItem('eduk_accounts');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        // Ensure pre-existing accounts are updated to have a default student role if missing
        Object.keys(parsed).forEach(k => {
          if (parsed[k] && parsed[k].account) {
            if (!parsed[k].account.role) {
              parsed[k].account.role = k.includes('admin') ? 'admin' : 'student';
            }
          }
        });
        // Force the email of the user to be admin with Admin level and full privileges
        if (parsed["kpakporethice@gmail.com"] && parsed["kpakporethice@gmail.com"].account) {
          parsed["kpakporethice@gmail.com"].account.role = "admin";
          parsed["kpakporethice@gmail.com"].account.userGrade = "Admin";
        }
        return parsed;
      } catch (e) {
        console.error("Error parsing accounts:", e);
      }
    }
    
    // Default mock accounts so there are preloaded records for simple testing
    const testEmail = "kpakporethice@gmail.com";
    const adminEmail = "admin@edumax.com";
    const student1Email = "sophie@edumax.com";
    const student2Email = "moussa@edumax.com";
    
    const initialAccounts: Record<string, { account: UserAccount; pass: string }> = {
      [testEmail]: {
        account: {
          email: testEmail,
          userName: "Réthice",
          userGrade: "Admin",
          avatarUrl: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80",
          exercisesDone: 114,
          exercisesPassed: 111,
          role: "admin"
        },
        pass: "réthice2026"
      },
      [adminEmail]: {
        account: {
          email: adminEmail,
          userName: "Administrateur",
          userGrade: "Terminale",
          avatarUrl: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&auto=format&fit=crop&q=80",
          exercisesDone: 0,
          exercisesPassed: 0,
          role: "admin"
        },
        pass: "réthice2026"
      },
      [student1Email]: {
        account: {
          email: student1Email,
          userName: "Sophie",
          userGrade: "1ère",
          avatarUrl: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
          exercisesDone: 8,
          exercisesPassed: 7,
          role: "student"
        },
        pass: "sophie2026"
      },
      [student2Email]: {
        account: {
          email: student2Email,
          userName: "Moussa",
          userGrade: "2nde",
          avatarUrl: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80",
          exercisesDone: 15,
          exercisesPassed: 9,
          role: "student"
        },
        pass: "moussa2026"
      }
    };
    localStorage.setItem('eduk_accounts', JSON.stringify(initialAccounts));
    return initialAccounts;
  };

  const saveAccounts = (accounts: Record<string, { account: UserAccount; pass: string }>) => {
    localStorage.setItem('eduk_accounts', JSON.stringify(accounts));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    const accounts = getAccounts();
    const emailKey = email.toLowerCase().trim();

    if (mode === 'login') {
      if (!email || !password) {
        setError('Veuillez remplir tous les champs.');
        return;
      }
      
      const userRecord = accounts[emailKey];
      if (!userRecord || userRecord.pass !== password) {
        setError('Adresse email ou mot de passe incorrect.');
        return;
      }

      if (userRecord.account.twoFactorEnabled) {
        const code = Math.floor(100000 + Math.random() * 900000).toString();
        setTwoFactorCode(code);
        setTwoFactorAccount(userRecord.account);
        setIsTwoFactorStep(true);
        setEnteredTwoFactorCode('');
        setError(null);
        setSuccess('Double facteur actif : Saisissez le code de sécurité temporaire.');
        return;
      }
      handleRegisterQuickLogin(userRecord.account);
      onLoginSuccess(userRecord.account, JSON.stringify(accounts));
    } else if (mode === 'signup') {
      if (!email || !password || !userName) {
        setError("Veuillez remplir tous les champs d'inscription.");
        return;
      }

      if (accounts[emailKey]) {
        setError('Cet email est déjà associé à un compte.');
        return;
      }

      const newAccount: UserAccount = {
        email: emailKey,
        userName: userName.trim(),
        userGrade,
        avatarUrl: selectedAvatar,
        exercisesDone: 0,
        exercisesPassed: 0,
        role: 'student',
      };

      accounts[emailKey] = {
        account: newAccount,
        pass: password,
      };

      saveAccounts(accounts);
      handleRegisterQuickLogin(newAccount);
      onLoginSuccess(newAccount, JSON.stringify(accounts));
    } else if (mode === 'forgot') {
      if (forgotStep === 1) {
        if (!email) {
          setError('Veuillez entrer votre adresse email.');
          return;
        }
        
        const userRecord = accounts[emailKey];
        if (!userRecord) {
          setError('Aucun compte trouvé avec cette adresse email.');
          return;
        }

        // Generate simple 6-digit numeric verification code
        const code = Math.floor(100000 + Math.random() * 900000).toString();
        setGeneratedCode(code);
        setForgotStep(2);
        setSuccess('Un code de sécurité temporaire vous a été attribué ci-dessous.');
      } else {
        if (!enteredCode || !newPassword || !confirmNewPassword) {
          setError('Veuillez renseigner tous les champs obligatoires.');
          return;
        }

        if (enteredCode !== generatedCode) {
          setError('Le code de sécurité entré est invalide.');
          return;
        }

        if (newPassword.length < 5) {
          setError('Le mot de passe doit faire au moins 5 caractères.');
          return;
        }

        if (newPassword !== confirmNewPassword) {
          setError('Les deux mots de passe saisis sont différents.');
          return;
        }

        // Apply new password to simulation account catalog
        if (accounts[emailKey]) {
          accounts[emailKey].pass = newPassword;
          saveAccounts(accounts);
          
          setSuccess('Votre mot de passe a été modifié avec succès ! Connectez-vous.');
          // Reset states to prepare for login
          setEmail(emailKey); // retain email for lazy typing
          setPassword('');
          setNewPassword('');
          setConfirmNewPassword('');
          setEnteredCode('');
          setForgotStep(1);
          setMode('login');
        } else {
          setError('Erreur inattendue : Compte introuvable lors de l\'enregistrement.');
        }
      }
    }
  };

  if (isTwoFactorStep) {
    return (
      <div className="flex flex-col flex-1 justify-center px-6 py-8 bg-white" id="mfa-container">
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-benin-green text-white text-2xl font-bold mb-3 shadow-lg border-2 border-benin-yellow">
            🔐
          </div>
          <h2 className="text-xl font-extrabold text-slate-800 tracking-tight">Double-Facteur de MyDAXOME EDUC</h2>
          <p className="mt-1 text-[11px] text-slate-500 max-w-[280px] mx-auto">
            Votre compte est protégé. Saisissez le code d'authentification requis.
          </p>
        </div>

        <div className="bg-slate-50 py-5 px-5 shadow-sm border border-slate-200/60 rounded-2xl max-w-sm mx-auto w-full">
          {/* Simulated SMS/Mail inbox box directly in UI containing code to keep it robust and testable */}
          <div className="bg-purple-50 border border-purple-100 p-3 rounded-xl mb-4 text-slate-700 space-y-1 text-center">
            <span className="text-[10px] font-black text-purple-700 uppercase tracking-widest block mb-0.5">💬 Simulateur d'Email / SMS</span>
            <p className="text-[11px] leading-relaxed">
              Pour des raisons de simulation en bac à sable, le code de sécurité temporaire généré est :
            </p>
            <div className="flex justify-center gap-1.5 mt-1.5">
              {twoFactorCode.split('').map((char, idx) => (
                <span key={idx} className="bg-white border text-purple-600 font-extrabold text-sm px-2 py-0.5 rounded shadow-sm font-mono tracking-wider">
                  {char}
                </span>
              ))}
            </div>
            <button
              type="button"
              onClick={() => alert(`Code de vérification (2FA) : ${twoFactorCode}`)}
              className="text-[10px] text-purple-600 font-bold hover:underline mt-1.5 block w-full text-center cursor-pointer"
            >
              Cliquer pour copier le code
            </button>
          </div>

          <form onSubmit={handleVerifyTwoFactor} className="space-y-4">
            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5 text-center">
                Saisir le Code de validation
              </label>
              <input
                type="text"
                maxLength={6}
                value={enteredTwoFactorCode}
                onChange={(e) => setEnteredTwoFactorCode(e.target.value.replace(/\D/g, ''))}
                placeholder="Ex: 123456"
                className="block w-full py-2 px-3 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-600 focus:border-purple-600 text-center text-lg font-black font-mono tracking-widest bg-white text-slate-800"
                required
                id="two-factor-input"
              />
            </div>

            {error && (
              <p className="text-xs text-red-600 font-bold bg-red-50 p-2.5 rounded-lg border border-red-150 text-center">
                ⚠️ {error}
              </p>
            )}

            <button
              type="submit"
              className="w-full bg-[#1e4ed8] hover:bg-blue-700 text-white py-2.5 px-4 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer shadow-sm shadow-blue-500/10"
              id="two-factor-submit-btn"
            >
              <span>Vérifier et se connecter</span>
              <ArrowRight className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={() => {
                setIsTwoFactorStep(false);
                setTwoFactorAccount(null);
                setTwoFactorCode('');
                setEnteredTwoFactorCode('');
                setError(null);
                setSuccess(null);
              }}
              className="w-full text-slate-400 hover:text-slate-600 py-1.5 text-xs text-center border border-slate-200 rounded-xl hover:bg-slate-50 transition font-bold"
            >
              Annuler
            </button>
          </form>
        </div>
      </div>
    );
  }

  if (showBiometricScreen) {
    return (
      <div className="flex flex-col flex-1 justify-center px-6 py-8 bg-white" id="biometrics-modal">
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-blue-600 text-white text-2xl font-bold mb-3 shadow-lg">
            🧬
          </div>
          <h2 className="text-xl font-extrabold text-slate-800 tracking-tight">Vaporisation Biométrique</h2>
          <p className="mt-1 text-[11px] text-slate-500 max-w-[280px] mx-auto">
            Identifiez-vous instantanément grâce à votre empreinte digitale sécurisée virtuelle.
          </p>
        </div>

        {/* Profile choice if there are multiple biometric accounts */}
        {!selectedBioAccount ? (
          <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 mt-2 space-y-3 w-full max-w-sm mx-auto">
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider text-center font-black">Choisir un profil biométrique</p>
            <div className="grid grid-cols-2 gap-2">
              {biometricAccounts.map((acc, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setSelectedBioAccount(acc)}
                  className="bg-white border hover:bg-blue-50/50 p-2.5 rounded-xl text-center flex flex-col items-center gap-1.5 transition shadow-sm cursor-pointer"
                >
                  <div 
                    className="w-9 h-9 bg-blue-600 rounded-full bg-cover bg-center"
                    style={{ backgroundImage: `url(${acc.avatarUrl})` }}
                  />
                  <div>
                    <p className="text-xs font-black truncate max-w-[100px] text-slate-800">{acc.userName}</p>
                    <p className="text-[8px] text-blue-600 uppercase font-bold">{acc.role === 'admin' ? '🔑 Admin' : acc.userGrade}</p>
                  </div>
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => setShowBiometricScreen(false)}
              className="text-xs text-slate-400 font-bold text-center w-full hover:underline block pt-2 border-t"
            >
              Retour à la saisie de mot de passe
            </button>
          </div>
        ) : (
          /* Active Scan Animation */
          <div className="bg-slate-50 p-6 rounded-2xl border border-slate-200/80 max-w-sm mx-auto w-full flex flex-col items-center">
            
            <div className="relative flex items-center justify-center my-6">
              {/* Outer pulsing ring */}
              <div className={`absolute w-32 h-32 rounded-full border-2 ${biometricScanStatus === 'success' ? 'border-green-500 bg-green-500/5 animate-pulse' : 'border-blue-500 bg-blue-500/5 animate-ping'}`} />
              
              {/* Middle scanning frame */}
              <div className={`w-24 h-24 rounded-full border-4 flex items-center justify-center shadow-lg relative bg-white ${biometricScanStatus === 'success' ? 'border-green-500' : 'border-blue-600'}`}>
                {biometricScanStatus === 'success' ? (
                  <motion.span 
                    initial={{ scale: 0.5 }}
                    animate={{ scale: 1.1 }}
                    className="text-3xl text-green-500 font-bold"
                  >
                    ✓
                  </motion.span>
                ) : (
                  <Fingerprint className="w-12 h-12 text-blue-600 animate-pulse" />
                )}
                
                {/* Horizontal scan lazer beam */}
                {biometricScanStatus === 'scanning' && (
                  <div className="absolute left-0 right-0 h-1 bg-blue-500 animate-[bounce_2s_infinite] shadow-md shadow-blue-400" />
                )}
              </div>
            </div>

            <div className="text-center space-y-1 mb-4 w-full">
              <span className={`text-[10px] font-bold uppercase py-0.5 px-3 rounded-full ${
                biometricScanStatus === 'success' ? 'bg-green-100 text-green-700' : 'bg-blue-100 text-blue-600'
              }`}>
                {biometricScanStatus === 'scanning' ? `Numérisation... ${biometricScanProgress}%` : 'Validation réussie'}
              </span>
              <p className="text-xs font-extrabold text-slate-700 pt-1">
                {biometricScanStatus === 'scanning' ? 'Pression digitale virtuelle détectée' : `Bonjour, ${selectedBioAccount.userName} !`}
              </p>
              <p className="text-[10px] text-slate-400">
                {biometricScanStatus === 'scanning' ? 'Lecture de la clé cryptographique locale...' : 'Session décryptée avec succès !'}
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                setShowBiometricScreen(false);
                setSelectedBioAccount(null);
                setBiometricScanStatus('idle');
              }}
              className="mt-2 text-xs text-slate-400 hover:text-slate-600 font-bold border rounded-lg px-4 py-1.5 hover:bg-slate-100 transition"
            >
              Annuler
            </button>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="flex flex-col flex-1 overflow-y-auto no-scrollbar px-6 py-8 md:py-12 bg-white" id="auth-container">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        <motion.div 
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.4 }}
          className="inline-flex items-center justify-center mb-4"
        >
          <img
            src={logoUrl}
            alt="MyDAXOME EDUC Logo"
            className="w-20 h-20 rounded-2xl shadow-xl object-cover border-4 border-benin-yellow bg-white"
            referrerPolicy="no-referrer"
          />
        </motion.div>
        <h2 className="text-2xl font-black text-slate-800 tracking-tight">
          {mode === 'login' && 'Connexion à MyDAXOME EDUC'}
          {mode === 'signup' && 'Rejoindre MyDAXOME EDUC'}
          {mode === 'forgot' && 'Mot de passe oublié'}
        </h2>
        <p className="mt-1.5 text-xs text-slate-500">
          {mode === 'login' && 'Entrez vos identifiants pour continuer vos révisions'}
          {mode === 'signup' && 'Créez votre profil d\'apprentissage en quelques secondes'}
          {mode === 'forgot' && 'Récupérez l\'accès à votre compte de révision'}
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-slate-50 py-6 px-6 shadow-sm border border-slate-200/60 rounded-2xl">
          
          {/* Quick Connect / Remembered Profiles Tray */}
          {mode === 'login' && quickLoginAccounts.length > 0 && (
            <div className="mb-6 pb-5 border-b border-dashed border-slate-200" id="quick-connections-tray">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1">
                ⏰ Reconnexion Rapide
              </span>
              <p className="text-[11px] text-slate-500 mb-3.5">
                Cliquez sur votre profil pour vous reconnecter en 1 clic.
              </p>
              <div className="grid grid-cols-2 gap-2.5">
                {quickLoginAccounts.map((acc, index) => {
                  const isConnectingThis = isQuickConnecting === acc.email;
                  return (
                    <button
                      key={index}
                      type="button"
                      disabled={isQuickConnecting !== null}
                      onClick={() => handleQuickLoginClick(acc)}
                      className={`relative bg-white border hover:bg-slate-50 p-2.5 rounded-xl text-left flex items-center gap-2.5 transition shadow-sm cursor-pointer group ${
                        isConnectingThis ? 'border-blue-500 bg-blue-50/20' : 'border-slate-100 hover:border-slate-300'
                      }`}
                      id={`quick-login-${index}`}
                    >
                      {/* Delete icon */}
                      <button
                        type="button"
                        onClick={(e) => handleDeleteQuickLogin(e, acc.email)}
                        className="absolute -top-1.5 -right-1.5 bg-slate-100 group-hover:bg-red-50 text-slate-400 group-hover:text-red-500 w-4.5 h-4.5 rounded-full flex items-center justify-center border border-slate-200 transition text-[9px] hover:scale-110 cursor-pointer z-10 font-bold"
                        title="Désenregistrer ce profil"
                      >
                        ✕
                      </button>

                      <div 
                        className="w-10 h-10 rounded-full bg-cover bg-center shrink-0 border border-slate-100 relative"
                        style={{ backgroundImage: `url(${acc.avatarUrl})` }}
                      >
                        {isConnectingThis && (
                          <div className="absolute inset-0 bg-white/70 rounded-full flex items-center justify-center">
                            <svg className="animate-spin h-4 w-4 text-blue-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                            </svg>
                          </div>
                        )}
                      </div>

                      <div className="overflow-hidden min-w-0">
                        <p className="text-xs font-black text-slate-800 truncate leading-tight group-hover:text-blue-600 transition">{acc.userName}</p>
                        <p className="text-[9px] text-slate-400 font-bold truncate">
                          {acc.role === 'admin' ? '🔑 Admin' : acc.userGrade}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <form className="space-y-4" onSubmit={handleSubmit} id="auth-form">
            <AnimatePresence mode="popLayoutContainer">
              {mode === 'signup' && (
                <motion.div
                  key="signup-fields"
                  initial={{ opacity: 0, y: -15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -15 }}
                  transition={{ duration: 0.2 }}
                  className="space-y-4"
                >
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                      Nom d'utilisateur
                    </label>
                    <div className="relative rounded-lg shadow-sm">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <User className="h-4 w-4 text-slate-400" />
                      </div>
                      <input
                        type="text"
                        value={userName}
                        onChange={(e) => setUserName(e.target.value)}
                        placeholder="Ex: Réthice"
                        className="block w-full pl-10 pr-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
                        id="register-username"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                      Niveau d'étude (Classe)
                    </label>
                    <div className="relative rounded-lg shadow-sm">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <GraduationCap className="h-4 w-4 text-slate-400" />
                      </div>
                      <select
                        value={userGrade}
                        onChange={(e) => setUserGrade(e.target.value)}
                        className="block w-full pl-10 pr-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                        id="register-grade"
                      >
                        {userRole === 'admin' && <option value="Admin">Admin</option>}
                        <option value="6ème">6ème</option>
                        <option value="5ème">5ème</option>
                        <option value="4ème">4ème</option>
                        <option value="3ème">3ème</option>
                        <option value="2nde">2nde</option>
                        <option value="1ère">1ère</option>
                        <option value="Terminale">Terminale</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                      Choisir un avatar
                    </label>
                    <div className="flex items-center gap-3 mt-1.5 justify-center">
                      {AVATARS.map((url, i) => (
                        <button
                          key={i}
                          type="button"
                          onClick={() => setSelectedAvatar(url)}
                          className={`w-11 h-11 rounded-full overflow-hidden border-2 transition ${
                            selectedAvatar === url ? 'border-blue-600 scale-105 shadow-md' : 'border-slate-200'
                          }`}
                          id={`avatar-selector-${i}`}
                        >
                          <img src={url} alt="Profile option" className="w-full h-full object-cover" referrerpolicy="no-referrer" />
                        </button>
                      ))}
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Email Address Section - Present in all modes (except forgotStep 2 which focuses on reset details only, but let's keep email visible or readonly for consistency) */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Adresse email
              </label>
              <div className="relative rounded-lg shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Mail className="h-4 w-4 text-slate-400" />
                </div>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="nom@exemple.com"
                  disabled={mode === 'forgot' && forgotStep === 2}
                  className={`block w-full pl-10 pr-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white ${
                    mode === 'forgot' && forgotStep === 2 ? 'opacity-60 cursor-not-allowed bg-slate-100' : ''
                  }`}
                  id="auth-email"
                  required
                />
              </div>
            </div>

            {/* Code Generation & Validation Form Fields for Forgot Step 2 */}
            {mode === 'forgot' && forgotStep === 2 && (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-4"
              >
                {/* Simulated Verification Code Notification Box */}
                <div className="bg-blue-50 border border-blue-200 p-3 rounded-lg text-slate-700 space-y-1">
                  <p className="text-[10px] font-bold text-blue-800 uppercase flex items-center gap-1">
                    <span>📨 Simulateur de mail</span>
                  </p>
                  <p className="text-xs">
                    Pour la simulation locale, votre code de sécurité est :{' '}
                    <strong className="font-extrabold text-blue-700 font-mono text-sm tracking-wider bg-white px-2 py-0.5 rounded border border-blue-100">
                      {generatedCode}
                    </strong>
                  </p>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Code de sécurité
                  </label>
                  <div className="relative rounded-lg shadow-sm">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <KeyRound className="h-4 w-4 text-slate-400" />
                    </div>
                    <input
                      type="text"
                      maxLength={6}
                      value={enteredCode}
                      onChange={(e) => setEnteredCode(e.target.value)}
                      placeholder="Entrez le code à 6 chiffres"
                      className="block w-full pl-10 pr-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono tracking-widest text-center"
                      id="forgot-code"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Nouveau mot de passe
                  </label>
                  <div className="relative rounded-lg shadow-sm">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Lock className="h-4 w-4 text-slate-400" />
                    </div>
                    <input
                      type="password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="Minimum 5 caractères"
                      className="block w-full pl-10 pr-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      id="forgot-new-password"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Confirmer le nouveau mot de passe
                  </label>
                  <div className="relative rounded-lg shadow-sm">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Lock className="h-4 w-4 text-slate-400" />
                    </div>
                    <input
                      type="password"
                      value={confirmNewPassword}
                      onChange={(e) => setConfirmNewPassword(e.target.value)}
                      placeholder="Confirmer le mot de passe"
                      className="block w-full pl-10 pr-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      id="forgot-confirm-password"
                      required
                    />
                  </div>
                </div>
              </motion.div>
            )}

            {/* Standard Login / Signup Password Section */}
            {mode !== 'forgot' && (
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Mot de passe
                </label>
                <div className="relative rounded-lg shadow-sm">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Lock className="h-4 w-4 text-slate-400" />
                  </div>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="block w-full pl-10 pr-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
                    id="auth-password"
                    required
                  />
                </div>

                {mode === 'login' && (
                  <div className="text-right mt-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        setMode('forgot');
                        setForgotStep(1);
                        setError(null);
                        setSuccess(null);
                      }}
                      className="text-[11px] text-blue-600 hover:underline font-bold"
                      id="forgot-password-link"
                    >
                      Mot de passe oublié ?
                    </button>
                  </div>
                )}
              </div>
            )}

            {mode !== 'forgot' && (
              <div className="flex items-center gap-2 py-1" id="remember-me-checkbox-container">
                <input
                  type="checkbox"
                  id="save-session-quick"
                  checked={saveSessionForQuickLogin}
                  onChange={(e) => setSaveSessionForQuickLogin(e.target.checked)}
                  className="h-3.5 w-3.5 rounded text-blue-600 focus:ring-blue-500 border-slate-300 cursor-pointer"
                />
                <label htmlFor="save-session-quick" className="text-[10px] sm:text-[11px] font-bold text-slate-500 cursor-pointer select-none leading-none">
                  Rester connecté (Enregistrer pour Reconnexion Rapide)
                </label>
              </div>
            )}

            {error && (
              <p className="text-xs text-red-600 font-bold bg-red-50 p-2.5 rounded-lg border border-red-200/50" id="auth-error">
                ⚠️ {error}
              </p>
            )}

            {success && (
              <p className="text-xs text-green-700 font-bold bg-green-50 p-2.5 rounded-lg border border-green-200/50 flex gap-1.5 items-start" id="auth-success">
                <CheckCircle2 className="h-4 w-4 text-green-600 shrink-0 mt-0.5" />
                <span>{success}</span>
              </p>
            )}

            <button
              type="submit"
              className="w-full bg-benin-green hover:bg-benin-green-dark text-white py-2.5 px-4 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer mt-2 shadow-md border-b-2 border-benin-yellow"
              id="auth-submit-btn"
            >
              {mode === 'login' && 'Se connecter'}
              {mode === 'signup' && 'Créer un compte'}
              {mode === 'forgot' && (forgotStep === 1 ? 'Vérifier l\'adresse email' : 'Enregistrer le nouveau mot de passe')}
              <ArrowRight className="h-4 w-4" />
            </button>

            {mode === 'login' && (
              <div className="pt-3 border-t border-dashed border-slate-200 mt-3 flex flex-col gap-2">
                <button
                  type="button"
                  onClick={handleTriggerBiometricLogin}
                  className="w-full bg-slate-900 hover:bg-slate-800 text-white py-2.5 px-4 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer shadow-sm border border-slate-700/60"
                  id="auth-biometric-btn"
                >
                  <Fingerprint className="h-4 w-4 text-purple-400" />
                  <span>Se connecter par Biométrie (Virtual)</span>
                </button>
              </div>
            )}
          </form>

          {/* Toggle modes section */}
          <div className="mt-5 pt-4 border-t border-slate-200/50 text-center">
            {mode === 'forgot' ? (
              <button
                onClick={() => {
                  setMode('login');
                  setForgotStep(1);
                  setError(null);
                  setSuccess(null);
                }}
                className="text-xs text-slate-500 hover:text-slate-800 font-bold focus:outline-none flex items-center justify-center mx-auto gap-1"
                id="auth-back-to-login"
                type="button"
              >
                <ArrowLeft className="h-3 w-3 inline" /> Retourner à la connexion
              </button>
            ) : (
              <button
                onClick={() => {
                  const newMode = mode === 'login' ? 'signup' : 'login';
                  setMode(newMode);
                  if (newMode === 'signup') {
                    setUserRole('student');
                    if (userGrade === 'Admin') {
                      setUserGrade('Terminale');
                    }
                  }
                  setError(null);
                  setSuccess(null);
                }}
                className="text-xs text-benin-green hover:text-benin-green-dark hover:underline font-bold focus:outline-none flex items-center justify-center mx-auto gap-1"
                id="auth-toggle-mode"
                type="button"
              >
                {mode === 'login' ? (
                  <>
                    Pas de compte ? <strong className="font-extrabold">S'inscrire</strong>
                  </>
                ) : (
                  <>
                    <ArrowLeft className="h-3 w-3 inline" /> Déjà un compte ? <strong className="font-extrabold">Se connecter</strong>
                  </>
                )}
              </button>
            )}
          </div>
        </div>

        {/* Copyright Stark-Corp */}
        <div id="auth-copyright" className="mt-8 text-center text-[10px] text-slate-400 font-medium">
          © 2024 - 2026 Stark-Corp. Tous droits réservés.
        </div>
      </div>
    </div>
  );
}
