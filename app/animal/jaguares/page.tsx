import Link from 'next/link';
import { notFound } from 'next/navigation';
import { createClient } from '@supabase/supabase-js';

// Cliente de servidor para leer el catálogo de especies
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

export const dynamic = 'force-dynamic';

type Props = {
  params: Promise<{ slug: string }>;
};

export default async function AnimalPage({ params }: Props) {
  const { slug } = await params;

  // 1. Obtener datos de la especie desde Supabase
  const { data: species, error } = await supabase
    .from('species')
    .select(
      'id, slug, common_name, scientific_name, nom059_status, live_feed_url, habitat_summary'
    )
    .eq('slug', slug)
    .single();

  if (error || !species) {
    notFound();
  }

  return (
    <main className="min-h-screen bg-neutral-950 text-neutral-100 px-4 py-8">
      <div className="mx-auto max-w-2xl space-y-6">
        {/* Navegación superior */}
        <div className="flex items-center justify-between">
          <Link
            href="/scan"
            className="text-xs font-medium text-neutral-400 hover:text-white transition-colors"
          >
            ← Escanear otro cubo
          </Link>
          <span className="rounded-full bg-emerald-950 border border-emerald-700/60 px-3 py-1 text-xs font-medium text-emerald-300">
            {species.nom059_status}
          </span>
        </div>

        {/* Encabezado de la especie */}
        <header className="space-y-1">
          <h1 className="text-3xl font-bold tracking-tight">{species.common_name}</h1>
          {species.scientific_name && (
            <p className="text-sm italic text-neutral-400">{species.scientific_name}</p>
          )}
        </header>

        {/* Sección de transmisión en vivo */}
        <section className="rounded-2xl bg-neutral-900 border border-neutral-800 overflow-hidden">
          <div className="flex items-center justify-between px-4 py-3 border-b border-neutral-800">
            <h2 className="text-sm font-semibold">Transmisión en vivo</h2>
            <span className="flex items-center gap-1.5 text-xs text-emerald-400">
              <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
              Monitoreo autorizado
            </span>
          </div>

          {species.live_feed_url ? (
            <div className="aspect-video w-full bg-black">
              <iframe
                src={species.live_feed_url}
                title={`Transmisión en vivo de ${species.common_name}`}
                className="h-full w-full"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
          ) : (
            <div className="p-8 text-center space-y-2">
              <p className="text-sm text-neutral-300">
                Aún no hay una cámara en vivo vinculada para esta especie.
              </p>
              <p className="text-xs text-neutral-500">
                Cuando se autorice una transmisión o cámara trampa de reserva, aparecerá aquí.
              </p>
            </div>
          )}
        </section>

        {/* Ficha de hábitat y conservación */}
        <section className="rounded-2xl bg-neutral-900 border border-neutral-800 p-5 space-y-3">
          <h2 className="text-sm font-semibold text-neutral-200">Sobre su hábitat</h2>
          <p className="text-sm leading-relaxed text-neutral-400">
            {species.habitat_summary ||
              'Información de hábitat y estado de conservación en preparación para PAM.'}
          </p>
        </section>

        {/* Módulo de progreso del juego (base para misiones y XP) */}
        <section className="rounded-2xl bg-neutral-900 border border-neutral-800 p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-neutral-200">Tu progreso en PAM</h2>
            <span className="text-xs text-neutral-400">Nivel 1 · 0 XP</span>
          </div>

          <div className="h-2 w-full rounded-full bg-neutral-800 overflow-hidden">
            <div className="h-full w-[10%] rounded-full bg-emerald-500" />
          </div>

          <p className="text-xs text-neutral-400">
            Completa misiones educativas y registra avistamientos para subir de nivel a tu{' '}
            {species.common_name.toLowerCase()}.
          </p>
        </section>
      </div>
    </main>
  );
}