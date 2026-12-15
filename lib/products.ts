export type Category = 'kitchen' | 'tools' | 'home' | 'cleaning';
export const CATEGORIES: Category[] = ['kitchen', 'tools', 'home', 'cleaning'];

export interface Product {
  id: string;
  slug: string;
  category: Category;
  price_gbp: number;
  shop: string;
  editorial_score: number;
}

export interface Review {
  id: string;
  author: string;
  rating: number;
  body: string;
  language: string;
  created_at: string;
}

/** Dane awaryjne (te same co w supabase/migrations/001_init.sql) - używane, gdy baza jest niedostępna. */
export const SEED_PRODUCTS: Product[] = [
  { id: '11111111-1111-4111-8111-111111111111', slug: 'air-fryer', category: 'kitchen', price_gbp: 89.99, shop: 'Argos', editorial_score: 4.7 },
  { id: '22222222-2222-4222-8222-222222222222', slug: 'cordless-drill', category: 'tools', price_gbp: 79.0, shop: 'Screwfix', editorial_score: 4.5 },
  { id: '33333333-3333-4333-8333-333333333333', slug: 'cordless-vacuum', category: 'cleaning', price_gbp: 199.0, shop: 'Currys', editorial_score: 4.8 },
  { id: '44444444-4444-4444-8444-444444444444', slug: 'washing-machine', category: 'home', price_gbp: 349.0, shop: 'AO.com', editorial_score: 4.2 },
  { id: '55555555-5555-4555-8555-555555555555', slug: 'espresso-machine', category: 'kitchen', price_gbp: 179.0, shop: 'John Lewis', editorial_score: 4.4 },
  { id: '66666666-6666-4666-8666-666666666666', slug: 'robot-vacuum', category: 'cleaning', price_gbp: 229.0, shop: 'Amazon UK', editorial_score: 4.1 }
];

/** Specyfikacja: [klucz etykiety (specLabels.*), wartość neutralna językowo]. */
export const SPECS: Record<string, [string, string][]> = {
  'air-fryer': [['capacity', '5.5 L'], ['power', '1700 W'], ['temperature', '80–200 °C']],
  'cordless-drill': [['voltage', '18 V'], ['torque', '60 Nm'], ['battery', '2 × 2.0 Ah']],
  'cordless-vacuum': [['runtime', '60 min'], ['suction', '150 AW'], ['weight', '2.6 kg']],
  'washing-machine': [['capacity', '8 kg'], ['spin', '1400 rpm'], ['energyClass', 'A']],
  'espresso-machine': [['pressure', '15 bar'], ['tank', '1.8 L'], ['power', '1350 W']],
  'robot-vacuum': [['suction', '4000 Pa'], ['runtime', '180 min'], ['noise', '65 dB']]
};
