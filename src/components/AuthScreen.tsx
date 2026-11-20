import React, { useState } from 'react';
import { Tv, Sparkles, AlertCircle, Lock, Mail, User, ArrowRight } from 'lucide-react';
import { authService } from '../services/authService';

interface AuthScreenProps {
  onLoginSuccess: () => void;
}

export const AuthScreen: React.FC<AuthScreenProps> = ({ onLoginSuccess }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const result = isLogin
        ? await authService.login(email.trim(), password)
        : await authService.register(email.trim(), password, displayName.trim());

      if (result.success) {
        onLoginSuccess();
      } else {
        setError(result.errorMessage || 'Error al autenticar');
      }
    } catch {
      setError('Error inesperado al conectar');
    } finally {
      setLoading(false);
    }
  };

  const handleAutofill = (demoEmail: string, demoPass: string) => {
    setEmail(demoEmail);
    setPassword(demoPass);
    setError(null);
  };

  return (
    <div className="min-h-screen bg-[#0D1117] flex flex-col justify-center items-center px-4 py-8 relative overflow-hidden">
      {/* Background glow accents */}
      <div className="absolute -top-40 -left-40 w-96 h-96 bg-[#E91916]/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-40 -right-40 w-96 h-96 bg-[#FF3B30]/10 rounded-full blur-3xl pointer-events-none" />

      <div className="w-full max-w-md z-10">
        {/* Header Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-18 h-18 rounded-2xl bg-gradient-to-br from-[#FF3B30] to-[#FF6B35] shadow-lg shadow-[#FF3B30]/25 mb-4 transform hover:scale-105 transition-transform">
            <Tv className="w-9 h-9 text-white" />
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-[#FF3B30] to-[#FF6B35] bg-clip-text text-transparent">
            StreamDash
          </h1>
          <div className="flex items-center justify-center gap-2 mt-2">
            <span className="px-2.5 py-0.5 rounded text-[11px] font-bold bg-[#E91916]/20 text-[#FF453A] border border-[#E91916]/30">
              YouTube
            </span>
          </div>
          <p className="text-sm text-[#8B949E] mt-2">
            {isLogin ? 'Inicia sesión en tu centro de streaming' : 'Crea tu cuenta de creador de contenido'}
          </p>
        </div>

        {/* Main Card */}
        <div className="bg-[#161B22]/90 border border-white/10 backdrop-blur-md rounded-2xl p-6 shadow-xl">
          {error && (
            <div className="mb-5 p-3.5 rounded-xl bg-[#FF453A]/15 border border-[#FF453A]/30 flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-[#FF453A] shrink-0 mt-0.5" />
              <p className="text-xs text-[#FF453A] font-medium leading-relaxed">{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {!isLogin && (
              <div>
                <label className="block text-xs font-semibold text-[#8B949E] uppercase tracking-wider mb-1.5">
                  Nombre de Creador
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#8B949E]">
                    <User className="w-4 h-4" />
                  </div>
                  <input
                    type="text"
                    required={!isLogin}
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    placeholder="Ej. StreamerPro"
                    className="w-full pl-10 pr-3.5 py-2.5 bg-[#21262D] border border-white/10 rounded-xl text-sm text-[#E6EDF3] placeholder-[#484F58] focus:outline-none focus:border-[#0A84FF] focus:ring-1 focus:ring-[#0A84FF] transition-all"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-[#8B949E] uppercase tracking-wider mb-1.5">
                Correo Electrónico
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#8B949E]">
                  <Mail className="w-4 h-4" />
                </div>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="streamer@streamdash.live"
                  className="w-full pl-10 pr-3.5 py-2.5 bg-[#21262D] border border-white/10 rounded-xl text-sm text-[#E6EDF3] placeholder-[#484F58] focus:outline-none focus:border-[#0A84FF] focus:ring-1 focus:ring-[#0A84FF] transition-all"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#8B949E] uppercase tracking-wider mb-1.5">
                Contraseña
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#8B949E]">
                  <Lock className="w-4 h-4" />
                </div>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-3.5 py-2.5 bg-[#21262D] border border-white/10 rounded-xl text-sm text-[#E6EDF3] placeholder-[#484F58] focus:outline-none focus:border-[#0A84FF] focus:ring-1 focus:ring-[#0A84FF] transition-all"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full mt-2 py-3 px-4 bg-gradient-to-r from-[#FF3B30] to-[#FF6B35] hover:opacity-95 text-white font-bold rounded-xl text-sm shadow-md shadow-[#FF3B30]/20 flex items-center justify-center gap-2 transition-all disabled:opacity-50"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  <span>{isLogin ? 'Acceder al Panel' : 'Crear Cuenta'}</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          {/* Mode Switcher */}
          <div className="mt-5 text-center pt-4 border-t border-white/10">
            <button
              type="button"
              onClick={() => {
                setIsLogin(!isLogin);
                setError(null);
              }}
              className="text-xs text-[#8B949E] hover:text-[#E6EDF3] transition-colors font-medium"
            >
              {isLogin ? '¿No tienes cuenta? Regístrate aquí' : '¿Ya tienes cuenta? Inicia sesión'}
            </button>
          </div>
        </div>

        {/* Mock Credentials Box for Quick Testing */}
        {isLogin && (
          <div className="mt-5 p-4 rounded-xl bg-[#161B22]/70 border border-white/5 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-7 h-7 rounded-lg bg-[#30D158]/15 border border-[#30D158]/30 flex items-center justify-center text-[#30D158]">
                <Sparkles className="w-4 h-4" />
              </div>
              <div className="text-left">
                <p className="text-xs font-semibold text-[#E6EDF3]">Cuenta Demo para pruebas</p>
                <p className="text-[11px] text-[#8B949E]">streamer@streamdash.live · demo1234</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => handleAutofill('streamer@streamdash.live', 'demo1234')}
              className="px-3 py-1.5 rounded-lg bg-[#21262D] hover:bg-[#30363D] text-[#E6EDF3] text-xs font-semibold border border-white/10 transition-colors"
            >
              Autocompletar
            </button>
          </div>
        )}

        {/* Legal Footer */}
        <p className="text-center text-[11px] text-[#8B949E] mt-6 leading-relaxed">
          Al continuar, aceptas los{' '}
          <span className="text-[#0A84FF] hover:underline cursor-pointer">Términos del Servicio</span> y la{' '}
          <span className="text-[#0A84FF] hover:underline cursor-pointer">Política de Privacidad</span> de StreamDash.
        </p>
      </div>
    </div>
  );
};
