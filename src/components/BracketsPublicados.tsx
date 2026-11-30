import { useState } from 'react';
import { api } from '../services/api';

// Cruces finales (bracket) que el administrador publicó con «Publicar en vista pública».
// Aparecen solos, en la web y en la app, apenas se publican.
export function esBracketPublicado(p: any) {
  return /bracket/i.test(String(p?.tipoFase ?? ''));
}

export function BracketsPublicados({ lista, titulo = 'Cruces finales', id }: { lista: any[]; titulo?: string; id?: string }) {
  const [abierta, setAbierta] = useState<any | null>(null);
  const [visible, setVisible] = useState(true);
  const base = (api.defaults.baseURL ?? '').replace(/\/$/, '');
  const url = (p: any) => `${base}/publicaciones-publicas/${p.id}/imagen?v=${new Date(p.updatedAt).getTime()}`;
  const brackets = (lista ?? []).filter(esBracketPublicado);
  if (brackets.length === 0) return null;
  return (
    <section id={id} aria-label={titulo} style={{ scrollMarginTop: 120 }} className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-display font-bold text-2xl text-white uppercase tracking-wide">🏆 {titulo}</h2>
        <button type="button" aria-expanded={visible} onClick={() => setVisible(v => !v)}
          className="min-h-[48px] px-5 rounded-xl border-[1.5px] border-silver/40 text-white font-semibold bg-carbon-100">
          {visible ? 'Ocultar cruce final ▴' : 'Ver cruce final ▾'}
        </button>
      </div>
      {visible && <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {brackets.map(p => (
          <button key={p.id} type="button" onClick={() => setAbierta(p)} className="text-left rounded-xl overflow-hidden border border-orange/50 bg-carbon-50">
            <img src={url(p)} alt={p.titulo} loading="lazy" className="w-full h-auto block" />
            <div className="px-4 py-3">
              <p className="text-white font-semibold">{p.titulo}</p>
              <p className="text-silver-light text-sm">{[p.torneo, p.circuito].filter(Boolean).join(' · ')}</p>
              <p className="text-orange text-sm font-semibold mt-1">Tocá para ampliar</p>
            </div>
          </button>
        ))}
      </div>}
      {abierta && (
        <div className="fixed inset-0 z-50 bg-black/90 overflow-auto" onClick={() => setAbierta(null)}>
          <div className="min-h-full flex flex-col items-center p-3" onClick={e => e.stopPropagation()}>
            <div className="w-full max-w-5xl flex justify-between items-center py-2">
              <span className="text-white text-sm font-semibold">{abierta.titulo}</span>
              <div className="flex gap-4">
                <a href={url(abierta)} download={`${abierta.titulo}.png`} className="text-orange text-sm font-semibold">⬇ Descargar</a>
                <button type="button" className="text-white text-sm font-semibold" onClick={() => setAbierta(null)}>✕ Cerrar</button>
              </div>
            </div>
            <img src={url(abierta)} alt={abierta.titulo} className="w-full max-w-5xl h-auto" />
          </div>
        </div>
      )}
    </section>
  );
}
