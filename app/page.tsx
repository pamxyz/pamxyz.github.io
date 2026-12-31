'use client';

import { useEffect, useMemo, useState } from 'react';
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

type FilterOption = 'todas' | 'peligro' | 'proteccion' | 'menor';

function getBadgeStyle(status: string) {
  const s = status.toLowerCase();
  if (s.includes('peligro')) {
    return 'bg-red-950/70 text-red-400 border-red-800/80';
  }
  if (s.includes('amenazada') || s.includes('protección')) {
    return 'bg-amber-950/60 text-amber-300 border-amber-800/70';
  }
  return 'bg-neutral-800 text-neutral-300 border-neutral-700';
}

export default function HomePage() {
  const [speciesList, setSpeciesList] = useState<Species[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<FilterOption>('todas');

  useEffect(() => {
    const fetchSpecies = async () => {
      setLoading(true);
      const { data, error } = await supabase
        .from('species')
        .select('id, slug, common_name, scientific_name, nom059_status, habitat_summary')
        .order('common_name', { ascending: true });

      if (!error && data) {
        setSpeciesList(data);
      }
      setLoading(false);
    };

    fetchSpecies();
  }, []);

  const filteredSpecies = useMemo(() => {
    const q = query.trim().toLowerCase();

    return speciesList.filter((sp) => {
      const statusLower = sp.nom059_status.toLowerCase();

      // Filtro por categoría
      if (filter === 'peligro' && !statusLower.includes('peligro')) return false;
      if (
        filter === 'proteccion' &&
        !(statusLower.includes('amenazada') || statusLower.includes('protección'))
      ) {
        return false;
      }
      if (filter === 'menor' && !statusLower.includes('menor')) return false;

      // Filtro por texto
      if (!q) return true;
      return (
        sp.common_name.toLowerCase().includes(q) ||
        sp.scientific_name.toLowerCase().includes(q) ||
        sp.nom059_status.toLowerCase().includes(q)
      );
    });
  }, [speciesList, query, filter]);

  return (
    <main className="min-h-screen bg-neutral-950 text-neutral-100 px-4 py-8">
      <div className="mx-auto max-w-5xl space-y-6">
        {/* Encabezado */}
        <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-red-500">
              Protección Animal México
            </p>
            <h1 className="text-3xl font-bold tracking-tight text-white">PAM</h1>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/scan"
              className="rounded-xl bg-red-600 hover:bg-red-500 px-4 py-2 text-xs font-semibold text-white transition-colors"
            >
              Escanear cubo AR
            </Link>
            <Link
              href="/login"
              className="rounded-xl bg-neutral-900 hover:bg-neutral-800 border border-neutral-700 px-4 py-2 text-xs font-semibold text-neutral-200 transition-colors"
            >
              Iniciar sesión
            </Link>
          </div>
        </header>

        {/* Buscador + Filtros */}
        <section className="space-y-3">
          <div className="relative">
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar por nombre común, científico o estatus..."
              className="w-full rounded-2xl bg-neutral-900 border border-neutral-800 px-4 py-3 text-sm text-white placeholder-neutral-500 focus:outline-none focus:border-red-500"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-neutral-400 hover:text-white px-2 py-1"
              >
                Limpiar
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-2">
              {(
                [
                  { id: 'todas', label: 'Todas' },
                  { id: 'peligro', label: 'En peligro' },
                  { id: 'proteccion', label: 'Amenazada / Protección' },
                  { id: 'menor', label: 'Preocupación menor' },
                ] as { id: FilterOption; label: string }[]
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setFilter(opt.id)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-medium border transition-colors ${
                    filter === opt.id
                      ? 'bg-red-600 border-red-500 text-white'
                      : 'bg-neutral-900 border-neutral-800 text-neutral-400 hover:text-white'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <span className="text-xs text-neutral-500">
              {filteredSpecies.length} de {speciesList.length} especies
            </span>
          </div>
        </section>

        {/* Resultados */}
        {loading ? (
          <p className="text-sm text-neutral-400 py-10 text-center">Cargando especies...</p>
        ) : filteredSpecies.length === 0 ? (
          <div className="rounded-2xl bg-neutral-900 border border-neutral-800 p-8 text-center space-y-2">
            <p className="text-sm font-medium text-neutral-200">
              No se encontraron especies con &ldquo;{query}&rdquo;
            </p>
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setFilter('todas');
              }}
              className="text-xs text-red-400 hover:text-red-300 font-semibold"
            >
              Ver todas las especies
            </button>
          </div>
        ) : (
          <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredSpecies.map((sp) => (
              <Link
                key={sp.id}
                href={`/animal/${sp.slug}`}
                className="group rounded-2xl bg-neutral-900 border border-neutral-800 hover:border-red-500/70 p-4 flex flex-col justify-between gap-3 transition-colors"
              >
                <div className="space-y-2">
                  <span
                    className={`inline-block rounded-full border px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${getBadgeStyle(
                      sp.nom059_status
                    )}`}
                  >
                    {sp.nom059_status}
                  </span>
                  <div>
                    <h2 className="text-lg font-bold text-white group-hover:text-red-400 transition-colors">
                      {sp.common_name}
                    </h2>
                    <p className="text-xs italic text-neutral-400">{sp.scientific_name}</p>
                  </div>
                </div>

                <p className="text-xs text-neutral-400 line-clamp-2">
                  {sp.habitat_summary}
                </p>
              </Link>
            ))}
          </section>
        )}
      </div>
    </main>
  );
}