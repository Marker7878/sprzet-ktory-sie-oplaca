import { NextResponse } from 'next/server';
import { createHash } from 'node:crypto';
import { getSupabase, getSupabaseAdmin } from '@/lib/supabase';
import { moderateReview } from '@/lib/moderation';
import { CATEGORIES } from '@/lib/products';
import { routing } from '@/i18n/routing';

const clean = (v: unknown) => typeof v === 'string' ? v.trim() : '';
function voterHash(req: Request) {
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown';
  const agent = req.headers.get('user-agent') || 'unknown';
  const salt = process.env.PROPOSAL_VOTE_SALT;
  if (!salt) throw new Error('PROPOSAL_VOTE_SALT is not configured');
  return createHash('sha256').update(`${salt}:${ip}:${agent}`).digest('hex');
}

export async function GET() {
  const sb = getSupabase();
  if (!sb) return NextResponse.json({ error: 'unavailable' }, { status: 503 });
  const { data, error } = await sb.from('reader_proposals')
    .select('id,category,product_name,product_url,reason,language,votes,created_at')
    .eq('status', 'approved').order('votes', { ascending: false }).order('created_at', { ascending: true }).limit(100);
  if (error) return NextResponse.json({ error: 'db' }, { status: 500 });
  return NextResponse.json({ proposals: data ?? [] });
}

export async function POST(req: Request) {
  const sb = getSupabase();
  if (!sb) return NextResponse.json({ error: 'unavailable' }, { status: 503 });
  let input: Record<string, unknown>;
  try { input = await req.json(); } catch { return NextResponse.json({ error: 'invalid' }, { status: 400 }); }
  const category = clean(input.category), product_name = clean(input.product_name);
  const product_url = clean(input.product_url), reason = clean(input.reason), language = clean(input.language);
  if (!(CATEGORIES as string[]).includes(category) || !(routing.locales as readonly string[]).includes(language) ||
      product_name.length < 2 || product_name.length > 160 || reason.length < 10 || reason.length > 1200 ||
      !/^https?:\/\//i.test(product_url) || product_url.length > 1000) {
    return NextResponse.json({ error: 'invalid' }, { status: 400 });
  }
  const verdict = moderateReview({ author: product_name, body: reason });
  if (!verdict.ok) return NextResponse.json({ error: 'moderation' }, { status: 422 });
  const { error } = await sb.from('reader_proposals').insert({
    category, product_name, product_url, reason, language, status: 'pending', votes: 0
  });
  if (error) return NextResponse.json({ error: 'db' }, { status: 500 });
  return NextResponse.json({ ok: true, status: 'pending' }, { status: 201 });
}

export async function PUT(req: Request) {
  const sb = getSupabaseAdmin();
  if (!sb) return NextResponse.json({ error: 'unavailable' }, { status: 503 });
  const secret = process.env.PROPOSAL_MODERATION_SECRET;
  if (!secret || req.headers.get('authorization') !== `Bearer ${secret}`)
    return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  let input: Record<string, unknown>;
  try { input = await req.json(); } catch { return NextResponse.json({ error: 'invalid' }, { status: 400 }); }
  const id = clean(input.id), status = clean(input.status);
  if (!/^[0-9a-f-]{36}$/i.test(id) || !['approved', 'rejected'].includes(status))
    return NextResponse.json({ error: 'invalid' }, { status: 400 });
  const { error } = await sb.from('reader_proposals').update({ status }).eq('id', id).eq('status', 'pending');
  if (error) return NextResponse.json({ error: 'db' }, { status: 500 });
  return NextResponse.json({ ok: true });
}

export async function PATCH(req: Request) {
  const sb = getSupabaseAdmin();
  if (!sb) return NextResponse.json({ error: 'unavailable' }, { status: 503 });
  let input: Record<string, unknown>;
  try { input = await req.json(); } catch { return NextResponse.json({ error: 'invalid' }, { status: 400 }); }
  const id = clean(input.id);
  if (!/^[0-9a-f-]{36}$/i.test(id)) return NextResponse.json({ error: 'invalid' }, { status: 400 });
  let hash: string;
  try { hash = voterHash(req); } catch { return NextResponse.json({ error: 'unavailable' }, { status: 503 }); }
  const { data: proposal } = await sb.from('reader_proposals').select('id').eq('id', id).eq('status', 'approved').maybeSingle();
  if (!proposal) return NextResponse.json({ error: 'not_found' }, { status: 404 });
  const { error } = await sb.from('reader_proposal_votes').insert({ proposal_id: id, voter_hash: hash });
  if (error) {
    if (error.code === '23505') return NextResponse.json({ error: 'already_voted' }, { status: 409 });
    return NextResponse.json({ error: 'vote_failed' }, { status: 400 });
  }
  return NextResponse.json({ ok: true });
}
