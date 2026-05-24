import React, { useRef, useState } from 'react';
import { UserStats, UserAccount } from '../types';
import { ArrowLeft, Camera, Settings, Fingerprint, Lock, ShieldCheck } from 'lucide-react';

interface ProfileProps {
  stats: UserStats;
  setStats: React.Dispatch<React.SetStateAction<UserStats>>;
  onBack: () => void;
  onOpenAdmin: () => void;
  darkMode?: boolean;
  onToggleDarkMode?: () => void;
  isAdmin?: boolean;
  currentUser: UserAccount;
  onUpdateUser: (updated: UserAccount) => void;
}

export default function Profile({ stats, setStats, onBack, onOpenAdmin, darkMode, onToggleDarkMode, isAdmin, currentUser, onUpdateUser }: ProfileProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  // States for password modification
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [pwdError, setPwdError] = useState<string | null>(null);
  const [pwdSuccess, setPwdSuccess] = useState<string | null>(null);

  const handlePasswordChangeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPwdError(null);
    setPwdSuccess(null);

    if (!oldPassword || !newPassword || !confirmPassword) {
      setPwdError("Veuillez remplir tous les champs.");
      return;
    }

    if (newPassword.length < 5) {
      setPwdError("Le nouveau mot de passe doit contenir au moins 5 caractères.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setPwdError("Le nouveau mot de passe et sa confirmation ne correspondent pas.");
      return;
    }

    const saved = localStorage.getItem('eduk_accounts');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        const userRecord = parsed[currentUser.email];
        if (!userRecord) {
          setPwdError("Compte introuvable.");
          return;
        }

        if (userRecord.pass !== oldPassword) {
          setPwdError("L'ancien mot de passe est incorrect.");
          return;
        }

        // Update password
        userRecord.pass = newPassword;
        localStorage.setItem('eduk_accounts', JSON.stringify(parsed));
        
        setPwdSuccess("Mot de passe modifié avec succès !");
        setOldPassword('');
        setNewPassword('');
        setConfirmPassword('');
      } catch (err) {
        setPwdError("Erreur lors de la modification du mot de passe.");
      }
    } else {
      setPwdError("Base de données locale inaccessible.");
    }
  };

  const handleAvatarIconClick = () => {
    fileInputRef.current?.click();
  };

  const handleAvatarFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const base64Url = event.target?.result as string;
      
      // Update stats and localStorage
      setStats(prev => ({
        ...prev,
        avatarUrl: base64Url
      }));
      localStorage.setItem('eduk_profile_pic', base64Url);
    };
    reader.readAsDataURL(file);
  };

  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setStats(prev => ({
      ...prev,
      userName: val || 'Réthice'
    }));
  };

  const handleGradeChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const val = e.target.value;
    setStats(prev => ({
      ...prev,
      userGrade: val
    }));
  };

  return (
    <div className={`flex flex-col h-full transition-colors duration-200 ${darkMode ? 'bg-slate-950 text-slate-100' : 'bg-[#f8fafc] text-slate-800'}`}>
      {/* Dynamic profile header */}
      <div className={`text-white px-4 pt-4 pb-6 relative flex flex-col items-center shadow-md rounded-b-[2rem] transition-colors ${
        darkMode ? 'bg-slate-900 border-b border-slate-800' : 'bg-[#a855f7]'
      }`}>
        <div className="w-full flex items-center mb-2">
          <button id="profile-back" onClick={onBack} className="text-white p-1 hover:bg-white/10 rounded-lg">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="text-white font-bold ml-3 text-base">Mon Profil d'Apprenti</h1>
        </div>
        
        <div className="relative mt-2">
          <div 
            onClick={handleAvatarIconClick}
            className={`w-20 h-20 bg-white rounded-full flex items-center justify-center text-[#a855f7] font-black text-3xl border-4 overflow-hidden bg-cover bg-center cursor-pointer hover:opacity-90 relative group ${
              darkMode ? 'border-slate-800' : 'border-purple-200'
            }`}
            style={stats.avatarUrl ? { backgroundImage: `url(${stats.avatarUrl})` } : undefined}
          >
            {!stats.avatarUrl && stats.userName.charAt(0).toUpperCase()}
          </div>
          <button 
            type="button"
            onClick={handleAvatarIconClick}
            className="absolute bottom-0 right-0 bg-slate-800 text-white p-1.5 rounded-full text-xs shadow-md cursor-pointer border border-slate-600 flex items-center justify-center hover:bg-slate-700 transition"
          >
            <Camera className="w-3.5 h-3.5" />
          </button>
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleAvatarFileChange} 
            accept="image/*" 
            className="hidden" 
          />
        </div>

        <h2 className="text-white font-bold text-lg mt-2">{stats.userName}</h2>
        <span className={`text-[11px] px-3 py-0.5 rounded-full mt-1 font-semibold ${
          darkMode ? 'text-slate-300 bg-slate-800/80 border border-slate-700/50' : 'text-purple-100 bg-purple-700/30'
        }`}>
          Niveau : {stats.userGrade}
        </span>
      </div>

      {/* Body Options */}
      <div className="p-4 space-y-4 overflow-y-auto no-scrollbar flex-1">
        
        {/* Dynamic Personalisation Form */}
        <div className="space-y-1.5">
          <div className={`text-xs font-bold flex items-center gap-1 ${darkMode ? 'text-slate-300' : 'text-slate-800'}`}>
            <Settings className="w-4 h-4 text-purple-400" />
            <span>Changer d'identité académique</span>
          </div>
          <div className={`rounded-2xl border p-4 space-y-3 shadow-sm text-xs transition-colors ${
            darkMode ? 'bg-slate-900 border-slate-800 text-slate-100' : 'bg-white border-slate-100 text-slate-800'
          }`}>
            <div>
              <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1">Nom de l'étudiant</label>
              <input 
                type="text" 
                value={stats.userName}
                onChange={handleNameChange}
                placeholder="Ex : Réthice"
                className={`w-full px-3 py-2 border rounded-xl text-xs transition-colors ${
                  darkMode ? 'bg-slate-950 border-slate-850 border-slate-800 text-slate-100 focus:border-purple-500' : 'bg-slate-50 border-slate-100 text-slate-800 focus:border-purple-400'
                }`}
              />
            </div>
            <div>
              <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1">Ma Classe</label>
              <select 
                value={stats.userGrade}
                onChange={handleGradeChange}
                className={`w-full px-3 py-2 border rounded-xl text-xs font-medium transition-colors ${
                  darkMode ? 'bg-slate-950 border-slate-800 text-slate-200 focus:border-purple-500' : 'bg-slate-50 border-slate-110 text-slate-700 focus:border-purple-400'
                }`}
              >
                <option value="Admin">🔑 Admin (Tous les privilèges)</option>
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
        </div>

        {/* Night / Dark mode toggler switch block */}
        <div className="space-y-1.5">
          <div className={`text-xs font-bold flex items-center gap-1.5 ${darkMode ? 'text-slate-300' : 'text-slate-800'}`}>
            🌙 <span>Affichage</span>
          </div>
          <div className={`rounded-2xl border p-4 shadow-sm text-xs flex items-center justify-between transition-all ${
            darkMode ? 'bg-slate-900 border-slate-800 text-white' : 'bg-white border-slate-100'
          }`}>
            <div className="space-y-0.5">
              <p className="font-extrabold text-xs">Mode Sombre</p>
              <p className="text-[10px] text-slate-400">Moins de fatigue oculaire pour tes révisions de nuit</p>
            </div>
            <button
              onClick={onToggleDarkMode}
              className={`w-11 h-6 rounded-full transition-all duration-300 p-0.5 shadow-inner flex items-center focus:outline-none cursor-pointer ${
                darkMode ? 'bg-purple-600 justify-end' : 'bg-slate-200 justify-start'
              }`}
            >
              <span className={`w-5 h-5 rounded-full shadow-md transform transition-all duration-300 ${
                darkMode ? 'bg-white' : 'bg-slate-400'
              }`} />
            </button>
          </div>
        </div>

        {/* Informative Stats Block */}
        <div className="space-y-1.5">
          <div className={`text-xs font-bold flex items-center gap-1 ${darkMode ? 'text-slate-300' : 'text-slate-800'}`}>📋 <span>Informations d'Enregistrement</span></div>
          <div className={`rounded-xl border p-4 space-y-3 shadow-sm text-xs transition-colors ${
            darkMode ? 'bg-slate-900 border-slate-800 text-slate-100' : 'bg-white border-slate-100 text-slate-800'
          }`}>
            <div className="flex justify-between items-center">
              <span className="text-slate-500 font-medium">Classe actuelle</span>
              <span className={`px-2.5 py-0.5 rounded-md font-bold text-[10px] ${
                darkMode ? 'bg-slate-950 text-slate-300 border border-slate-800' : 'bg-blue-50 text-blue-600'
              }`}>
                {stats.userGrade}
              </span>
            </div>
            <div className={`border-t pt-2.5 flex justify-between items-center text-slate-500 ${darkMode ? 'border-slate-800' : ''}`}>
              <span className="font-medium">Membre de MyDAXOME EDUC depuis</span>
              <span className={`font-bold ${darkMode ? 'text-slate-200' : 'text-slate-700'}`}>18/05/2026</span>
            </div>
            <div className={`border-t pt-2.5 flex justify-between items-center text-slate-500 ${darkMode ? 'border-slate-800' : ''}`}>
              <span className="font-medium">Identifiant unique</span>
              <span className="font-mono text-[10px] text-slate-400">#DANXOME-9284</span>
            </div>
          </div>
        </div>

        {/* Sécurité & Accès Section */}
        <div className="space-y-1.5">
          <div className={`text-xs font-bold flex items-center gap-1.5 ${darkMode ? 'text-slate-300' : 'text-slate-800'}`}>
            <Lock className="w-3.5 h-3.5 text-blue-500" />
            <span>Sécurité & Accès</span>
          </div>
          <div className={`rounded-2xl border p-4 shadow-sm text-xs space-y-4 transition-all ${
            darkMode ? 'bg-slate-900 border-slate-800 text-white' : 'bg-white border-slate-100'
          }`}>
            
            {/* 2FA Toggle */}
            <div className="flex items-center justify-between">
              <div className="space-y-0.5 max-w-[70%]">
                <p className="font-extrabold text-xs flex items-center gap-1.5">
                  <span>Double Facteur (2FA)</span>
                  {currentUser.twoFactorEnabled && <span className="bg-green-500/10 text-green-500 px-1.5 py-0.5 rounded font-mono text-[8px] font-bold uppercase transition-all">Actif</span>}
                </p>
                <p className="text-[10px] text-slate-400">Exiger un code de sécurité temporaire après votre mot de passe</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  const val = !currentUser.twoFactorEnabled;
                  onUpdateUser({
                    ...currentUser,
                    twoFactorEnabled: val
                  });
                }}
                className={`w-11 h-6 rounded-full transition-all duration-300 p-0.5 shadow-inner flex items-center focus:outline-none cursor-pointer ${
                  currentUser.twoFactorEnabled ? 'bg-purple-600 justify-end' : 'bg-slate-200 justify-start dark:bg-slate-800'
                }`}
              >
                <span className={`w-5 h-5 rounded-full shadow-md transform transition-all duration-300 ${
                  currentUser.twoFactorEnabled ? 'bg-white' : 'bg-slate-400 dark:bg-slate-500'
                }`} />
              </button>
            </div>

            {/* Biometrics Toggle */}
            <div className={`border-t pt-3 flex items-center justify-between ${darkMode ? 'border-slate-800' : 'border-slate-100'}`}>
              <div className="space-y-0.5 max-w-[70%]">
                <p className="font-extrabold text-xs flex items-center gap-1.5">
                  <span>Connexion par biométrie</span>
                  {currentUser.biometricsEnabled && <span className="bg-blue-500/10 text-blue-500 px-1.5 py-0.5 rounded font-mono text-[8px] font-bold uppercase transition-all">Actif</span>}
                </p>
                <p className="text-[10px] text-slate-400">Activer FaceID / TouchID simulé pour se connecter en un clic</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  const val = !currentUser.biometricsEnabled;
                  if (val) {
                    alert("Simulation de l'enregistrement biométrique complète !\n\nL'empreinte digitale ou faciale est désormais liée de manière sécurisée de façon virtuelle sur ce navigateur.");
                  }
                  onUpdateUser({
                    ...currentUser,
                    biometricsEnabled: val
                  });
                }}
                className={`w-11 h-6 rounded-full transition-all duration-300 p-0.5 shadow-inner flex items-center focus:outline-none cursor-pointer ${
                  currentUser.biometricsEnabled ? 'bg-purple-600 justify-end' : 'bg-slate-200 justify-start dark:bg-slate-800'
                }`}
              >
                <span className={`w-5 h-5 rounded-full shadow-md transform transition-all duration-300 ${
                  currentUser.biometricsEnabled ? 'bg-white' : 'bg-slate-400 dark:bg-slate-500'
                }`} />
              </button>
            </div>

          </div>
        </div>

        {/* Password Change Section */}
        <div className="space-y-1.5" id="change-password-section">
          <div className={`text-xs font-bold flex items-center gap-1.5 ${darkMode ? 'text-slate-300' : 'text-slate-800'}`}>
            <Lock className="w-3.5 h-3.5 text-rose-500" />
            <span>Modifier le mot de passe</span>
          </div>
          <form 
            onSubmit={handlePasswordChangeSubmit} 
            className={`rounded-2xl border p-4 shadow-sm text-xs space-y-3 transition-all ${
              darkMode ? 'bg-slate-900 border-slate-800 text-white' : 'bg-white border-slate-100'
            }`}
          >
            <div>
              <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1">Mot de passe actuel</label>
              <input 
                type="password" 
                value={oldPassword}
                onChange={(e) => setOldPassword(e.target.value)}
                placeholder="Votre mot de passe actuel"
                className={`w-full px-3 py-2 border rounded-xl text-xs transition-colors focus:outline-none ${
                  darkMode ? 'bg-slate-950 border-slate-800 text-slate-100 focus:ring-1 focus:ring-purple-500' : 'bg-slate-50 border-slate-100 text-slate-800 focus:ring-1 focus:ring-purple-400'
                }`}
                required
              />
            </div>
            <div>
              <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1">Nouveau mot de passe</label>
              <input 
                type="password" 
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Nouveau mot de passe (min. 5 caractères)"
                className={`w-full px-3 py-2 border rounded-xl text-xs transition-colors focus:outline-none ${
                  darkMode ? 'bg-slate-950 border-slate-800 text-slate-100 focus:ring-1 focus:ring-purple-500' : 'bg-slate-50 border-slate-100 text-slate-800 focus:ring-1 focus:ring-purple-400'
                }`}
                required
              />
            </div>
            <div>
              <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1">Confirmer le nouveau mot de passe</label>
              <input 
                type="password" 
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Confirmer le nouveau mot de passe"
                className={`w-full px-3 py-2 border rounded-xl text-xs transition-colors focus:outline-none ${
                  darkMode ? 'bg-slate-950 border-slate-800 text-slate-100 focus:ring-1 focus:ring-purple-500' : 'bg-slate-50 border-slate-100 text-slate-800 focus:ring-1 focus:ring-purple-400'
                }`}
                required
              />
            </div>

            {pwdError && (
              <p className="text-[11px] text-red-600 font-bold bg-red-50 dark:bg-red-950/20 p-2 rounded-xl border border-red-200 dark:border-red-900/30 animate-pulse">
                ⚠️ {pwdError}
              </p>
            )}

            {pwdSuccess && (
              <p className="text-[11px] text-green-700 dark:text-green-400 font-bold bg-green-50 dark:bg-green-950/20 p-2 rounded-xl border border-green-200 dark:border-green-900/30">
                ⭐ {pwdSuccess}
              </p>
            )}

            <button 
              type="submit"
              className="w-full bg-[#1e4ed8] hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-xl text-xs transition-all shadow-sm cursor-pointer"
            >
              Mettre à jour le mot de passe
            </button>
          </form>
        </div>

        {/* Administration Short-cut Panel */}
        {isAdmin && (
          <div className="space-y-1.5">
            <div className={`text-xs font-bold flex items-center gap-1 ${darkMode ? 'text-slate-300' : 'text-slate-800'}`}>🛠️ <span>Espace Portails</span></div>
            <div className="space-y-2">
              <button 
                onClick={onOpenAdmin} 
                className={`w-full border p-3.5 rounded-xl flex items-center justify-between text-left shadow-sm transition cursor-pointer ${
                  darkMode 
                    ? 'bg-slate-900 border-purple-900/40 hover:bg-slate-800 text-slate-100' 
                    : 'bg-blue-50 border-blue-200 hover:bg-blue-100/60 text-slate-800'
                }`}
              >
                <div className="flex items-center gap-3">
                  <span className="text-xl">🛠️</span>
                  <div>
                    <p className={`text-xs font-extrabold ${darkMode ? 'text-purple-300' : 'text-blue-900'}`}>Espace Administrateur</p>
                    <p className={`text-[9px] ${darkMode ? 'text-slate-400' : 'text-blue-600'}`}>Ajouter ou supprimer des cours PDF de la plateforme</p>
                  </div>
                </div>
                <span className={`${darkMode ? 'text-purple-400' : 'text-blue-400'} font-bold`}>→</span>
              </button>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
