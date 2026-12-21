import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { api } from '../services/api';
import { socket } from '../services/socket';
import { LoadingSpinner } from '../components/ui';
import { BracketsPublicados } from '../components/BracketsPublicados';
import { ENTREGAS, publicadas } from '../config/memorias';
import { NOTAS as NOTAS_WEB, publicadasNotas } from '../config/notas';
import { PANAMERICANO_2026 } from '../config/panamericano2026';
import {
  YOUTUBE_EMBED_URL, CANAL_YOUTUBE_URL, CONTACTO, SALUDO_TEMPORAL, TRANSMISION_PRESENTADA_POR,
  AUSPICIANTE_PRINCIPAL, AUSPICIANTE_ARCHIVO, AUSPICIANTES_OFICIALES, VIDEOS, NOTAS,
  PANAMERICANO_PROXIMO, MUNDIAL, Auspiciante,
} from '../config/portadaConfig';

const CATEGORIAS: { key: string; label: string }[] = [
  { key: 'general', label: 'General' },
  { key: 'master',  label: 'Máster' },
  { key: 'primera', label: 'Primera' },
  { key: 'segunda', label: 'Segunda' },
  { key: 'tercera', label: 'Tercera' },
];

const nombre = (p: any) => p ? `${p.firstName ?? ''} ${p.lastName ?? ''}`.trim() : '—';

function contactoHref(asunto: string): string | null {
  if (CONTACTO.whatsapp) return `https://wa.me/${CONTACTO.whatsapp}?text=${encodeURIComponent(asunto)}`;
  if (CONTACTO.email) return `mailto:${CONTACTO.email}?subject=${encodeURIComponent(asunto)}`;
  return null;
}

function Logo({ a, className }: { a: Auspiciante; className?: string }) {
  const img = <img src={a.logo} alt={a.nombre} className={className ?? 'max-h-full max-w-full object-contain'} />;
  return a.url ? <a href={a.url} target="_blank" rel="noopener noreferrer" className="flex items-center justify-center w-full h-full">{img}</a> : <div className="flex items-center justify-center w-full h-full">{img}</div>;
}

// Solo en vista previa (?borrador=1): muestra donde irian los avisos de auspiciantes
function Espacio({ n, texto, className }: { n: number; texto: string; className?: string }) {
  return (
    <div className={`border-2 border-dashed border-orange-light/70 rounded-xl flex items-center justify-center gap-3 text-center px-3 ${className ?? ''}`} role="note">
      <span className="shrink-0 w-8 h-8 rounded-full bg-orange-light text-carbon font-extrabold flex items-center justify-center">{n}</span>
      <span className="text-orange-light font-semibold text-sm md:text-base">SIMULACRO · {texto}</span>
    </div>
  );
}

const H2 = 'font-display font-extrabold uppercase tracking-wide text-white text-3xl md:text-4xl leading-tight';

export default function PortadaPage() {
  const [loading, setLoading] = useState(true);
  const [torneos, setTorneos] = useState<{ id: number; name: string }[]>([]);
  const [todosTorneos, setTodosTorneos] = useState<{ id: number; name: string; year: number; active: boolean }[]>([]);
  const [jugadores, setJugadores] = useState<{ id: number; nombre: string; categoria: string; club: string; departamento: string }[]>([]);
  const [afiches, setAfiches] = useState<any[]>([]);
  const [afSel, setAfSel] = useState<any | null>(null);
  const [busca, setBusca] = useState('');
  const [torneoSel, setTorneoSel] = useState<number | null>(null);
  const [torneoTocado, setTorneoTocado] = useState(false); // el cruce final solo se ve cuando la persona elige el torneo
  const [enJuego, setEnJuego] = useState<any[]>([]);
  const [proximos, setProximos] = useState<any[]>([]);
  // Con una sede elegida se piden al servidor los partidos de esa sede (incluye los que aun no tienen mesa pero ya estan asignados a la sede o a su serie)
  const [enJuegoSede, setEnJuegoSede] = useState<any[]>([]);
  const [proximosSede, setProximosSede] = useState<any[]>([]);
  const [proxMax, setProxMax] = useState(8);
  const [verTx, setVerTx] = useState(false);          // panel del video abierto
  const [sedeVideo, setSedeVideo] = useState<number | null>(null); // sede elegida dentro del panel del video
  const sedeRef = useRef<number | null>(null);
  const [ranking, setRanking] = useState<any[]>([]);
  const [rankingCargado, setRankingCargado] = useState(false);
  const [cat, setCat] = useState('general');
  const [txs, setTxs] = useState<any[]>([]);
  const [txSel, setTxSel] = useState<number | null>(null);
  const [sedeSel, setSedeSel] = useState<number | null>(null); // null = todas las sedes
  const [rankAbierto, setRankAbierto] = useState(false);
  const [clubesAbierto, setClubesAbierto] = useState(false);
  const [panaAbierto, setPanaAbierto] = useState(false);
  const [rankTorneo, setRankTorneo] = useState<number | null>(null); // torneo elegido dentro de la seccion Ranking
  const [rankEligiendo, setRankEligiendo] = useState(false);
  const [sedesApi, setSedesApi] = useState<{ id: number; name: string }[]>([]);
  // Modo prueba: /portada?canal=UCxxxxxxxxxxxxxxxxxxxxxx muestra el directo de ese canal.
  const [params] = useSearchParams();
  const canalPrueba = params.get('canal') ?? '';
  // Vista previa (?borrador=1): muestra tambien las entregas de Memorias en borrador, solo para quien tiene el enlace
  const vistaPrevia = params.get('borrador') === '1';
  const qv = vistaPrevia ? '?borrador=1' : '';
  const notasWeb = vistaPrevia ? [...NOTAS_WEB] : publicadasNotas();
  const entregasVisibles = vistaPrevia ? [...ENTREGAS].sort((a, b) => b.numero - a.numero) : publicadas();
  useEffect(() => {
    if (!vistaPrevia) return;
    const m = document.createElement('meta'); m.name = 'robots'; m.content = 'noindex'; document.head.appendChild(m);
    return () => { m.remove(); };
  }, [vistaPrevia]);
  const sedesTx = useMemo(() => {
    const m = new Map<number, string>();
    txs.forEach(x => { if (!m.has(x.venueId)) m.set(x.venueId, x.sede); });
    return [...m.entries()].map(([id, nombre]) => ({ id, nombre }));
  }, [txs]);
  // Sede del video: la elegida en el panel; si no, la sede elegida arriba (si transmite); si no, la primera que transmite
  const sedeVideoEf = sedesTx.some(x => x.id === sedeVideo) ? sedeVideo : (sedesTx.some(x => x.id === sedeSel) ? sedeSel : (sedesTx[0]?.id ?? null));
  const mesasVideo = txs.filter(x => x.venueId === sedeVideoEf);
  const txActual = mesasVideo.find(x => x.tableId === txSel) ?? mesasVideo[0] ?? null;
  const hayDirectos = txs.length > 0 || !!canalPrueba;
  const verPanel = hayDirectos && (verTx || !!canalPrueba);
  const embedUrl = /^UC[\w-]{22}$/.test(canalPrueba)
    ? `https://www.youtube.com/embed/live_stream?channel=${canalPrueba}&rel=0&modestbranding=1&iv_load_policy=3&playsinline=1`
    : txActual
      ? (String(txActual.canal).startsWith('v:')
          ? `https://www.youtube.com/embed/${String(txActual.canal).slice(2)}?autoplay=1&rel=0&modestbranding=1&iv_load_policy=3&playsinline=1`
          : `https://www.youtube.com/embed/live_stream?channel=${txActual.canal}&rel=0&modestbranding=1&iv_load_policy=3&playsinline=1`)
      : YOUTUBE_EMBED_URL;
  const partidoDeMesa = (tableId: number) => enJuego.find(m => m?.table?.id === tableId);
  const textoPartido = (tableId: number) => {
    const m = partidoDeMesa(tableId);
    return m ? `${nombre(m.playerA)} vs ${nombre(m.playerB)}` : 'Transmisión en vivo';
  };

  useEffect(() => { document.title = 'Federación de Billar del Uruguay'; }, []);

  const cargarPartidos = () => {
    Promise.all([
      api.get('/matches?status=en_juego'),
      api.get('/matches?status=asignado'),
      api.get('/matches?status=pendiente'),
      api.get('/publicaciones/circuitos').catch(() => ({ data: [] })),
    ]).then(([a, b, c, t]) => {
      setEnJuego(a.data);
      setProximos([...b.data, ...c.data]);
      const v = sedeRef.current;
      if (v != null) {
        Promise.all([api.get(`/matches?status=en_juego&venueId=${v}`), api.get(`/matches?status=asignado&venueId=${v}`), api.get(`/matches?status=pendiente&venueId=${v}`)])
          .then(([sa, sb, sc]) => { if (sedeRef.current === v) { setEnJuegoSede(sa.data); setProximosSede([...sb.data, ...sc.data]); } })
          .catch(() => {});
      }
      const act = (t.data as any[]).filter(x => x.active === true).map(x => ({ id: x.id, name: x.name }));
      setTorneos(act);
      setTodosTorneos((t.data as any[]).map(x => ({ id: x.id, name: x.name, year: x.year, active: x.active === true })));
      setLoading(false);
    }).catch(() => setLoading(false));
  };

  useEffect(() => {
    sedeRef.current = sedeSel;
    setProxMax(8);
    if (sedeSel == null) { setEnJuegoSede([]); setProximosSede([]); return; }
    Promise.all([api.get(`/matches?status=en_juego&venueId=${sedeSel}`), api.get(`/matches?status=asignado&venueId=${sedeSel}`), api.get(`/matches?status=pendiente&venueId=${sedeSel}`)])
      .then(([a, b, c]) => { if (sedeRef.current === sedeSel) { setEnJuegoSede(a.data); setProximosSede([...b.data, ...c.data]); } })
      .catch(() => {});
  }, [sedeSel]);

  const cargarTx = () => { api.get('/transmisiones').then(r => setTxs(r.data ?? [])).catch(() => setTxs([])); };

  useEffect(() => {
    cargarPartidos();
    cargarTx();
    socket.emit('join:public');
    socket.on('transmision:updated', cargarTx);
    socket.on('match:updated', cargarPartidos);
    socket.on('table:updated', cargarPartidos);
    const refresco = setInterval(cargarPartidos, 60000); // por si se arman partidos nuevos sin aviso en tiempo real
    return () => { clearInterval(refresco); socket.off('transmision:updated', cargarTx); socket.off('match:updated', cargarPartidos); socket.off('table:updated', cargarPartidos); };
  }, []);

  // Sin torneo elegido de entrada: la persona elige y recién ahí se abren los partidos y el cruce final.


  useEffect(() => {
    if (rankTorneo == null) return;
    setRankingCargado(false);
    api.get(`/acumulado/${rankTorneo}`)
      .then(r => setRanking(r.data ?? []))
      .catch(() => setRanking([]))
      .finally(() => setRankingCargado(true));
  }, [rankTorneo]);

  // Sedes del torneo elegido (por departamento y por partidos), aunque hoy no tengan nada en juego
  useEffect(() => {
    if (torneoSel == null) return;
    api.get(`/portada/sedes?tournamentId=${torneoSel}`).then(r => setSedesApi(r.data ?? [])).catch(() => setSedesApi([]));
  }, [torneoSel]);

  const [docs, setDocs] = useState<{ id: number; titulo: string; descripcion: string | null; bytes: number; actualizado: string; version: string }[]>([]);
  useEffect(() => { api.get('/documentos').then(r => setDocs(r.data ?? [])).catch(() => setDocs([])); }, []);
  useEffect(() => { api.get('/afiches').then(r => setAfiches(r.data ?? [])).catch(() => setAfiches([])); }, []);
  useEffect(() => { api.get('/portada/jugadores').then(r => setJugadores(r.data ?? [])).catch(() => setJugadores([])); }, []);
  const [contactos, setContactos] = useState<{ nombre: string; direccion: string; ciudad: string; telefono: string }[]>([]);
  useEffect(() => { api.get('/portada/contactos').then(r => setContactos(r.data ?? [])).catch(() => setContactos([])); }, []);
  const [publicadasPub, setPublicadasPub] = useState<any[]>([]);
  useEffect(() => { api.get('/publicaciones-publicas').then(r => setPublicadasPub(r.data ?? [])).catch(() => setPublicadasPub([])); }, []);
  const quitar = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  // Une cada club con su sede por nombre (sin tildes, espacios ni signos; uno contenido en el otro).
  const clave = (t: string) => quitar(t).replace(/[^a-z0-9]/g, '');
  const contactoDe = (club: string) => {
    const c = clave(club);
    if (c.length < 3) return null;
    const hits = contactos.filter(x => { const k = clave(x.nombre); return k.length >= 3 && (k === c || k.includes(c) || c.includes(k)); });
    if (hits.length === 0) return null;
    hits.sort((a, b) => Math.abs(clave(a.nombre).length - c.length) - Math.abs(clave(b.nombre).length - c.length));
    return hits[0];
  };
  const gruposF = useMemo(() => {
    const q = quitar(busca.trim());
    const m = new Map<string, typeof jugadores>();
    jugadores.forEach(j => {
      const club = j.club || 'Sin club';
      if (q && !quitar(j.nombre).includes(q) && !quitar(club).includes(q)) return;
      m.set(club, [...(m.get(club) ?? []), j]);
    });
    return [...m.entries()].sort((x, y) => (x[0] === 'Sin club' ? 1 : y[0] === 'Sin club' ? -1 : x[0].localeCompare(y[0])));
  }, [jugadores, busca]);
  const esPana = (n: string) => /panamericano/i.test(n);
  const torneosPasados = todosTorneos.filter(x => !x.active && !esPana(x.name));

  const torneoNombre = torneos.find(t => t.id === torneoSel)?.name ?? '';
  const delTorneo = (m: any) => torneoSel != null && m?.phase?.circuit?.tournament?.id === torneoSel;
  // Proximos: solo partidos ya formados (con los dos jugadores definidos), no las llaves que todavia esperan a sus rivales
  const formado = (m: any) => !!m?.playerA && !!m?.playerB;
  const enJuegoF = useMemo(() => (sedeSel == null ? enJuego : enJuegoSede).filter(delTorneo).slice(0, 6), [enJuego, enJuegoSede, torneoSel, sedeSel]);
  const proximosTodos = useMemo(() => (sedeSel == null ? proximos : proximosSede).filter(delTorneo).filter(formado), [proximos, proximosSede, torneoSel, sedeSel]);
  const proximosF = proximosTodos.slice(0, proxMax);
  // Sedes del torneo elegido: las que tienen partidos en juego o programados, mas las que transmiten
  const sedesTorneo = useMemo(() => {
    const m = new Map<number, string>();
    [...enJuego, ...proximos.filter(formado)].filter(delTorneo).forEach(x => { const v = x?.table?.venue; if (v?.id) m.set(v.id, v.name); });
    txs.forEach(x => { if (!m.has(x.venueId)) m.set(x.venueId, x.sede); });
    sedesApi.forEach(v => { if (!m.has(v.id)) m.set(v.id, v.name); });
    return [...m.entries()].map(([id, nom]) => ({ id, nombre: nom, envivo: txs.some(x => x.venueId === id) })).sort((x, y) => x.nombre.localeCompare(y.nombre));
  }, [enJuego, proximos, txs, torneoSel, sedesApi]);
  const variasSedes = sedesTorneo.length > 1; // varias sedes: las mesas y partidos muestran el nombre de la sede
  const rankingF = useMemo(() => ranking.filter(e => cat === 'general' || e.player?.category?.name === cat).slice(0, 10), [ranking, cat]);

  const hrefAuspiciar = contactoHref('Quiero auspiciar a la FEBIU');
  const hrefMundial = contactoHref('Quiero ser sponsor del Mundial de Billar 2027');
  const hayAuspiciantes = !!AUSPICIANTE_PRINCIPAL || AUSPICIANTES_OFICIALES.length > 0;

  if (loading) return <div className="min-h-screen bg-carbon flex items-center justify-center"><LoadingSpinner /></div>;

  const btnNav = 'min-h-[44px] shrink-0 inline-flex items-center px-3 rounded-lg font-semibold text-sm text-silver-light hover:text-orange-light';
  const card = 'bg-carbon-100 border border-silver/15 rounded-2xl';

  return (
    <div className="min-h-screen bg-carbon text-silver-light font-body">
      {/* Encabezado */}
      {vistaPrevia && <div className="bg-orange text-carbon text-center font-bold py-2 px-4 text-sm">VISTA PREVIA · Simulacro de la portada con el material en borrador y los espacios para auspiciantes (cuadros naranjas punteados). Solo la ves vos con este enlace.</div>}
      <header className="sticky top-0 z-40 bg-carbon/95 backdrop-blur border-b border-silver/15">
        <div className="max-w-6xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <Link to="/portada" className="flex items-center gap-3 min-w-0">
            <img src="/logo-febiu.png" alt="Logo de la Federación de Billar del Uruguay" className="w-12 h-12 md:w-14 md:h-14 rounded-full object-cover" />
            <span className="font-display font-extrabold uppercase tracking-wide text-white text-xl md:text-2xl leading-tight">Federación de Billar del Uruguay</span>
          </Link>
          <nav aria-label="Principal" className="flex gap-1 w-full md:w-auto overflow-x-auto whitespace-nowrap -mx-1 px-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            <a href="#torneos" className={btnNav}>Inicio</a>
            <a href="#ranking" className={btnNav} onClick={() => { if (rankTorneo == null) setRankEligiendo(true); }}>Rankings</a>
            {afiches.length > 0 && <a href="#campeonatos" className={btnNav}>Campeonatos</a>}
            {entregasVisibles.length > 0 && <a href="#memorias" className={btnNav}>Memorias</a>}
            {VIDEOS.length > 0 && <a href="#videos" className={btnNav}>Videos</a>}
            {(NOTAS.length > 0 || notasWeb.length > 0) && <a href="#notas" className={btnNav}>Notas</a>}
            {docs.length > 0 && <a href="#reglamento" className={btnNav}>Reglamento</a>}
            <a href="#clubes" className={btnNav} onClick={() => { setClubesAbierto(true); setTimeout(() => document.getElementById('buscar-jugador')?.focus({ preventScroll: true }), 400); }}>Jugadores</a>
            <a href="#clubes" className={btnNav} onClick={() => setClubesAbierto(true)}>Clubes</a>
            <a href="#panamericano" className={btnNav} onClick={() => setPanaAbierto(true)}>Panamericano</a>
            <a href="#mundial" className={`${btnNav} !text-orange-light`}>Mundial 2027</a>
          </nav>
        </div>
      </header>

      {/* Saludo temporal (se saca poniendo SALUDO_TEMPORAL = null en portadaConfig.ts) */}
      {SALUDO_TEMPORAL && (
        <section aria-label="Saludo de fin de año" className="max-w-2xl mx-auto px-4 pt-6">
          <img src={SALUDO_TEMPORAL.imagen} alt={SALUDO_TEMPORAL.alt} width={1254} height={1254} className="w-full h-auto rounded-2xl border border-silver/15 shadow-2xl" />
        </section>
      )}
      {/* Espacio 1: auspiciante principal, enseguida del encabezado (lo primero que ve el visitante) */}
      {(AUSPICIANTE_PRINCIPAL || vistaPrevia) && (
        <section aria-label="Auspiciante principal" className="max-w-6xl mx-auto px-4 pt-4">
          {AUSPICIANTE_PRINCIPAL ? (
            <div className="w-full h-[110px] md:h-[140px] bg-carbon-100 border border-silver/15 rounded-xl p-3"><Logo a={AUSPICIANTE_PRINCIPAL} /></div>
          ) : (
            <Espacio n={1} texto="Espacio 1 · Auspiciante principal (banner grande, lo primero que se ve)" className="w-full h-[110px] md:h-[140px]" />
          )}
        </section>
      )}
      {/* Aviso del Mundial 2027: confirmado por la UMB (tira bajo el banner del auspiciante principal) */}
      <div className="max-w-6xl mx-auto px-4 pt-4">
        <a href="#mundial" className="block rounded-xl border border-orange/60 bg-gradient-to-r from-orange/20 to-carbon-100 px-4 py-3 md:px-6 md:py-4 min-h-[56px]">
          <span className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <span className="text-[11px] font-bold tracking-[0.14em] uppercase bg-orange text-carbon rounded-full px-2.5 py-1">Confirmado por la UMB</span>
            <span className="font-display font-extrabold uppercase text-white text-xl md:text-2xl leading-tight">Uruguay será sede del Mundial de Billar</span>
            <span className="text-silver-light text-base md:text-lg">{MUNDIAL.cortaFecha} · {MUNDIAL.lugar} · <span className="underline text-orange-light font-semibold">Ver más</span></span>
          </span>
        </a>
      </div>

      {/* Elegir que ver: torneo, sede y categoria. Lo primero que busca el visitante */}
      <section id="torneos" style={{ scrollMarginTop: 120 }} aria-labelledby="torneos-t" className="max-w-6xl mx-auto px-4 pt-6 flex flex-col gap-4">
        <div>
          <h1 id="torneos-t" className="font-display font-extrabold uppercase tracking-wide text-white text-3xl md:text-5xl leading-tight">Torneos FEBIU</h1>
          <p className="mt-1 text-silver-light text-lg">Elegí un torneo para ver sus partidos.</p>
        </div>
        {torneos.length === 0 ? <p className="text-silver-dark">No hay torneos en juego en este momento.</p> : (
          <div role="group" aria-label="Torneo" className="flex flex-wrap gap-3">
            {torneos.map(t => {
              const sel = t.id === torneoSel;
              return (
                <button key={t.id} type="button" aria-pressed={sel} onClick={() => { setTorneoSel(t.id); setTorneoTocado(true); setSedeSel(null); }}
                  className={`flex-1 basis-[220px] min-w-0 min-h-[64px] text-left px-4 py-3 rounded-xl border-[1.5px] ${sel ? 'border-orange bg-orange/10' : 'border-silver/30 bg-carbon-100'}`}>
                  <span className="block text-xs font-bold tracking-wider uppercase text-orange-light">{sel ? 'Viendo' : 'En juego'}</span>
                  <span className="block font-display font-bold text-xl md:text-2xl text-white leading-tight">{t.name}</span>
                </button>
              );
            })}
          </div>
        )}
      </section>

      {/* En vivo: el video solo aparece cuando hay transmisiones y la persona lo pide con el boton */}
      <section id="en-vivo" style={{ scrollMarginTop: 120 }} aria-labelledby="envivo" className="max-w-6xl mx-auto px-4 pt-5 pb-10">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
          <div className="min-w-0">
            {torneoNombre && <h2 id="envivo" className="font-display font-extrabold uppercase tracking-wide text-white text-3xl md:text-5xl leading-tight">{torneoNombre}</h2>}
            {hayDirectos && !verPanel && <p className="mt-1 text-silver-light">Hay {txs.length === 1 ? 'una transmisión' : `${txs.length} transmisiones`} en vivo ahora.</p>}
          </div>
          <button type="button" aria-expanded={verPanel || (verTx && !hayDirectos)} aria-controls="panel-envivo" onClick={() => setVerTx(v => !v)}
            className={`min-h-[56px] px-6 rounded-xl font-bold text-lg inline-flex items-center gap-3 ${verPanel || (verTx && !hayDirectos) ? 'border-[1.5px] border-silver/40 text-white bg-carbon-100' : 'bg-orange text-carbon'}`}>
            {!verPanel && hayDirectos && <span className="w-2.5 h-2.5 rounded-full bg-carbon animate-pulse" aria-hidden="true" />}
            {verPanel || (verTx && !hayDirectos) ? 'Ocultar transmisiones ▴' : 'Transmisiones en vivo'}
          </button>
        </div>
        {/* Cruce final del torneo elegido: aparece solo cuando el administrador lo publica */}
        <div className="mb-6"><BracketsPublicados lista={publicadasPub.filter(p => p.tournamentId === torneoSel)} titulo={`Cruce final · ${torneoNombre || 'Torneo'}`} id="cruces-finales" /></div>
        {verTx && !hayDirectos && (
          <div id="panel-envivo" role="status" className="mb-5 rounded-xl border border-silver/35 bg-carbon-100 px-5 py-6 text-center">
            <p className="text-white text-xl md:text-2xl font-semibold">En este momento no hay transmisiones en vivo.</p>
            <p className="mt-2 text-silver-light text-base md:text-lg">Cuando haya partidos transmitiendo, vas a poder elegir la sede y la mesa desde este botón.</p>
          </div>
        )}
        {vistaPrevia && !verPanel && !TRANSMISION_PRESENTADA_POR && <div className="mb-5"><Espacio n={4} texto="Espacio 4 · «Transmisión presentada por…» (irá junto al video en vivo)" className="h-[64px]" /></div>}
        <div className="flex flex-col lg:flex-row gap-6 items-start">
          {verPanel && (
          <div id="panel-envivo" className="w-full lg:flex-[2] min-w-0 flex flex-col gap-4">
            {sedesTx.length > 1 && (
              <div>
                <div className="text-xs font-semibold tracking-widest uppercase text-silver-dark mb-1.5">Sedes transmitiendo en vivo</div>
                <div role="group" aria-label="Sede que transmite" className="flex gap-2 overflow-x-auto pb-1">
                  {sedesTx.map(sx => (
                    <button key={sx.id} type="button" aria-pressed={sedeVideoEf === sx.id} onClick={() => { setSedeVideo(sx.id); setTxSel(null); }}
                      className={`flex-none min-h-[48px] px-4 rounded-full border font-semibold text-[15px] whitespace-nowrap ${sedeVideoEf === sx.id ? 'bg-orange border-orange text-carbon font-bold' : 'border-silver/30 text-silver-light'}`}>{sx.nombre}</button>
                  ))}
                </div>
              </div>
            )}
            {mesasVideo.length > 1 && (
              <div>
                <div className="text-xs font-semibold tracking-widest uppercase text-silver-dark mb-1.5">Elegí la mesa</div>
                <div role="group" aria-label="Mesa" className="flex flex-wrap gap-2">
                  {mesasVideo.map(x => {
                    const sel = txActual?.tableId === x.tableId;
                    return (
                      <button key={x.tableId} type="button" aria-pressed={sel} onClick={() => setTxSel(x.tableId)}
                        className={`flex-1 basis-[200px] min-w-0 min-h-[56px] text-left px-3 py-2 rounded-xl border-[1.5px] ${sel ? 'border-orange bg-orange/10' : 'border-silver/30 bg-carbon-100'}`}>
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-bold text-white">Mesa {x.mesa}</span>
                          {sel && <span className="text-xs font-bold text-orange-light uppercase tracking-wider">Viendo</span>}
                        </div>
                        <div className="text-sm text-silver truncate">{textoPartido(x.tableId)}</div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
            <div className="relative w-full aspect-video bg-black border border-silver/15 rounded-2xl overflow-hidden">
              {embedUrl ? (
                <iframe
                  src={embedUrl}
                  referrerPolicy="strict-origin-when-cross-origin"
                  title="Transmisión en vivo"
                  className="absolute inset-0 w-full h-full"
                  allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              ) : (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 text-center px-4">
                  <span className="text-silver text-lg">Próxima transmisión en vivo</span>
                  {CANAL_YOUTUBE_URL && <a href={CANAL_YOUTUBE_URL} target="_blank" rel="noopener noreferrer" className="min-h-[48px] inline-flex items-center px-5 rounded-lg bg-orange text-carbon font-bold">Ver canal de YouTube</a>}
                </div>
              )}
            </div>
            {txActual && !canalPrueba && /^UC[\w-]{22}$/.test(String(txActual.canal)) && (
              <a href={`https://www.youtube.com/channel/${txActual.canal}/live`} target="_blank" rel="noopener noreferrer" className="min-h-[48px] inline-flex items-center justify-center px-5 rounded-lg border border-silver/35 text-white font-semibold">¿No se ve el video? Abrilo en YouTube</a>
            )}
            {txActual && !canalPrueba && (
              <div>
                <h2 className="font-display font-extrabold uppercase tracking-wide text-white text-2xl md:text-3xl leading-tight">{txActual.sede} · Mesa {txActual.mesa}</h2>
                <p className="mt-1 text-lg text-silver-light">{textoPartido(txActual.tableId)}</p>
              </div>
            )}
            {vistaPrevia && !TRANSMISION_PRESENTADA_POR && <Espacio n={4} texto="Espacio 4 · «Transmisión presentada por…» (irá junto al video en vivo)" className="h-[64px]" />}
            {TRANSMISION_PRESENTADA_POR && (
              <div className="flex flex-col gap-2">
                <span className="text-xs font-semibold tracking-widest uppercase text-silver-dark">Transmisión presentada por</span>
                <div className="w-[320px] max-w-full h-16"><Logo a={TRANSMISION_PRESENTADA_POR} /></div>
              </div>
            )}
          </div>
          )}

          {torneoSel != null && (
          <div className={verPanel ? 'w-full lg:flex-1 min-w-0 flex flex-col gap-4' : 'w-full grid md:grid-cols-2 gap-4 items-start'}>
            <div className={`${card} p-4`}>
              <h2 className="font-display font-bold uppercase tracking-wide text-white text-2xl mb-1">Partidos en juego</h2>
              {enJuegoF.length === 0 ? <p className="text-silver-dark py-3">No hay partidos en juego en este momento.</p> : enJuegoF.map(m => (
                <div key={m.id} className="flex items-center justify-between gap-3 py-3 border-t border-silver/10">
                  <div className="min-w-0">
                    <div className="text-xs font-semibold tracking-wider uppercase text-silver-dark">{sedeSel == null && variasSedes && m.table?.venue?.name ? `${m.table.venue.name} · ` : ''}Mesa {m.table?.number ?? '—'}</div>
                    <div className="font-semibold text-white">{nombre(m.playerA)} <span className="text-silver-dark">vs</span> {nombre(m.playerB)}</div>
                  </div>
                  <div className="font-mono font-semibold text-orange-light text-lg whitespace-nowrap">{m.result ? `${m.result.setsA} – ${m.result.setsB}` : 'vs'}</div>
                </div>
              ))}
            </div>

            <div className={`${card} p-4`}>
              <h2 className="font-display font-bold uppercase tracking-wide text-white text-2xl mb-1">Próximos partidos</h2>
              {proximosF.length === 0 ? <p className="text-silver-dark py-3">No hay partidos programados.</p> : proximosF.map(m => (
                <div key={m.id} className="py-3 border-t border-silver/10">
                  <div className="text-xs font-semibold tracking-wider uppercase text-silver-dark">{m.table?.number ? `${sedeSel == null && variasSedes && m.table?.venue?.name ? `${m.table.venue.name} · ` : ''}Mesa ${m.table.number}` : (m.phase?.name ?? '')}</div>
                  <div className="font-semibold text-white">{nombre(m.playerA)} <span className="text-silver-dark">vs</span> {nombre(m.playerB)}</div>
                </div>
              ))}
              {proximosTodos.length > proxMax && (
                <button type="button" onClick={() => setProxMax(n => n + 8)} className="mt-2 w-full min-h-[48px] rounded-xl border border-silver/35 text-white font-semibold">Ver más partidos ({proximosTodos.length - proxMax} más)</button>
              )}
            </div>

            <Link to="/publico" className={`min-h-[52px] flex items-center justify-center rounded-xl border border-silver/35 text-white font-semibold ${verPanel ? '' : 'md:col-span-2'}`}>Ver todos los partidos y resultados</Link>
          </div>
          )}
        </div>
      </section>

      {/* Temporada */}
      <section id="temporada" style={{ scrollMarginTop: 120 }} aria-labelledby="temporada-t" className="max-w-6xl mx-auto px-4 pb-10 flex flex-col gap-5">
        <h2 id="temporada-t" className={H2}>La temporada</h2>
        <div className="flex flex-wrap gap-4">
          {[
            { estado: 'En juego ahora', activo: true, titulo: 'Departamentales', sub: 'Todos los departamentos, circuito por circuito' },
            { estado: 'En juego ahora', activo: true, titulo: 'Nacionales', sub: 'Los mejores de cada departamento' },
            { estado: PANAMERICANO_PROXIMO, activo: false, titulo: 'Panamericano', sub: 'Billar de todo el continente' },
          ].map(c => (
            <div key={c.titulo} className={`${card} flex-1 basis-[260px] min-w-0 p-5 flex flex-col gap-2 items-start`}>
              <span className={`inline-flex items-center min-h-[28px] px-3 rounded-full text-xs font-bold tracking-wider uppercase ${c.activo ? 'bg-orange text-carbon' : 'border border-silver/40 text-silver-light'}`}>{c.estado}</span>
              <h3 className="font-display font-bold text-3xl text-white leading-tight">{c.titulo}</h3>
              <span className="text-silver">{c.sub}</span>
            </div>
          ))}
        </div>
        {torneosPasados.length > 0 && (
          <div>
            <p className="text-sm font-semibold tracking-widest uppercase text-silver-dark mb-2">Torneos ya jugados</p>
            <div className="flex flex-wrap gap-2">
              {torneosPasados.map(x => <span key={x.id} className="inline-flex items-center min-h-[36px] px-4 rounded-full border border-silver/25 text-silver-light text-sm">{x.name} · {x.year}</span>)}
            </div>
          </div>
        )}
      </section>

      {/* Ranking */}
      <section id="ranking" style={{ scrollMarginTop: 120 }} aria-labelledby="ranking-t" className="bg-[#0e0e0e] border-y border-silver/15">
        <div className="max-w-6xl mx-auto px-4 py-5 flex flex-col gap-5">
          <div>
            <h2 id="ranking-t" className={H2}>Ranking acumulado</h2>
            {vistaPrevia && <Espacio n={6} texto="Espacio 6 · «Ranking presentado por…»" className="h-[56px] mt-3" />}
            <p className="text-silver-dark mt-1">Elegí un torneo para ver su ranking.</p>
          </div>
          {rankTorneo == null || rankEligiendo ? (
            <div className="flex flex-col gap-3">
              {!rankEligiendo ? (
                <button type="button" onClick={() => setRankEligiendo(true)} className="self-start min-h-[52px] px-6 rounded-xl bg-orange text-carbon font-bold text-lg">Seleccionar torneo ▾</button>
              ) : (
                <>
                  <div className="text-xs font-semibold tracking-widest uppercase text-silver-dark">Elegí el torneo</div>
                  {torneos.length === 0 ? <p className="text-silver-dark">No hay torneos en juego en este momento.</p> : (
                    <div role="group" aria-label="Torneo del ranking" className="flex flex-wrap gap-3">
                      {torneos.map(t => (
                        <button key={t.id} type="button" onClick={() => { setRankTorneo(t.id); setRankEligiendo(false); setRankAbierto(false); }}
                          className={`flex-1 basis-[220px] min-w-0 min-h-[56px] text-left px-4 py-3 rounded-xl border-[1.5px] ${t.id === rankTorneo ? 'border-orange bg-orange/10' : 'border-silver/30 bg-carbon-100'}`}>
                          <span className="block font-display font-bold text-xl text-white leading-tight">{t.name}</span>
                        </button>
                      ))}
                    </div>
                  )}
                  {rankTorneo != null && <button type="button" onClick={() => setRankEligiendo(false)} className="self-start min-h-[44px] px-4 rounded-lg border border-silver/35 text-white font-semibold text-sm">Cancelar</button>}
                </>
              )}
            </div>
          ) : (
            <div className="flex flex-wrap items-center gap-3">
              <span className="font-display font-bold text-2xl text-white">{torneos.find(t => t.id === rankTorneo)?.name ?? 'Torneo'}</span>
              <button type="button" aria-expanded={rankAbierto} aria-controls="ranking-panel" onClick={() => setRankAbierto(v => !v)} className="min-h-[52px] px-6 rounded-xl bg-orange text-carbon font-bold text-lg">{rankAbierto ? 'Ocultar ranking ▴' : 'Ver ranking ▾'}</button>
              <button type="button" onClick={() => setRankEligiendo(true)} className="min-h-[44px] px-4 rounded-lg border border-silver/35 text-white font-semibold text-sm">Cambiar torneo</button>
            </div>
          )}
          {rankAbierto && rankTorneo != null && !rankEligiendo && (
          <div id="ranking-panel" className="flex flex-col gap-5">
          <div role="group" aria-label="Categoría" className="flex gap-2 overflow-x-auto pb-1">
            {CATEGORIAS.map(c => (
              <button key={c.key} type="button" aria-pressed={cat === c.key} onClick={() => setCat(c.key)}
                className={`flex-none min-h-[46px] px-5 rounded-full border font-semibold text-[15px] ${cat === c.key ? 'bg-orange border-orange text-carbon font-bold' : 'border-silver/30 text-silver-light'}`}>{c.label}</button>
            ))}
          </div>
          <div className={`${card} overflow-hidden`}>
            {!rankingCargado ? <div className="p-6"><LoadingSpinner /></div> : rankingF.length === 0 ? (
              <p className="text-silver-dark p-6">El ranking se publica al terminar cada circuito.</p>
            ) : (
              <>
                <div className="grid grid-cols-[44px_minmax(0,1fr)_64px] gap-3 px-4 py-3 bg-carbon-50 text-xs font-semibold tracking-widest uppercase text-silver-dark">
                  <span>Pos.</span><span>Jugador</span><span className="text-right">Puntos</span>
                </div>
                {rankingF.map((e, i) => (
                  <div key={e.id} className="grid grid-cols-[44px_minmax(0,1fr)_64px] gap-3 px-4 py-3 border-t border-silver/10 items-center">
                    <span className="font-display font-extrabold text-2xl text-orange-light">{i + 1}</span>
                    <span className="min-w-0">
                      <span className="block font-semibold text-white truncate">{e.player?.lastName} {e.player?.firstName}</span>
                      {e.player?.club && <span className="block text-sm text-silver truncate">{e.player.club}</span>}
                    </span>
                    <span className="text-right font-mono font-semibold text-white">{e.points}</span>
                  </div>
                ))}
              </>
            )}
          </div>
          <Link to="/ranking-final" className="min-h-[52px] flex items-center justify-center rounded-xl border border-silver/35 text-white font-semibold sm:w-fit sm:px-8">Ver ranking completo</Link>
          </div>
          )}
        </div>
      </section>

      {/* Campeonatos de los clubes (afiches) */}
      {afiches.length > 0 && (
        <section id="campeonatos" style={{ scrollMarginTop: 120 }} aria-labelledby="campeonatos-t" className="max-w-6xl mx-auto px-4 pb-10 flex flex-col gap-5">
          <h2 id="campeonatos-t" className={H2}>Campeonatos de los clubes</h2>
          <p className="text-silver-dark -mt-2">En curso y próximos. Tocá un afiche para verlo grande.</p>
          <div className="flex flex-wrap gap-4">
            {afiches.map(a => {
              const f = (s: string) => s.split('-').reverse().join('/');
              const url = `${api.defaults.baseURL}/afiches/${a.id}/imagen?v=${a.version}`;
              return (
                <div key={a.id} className={`${card} flex-1 basis-[240px] max-w-[320px] min-w-0 overflow-hidden flex flex-col`}>
                  <button type="button" onClick={() => setAfSel({ ...a, url })} aria-label={`Ver afiche de ${a.titulo}`} className="block">
                    <img src={url} alt={`Afiche: ${a.titulo}`} loading="lazy" className="w-full aspect-[3/4] object-cover" />
                  </button>
                  <div className="p-4 flex flex-col gap-1">
                    <span className={`self-start inline-flex items-center min-h-[24px] px-3 rounded-full text-xs font-bold tracking-wider uppercase ${a.estado === 'en_curso' ? 'bg-orange text-carbon' : 'border border-silver/40 text-silver-light'}`}>{a.estado === 'en_curso' ? 'En curso' : 'Próximo'}</span>
                    <h3 className="font-display font-bold text-xl text-white leading-tight">{a.titulo}</h3>
                    <p className="text-silver-light text-sm">{a.club}{a.lugar ? ` · ${a.lugar}` : ''}</p>
                    <p className="text-silver-dark text-sm">{f(a.fechaInicio)}{a.fechaFin && a.fechaFin !== a.fechaInicio ? ` al ${f(a.fechaFin)}` : ''}</p>
                    {a.contacto && <p className="text-silver-light text-sm">Inscripciones: {a.contacto}</p>}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}
      {afSel && (
        <div role="dialog" aria-modal="true" aria-label={afSel.titulo} onClick={() => setAfSel(null)} className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4">
          <button type="button" onClick={() => setAfSel(null)} aria-label="Cerrar" className="absolute top-3 right-3 min-h-[48px] min-w-[48px] rounded-full bg-white/10 text-white text-2xl">×</button>
          <img src={afSel.url} alt={`Afiche: ${afSel.titulo}`} className="max-h-full max-w-full object-contain" onClick={e => e.stopPropagation()} />
        </div>
      )}

      {/* Separador: de aca para abajo es archivo, lectura y reglamento (distinto de los torneos) */}
      <div id="archivo" style={{ scrollMarginTop: 120 }} className="mt-4 bg-[#101010] border-y-4 border-orange/70">
        <div className="max-w-6xl mx-auto px-4 pt-10 pb-6 flex flex-col gap-4">
          <div>
            <p className="text-xs font-bold tracking-[.19em] uppercase text-orange-light">Para leer y conocer más</p>
            <h2 className="font-display font-extrabold uppercase tracking-wide text-white text-4xl md:text-6xl leading-[1] mt-1">Historia, notas y reglamento</h2>
            <p className="text-silver-light text-lg mt-2 max-w-3xl">El archivo histórico del billar uruguayo, entrevistas, videos y los documentos oficiales de la Federación.</p>
          </div>
          {AUSPICIANTE_ARCHIVO ? (
            <div className="w-full h-[90px] md:h-[110px] bg-carbon-100 border border-silver/15 rounded-xl p-3"><Logo a={AUSPICIANTE_ARCHIVO} /></div>
          ) : vistaPrevia ? (
            <Espacio n={7} texto="Espacio 7 · Banner de auspiciante del archivo (separa los torneos de la parte histórica)" className="w-full h-[90px] md:h-[110px]" />
          ) : null}
        </div>
      {/* Memorias del Billar Uruguayo: aparece sola cuando hay una entrega publicada */}
      {entregasVisibles.length > 0 && (() => {
        const e = entregasVisibles[0];
        return (
          <section id="memorias" style={{ scrollMarginTop: 120 }} aria-labelledby="memorias-t" className="max-w-6xl mx-auto px-4 pb-10 flex flex-col gap-5">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="text-xs font-bold tracking-[.19em] uppercase text-orange-light">Archivo histórico</p>
                <h2 id="memorias-t" className={H2}>Memorias del Billar Uruguayo</h2>
              </div>
              <Link to={`/portada/memorias${qv}`} className="min-h-[44px] inline-flex items-center font-semibold text-orange-light">Ver todas las entregas</Link>
            </div>
            <Link to={`/portada/memorias/${e.numero}${qv}`} className={`${card} overflow-hidden flex flex-col md:flex-row hover:border-orange-light/60`}>
              <img src={e.portada} alt={e.portadaAlt} loading="lazy" className="w-full md:w-1/2 h-56 md:h-auto object-cover" />
              <div className="p-6 flex flex-col gap-2 justify-center">
                <span className="text-xs font-bold tracking-[.19em] uppercase text-orange-light">Entrega n.º {e.numero}{e.estado !== 'publicado' ? ' · BORRADOR' : ''}</span>
                <h3 className="font-display font-bold text-3xl text-white leading-tight">{e.titulo}</h3>
                <p className="text-silver-light">{e.resumen}</p>
                <span className="min-h-[44px] inline-flex items-center font-semibold text-orange-light">Leer la entrega →</span>
              </div>
            </Link>
          </section>
        );
      })()}

      {/* Videos */}
      {VIDEOS.length > 0 && (
        <section id="videos" style={{ scrollMarginTop: 120 }} aria-labelledby="videos-t" className="max-w-6xl mx-auto px-4 py-10 flex flex-col gap-5">
          <h2 id="videos-t" className={H2}>Videos</h2>
          <div className="flex flex-wrap gap-5">
            {VIDEOS.map(v => (
              <article key={v.youtubeId} className={`${card} flex-1 basis-[260px] min-w-0 overflow-hidden`}>
                <div className="relative aspect-video bg-black">
                  <iframe src={`https://www.youtube.com/embed/${v.youtubeId}?rel=0&modestbranding=1&iv_load_policy=3&playsinline=1`} referrerPolicy="strict-origin-when-cross-origin" title={v.titulo} className="absolute inset-0 w-full h-full" loading="lazy" allowFullScreen />
                </div>
                <div className="p-4 flex flex-col gap-1">
                  <span className="text-xs font-semibold tracking-widest uppercase text-orange-light">{v.tipo}</span>
                  <h3 className="font-display font-bold text-2xl text-white leading-tight">{v.titulo}</h3>
                  {v.fecha && <span className="text-sm text-silver-dark">{v.fecha}</span>}
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* Notas */}
      {(NOTAS.length > 0 || notasWeb.length > 0) && (
        <section id="notas" style={{ scrollMarginTop: 120 }} aria-labelledby="notas-t" className="max-w-6xl mx-auto px-4 pb-10 flex flex-col gap-5">
          <h2 id="notas-t" className={H2}>Notas y entrevistas</h2>
          <div className="flex flex-wrap gap-5">
            {notasWeb.map(n => (
              <Link key={n.slug} to={`/portada/notas/${n.slug}${qv}`} className={`${card} flex-1 basis-[300px] min-w-0 overflow-hidden hover:border-orange-light/60`}>
                <img src={n.imagen} alt={n.imagenAlt} loading="lazy" className="w-full h-44 object-cover" />
                <div className="p-5 flex flex-col gap-2">
                  <span className="text-xs font-semibold tracking-widest uppercase text-orange-light">{n.tipo}{n.estado !== 'publicado' ? ' · BORRADOR' : ''}</span>
                  <h3 className="font-display font-bold text-2xl text-white leading-tight">{n.titulo}</h3>
                  <p className="text-silver">{n.resumen}</p>
                  <span className="text-sm text-silver-dark">{[n.fecha ? n.fecha.split('-').reverse().join('/') : '', n.autor].filter(Boolean).join(' · ')}</span>
                  <span className="min-h-[44px] inline-flex items-center font-semibold text-orange-light">Leer la nota completa →</span>
                </div>
              </Link>
            ))}
            {NOTAS.map(n => (
              <article key={n.titulo} className={`${card} flex-1 basis-[300px] min-w-0 overflow-hidden`}>
                {n.imagen && <img src={n.imagen} alt="" className="w-full h-44 object-cover" />}
                <div className="p-5 flex flex-col gap-2">
                  <span className="text-xs font-semibold tracking-widest uppercase text-orange-light">{n.tipo}</span>
                  <h3 className="font-display font-bold text-2xl text-white leading-tight">{n.titulo}</h3>
                  {n.resumen && <p className="text-silver">{n.resumen}</p>}
                  <span className="text-sm text-silver-dark">{[n.fecha, n.autor].filter(Boolean).join(' · ')}</span>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* Reglamento y documentos oficiales (PDF): aparece solo cuando hay documentos cargados */}
      {docs.length > 0 && (
        <section id="reglamento" style={{ scrollMarginTop: 120 }} aria-labelledby="reglamento-t" className="max-w-6xl mx-auto px-4 pb-10 flex flex-col gap-5">
          <h2 id="reglamento-t" className={H2}>Reglamento</h2>
          <p className="text-silver-dark -mt-2">Documentos oficiales de la Federación de Billar del Uruguay.</p>
          <div className="flex flex-col gap-4">
            {docs.map(d => {
              const url = `${api.defaults.baseURL}/documentos/${d.id}/archivo?v=${d.version}`;
              return (
                <div key={d.id} className={`${card} p-5 flex flex-col md:flex-row md:items-center gap-4`}>
                  <div className="text-5xl" aria-hidden>📄</div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-display font-bold text-2xl text-white leading-tight">{d.titulo}</h3>
                    {d.descripcion && <p className="text-silver-light mt-1">{d.descripcion}</p>}
                    <p className="text-silver-dark text-sm mt-1">PDF · {(d.bytes / 1024 / 1024).toFixed(1).replace('.', ',')} MB · actualizado el {d.actualizado.split('-').reverse().join('/')}</p>
                  </div>
                  <div className="flex flex-wrap gap-3">
                    <a href={url} target="_blank" rel="noopener noreferrer" className="min-h-[48px] inline-flex items-center px-5 rounded-lg bg-orange text-carbon font-bold">Leer</a>
                    <a href={`${url}&descargar=1`} className="min-h-[48px] inline-flex items-center px-5 rounded-lg border border-silver/40 text-white font-semibold hover:border-orange-light">Descargar PDF</a>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      </div>

      {/* Clubes y jugadores */}
      <section id="clubes" style={{ scrollMarginTop: 120 }} aria-labelledby="clubes-t" className="max-w-6xl mx-auto px-4 py-10 flex flex-col gap-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="clubes-t" className={H2}>Clubes y jugadores</h2>
          <button type="button" aria-expanded={clubesAbierto} aria-controls="clubes-panel" onClick={() => setClubesAbierto(v => !v)} className="min-h-[52px] px-6 rounded-xl bg-orange text-carbon font-bold text-lg">{clubesAbierto ? 'Ocultar ▴' : 'Ver clubes y jugadores ▾'}</button>
        </div>
        {clubesAbierto && (
        <div id="clubes-panel" className="flex flex-col gap-5">
        <label>
          <span className="sr-only">Buscar jugador o club</span>
          <input id="buscar-jugador" type="search" value={busca} onChange={e => setBusca(e.target.value)} placeholder="Buscar jugador o club" className="input w-full min-h-[52px] text-base" />
        </label>
        {gruposF.length === 0 ? <p className="text-silver-dark">No se encontró ningún jugador ni club con ese nombre.</p> : (
          <div className="flex flex-col gap-2">
            {gruposF.map(([club, lista]) => (
              <details key={club} open={!!busca.trim()} className={`${card} group`}>
                <summary className="min-h-[56px] px-4 py-3 flex items-center justify-between gap-3 cursor-pointer list-none">
                  <span className="font-display font-bold text-xl text-white">{club}</span>
                  <span className="text-silver-dark text-sm shrink-0">{lista.length} {lista.length === 1 ? 'jugador' : 'jugadores'} ▾</span>
                </summary>
                {(() => { const c = contactoDe(club); return c && (c.direccion || c.ciudad || c.telefono) ? (
                  <div className="mx-4 mb-3 rounded-lg border border-silver/20 bg-carbon px-4 py-3 text-silver-light flex flex-col gap-0.5">
                    <span className="text-xs font-semibold tracking-widest uppercase text-silver-dark">Contacto del club</span>
                    {c.direccion && <span><span className="text-silver-dark">Dirección: </span>{c.direccion}</span>}
                    {c.ciudad && <span><span className="text-silver-dark">Ciudad: </span>{c.ciudad}</span>}
                    {c.telefono && <span><span className="text-silver-dark">Teléfono: </span><a href={`tel:${c.telefono.replace(/[^0-9+]/g, '')}`} className="text-white font-semibold underline">{c.telefono}</a></span>}
                  </div>
                ) : null; })()}
                <ul className="px-4 pb-4 grid gap-x-6 gap-y-1 sm:grid-cols-2 lg:grid-cols-3">
                  {lista.map(j => (
                    <li key={j.id} className="py-1 text-silver-light"><span className="font-semibold text-white">{j.nombre}</span> <span className="text-sm text-silver">· {j.categoria}</span></li>
                  ))}
                </ul>
              </details>
            ))}
          </div>
        )}
        </div>
        )}
      </section>

      {/* Panamericano */}
      <section id="panamericano" style={{ scrollMarginTop: 120 }} aria-labelledby="pana-t" className="max-w-6xl mx-auto px-4 pb-10 flex flex-col gap-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 id="pana-t" className={H2}>Panamericano de Billar</h2>
            <p className="text-silver-dark mt-1">Próxima edición: {PANAMERICANO_PROXIMO}</p>
          </div>
          <button type="button" aria-expanded={panaAbierto} aria-controls="pana-panel" onClick={() => setPanaAbierto(v => !v)} className="min-h-[52px] px-6 rounded-xl bg-orange text-carbon font-bold text-lg">{panaAbierto ? 'Ocultar ▴' : 'Ver el Panamericano 2026 ▾'}</button>
        </div>
        {panaAbierto && (
        <div id="pana-panel" className="flex flex-col gap-5">
        <div className={`${card} p-5 flex flex-col gap-1`}>
          <span className="text-xs font-semibold tracking-widest uppercase text-orange-light">Edición {PANAMERICANO_2026.fecha}</span>
          <h3 className="font-display font-bold text-3xl text-white leading-tight">{PANAMERICANO_2026.titulo}</h3>
          <span className="text-silver">{PANAMERICANO_2026.lugar}</span>
        </div>
        <div className="flex flex-col gap-3">
          {PANAMERICANO_2026.categorias.map(c => (
            <details key={c.id} className={card}>
              <summary className="min-h-[56px] px-4 py-3 flex items-center justify-between gap-3 cursor-pointer list-none">
                <span className="font-display font-bold text-2xl text-white">{c.nombre}</span>
                <span className="text-silver text-sm text-right">
                  {c.posiciones.length > 0 ? `${c.posiciones[0].puesto}: ${c.posiciones[0].nombre}` : 'Ver fixture'} ▾
                </span>
              </summary>
              <div className="px-4 pb-5 flex flex-col gap-4">
                {c.posiciones.length > 0 ? (
                  <ol className="flex flex-col gap-1">
                    {c.posiciones.map((p, i) => (
                      <li key={i} className="flex flex-wrap items-baseline gap-x-3 text-silver-light">
                        <span className={`w-28 text-sm font-semibold tracking-wide uppercase ${i === 0 ? 'text-orange-light' : 'text-silver-dark'}`}>{p.puesto}</span>
                        <span className={i === 0 ? 'font-bold text-white text-lg' : 'font-semibold'}>{p.nombre}</span>
                        <span className="text-xs text-silver-dark">{p.pais}</span>
                      </li>
                    ))}
                  </ol>
                ) : <p className="text-silver-dark">El resultado final de esta categoría se publicará próximamente.</p>}
                <div className="flex flex-col gap-4">
                  <figure className="flex flex-col gap-1">
                    <figcaption className="text-xs font-semibold tracking-widest uppercase text-silver-dark">Fixture inicial</figcaption>
                    <a href={c.fixture} target="_blank" rel="noopener noreferrer"><img src={c.fixture} alt={`Fixture inicial del Panamericano 2026, categoría ${c.nombre}`} loading="lazy" className="w-full rounded-xl border border-silver/15" /></a>
                  </figure>
                  {c.bracket && (
                    <figure className="flex flex-col gap-1">
                      <figcaption className="text-xs font-semibold tracking-widest uppercase text-silver-dark">Cruces finales</figcaption>
                      <a href={c.bracket} target="_blank" rel="noopener noreferrer"><img src={c.bracket} alt={`Cruces finales del Panamericano 2026, categoría ${c.nombre}`} loading="lazy" className="w-full rounded-xl border border-silver/15" /></a>
                    </figure>
                  )}
                  <span className="text-sm text-silver-dark">Tocá una imagen para verla en grande.</span>
                </div>
              </div>
            </details>
          ))}
        </div>
        </div>
        )}
      </section>

      {/* Auspiciantes */}
      {(hayAuspiciantes || hrefAuspiciar || vistaPrevia) && (
        <section aria-labelledby="ausp-t" className="bg-[#0e0e0e] border-t border-silver/15">
          <div className="max-w-6xl mx-auto px-4 py-10 flex flex-col gap-5">
            {(AUSPICIANTES_OFICIALES.length > 0 || vistaPrevia) && <h2 id="ausp-t" className={H2}>Nos acompañan</h2>}
            {vistaPrevia && AUSPICIANTES_OFICIALES.length === 0 && (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[0, 1, 2, 3].map(i => <Espacio key={i} n={2} texto="Espacio 2 · Auspiciante oficial" className="h-[100px]" />)}
              </div>
            )}
            {AUSPICIANTES_OFICIALES.length > 0 && (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {AUSPICIANTES_OFICIALES.map(a => <div key={a.nombre} className="h-[100px]"><Logo a={a} /></div>)}
              </div>
            )}
            {hrefAuspiciar && (
              <div className={`${card} p-5 flex flex-col md:flex-row md:items-center md:justify-between gap-4 bg-carbon-50`}>
                <div>
                  <h3 className="font-display font-bold text-2xl md:text-3xl text-white leading-tight">¿Querés que tu marca esté en el billar uruguayo?</h3>
                  <p className="text-silver mt-1">Paquetes por torneo y por temporada, con presencia en la web, en las transmisiones y en las imágenes de resultados.</p>
                </div>
                <a href={hrefAuspiciar} target="_blank" rel="noopener noreferrer" className="min-h-[52px] inline-flex items-center justify-center px-7 rounded-xl bg-orange text-carbon font-bold text-lg whitespace-nowrap">Quiero auspiciar</a>
              </div>
            )}
          </div>
        </section>
      )}

      {/* Mundial 2027 (al final) */}
      <section id="mundial" style={{ scrollMarginTop: 120 }} aria-labelledby="mundial-t" className="max-w-6xl mx-auto px-4 py-10">
        <div className="bg-carbon-50 border border-silver/15 rounded-3xl p-6 md:p-10 flex flex-col gap-3 items-start">
          <div aria-hidden="true" className="flex gap-2">
            <span className="w-4 h-4 rounded-full" style={{ background: '#e02a2a' }} />
            <span className="w-4 h-4 rounded-full" style={{ background: '#f2f2f2' }} />
            <span className="w-4 h-4 rounded-full" style={{ background: '#f2d41a' }} />
          </div>
          <span className="text-xs font-semibold tracking-[0.12em] uppercase text-orange-light">Confirmado por la UMB · Uruguay, país sede</span>
          <h2 id="mundial-t" className="font-display font-extrabold uppercase text-white text-5xl md:text-7xl leading-[0.98]">Mundial de Billar 2027</h2>
          <p className="font-display font-bold text-orange-light text-3xl md:text-5xl leading-tight">{MUNDIAL.fecha}</p>
          <p className="text-xl md:text-2xl font-semibold text-white"><span aria-hidden="true">📍 </span>Sede: {MUNDIAL.lugar}</p>
          <p className="text-lg text-silver-light max-w-3xl">La Unión Mundial de Billar (UMB) confirmó a Uruguay como sede del Campeonato Mundial. Cuatro días con los mejores billaristas del mundo, en nuestro país: una oportunidad única para que tu marca esté presente.</p>
          {hrefMundial && <a href={hrefMundial} target="_blank" rel="noopener noreferrer" className="mt-2 min-h-[52px] inline-flex items-center justify-center text-center px-7 py-2 rounded-xl bg-orange text-carbon font-bold text-lg">Quiero ser sponsor del Mundial</a>}
        </div>
      </section>

      {/* Pie */}
      <footer className="bg-carbon-100 border-t border-silver/15">
        <div className="max-w-6xl mx-auto px-4 py-7 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <img src="/logo-febiu.png" alt="" className="w-12 h-12 rounded-full object-cover" />
            <div>
              <div className="font-display font-extrabold uppercase text-white text-lg leading-tight">Federación de Billar del Uruguay</div>
              <div className="text-sm text-silver-dark">© 2026 · Todos los derechos reservados</div>
            </div>
          </div>
          <nav aria-label="Secundario" className="flex flex-wrap gap-1">
            <Link to="/publico" className={btnNav}>Partidos</Link>
            <Link to="/ranking-final" className={btnNav}>Rankings</Link>
            {CANAL_YOUTUBE_URL && <a href={CANAL_YOUTUBE_URL} target="_blank" rel="noopener noreferrer" className={btnNav}>YouTube</a>}
          </nav>
        </div>
        {(CONTACTO.whatsapp || CONTACTO.email) && (
          <div className="max-w-6xl mx-auto px-4 pb-7 -mt-2 flex flex-wrap items-center gap-x-6 gap-y-1">
            <span className="text-sm font-semibold tracking-widest uppercase text-silver-dark">Contacto</span>
            {CONTACTO.whatsapp && (
              <a href={`tel:+${CONTACTO.whatsapp}`} className="min-h-[44px] inline-flex items-center gap-2 text-white font-semibold hover:text-orange-light">
                <span aria-hidden="true">📞</span> {CONTACTO.telefonoMostrar || `+${CONTACTO.whatsapp}`}
              </a>
            )}
            {CONTACTO.whatsapp && (
              <a href={`https://wa.me/${CONTACTO.whatsapp}`} target="_blank" rel="noopener noreferrer" className="min-h-[44px] inline-flex items-center text-silver-light underline hover:text-orange-light">Escribir por WhatsApp</a>
            )}
            {CONTACTO.email && (
              <a href={`mailto:${CONTACTO.email}`} className="min-h-[44px] inline-flex items-center gap-2 text-white font-semibold hover:text-orange-light break-all">
                <span aria-hidden="true">✉</span> {CONTACTO.email}
              </a>
            )}
          </div>
        )}
      </footer>
    </div>
  );
}
