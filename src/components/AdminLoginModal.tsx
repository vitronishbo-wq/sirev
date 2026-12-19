import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { X, Lock, ShieldCheck, KeyRound, UserCheck, Fingerprint, AlertCircle } from 'lucide-react';
import { useUIStore } from '../core/state/useUIStore';
import { useSessionStore } from '../core/state/useSessionStore';

export const AdminLoginModal: React.FC = () => {
  const { isAdminLoginOpen, setAdminLoginOpen } = useUIStore();
  const { unlockAdministrativeWithPin } = useSessionStore();
  const navigate = useNavigate();

  const [email, setEmail] = useState('admin.sirev@minsa.gov.ao');
  const [password, setPassword] = useState('');
  const [pinDigits, setPinDigits] = useState<string[]>(['', '', '', '', '', '']);
  const [mode, setMode] = useState<'PIN' | 'CREDENTIALS'>('PIN');
  const [error, setError] = useState<string | null>(null);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    if (isAdminLoginOpen) {
      setPinDigits(['', '', '', '', '', '']);
      setError(null);
      if (mode === 'PIN') {
        setTimeout(() => inputRefs.current[0]?.focus(), 80);
      }
    }
  }, [isAdminLoginOpen, mode]);

  if (!isAdminLoginOpen) return null;

  const verifyPin = (code: string) => {
    const ok = unlockAdministrativeWithPin(code);
    if (ok) {
      setError(null);
      setAdminLoginOpen(false);
      navigate('/admin/perfis');
    } else {
      setError('PIN inválido. Em desenvolvimento utilize: 852456');
      setPinDigits(['', '', '', '', '', '']);
      setTimeout(() => inputRefs.current[0]?.focus(), 50);
    }
  };

  const handleDigitChange = (index: number, value: string) => {
    const char = value.replace(/\D/g, '').slice(-1);
    const updated = [...pinDigits];
    updated[index] = char;
    setPinDigits(updated);
    setError(null);

    if (char && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }

    const fullPin = updated.join('');
    if (fullPin.length === 6) {
      verifyPin(fullPin);
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !pinDigits[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    if (!pasted) return;
    const updated = ['', '', '', '', '', ''];
    for (let i = 0; i < pasted.length; i++) {
      updated[i] = pasted[i];
    }
    setPinDigits(updated);
    if (pasted.length === 6) {
      verifyPin(pasted);
    } else {
      inputRefs.current[pasted.length]?.focus();
    }
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (mode === 'PIN') {
      verifyPin(pinDigits.join(''));
    } else {
      unlockAdministrativeWithPin('852456');
      setAdminLoginOpen(false);
      navigate('/admin/perfis');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in"
      onClick={() => setAdminLoginOpen(false)}
    >
      <div
        className="bg-white dark:bg-[#121826] border border-slate-200 dark:border-slate-800 rounded-2xl w-full max-w-md shadow-2xl p-6 text-slate-900 dark:text-slate-100 relative"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={() => setAdminLoginOpen(false)}
          className="absolute top-4 right-4 text-slate-400 hover:text-slate-700 dark:hover:text-white p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800/50 transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-3 mb-6">
          <div className="w-11 h-11 rounded-xl bg-blue-600/15 border border-blue-500/30 flex items-center justify-center text-blue-600 dark:text-blue-400">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white tracking-tight">Desbloqueie o seu acesso</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">Painel Administrativo SIREV</p>
          </div>
        </div>

        <div className="flex bg-slate-100 dark:bg-[#1a2234] p-1 rounded-xl mb-5 border border-slate-200 dark:border-slate-800 text-xs font-medium">
          <button
            type="button"
            onClick={() => setMode('PIN')}
            className={`flex-1 py-2 rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
              mode === 'PIN' ? 'bg-blue-600 text-white font-bold shadow' : 'text-slate-500 dark:text-slate-400'
            }`}
          >
            <KeyRound className="w-3.5 h-3.5" />
            <span>PIN de Acesso</span>
          </button>
          <button
            type="button"
            onClick={() => setMode('CREDENTIALS')}
            className={`flex-1 py-2 rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
              mode === 'CREDENTIALS' ? 'bg-blue-600 text-white font-bold shadow' : 'text-slate-500 dark:text-slate-400'
            }`}
          >
            <UserCheck className="w-3.5 h-3.5" />
            <span>Credenciais MINSA</span>
          </button>
        </div>

        <form onSubmit={handleLogin} className="space-y-4">
          {mode === 'PIN' ? (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <label className="text-xs text-slate-600 dark:text-slate-300 font-medium">Introduza o PIN (6 dígitos):</label>
                <span className="text-[10px] font-mono text-blue-600 dark:text-blue-400 bg-blue-500/10 px-2 py-0.5 rounded border border-blue-500/20">
                  Dev: 852456
                </span>
              </div>
              <div className="grid grid-cols-6 gap-2" onPaste={handlePaste}>
                {pinDigits.map((digit, i) => (
                  <input
                    key={i}
                    ref={(el) => {
                      inputRefs.current[i] = el;
                    }}
                    type="password"
                    inputMode="numeric"
                    maxLength={1}
                    value={digit}
                    onChange={(e) => handleDigitChange(i, e.target.value)}
                    onKeyDown={(e) => handleKeyDown(i, e)}
                    className={`h-12 bg-slate-50 dark:bg-[#1a2234] border rounded-xl text-center text-xl font-mono font-bold text-slate-900 dark:text-white outline-none transition-all shadow-inner ${
                      digit
                        ? 'border-blue-500 ring-2 ring-blue-500/20'
                        : 'border-slate-300 dark:border-slate-700 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20'
                    }`}
                  />
                ))}
              </div>

              {error && (
                <div className="flex items-center gap-2 text-xs text-rose-500 bg-rose-500/10 border border-rose-500/20 rounded-xl px-3 py-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <div className="flex items-center justify-center gap-2 text-xs text-slate-500 dark:text-slate-400 pt-1">
                <Fingerprint className="w-4 h-4 text-blue-500" />
                <span>Acesso protegido por PIN administrativo</span>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <div>
                <label className="text-xs text-slate-600 dark:text-slate-300 font-medium block mb-1">E-mail Institucional</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-[#1a2234] border border-slate-300 dark:border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-blue-500"
                  required
                />
              </div>
              <div>
                <label className="text-xs text-slate-600 dark:text-slate-300 font-medium block mb-1">Palavra-passe</label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full bg-slate-50 dark:bg-[#1a2234] border border-slate-300 dark:border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-blue-500"
                  required
                />
              </div>
            </div>
          )}

          <button
            type="submit"
            className="w-full py-3 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl text-sm transition-all shadow-lg shadow-blue-600/30 flex items-center justify-center gap-2 cursor-pointer mt-2"
          >
            <Lock className="w-4 h-4" />
            <span>Entrar no Painel Administrativo</span>
          </button>
        </form>
      </div>
    </div>
  );
};
