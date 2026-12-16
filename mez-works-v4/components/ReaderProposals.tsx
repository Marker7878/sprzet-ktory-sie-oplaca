'use client';

import { FormEvent, useEffect, useState } from 'react';
import { useLocale } from 'next-intl';
import type { Category } from '@/lib/products';

type Proposal = { id:string; category:Category; product_name:string; product_url:string; reason:string; language:string; votes:number };
const copy:Record<string,Record<string,string>> = {
 pl:{title:'11. Polecany przez czytelników',intro:'Zgłoś produkt spoza Top 10. Po moderacji pojawi się na liście, a użytkownicy będą mogli na niego głosować.',name:'Nazwa produktu',url:'Link do produktu',reason:'Dlaczego go polecasz?',send:'Wyślij propozycję',pending:'Dziękujemy! Propozycja czeka na moderację.',moderation:'Propozycja nie przeszła automatycznej moderacji. Popraw treść i spróbuj ponownie.',error:'Nie udało się wysłać propozycji.',vote:'Głosuj',voted:'Oddano już głos lub głosowanie jest chwilowo niedostępne.',empty:'Brak zatwierdzonych propozycji. Możesz zgłosić pierwszą.',votes:'głosów',rank:'Ranking głosowania',loading:'Ładowanie propozycji…'},
 en:{title:'11. Readers’ pick',intro:'Suggest a product outside the Top 10. Once moderated, it appears here and readers can vote for it.',name:'Product name',url:'Product link',reason:'Why do you recommend it?',send:'Submit proposal',pending:'Thanks! Your proposal is awaiting moderation.',moderation:'The proposal did not pass automatic moderation. Please edit it and try again.',error:'Could not submit the proposal.',vote:'Vote',voted:'You have already voted or voting is temporarily unavailable.',empty:'No approved proposals yet. Be the first to suggest one.',votes:'votes',rank:'Reader vote ranking',loading:'Loading proposals…'},
 de:{title:'11. Lesertipp',intro:'Schlage ein Produkt außerhalb der Top 10 vor. Nach der Moderation erscheint es hier und kann bewertet werden.',name:'Produktname',url:'Produktlink',reason:'Warum empfiehlst du es?',send:'Vorschlag senden',pending:'Danke! Dein Vorschlag wartet auf Moderation.',moderation:'Der Vorschlag hat die automatische Moderation nicht bestanden. Bitte überarbeite ihn.',error:'Der Vorschlag konnte nicht gesendet werden.',vote:'Abstimmen',voted:'Du hast bereits abgestimmt oder die Abstimmung ist vorübergehend nicht verfügbar.',empty:'Noch keine freigegebenen Vorschläge. Sei der Erste!',votes:'Stimmen',rank:'Rangliste der Leserstimmen',loading:'Vorschläge werden geladen…'},
 fr:{title:'11. Le choix des lecteurs',intro:'Proposez un produit hors du Top 10. Après modération, il apparaîtra ici et les lecteurs pourront voter.',name:'Nom du produit',url:'Lien du produit',reason:'Pourquoi le recommandez-vous ?',send:'Envoyer la proposition',pending:'Merci ! Votre proposition attend la modération.',moderation:'La proposition n’a pas passé la modération automatique. Veuillez la modifier.',error:'Impossible d’envoyer la proposition.',vote:'Voter',voted:'Vous avez déjà voté ou le vote est temporairement indisponible.',empty:'Aucune proposition approuvée. Soyez le premier !',votes:'votes',rank:'Classement des votes',loading:'Chargement des propositions…'}
};
const categoryNames:Record<string,Record<Category,string>>={
 pl:{kitchen:'Kuchnia',cleaning:'Sprzątanie',tools:'Narzędzia',garden:'Ogród','home-saving':'Dom i oszczędzanie','kids-family':'Dzieci i rodzina'},
 en:{kitchen:'Kitchen',cleaning:'Cleaning',tools:'Tools',garden:'Garden','home-saving':'Home & Saving','kids-family':'Kids & Family'},
 de:{kitchen:'Küche',cleaning:'Reinigung',tools:'Werkzeuge',garden:'Garten','home-saving':'Wohnen & Sparen','kids-family':'Kinder & Familie'},
 fr:{kitchen:'Cuisine',cleaning:'Nettoyage',tools:'Outils',garden:'Jardin','home-saving':'Maison & économies','kids-family':'Enfants & famille'}
};

export default function ReaderProposals({category}:{category:Category}) {
 const locale=useLocale(); const lang=copy[locale]||copy.en; const [items,setItems]=useState<Proposal[]>([]);
 const [name,setName]=useState(''); const [url,setUrl]=useState(''); const [reason,setReason]=useState('');
 const [status,setStatus]=useState(''); const [loading,setLoading]=useState(true);
 async function refresh(){try{const r=await fetch('/api/reader-proposals');const j=await r.json();if(r.ok)setItems((j.proposals||[]).filter((p:Proposal)=>p.category===category));}finally{setLoading(false)}}
 useEffect(()=>{refresh()},[category]);
 async function submit(e:FormEvent){e.preventDefault();setStatus('sending');try{const r=await fetch('/api/reader-proposals',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({category,product_name:name,product_url:url,reason,language:locale})});const j=await r.json();if(r.ok){setName('');setUrl('');setReason('');setStatus('pending')}else setStatus(j.error==='moderation'?'moderation':'error')}catch{setStatus('error')}}
 async function vote(id:string){try{const r=await fetch('/api/reader-proposals',{method:'PATCH',headers:{'Content-Type':'application/json'},body:JSON.stringify({id})});if(r.ok)await refresh();else setStatus('voted')}catch{setStatus('voted')}}
 return <section className="mt-10 rounded-2xl border border-orange-200 bg-orange-50/60 p-5" aria-labelledby={`reader-picks-${category}`}>
  <div className="mb-4"><p className="text-xs font-bold uppercase tracking-wider text-orange-700">11 / {categoryNames[locale]?.[category]||categoryNames.en[category]}</p><h3 id={`reader-picks-${category}`} className="text-2xl font-black">{lang.title}</h3><p className="mt-1 max-w-3xl text-sm text-slate-600">{lang.intro}</p></div>
  <div className="grid gap-5 lg:grid-cols-[1.1fr_.9fr]">
   <div><h4 className="mb-3 font-bold">{lang.rank}</h4>{loading?<p className="text-sm text-slate-500">{lang.loading}</p>:items.length===0?<p className="rounded-lg bg-white p-4 text-sm text-slate-600">{lang.empty}</p>:<ol className="space-y-2">{items.map((p,i)=><li key={p.id} className="flex items-center gap-3 rounded-lg bg-white p-3"><b className="w-7 text-lg text-orange-700">{i+1}.</b><div className="min-w-0 flex-1"><a href={p.product_url} target="_blank" rel="noreferrer" className="font-semibold underline decoration-orange-300 underline-offset-2">{p.product_name}</a><p className="line-clamp-2 text-xs text-slate-600">{p.reason}</p><span className="text-xs text-slate-500">{p.votes} {lang.votes} · {p.language.toUpperCase()}</span></div><button onClick={()=>vote(p.id)} className="rounded-full bg-slate-900 px-3 py-2 text-xs font-bold text-white hover:bg-orange-700">{lang.vote}</button></li>)}</ol>}</div>
   <form onSubmit={submit} className="space-y-3 rounded-xl bg-white p-4"><h4 className="font-bold">{lang.title}</h4>
    <label className="block text-sm font-medium">{lang.name}<input required minLength={2} maxLength={160} value={name} onChange={e=>setName(e.target.value)} className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2"/></label>
    <label className="block text-sm font-medium">{lang.url}<input required type="url" maxLength={1000} value={url} onChange={e=>setUrl(e.target.value)} placeholder="https://…" className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2"/></label>
    <label className="block text-sm font-medium">{lang.reason}<textarea required minLength={10} maxLength={1200} rows={3} value={reason} onChange={e=>setReason(e.target.value)} className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2"/></label>
    <p className="text-xs text-slate-500">{lang.intro}</p><button disabled={status==='sending'} className="rounded-md bg-orange-600 px-4 py-2.5 font-bold text-white disabled:opacity-50">{lang.send}</button>
    {status==='pending'&&<p role="status" className="text-sm text-emerald-700">{lang.pending}</p>}
    {status==='moderation'&&<p role="alert" className="text-sm text-red-700">{lang.moderation}</p>}
    {status==='error'&&<p role="alert" className="text-sm text-red-700">{lang.error}</p>}
    {status==='voted'&&<p role="status" className="text-sm text-amber-700">{lang.voted}</p>}
   </form>
  </div>
 </section>
}
