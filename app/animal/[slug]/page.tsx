'use client';

import AnimalStickers from '../../../components/AnimalStickers';
import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

type Species = {
  id: string;
  slug: string;
  common_name: string;
  scientific_name: string;
  nom059_status: string;
  habitat_summary: string;
};

type UserAnimal = {
  id: string;
  nickname: string | null;
  created_at: string;
  pam_cubes?: { code: string } | { code: string }[] | null;
};

function getStatusBadge(status: string) {
  const s = status.toLowerCase();
  if (s.includes('peligro')) {
    return 'bg-red-950/70 text-red-400 border-red-800/80';
  }
  if (s.includes('amenazada') || s.includes('protección')) {
    return 'bg-amber-950/60 text-amber-300 border-amber-800/70';
  }
  return 'bg-neutral-800 text-neutral-300 border-neutral-700';
}

export default function AnimalDetailPage() {
  const params = useParams<{ slug: string }>();
  const slug = Array.isArray(params?.slug) ? params.slug[0] : params?.slug;

  const [species, setSpecies] = useState<Species | null>(null);
  const [userAnimal, setUserAnimal] = useState<UserAnimal | null>(null);
  const [totalClaimed, setTotalClaimed] = useState<number>(0);
  const [totalSpecies, setTotalSpecies] = useState<number>(45);
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(false);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    if (!slug) return;

    const loadData = async () => {
      setLoading(true);
      setNotFound(false);

      // 1. Cargar datos públicos de la especie
      const { data: sp, error: spErr } = await supabase
        .from('species')
        .select('id, slug, common_name, scientific_name, nom059_status, habitat_summary')
        .eq('slug', slug)
        .maybeSingle();

      if (spErr || !sp) {
        setNotFound(true);
        setLoading(false);
        return;
      }
      setSpecies(sp);

      // Contar total de especies en catálogo
      const { count: spCount } = await supabase
        .from('species')
        .select('*', { count: 'exact', head: true });
      if (typeof spCount === 'number') setTotalSpecies(spCount);

      // 2. Revisar si el usuario inició sesión y ya activó este animal
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (session?.user) {
        setIsLoggedIn(true);

        const { data: myAnimals } = await supabase
          .from('user_animals')
          .select('id, nickname, created_at, pam_cubes(code, species_id)')
          .eq('user_id', session.user.id);

        if (myAnimals) {
          setTotalClaimed(myAnimals.length);
          const match = myAnimals.find((item: any) => {
            const cube = Array.isArray(item.pam_cubes) ? item.pam_cubes[0] : item.pam_cubes;
            return cube?.species_id === sp.id;
          });
          if (match) setUserAnimal(match as UserAnimal);
        }
      }

      setLoading(false);
    };

    loadData();
  }, [slug]);

  if (loading) {
    return (
      <main className="min-h-screen bg-neutral-950 text-neutral-100 flex items-center justify-center px-4">
        <p className="text-sm text-neutral-400 animate-pulse">Cargando ficha de especie...</p>
      </main>
    );
  }

  if (notFound || !species) {
    return (
      <main className="min-h-screen bg-neutral-950 text-neutral-100 flex flex-col items-center justify-center px-4 space-y-4">
        <h1 className="text-xl font-bold">Especie no encontrada</h1>
        <p className="text-xs text-neutral-400 text-center max-w-xs">
          Verifica que el slug exista en la tabla <code className="text-red-400">species</code> de Supabase.
        </p>
        <Link
          href="/"
          className="rounded-xl bg-red-600 hover:bg-red-500 px-5 py-2.5 text-sm font-semibold text-white"
        >
          Volver al catálogo PAM
        </Link>
      </main>
    );
  }

  const cubeData = userAnimal?.pam_cubes
    ? Array.isArray(userAnimal.pam_cubes)
      ? userAnimal.pam_cubes[0]
      : userAnimal.pam_cubes
    : null;

  const progressPct = totalSpecies > 0 ? Math.min(100, Math.round((totalClaimed / totalSpecies) * 100)) : 0;

  return (
    <main className="min-h-screen bg-neutral-950 text-neutral-100 px-4 py-8 flex justify-center">
      <div className="w-full max-w-md space-y-6">
        {/* Navegación superior */}
        <header className="flex items-center justify-between">
          <Link
            href="/"
            className="text-xs font-semibold uppercase tracking-wider text-red-400 hover:text-red-300"
          >
            ← Catálogo PAM
          </Link>
          <span className="text-xs text-neutral-500">
            {totalClaimed}/{totalSpecies} activados
          </span>
        </header>

        {/* Tarjeta principal de la especie */}
        <section className="rounded-2xl bg-neutral-900 border border-neutral-800 p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span
              className={`inline-block rounded-full border px-3 py-1 text-[11px] font-semibold uppercase tracking-wide ${getStatusBadge(
                species.nom059_status
              )}`}
            >
              {species.nom059_status}
            </span>

            {userAnimal ? (
              <span className="rounded-full bg-red-600/20 border border-red-500/40 px-3 py-1 text-[11px] font-semibold text-red-300">
                Desbloqueado
              </span>
            ) : (
              <span className="rounded-full bg-neutral-800 border border-neutral-700 px-3 py-1 text-[11px] font-medium text-neutral-400">
                Bloqueado
              </span>
            )}
          </div>

          <div className="space-y-1">
            <h1 className="text-3xl font-bold tracking-tight text-white">
              {species.common_name}
            </h1>
            <p className="text-sm italic text-neutral-400">{species.scientific_name}</p>
          </div>

          {/* Espacio reservado para la ilustración/imagen del cubo cuando la tengas */}
          <div className="aspect-video w-full rounded-xl bg-neutral-950 border border-dashed border-neutral-800 flex flex-col items-center justify-center text-center px-4">
            <p className="text-xs font-medium text-neutral-500">
              Ilustración / modelo AR de {species.common_name}
            </p>
            <p className="text-[11px] text-neutral-600 mt-1">
              Puedes colocar la imagen en <code className="text-neutral-400">/public/images/{species.slug}.png</code>
            </p>
          </div>

          <div className="space-y-1.5 pt-1">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-neutral-400">
              Hábitat y conservación
            </h2>
            <p className="text-sm leading-relaxed text-neutral-200">
              {species.habitat_summary}
            </p>
          </div>
        </section>

        {/* Tarjeta de progreso del usuario */}
        <section className="rounded-2xl bg-neutral-900 border border-neutral-800 p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-white">Tu progreso en PAM</h2>
            <span className="text-xs font-semibold text-red-400">{progressPct}%</span>
          </div>

          <div className="h-2 w-full rounded-full bg-neutral-800 overflow-hidden">
            <div
              className="h-full bg-red-600 transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
            <AnimalStickers
          slug={species.slug}
          commonName={species.common_name}
          scientificName={species.scientific_name}
          status={species.nom059_status}
        />
          </div>

          {userAnimal ? (
            <div className="rounded-xl bg-neutral-950 border border-neutral-800 p-4 space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-neutral-400">Nombre asignado:</span>
                <span className="font-semibold text-white">
                  {userAnimal.nickname || 'Sin apodo'}
                </span>
              </div>
              {cubeData?.code && (
                <div className="flex justify-between">
                  <span className="text-neutral-400">Cubo registrado:</span>
                  <span className="font-mono text-red-400">{cubeData.code}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-neutral-400">Activado el:</span>
                <span className="text-neutral-200">
                  {new Date(userAnimal.created_at).toLocaleDateString('es-MX')}
                </span>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <p className="text-xs text-neutral-400">
                {isLoggedIn
                  ? `Aún no has activado el cubo de ${species.common_name}. Escanéalo en AR para sumarlo a tu colección.`
                  : 'Inicia sesión para guardar tu colección y ver cuáles cubos ya desbloqueaste.'}
              </p>
              <Link
                href={isLoggedIn ? '/scan' : '/login'}
                className="block w-full text-center rounded-xl bg-red-600 hover:bg-red-500 py-2.5 text-sm font-semibold text-white transition-colors"
              >
                {isLoggedIn ? 'Escanear cubo AR' : 'Iniciar sesión'}
              </Link>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}