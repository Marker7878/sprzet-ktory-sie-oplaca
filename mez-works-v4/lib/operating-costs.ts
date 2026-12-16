import type { Category } from './products';

/**
 * Indicative monthly running-cost bands, not measured model-specific totals.
 * Assumptions: typical household use, UK electricity at an illustrative 25p/kWh,
 * excluding purchase price, consumables, repairs and seasonal extremes.
 * Confirm each exact model's wattage, duty cycle and consumable prices before publication.
 */
export const OPERATING_COSTS: Record<Category, { low:number; high:number; assumption:string }> = {
  kitchen: { low:2, high:8, assumption:'3–5 uses per week for a small cooking appliance; excludes food and replacement accessories.' },
  cleaning: { low:1, high:5, assumption:'3–5 cleaning sessions per week; includes a modest allowance for filters, not battery replacement.' },
  tools: { low:1, high:4, assumption:'Occasional DIY use and battery charging; excludes replacement batteries and wear parts.' },
  garden: { low:2, high:12, assumption:'Seasonal garden use averaged across the year; excludes fuel, water and major replacement parts.' },
  'home-saving': { low:3, high:18, assumption:'Typical household use; actual costs depend strongly on model efficiency, load and tariff.' },
  'kids-family': { low:1, high:6, assumption:'Regular low-power accessory use; excludes nappies, consumables and safety-related replacement parts.' }
};
