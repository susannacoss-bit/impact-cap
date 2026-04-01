import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseServerClient } from '@/lib/supabase';
import { scoreCompany } from '@/lib/scoring';

function isAuthorized(request: NextRequest) {
  const token = request.headers.get('x-admin-token');
  return !!token && token === process.env.ADMIN_TOKEN;
}

export async function POST(request: NextRequest) {
  if (!isAuthorized(request)) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
  }

  const body = await request.json();
  const { id, impact_social, impact_environmental, management_notes, pending_catalyst, reason_to_buy } = body;

  const supabase = getSupabaseServerClient();
  const { data: existing, error } = await supabase.from('companies').select('*').eq('id', id).single();
  if (error || !existing) {
    return NextResponse.json({ message: 'Company not found' }, { status: 404 });
  }

  const update = {
    impact_social,
    impact_environmental,
    management_notes,
    pending_catalyst,
    reason_to_buy: String(reason_to_buy || '')
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean),
    updated_at: new Date().toISOString(),
  };

  const scores = scoreCompany({ ...existing, ...update });
  const { error: saveError } = await supabase
    .from('companies')
    .update({ ...update, ...scores })
    .eq('id', id);

  if (saveError) {
    return NextResponse.json({ message: saveError.message }, { status: 500 });
  }

  await supabase.from('update_log').insert({
    source: 'admin',
    message: `Updated ${existing.symbol}`,
  });

  return NextResponse.json({ message: `Saved ${existing.symbol}.` });
}
