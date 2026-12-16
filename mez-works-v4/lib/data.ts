import { getSupabase } from './supabase';
import { rankingScore } from './ranking';
import { SEED_PRODUCTS, SPECS, type Product, type Review } from './products';

export interface ProductView extends Product {
  avg: number | null;
  count: number;
  score: number;
}

async function loadProducts(): Promise<Product[]> {
  const sb = getSupabase();
  if (!sb) return SEED_PRODUCTS;
  const { data, error } = await sb.from('products').select('id,slug,category,price_gbp,shop,editorial_score,ranking_position');
  if (error || !data?.length) return SEED_PRODUCTS;
  return (data as Product[])
     .map((p) => ({ ...p, category: (p.category as string) === 'home' ? 'home-saving' : p.category, price_gbp: Number(p.price_gbp), editorial_score: Number(p.editorial_score), ranking_position: p.ranking_position == null ? null : Number(p.ranking_position) } as Product));
}

async function loadStats(): Promise<Map<string, { sum: number; count: number }>> {
  const stats = new Map<string, { sum: number; count: number }>();
  const sb = getSupabase();
  if (!sb) return stats;
  const { data } = await sb.from('reviews').select('product_id,rating').eq('is_approved', true);
  for (const r of data ?? []) {
    const s = stats.get(r.product_id) ?? { sum: 0, count: 0 };
    s.sum += r.rating;
    s.count += 1;
    stats.set(r.product_id, s);
  }
  return stats;
}

export async function getProducts(): Promise<ProductView[]> {
  const [products, stats] = await Promise.all([loadProducts(), loadStats()]);
  return products.map((p) => {
    const s = stats.get(p.id);
    const count = s?.count ?? 0;
    const avg = s ? s.sum / s.count : null;
    return { ...p, avg, count, score: rankingScore(p.editorial_score, avg, count) };
  });
}

export async function getProduct(slug: string): Promise<ProductView | undefined> {
  return (await getProducts()).find((p) => p.slug === slug);
}

export async function getReviews(productId: string): Promise<Review[]> {
  const sb = getSupabase();
  if (!sb) return [];
  const { data } = await sb
    .from('reviews')
    .select('id,author,rating,body,language,created_at')
    .eq('product_id', productId)
    .eq('is_approved', true)
    .order('created_at', { ascending: false })
    .limit(100);
  return (data as Review[]) ?? [];
}
