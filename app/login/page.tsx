'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

export default function LoginPage() {
  const router = useRouter();
  const [isRegister, setIsRegister] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setInfoMsg(null);
    setLoading(true);

    try {
      if (isRegister) {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
        });
        if (error) throw error;

        if (data.session) {
          router.push('/scan');
        } else {
          setInfoMsg(
            'Cuenta creada. Revisa tu correo para confirmar o desactiva "Confirm email" en Supabase Auth para pruebas locales.'
          );
        }
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (error) throw error;

        router.push('/scan');
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Ocurrió un error al autenticar.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-neutral-950 text-neutral-100 flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-sm space-y-6">
        <header className="text-center space-y-2">
          <Link
            href="/"
            className="inline-block text-xs font-semibold tracking-wider uppercase text-red-400 hover:text-red-300"
          >
            ← Volver a PAM
          </Link>
          <h1 className="text-2xl font-bold tracking-tight">
            {isRegister ? 'Crear cuenta en PAM' : 'Iniciar sesión'}
          </h1>
          <p className="text-xs text-neutral-400">
            Necesitas una sesión activa para registrar tus cubos de madera.
          </p>
        </header>

        <form
          onSubmit={handleSubmit}
          className="rounded-2xl bg-neutral-900 border border-neutral-800 p-5 space-y-4"
        >
          <div className="space-y-1">
            <label htmlFor="email" className="block text-xs font-medium text-neutral-300">
              Correo electrónico
            </label>
            <input
              id="email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="tu@correo.com"
              className="w-full rounded-xl bg-neutral-950 border border-neutral-700 px-3 py-2.5 text-sm text-white placeholder-neutral-500 focus:outline-none focus:border-red-500"
            />
          </div>

          <div className="space-y-1">
            <label htmlFor="password" className="block text-xs font-medium text-neutral-300">
              Contraseña
            </label>
            <input
              id="password"
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Mínimo 6 caracteres"
              className="w-full rounded-xl bg-neutral-950 border border-neutral-700 px-3 py-2.5 text-sm text-white placeholder-neutral-500 focus:outline-none focus:border-red-500"
            />
          </div>

          {errorMsg && (
            <p className="text-xs text-red-400 bg-red-950/50 border border-red-900/60 rounded-lg px-3 py-2">
              {errorMsg}
            </p>
          )}

          {infoMsg && (
            <p className="text-xs text-neutral-200 bg-neutral-800 border border-neutral-700 rounded-lg px-3 py-2">
              {infoMsg}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-red-600 hover:bg-red-500 disabled:opacity-60 py-2.5 text-sm font-semibold text-white transition-colors"
          >
            {loading
              ? 'Procesando...'
              : isRegister
              ? 'Registrarme'
              : 'Entrar y escanear'}
          </button>

          <button
            type="button"
            onClick={() => {
              setIsRegister(!isRegister);
              setErrorMsg(null);
              setInfoMsg(null);
            }}
            className="w-full text-center text-xs text-neutral-400 hover:text-white pt-1"
          >
            {isRegister
              ? '¿Ya tienes cuenta? Inicia sesión'
              : '¿No tienes cuenta? Regístrate aquí'}
          </button>
        </form>
      </div>
    </main>
  );
}