import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

export async function POST(req: NextRequest) {
  try {
    const authHeader = req.headers.get('authorization');
    const token = authHeader?.replace('Bearer ', '').trim();

    if (!token) {
      return NextResponse.json({ error: 'Sesión no válida. Inicia sesión.' }, { status: 401 });
    }

    const { code, nickname } = await req.json();
    const cleanCode = String(code || '').trim().toUpperCase();

    if (!cleanCode) {
      return NextResponse.json({ error: 'Código vacío.' }, { status: 400 });
    }

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
    const supabaseKey =
      process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

    // Pasar el token del usuario para que las políticas RLS "to authenticated" se cumplan
    const supabase = createClient(supabaseUrl, supabaseKey, {
      global: {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
    });

    // 1. Verificar usuario
    const { data: userData, error: userErr } = await supabase.auth.getUser(token);
    if (userErr || !userData?.user) {
      return NextResponse.json({ error: 'No se pudo validar tu sesión.' }, { status: 401 });
    }

    // 2. Buscar el cubo
    const { data: cube, error: cubeErr } = await supabase
      .from('pam_cubes')
      .select('id, code, is_claimed, species_id, species:species_id(id, slug, common_name)')
      .eq('code', cleanCode)
      .maybeSingle();

    if (cubeErr) {
      return NextResponse.json({ error: `Error de BD: ${cubeErr.message}` }, { status: 500 });
    }

    if (!cube) {
      return NextResponse.json(
        { error: 'Código no encontrado. Verifica el código grabado en tu cubo PAM.' },
        { status: 404 }
      );
    }

    if (cube.is_claimed) {
      return NextResponse.json(
        { error: 'Este cubo ya fue activado anteriormente.' },
        { status: 409 }
      );
    }

    // 3. Registrar en user_animals
    const { error: insertErr } = await supabase.from('user_animals').insert({
      user_id: userData.user.id,
      cube_id: cube.id,
      nickname: nickname || null,
    });

    if (insertErr) {
      return NextResponse.json({ error: `Error al registrar: ${insertErr.message}` }, { status: 500 });
    }

    // 4. Marcar cubo como reclamado
    const { error: updateErr } = await supabase
      .from('pam_cubes')
      .update({ is_claimed: true })
      .eq('id', cube.id);

    if (updateErr) {
      return NextResponse.json({ error: `Error al actualizar cubo: ${updateErr.message}` }, { status: 500 });
    }

    const species = Array.isArray(cube.species) ? cube.species[0] : cube.species;
    return NextResponse.json({ ok: true, species });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Error interno.' }, { status: 500 });
  }
}