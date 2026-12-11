import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { MascotMoedito } from '../components/MascotMoedito';
import { AlertCircle, ArrowRight, Loader2 } from 'lucide-react';

type AuthMode = 'login' | 'register';

export const AuthView: React.FC = () => {
  const { login, register, bootstrapError } = useApp();

  const [mode, setMode] = useState<AuthMode>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [age, setAge] = useState('14');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const submit = async (
    payload: { email: string; password: string; name?: string; age?: number },
    action: AuthMode
  ) => {
    setFormError(null);
    setIsSubmitting(true);
    const result =
      action === 'register' ? await register(payload) : await login(payload);
    setIsSubmitting(false);

    if (!result.success) setFormError(result.message);
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    await submit(
      {
        email: email.trim(),
        password,
        name: name.trim(),
        age: Number(age),
      },
      mode
    );
  };

  const errorMessage = formError ?? bootstrapError;

  return (
    <div className="flex-1 w-full flex items-center justify-center px-3 sm:px-4 py-4 sm:py-8">
      <div className="w-full max-w-3xl bg-white border border-[#EAE3D2] rounded-3xl p-4 sm:p-7 shadow-xs flex flex-col">
        {/* Brand Header */}
        <div className="text-center mb-3 sm:mb-5">
          <h1 className="text-2xl sm:text-4xl font-black tracking-tight text-[#8C581F] leading-tight">
            $MOEDINHA$
          </h1>
          <p className="text-xs sm:text-sm text-[#6E5A44] font-medium">
            Quizzes rápidos para aprender a cuidar do seu dinheiro.
          </p>
        </div>

        {/* Content Split: Mascot + Form */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 sm:gap-6 items-center">
          {/* Mascot Column */}
          <div className="hidden md:flex md:col-span-5 flex-col items-center justify-center text-center">
            <div className="w-48 h-48 lg:w-56 lg:h-56 flex items-center justify-center transition-transform hover:scale-105 duration-300">
              <MascotMoedito size="xl" className="w-full h-full" />
            </div>
            <p className="text-xs sm:text-sm font-bold text-[#8C581F] mt-2">
              Oi! Eu sou o Moedito!
            </p>
          </div>

          {/* Form Fields */}
          <form
            onSubmit={handleSubmit}
            className="md:col-span-7 flex flex-col space-y-2.5 text-xs sm:text-sm"
          >
            {mode === 'register' && (
              <div>
                <label htmlFor="auth-name" className="block font-bold text-[#2D2721] mb-0.5 text-xs">
                  Como podemos te chamar?
                </label>
                <input
                  id="auth-name"
                  type="text"
                  autoComplete="name"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  placeholder="Seu primeiro nome"
                  required
                  minLength={2}
                  className="w-full px-3 py-2 rounded-xl bg-[#FFFDF9] border border-[#EAE3D2] focus:border-[#8C581F] focus:outline-none focus:ring-1 focus:ring-[#8C581F]/20 text-sm text-[#2D2721]"
                />
              </div>
            )}

            <div className={mode === 'register' ? 'grid grid-cols-1 sm:grid-cols-2 gap-2' : ''}>
              <div>
                <label htmlFor="auth-email" className="block font-bold text-[#2D2721] mb-0.5 text-xs">
                  Email
                </label>
                <input
                  id="auth-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="voce@email.com"
                  required
                  className="w-full px-3 py-2 rounded-xl bg-[#FFFDF9] border border-[#EAE3D2] focus:border-[#8C581F] focus:outline-none focus:ring-1 focus:ring-[#8C581F]/20 text-sm text-[#2D2721]"
                />
              </div>

              {mode === 'register' && (
                <div>
                  <label htmlFor="auth-age" className="block font-bold text-[#2D2721] mb-0.5 text-xs">
                    Idade
                  </label>
                  <input
                    id="auth-age"
                    type="number"
                    min="6"
                    max="99"
                    inputMode="numeric"
                    value={age}
                    onChange={(event) => setAge(event.target.value)}
                    placeholder="Ex.: 14"
                    required
                    className="w-full px-3 py-2 rounded-xl bg-[#FFFDF9] border border-[#EAE3D2] focus:border-[#8C581F] focus:outline-none focus:ring-1 focus:ring-[#8C581F]/20 text-sm text-[#2D2721]"
                  />
                </div>
              )}
            </div>

            <div>
              <label htmlFor="auth-password" className="block font-bold text-[#2D2721] mb-0.5 text-xs">
                Senha
              </label>
              <input
                id="auth-password"
                type="password"
                autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder={mode === 'login' ? 'Sua senha' : 'Mínimo de 6 caracteres'}
                required
                minLength={6}
                className="w-full px-3 py-2 rounded-xl bg-[#FFFDF9] border border-[#EAE3D2] focus:border-[#8C581F] focus:outline-none focus:ring-1 focus:ring-[#8C581F]/20 text-sm text-[#2D2721]"
              />
            </div>

            {errorMessage && (
              <div className="flex items-start gap-2 rounded-xl border border-[#F5C2C2] bg-[#FDF2F2] px-3 py-2 text-[11px] sm:text-xs font-semibold text-[#991B1B]">
                <AlertCircle size={15} className="mt-0.5 shrink-0" />
                <span className="leading-snug">{errorMessage}</span>
              </div>
            )}

            <p className="text-[10px] sm:text-[11px] text-[#8C7A68] leading-tight">
              Se você tem menos de 18 anos, peça para um responsável acompanhar o cadastro.
            </p>

            <div className="pt-1 space-y-2">
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-2.5 px-4 bg-[#B33D26] hover:bg-[#99311E] active:scale-[0.98] text-white font-bold text-sm rounded-xl shadow-xs transition-all cursor-pointer flex items-center justify-center gap-1.5 disabled:opacity-70 disabled:cursor-not-allowed"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 size={16} className="animate-spin" />
                    <span>Enviando…</span>
                  </>
                ) : (
                  <>
                    <span>{mode === 'register' ? 'Criar meu perfil' : 'Entrar'}</span>
                    <ArrowRight size={16} />
                  </>
                )}
              </button>

              <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-[11px] font-semibold">
                <button
                  type="button"
                  onClick={() => {
                    setMode(mode === 'login' ? 'register' : 'login');
                    setFormError(null);
                  }}
                  className="text-[#8C581F] hover:underline cursor-pointer"
                >
                  {mode === 'register' ? 'Já tenho conta? Entrar' : 'Criar perfil'}
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
