'use client';
import { useState } from 'react';
export default function ProductImage({ src, alt }: { src: string; alt: string }) {
  const [ok, setOk] = useState(true);
  return ok ? <img src={src} alt={alt} loading="lazy" className="h-full w-full object-cover" onError={() => setOk(false)} /> : null;
}
