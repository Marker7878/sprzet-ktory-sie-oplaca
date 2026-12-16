import { NextResponse } from 'next/server';
import { moderateReview } from '@/lib/moderation';
import { getSupabaseAdmin } from '@/lib/supabase';
import { routing } from '@/i18n/routing';

export async function POST(req: Request) {
  const bad = (status = 400) => NextResponse.json({ error: 'invalid' }, { status });
  let input: Record<string, unknown>;
  try { input = await req.json(); } catch { return bad(); }

  const { slug, author, rating, body, language } = input;
  if (typeof slug !== 'string' || typeof author !== 'string' || typeof body !== 'string' || typeof language !== 'string') return bad();
  const name = author.trim();
  const text = body.trim();
  if (!Number.isInteger(rating) || (rating as number) < 1 || (rating as number) > 5) return bad();
  if (name.length > 40 || text.length > 2000) return bad();
  if (!(routing.locales as readonly string[]).includes(language)) return bad();

  // Moderacja PRZED zapisem; odrzucona opinia nie trafia do bazy.
  const verdict = moderateReview({ author: name, body: text });
  if (!verdict.ok) return NextResponse.json({ error: 'moderation' }, { status: 422 });

  const sb = getSupabaseAdmin();
  if (!sb) return NextResponse.json({ error: 'unavailable' }, { status: 503 });
  const { data: product } = await sb.from('products').select('id').eq('slug', slug).maybeSingle();
  if (!product) return NextResponse.json({ error: 'not_found' }, { status: 404 });

  const { error } = await sb.from('reviews').insert({
    product_id: product.id, author: name, rating, body: text, language, is_approved: true
  });
  if (error) return NextResponse.json({ error: 'db' }, { status: 500 });
  return NextResponse.json({ ok: true });
}
